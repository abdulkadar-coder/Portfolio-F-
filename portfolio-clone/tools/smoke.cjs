const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 9333;
const BASE = 'http://localhost:4173';
const userData = path.join(os.tmpdir(), `edge-smoke-${Date.now()}`);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForEndpoint(url, attempts = 60) {
  for (let index = 0; index < attempts; index += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return await response.json();
    } catch {
      /* keep waiting */
    }
    await sleep(250);
  }
  throw new Error(`Endpoint did not become ready: ${url}`);
}

class CDP {
  constructor(socket) {
    this.socket = socket;
    this.id = 0;
    this.pending = new Map();
    this.errors = [];
    this.logs = [];
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const handler = this.pending.get(message.id);
        if (handler) {
          this.pending.delete(message.id);
          if (message.error) handler.reject(new Error(JSON.stringify(message.error)));
          else handler.resolve(message.result);
        }
        return;
      }
      if (message.method === 'Runtime.exceptionThrown') {
        const details = message.params.exceptionDetails;
        this.errors.push(details.exception?.description || details.text || 'Runtime exception');
      }
      if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
        this.errors.push(
          message.params.args
            .map((arg) => arg.value ?? arg.description ?? arg.type)
            .join(' '),
        );
      }
      if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') {
        const entry = message.params.entry;
        this.errors.push(`${entry.source}: ${entry.text} ${entry.url ?? ''}`.trim());
      }
      if (message.method === 'Network.responseReceived') {
        const response = message.params.response;
        if (response.status >= 400) {
          this.errors.push(`HTTP ${response.status} ${response.url}`);
        }
      }
    });
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = (this.id += 1);
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const result = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
      userGesture: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    }
    return result.result.value;
  }
}

async function openSocket(url) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(url);
    socket.addEventListener('open', () => resolve(socket));
    socket.addEventListener('error', reject);
  });
}

async function main() {
  const edge = spawn(
    EDGE,
    [
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${userData}`,
      '--remote-allow-origins=*',
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--hide-scrollbars',
      '--window-size=1440,1000',
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  try {
    const targets = await waitForEndpoint(`http://127.0.0.1:${PORT}/json/list`);
    const page = targets.find((target) => target.type === 'page');
    if (!page) throw new Error('No page target found');

    const socket = await openSocket(page.webSocketDebuggerUrl);
    const cdp = new CDP(socket);
    await cdp.send('Runtime.enable');
    await cdp.send('Page.enable');
    await cdp.send('Log.enable');
    await cdp.send('Network.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 1000,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const routes = [
      { path: '/', wait: 3800, expect: 'Finding flaws' },
      { path: '/work', wait: 1800, expect: 'Achievements' },
      { path: '/work/kidz-cubicle', wait: 1600, expect: 'Kidz Cubicle' },
      { path: '/notes', wait: 1600, expect: 'Work, examined' },
      { path: '/notes/kidz-cubicle', wait: 1600, expect: 'Purchase price manipulation' },
      { path: '/about', wait: 1600, expect: 'Security research grounded' },
      { path: '/partner', wait: 1600, expect: 'Bring the build' },
      { path: '/contact', wait: 1600, expect: 'Tell me what needs to work' },
      { path: '/does-not-exist', wait: 1200, expect: 'Lost.' },
    ];

    const report = [];
    for (const route of routes) {
      cdp.errors = [];
      await cdp.send('Page.navigate', { url: `${BASE}${route.path}` });
      await sleep(route.wait);
      const state = await cdp.evaluate(`(() => {
        const text = document.body.innerText;
        const images = [...document.images];
        const h1 = document.querySelector('h1');
        const heroLine = document.querySelector('.hero-title .line-mask > span');
        return {
          title: document.title,
          path: location.pathname,
          found: text.includes(${JSON.stringify(route.expect)}),
          h1: h1 ? h1.innerText.replace(/\\n/g, ' | ') : null,
          preloader: document.documentElement.dataset.preloader || null,
          preloaderDisplay: (() => { const el = document.querySelector('.preloader'); return el ? getComputedStyle(el).display : null; })(),
          nav: Boolean(document.querySelector('.nav')),
          footer: Boolean(document.querySelector('.footer')),
          links: document.querySelectorAll('a[href]').length,
          images: images.length,
          brokenImages: images.filter((image) => image.complete && image.naturalWidth === 0).map((image) => image.getAttribute('src')),
          canonical: document.querySelector('link[rel="canonical"]')?.href ?? null,
          description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? null,
          workStats: Boolean(document.querySelector('.work-stats')),
          scrollVelocity: Boolean(document.querySelector('.scroll-velocity-track')),
          noteCards: document.querySelectorAll('.note-card').length,
          workRows: document.querySelectorAll('.work-row').length,
          overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          heroTransform: heroLine ? getComputedStyle(heroLine).transform : null,
          footerBg: (() => { const el = document.querySelector('.footer'); return el ? getComputedStyle(el).backgroundColor : null; })(),
        };
      })()`);
      report.push({ route: route.path, ...state, errors: [...new Set(cdp.errors)] });
    }

    // Client-side navigation through the curtain.
    cdp.errors = [];
    await cdp.send('Page.navigate', { url: `${BASE}/` });
    await sleep(3000);
    await cdp.evaluate(`document.querySelector('.nav-links a[href^="/work"]').click()`);
    await sleep(1400);
    const navState = await cdp.evaluate(`({
      path: location.pathname,
      title: document.title,
      workList: Boolean(document.querySelector('.work-list')),
      curtain: document.querySelector('.curtain')?.className,
    })`);

    // Mobile layout + menu.
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await cdp.send('Page.navigate', { url: `${BASE}/` });
    await sleep(2800);
    const mobileBefore = await cdp.evaluate(`(() => {
      const burger = document.querySelector('.nav-burger');
      const links = document.querySelector('.nav-links');
      return {
        burger: burger ? getComputedStyle(burger).display : null,
        links: links ? getComputedStyle(links).display : null,
        overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        heroFont: getComputedStyle(document.querySelector('.hero-title')).fontSize,
      };
    })()`);
    await cdp.evaluate(`document.querySelector('.nav-burger')?.click()`);
    await sleep(500);
    const mobileAfter = await cdp.evaluate(`({
      overlay: document.querySelector('.nav-overlay')?.className,
      expanded: document.querySelector('.nav-burger')?.getAttribute('aria-expanded'),
      bodyOverflow: document.body.style.overflow,
      overlayLinks: document.querySelectorAll('.nav-overlay a').length,
    })`);

    console.log(JSON.stringify({ report, navState, mobileBefore, mobileAfter }, null, 2));
    socket.close();
  } finally {
    edge.kill();
    await sleep(400);
    fs.rmSync(userData, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error('SMOKE FAILED', error);
  process.exitCode = 1;
});
