const fs = require('node:fs');
const path = require('node:path');
const file = path.resolve(__dirname, '../../.rea-web/site/_next/static/chunks/360-21e31f7118372304.js');
let chunk;
global.self = { webpackChunk_N_E: { push: (c) => (chunk = c) } };
require(file);
const factory = chunk[1][5549];
const s = factory.toString();
console.log('len', s.length, 'tail', JSON.stringify(s.slice(-200)));
let source = s.slice(0, -1) + ';console.log("MARK",typeof t,typeof n);t.__all=n;}';
const inert = new Proxy(function () {}, {
  get(_t, p) {
    if (p === 'd') return (target, defs) => { for (const [k, g] of Object.entries(defs)) Object.defineProperty(target, k, { enumerable: true, get: g }); };
    if (p === 'n') return (m) => { const f = () => m; f.default = m; return f; };
    return inert;
  },
  apply() { return inert; },
});
const mod = { exports: {} };
new Function('module', 'exports', 'require', `return (${source})(module, exports, require);`)(mod, mod.exports, inert);
console.log('keys', Object.keys(mod.exports));
console.log('__all', mod.exports.__all && mod.exports.__all.length);
console.log('uS', mod.exports.uS && mod.exports.uS.length);
