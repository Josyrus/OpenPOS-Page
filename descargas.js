// Contador: suma las descargas que GitHub ya cuenta en cada archivo de Releases. No hay servidor propio ni cookies.
// shortcut: lee hasta 100 versiones, paginar si algún día hay más.
const API = 'https://api.github.com/repos/Josyrus/OpenPOS/releases?per_page=100';

function resumen(versiones) {
  const total = versiones.flatMap((v) => v.assets).reduce((n, a) => n + a.download_count, 0);
  const ultima = versiones.find((v) => !v.draft && !v.prerelease);
  return { total, version: ultima?.tag_name ?? '', archivos: (ultima?.assets ?? []).map((a) => a.browser_download_url) };
}

function pintar({ total, version, archivos }) {
  const en = document.documentElement.lang === 'en';
  for (const a of document.querySelectorAll('[data-archivo]')) {
    const url = archivos.find((u) => u.startsWith('https://github.com/') && u.endsWith(a.dataset.archivo));
    if (url) a.href = url;
  }
  if (!total) return;
  for (const p of document.querySelectorAll('.contador')) {
    p.querySelector('[data-total]').textContent = total.toLocaleString(en ? 'en-US' : 'es-MX');
    p.querySelector('[data-palabra]').textContent = (en ? 'download' : 'descarga') + (total === 1 ? '' : 's');
    const v = p.querySelector('[data-version]');
    if (v && version) v.textContent = `. ${en ? 'Current version' : 'Versión actual'}: ${version.replace(/^v/, '')}`;
    p.hidden = false;
  }
}

async function contar() {
  // GitHub permite 60 consultas por hora por visitante: se guarda 10 minutos.
  try {
    const g = JSON.parse(localStorage.getItem('descargas'));
    if (g && Date.now() - g.cuando < 600000) return pintar(g.datos);
  } catch { /* sin almacenamiento: se consulta siempre */ }
  try {
    const r = await fetch(API);
    if (!r.ok) return; // sin contador; los botones llevan a la página de Releases
    const datos = resumen(await r.json());
    pintar(datos);
    localStorage.setItem('descargas', JSON.stringify({ cuando: Date.now(), datos }));
  } catch { /* sin red o sin almacenamiento: la página funciona igual */ }
}

if (typeof document !== 'undefined') {
  for (const a of document.querySelectorAll('[data-tienda]')) {
    const url = TIENDAS[a.dataset.tienda];
    if (!url) continue;
    a.href = url;
    a.classList.remove('pronto');
    a.querySelector('span').remove();
  }
  contar();
} else {
  module.exports = { resumen };
}
