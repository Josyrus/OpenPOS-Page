// Portada 3D: el avance del scroll (0 a 1) gira la computadora, la cambia por el teléfono y al final los junta.
const tramo = (p, a, b) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t); };

// Ángulos en grados. El cambio ocurre a 90°, cuando los dos aparatos están de canto y no se nota.
function pose(p) {
  const juntos = tramo(p, 0.64, 0.88);
  return {
    compu: p < 0.5 ? -90 * tramo(p, 0.14, 0.34) : 90 * (1 - juntos),
    celu: 90 * (1 - tramo(p, 0.34, 0.52)),
    inclina: 14 * (1 - tramo(p, 0, 0.12)),
    juntos,
    texto: p < 0.34 ? 0 : p < 0.74 ? 1 : 2,
  };
}

if (typeof document !== 'undefined') {
  const portada = document.querySelector('.portada');
  const escena = portada.querySelector('.escena');
  const fija = escena.querySelector('.fija');
  const compu = escena.querySelector('.compu');
  const celu = escena.querySelector('.celu');
  const textos = escena.querySelectorAll('.pasos > div');
  const permitido = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 540px)');
  const FONDO = 1600; // igual que perspective en estilo.css

  function mover() {
    portada.classList.toggle('viva', permitido.matches);
    if (!permitido.matches) {
      compu.style.transform = celu.style.transform = '';
      return;
    }
    const arriba = parseFloat(getComputedStyle(fija).top);
    const p = Math.min(1, Math.max(0, (arriba - escena.getBoundingClientRect().top) / (escena.offsetHeight - fija.offsetHeight)));
    const { compu: a, celu: b, inclina, juntos, texto } = pose(p);
    const ancho = compu.offsetWidth, alto = compu.offsetHeight, altoCelu = celu.offsetHeight;
    // Se aleja al girar para que su orilla nunca atraviese el teléfono.
    const lejos = -Math.abs(Math.sin(a * Math.PI / 180)) * ancho / 2;
    compu.style.transform = `translate3d(${juntos * ancho * 0.04}px, 0, ${lejos}px) rotateX(${inclina}deg) rotateY(${a}deg) scale(${1 - juntos * 0.06})`;
    // El teléfono nace con el alto que tiene la computadora de canto.
    const canto = alto * FONDO / (FONDO + ancho / 2) / altoCelu;
    const crece = canto + (1 - canto) * (1 - b / 90);
    const final = Math.min(1, alto * 0.85 / altoCelu);
    const escala = crece + (final - crece) * juntos;
    celu.style.transform = `translate3d(${-juntos * ancho * 0.37}px, ${juntos * alto * 0.14}px, ${juntos * 90}px) rotateY(${b + juntos * 12}deg) scale(${escala})`;
    compu.style.visibility = p >= 0.34 && p <= 0.64 ? 'hidden' : '';
    celu.style.visibility = p < 0.34 ? 'hidden' : '';
    textos.forEach((t, i) => t.classList.toggle('activo', i === texto));
  }

  let pedido = 0;
  const pedir = () => { pedido ||= requestAnimationFrame(() => { pedido = 0; mover(); }); };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  permitido.addEventListener('change', pedir);
  mover();
} else {
  module.exports = { pose };
}
