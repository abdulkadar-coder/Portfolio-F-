const fs = require('node:fs');
const path = require('node:path');

const file = path.resolve(__dirname, '../../.rea-web/site/_next/static/chunks/360-21e31f7118372304.js');
let chunk;
global.self = { webpackChunk_N_E: { push: (c) => (chunk = c) } };
delete require.cache[require.resolve(file)];
require(file);

const factory = chunk[1][5549];
let source = factory.toString();
source = source.slice(0, -1) + ';r.__all=n;}';

const inert = new Proxy(function inert() {}, {
  get(_target, prop) {
    if (prop === 'd') {
      return (target, defs) => {
        for (const [key, get] of Object.entries(defs)) {
          Object.defineProperty(target, key, { enumerable: true, get });
        }
      };
    }
    if (prop === 'n') {
      return (mod) => {
        const fn = () => mod;
        fn.default = mod;
        return fn;
      };
    }
    return inert;
  },
  apply() {
    return inert;
  },
});

const mod = { exports: {} };
new Function('module', 'exports', 'require', `return (${source})(module, exports, require);`)(
  mod,
  mod.exports,
  inert,
);

const all = mod.exports.__all;
console.log('all projects:', all.length, 'public:', mod.exports.uS.length, 'featured:', mod.exports.j8.length);
console.log('founder-only:', all.filter((p) => p.founder).map((p) => p.slug).join(', '));
fs.writeFileSync(path.join(__dirname, 'raw-projects-all.json'), JSON.stringify(all, null, 2));
