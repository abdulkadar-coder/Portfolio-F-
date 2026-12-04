const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 9334;
const BASE = 'http://localhost:4173';
const userData = path.join(os.tmpdir(), `edge-probe-${Date.now()}`);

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
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (!message.id) return;
      const handler = this.pending.get(message.id);
      if (!handler) return;
      this.pending.delete(message.id);
      if (message.error) handler.reject(new Error(JSON.stringify(message.error)));
      else handler.resolve(message.result);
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
    const socket = await openSocket(page.webSocketDebuggerUrl);
    const cdp = new CDP(socket);
    await cdp.send('Runtime.enable');
    await cdp.send('Page.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 1000,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const routes = ['/notes/clay-on-a-screen', '/notes/rewriting-an-app-in-place', '/notes/a-studio-that-shows-the-stage'];
    for (const route of routes) {
      await cdp.send('Page.navigate', { url: `${BASE}${route}` });
      await sleep(2200);
      const data = await cdp.evaluate(`(() => {
        const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), w: Math.round(r.width), h: Math.round(r.height) }; };
        const style = (el, prop) => el ? getComputedStyle(el)[prop] : null;
        const prose = document.querySelector('.note-prose');
        const paras = [...document.querySelectorAll('.note-prose > p')];
        const figures = [...document.querySelectorAll('.note-prose > figure')];
        const galleries = [...document.querySelectorAll('.note-gallery')];
        const h2s = [...document.querySelectorAll('.note-prose h2')];
        const cover = document.querySelector('.note-cover img');
        const firstPara = paras[0];
        return {
          title: document.querySelector('.note-head h1')?.innerText,
          blocks: prose ? prose.children.length : 0,
          paragraphs: paras.length,
          figures: figures.length,
          galleries: galleries.length,
          h2s: h2s.length,
          h2Before: h2s[0] ? getComputedStyle(h2s[0], '::before').content : null,
          cover: cover ? { w: cover.naturalWidth, h: cover.naturalHeight, rect: rect(cover) } : null,
          coverWrap: rect(document.querySelector('.note-cover')),
          proseRect: rect(prose),
          firstParaRect: rect(firstPara),
          firstParaDropCap: firstPara ? getComputedStyle(firstPara, '::first-letter').fontSize : null,
          figureRects: figures.map(rect),
          galleryCols: galleries.map((el) => getComputedStyle(el).gridTemplateColumns),
          galleryCounts: galleries.map((el) => el.dataset.count),
          signoff: document.querySelector('.note-signoff')?.innerText,
          footcards: document.querySelectorAll('.note-footcard').length,
          footMediaHeights: [...document.querySelectorAll('.note-foot-media')].map((el) => Math.round(el.getBoundingClientRect().height)),
          images: [...document.images].filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.getAttribute('src')),
          overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          bodyFont: style(document.body, 'fontFamily'),
          proseFont: style(prose, 'fontFamily'),
          proseSize: style(prose, 'fontSize'),
          headFont: style(document.querySelector('.note-head h1'), 'fontFamily'),
          h2Font: style(h2s[0], 'fontFamily'),
        };
      })()`);
      console.log(route);
      console.log(JSON.stringify(data, null, 2));

      const afterScroll = await cdp.evaluate(`(async () => {
        const height = document.documentElement.scrollHeight;
        for (let y = 0; y < height; y += 700) {
          window.scrollTo(0, y);
          await new Promise((resolve) => setTimeout(resolve, 90));
        }
        window.scrollTo(0, document.documentElement.scrollHeight);
        await new Promise((resolve) => setTimeout(resolve, 900));
        window.scrollTo(0, 0);
        await new Promise((resolve) => setTimeout(resolve, 1500));
        const images = [...document.images];
        return {
          totalImages: images.length,
          loaded: images.filter((image) => image.complete && image.naturalWidth > 0).length,
          failed: images.filter((image) => image.complete && image.naturalWidth === 0).map((image) => image.getAttribute('src')),
          pending: images
            .filter((image) => !image.complete)
            .map((image) => image.getAttribute('src')),
          figureHeights: [...document.querySelectorAll('.note-prose > figure')].map((figure) => Math.round(figure.getBoundingClientRect().height)),
          scrollHeight: height,
        };
      })()`);
      console.log('after scroll', JSON.stringify(afterScroll));
    }

    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await cdp.send('Page.navigate', { url: `${BASE}/notes/clay-on-a-screen` });
    await sleep(2200);
    const mobile = await cdp.evaluate(`(() => {
      const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), w: Math.round(r.width) }; };
      return {
        overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        headAlign: getComputedStyle(document.querySelector('.note-head')).textAlign,
        h1: rect(document.querySelector('.note-head h1')),
        prose: rect(document.querySelector('.note-prose')),
        firstPara: rect(document.querySelector('.note-prose > p')),
        galleryCols: [...document.querySelectorAll('.note-gallery')].map((el) => getComputedStyle(el).gridTemplateColumns),
        footcards: [...document.querySelectorAll('.note-footcard')].map(rect),
        cover: rect(document.querySelector('.note-cover')),
      };
    })()`);
    console.log('mobile', JSON.stringify(mobile, null, 2));

    socket.close();
  } finally {
    edge.kill();
    await sleep(400);
    fs.rmSync(userData, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error('PROBE FAILED', error);
  process.exitCode = 1;
});
