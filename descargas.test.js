// node descargas.test.js
const assert = require('node:assert');
const { resumen } = require('./descargas.js');
const v = (tag_name, prerelease, ...n) => ({ tag_name, draft: false, prerelease, assets: n.map((c, i) => ({ download_count: c, browser_download_url: `${tag_name}/${i}` })) });
assert.deepEqual(resumen([v('v2', true, 1), v('v1', false, 3, 4), v('v0', false)]), { total: 8, version: 'v1', archivos: ['v1/0', 'v1/1'] });
assert.deepEqual(resumen([]), { total: 0, version: '', archivos: [] });
console.log('ok');
