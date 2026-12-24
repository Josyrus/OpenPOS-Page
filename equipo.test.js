// node equipo.test.js
const assert = require('node:assert');
const { revisar } = require('./equipo.js');
const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const LINUX = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const ff = (s) => `Mozilla/5.0 (${s}; rv:140.0) Gecko/20100101 Firefox/140.0`;
const d = (architecture, bitness, platformVersion, wow64 = false) => ({ architecture, bitness, platformVersion, wow64 });
const casos = [
  ['Windows 11', CHROME, d('x86', '64', '15.0.0'), 'si'],
  ['Windows de 32 bits con Chrome', CHROME, d('x86', '32', '10.0.0'), 'no'],
  ['Chrome de 32 en Windows de 64', CHROME, d('x86', '32', '10.0.0', true), 'si'],
  ['Windows 7 con Chrome', CHROME, d('x86', '64', '0.1.0'), 'no'],
  ['Windows 10 sin actualizar', CHROME, d('x86', '64', '3.0.0'), 'duda'],
  ['Windows ARM', CHROME, d('arm', '64', '15.0.0'), 'duda'],
  ['Chrome sin datos', CHROME, undefined, 'duda'],
  ['Firefox en Windows de 64', ff('Windows NT 10.0; Win64; x64'), undefined, 'si'],
  ['Firefox en Windows de 32', ff('Windows NT 10.0'), undefined, 'no'],
  ['Firefox en Windows 7', ff('Windows NT 6.1; Win64; x64'), undefined, 'no'],
  ['Linux con Chrome', LINUX, d('x86', '64', '6.8.0'), 'si'],
  ['Linux ARM', LINUX, d('arm', '64', '6.8.0'), 'no'],
  ['Linux con Firefox', ff('X11; Linux x86_64'), undefined, 'duda'],
  ['Linux de 32', ff('X11; Linux i686'), undefined, 'no'],
  ['Android nuevo', 'Mozilla/5.0 (Linux; Android 10; K) Chrome/140.0.0.0 Mobile', d('', '', '15.0.0'), 'si'],
  ['Android 6', 'Mozilla/5.0 (Linux; Android 6.0.1; X) Chrome/80.0 Mobile', undefined, 'no'],
  ['Android sin versión', 'Mozilla/5.0 (Android; Mobile; rv:140.0) Firefox/140.0', undefined, 'duda'],
  ['iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', undefined, 'no'],
  ['Mac', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', undefined, 'no'],
  ['ChromeOS', 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) Chrome/140.0', d('x86', '64', '16.0.0'), 'duda'],
];
for (const [nombre, ua, datos, estado] of casos) {
  assert.equal(revisar(ua, datos).estado, estado, nombre);
  const en = revisar(ua, datos, 'en');
  assert.equal(en.estado, estado, nombre);
  assert.ok(en.texto && en.texto !== revisar(ua, datos).texto, `${nombre}: sin inglés`);
}
console.log('ok');
