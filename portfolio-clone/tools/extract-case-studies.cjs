/**
 * One-off helper: the case-study datasets are module-local variables inside the
 * page component (module 6062), so we append an export of those locals and
 * evaluate the factory with inert stubs for React/Next.
 */
const fs = require('node:fs');
const path = require('node:path');

const file = path.resolve(__dirname, '../../.rea-web/work-slug.js');
let chunk;
global.self = { webpackChunk_N_E: { push: (c) => (chunk = c) } };
delete require.cache[require.resolve(file)];
require(file);

const factory = chunk[1][6062];
let source = factory.toString();
source = source.replace(
  '"use strict";',
  '"use strict";console.log("MARK-START", typeof t);t.__probe=1;',
);
const marker =
  ';console.log("MARK-END", typeof t, typeof v, typeof b, typeof w, typeof k, typeof m, typeof g);t.__extracted={galleries:v,desktop:b,mobile:w,custom:k,short:m,long:g};';
if (!source.endsWith('}')) throw new Error('unexpected factory shape');
source = source.slice(0, -1) + marker + '}';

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
    if (prop === 'o') return () => false;
    if (prop === 't') return () => ({});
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

const data = mod.exports.__extracted;
if (!data) throw new Error('extraction marker did not run');
console.log('short studies:', Object.keys(data.short).length);
console.log('long studies:', Object.keys(data.long).length);
console.log('galleries:', Object.keys(data.galleries).length);
console.log('desktop counts:', Object.keys(data.desktop).length);
console.log('mobile counts:', Object.keys(data.mobile).length);
console.log('custom:', Object.keys(data.custom).length);

const out = path.join(__dirname, 'raw-case-studies.json');
fs.writeFileSync(out, JSON.stringify(data, null, 2));
console.log('wrote', out, fs.statSync(out).size, 'bytes');
