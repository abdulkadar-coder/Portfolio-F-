/**
 * One-off helper used while building the clone: captures webpack modules from
 * the mirrored production bundles and serialises the data-only modules to JSON.
 * Not used by the app at runtime.
 */
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const chunks = {
  config: path.join(root, '.rea-web/site/_next/static/chunks/360-21e31f7118372304.js'),
  caseStudies: path.join(root, '.rea-web/work-slug.js'),
};

let captured = [];
global.self = {
  webpackChunk_N_E: {
    push: (chunk) => captured.push(chunk),
  },
};

const modules = new Map();
for (const file of Object.values(chunks)) {
  captured = [];
  delete require.cache[require.resolve(file)];
  require(file);
  for (const chunk of captured) {
    for (const [id, factory] of Object.entries(chunk[1])) modules.set(id, factory);
  }
}

const cache = new Map();
function req(id) {
  if (cache.has(id)) return cache.get(id);
  const factory = modules.get(String(id));
  const mod = { exports: {} };
  cache.set(id, mod.exports);
  if (!factory) return mod.exports;
  const webpackRequire = (id) => req(id);
  webpackRequire.d = (target, defs) => {
    for (const [key, get] of Object.entries(defs)) {
      Object.defineProperty(target, key, { enumerable: true, get });
    }
  };
  webpackRequire.n = (target) => {
    const fn = () => (target && target.__esModule ? target.default : target);
    fn.default = fn();
    return fn;
  };
  webpackRequire.o = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  webpackRequire.t = (id) => req(id);
  factory(mod, mod.exports, webpackRequire);
  return mod.exports;
}

function dump(id, label) {
  const data = req(id);
  console.log(`\nmodule ${id} (${label}) exports:`, Object.keys(data));
  return data;
}

function summarise(value) {
  if (Array.isArray(value)) return `array(${value.length})`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).length} keys: ${Object.keys(value).slice(0, 6).join(', ')}}`;
  }
  return typeof value;
}

const config = dump(932, 'site config');
const projects = dump(5549, 'project catalogue');

for (const [name, value] of [
  ['config', config],
  ['projects', projects],
]) {
  const out = path.join(__dirname, `raw-${name}.json`);
  fs.writeFileSync(out, JSON.stringify(value, null, 2));
  console.log('wrote', out, fs.statSync(out).size, 'bytes');
}

console.log('\nsite config C:', config.C);
console.log('projects A8 count:', projects.A8().length);
console.log('projects sample:', JSON.stringify(projects.A8()[0], null, 2));
console.log('catalogue exports:');
for (const [key, value] of Object.entries(projects)) console.log(' ', key, summarise(value));
