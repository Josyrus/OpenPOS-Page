// node escena.test.js
const assert = require('node:assert');
const { pose } = require('./escena.js');
const igual = (p, compu, celu, juntos, texto) => {
  const r = pose(p);
  assert.deepEqual([Math.abs(r.compu), r.celu, r.juntos, r.texto], [compu, celu, juntos, texto], `p=${p}`);
};
igual(0, 0, 90, 0, 0);     // solo la computadora
igual(0.34, 90, 90, 0, 1); // cambio: ambos de canto
igual(0.6, 90, 0, 0, 1);   // solo el teléfono
igual(1, 0, 0, 1, 2);      // los dos juntos
console.log('ok');
