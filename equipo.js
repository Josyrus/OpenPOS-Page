// Revisa si el equipo del visitante puede usar OpenPOS. Todo ocurre en el navegador: nada se envía ni se guarda.
// datos: lo que entregan Chrome, Edge y similares (userAgentData); en otros navegadores no existe y solo queda ua.
function revisar(ua, datos, idioma = 'es') {
  const r = (estado, es, en) => ({ estado, texto: idioma === 'en' ? en : es });
  const mayor = parseInt(datos?.platformVersion, 10);

  if (/iPhone|iPad|iPod/.test(ua)) return r('no', 'OpenPOS no tiene versión para iPhone ni iPad. Funciona en Android, Windows y Linux.', 'OpenPOS has no version for iPhone or iPad. It works on Android, Windows and Linux.');

  if (/Android/.test(ua)) {
    const version = mayor || parseInt(ua.match(/Android (\d+)/)?.[1], 10);
    if (!version) return r('duda', 'Usas Android, pero tu navegador no dice qué versión. Necesitas Android 7.0 o más nuevo.', 'You use Android, but your browser does not say which version. You need Android 7.0 or later.');
    return version >= 7
      ? r('si', 'Tu dispositivo Android es compatible con la app.', 'Your Android device is compatible with the app.')
      : r('no', `Tienes Android ${version} y la app necesita Android 7.0 o más nuevo.`, `You have Android ${version} and the app needs Android 7.0 or later.`);
  }

  if (/Windows/.test(ua)) {
    const nt = parseFloat(ua.match(/Windows NT ([\d.]+)/)?.[1]);
    if (nt < 10 || mayor === 0) return r('no', 'Tu Windows es anterior a Windows 10. OpenPOS necesita Windows 10 u 11 de 64 bits.', 'Your Windows is older than Windows 10. OpenPOS needs 64-bit Windows 10 or 11.');
    if (datos?.architecture === 'arm') return r('duda', 'Tu Windows usa un procesador ARM. OpenPOS está hecho para procesadores x64 y no lo hemos probado en ARM.', 'Your Windows runs on an ARM processor. OpenPOS is made for x64 processors and we have not tested it on ARM.');
    // Chrome escribe "Win64; x64" en ua aunque el sistema sea de 32 bits: ahí solo se le cree a datos.
    const bits = datos?.bitness ? (datos.bitness === '64' || datos.wow64 ? 64 : 32)
      : /Chrome\//.test(ua) ? 0
      : /Win64|WOW64/.test(ua) ? 64 : 32;
    if (bits === 32) return r('no', 'Tu Windows es de 32 bits y OpenPOS necesita uno de 64. Revisa en Configuración > Sistema > Acerca de: si el tipo de sistema dice «procesador basado en x64», tu computadora sí puede usar un Windows de 64 bits.', 'Your Windows is 32-bit and OpenPOS needs a 64-bit one. Look in Settings > System > About: if the system type says “x64-based processor”, your computer can run a 64-bit Windows.');
    if (!bits) return r('duda', 'Usas Windows, pero tu navegador no dice si es de 64 bits. Revisa en Configuración > Sistema > Acerca de: el tipo de sistema debe decir «Sistema operativo de 64 bits».', 'You use Windows, but your browser does not say if it is 64-bit. Look in Settings > System > About: the system type should say “64-bit operating system”.');
    // platformVersion 7 equivale a Windows 10 1809, la más antigua que admite Qt 6.
    if (mayor < 7) return r('duda', 'Tu Windows 10 es de 64 bits, pero le faltan actualizaciones. Actualízalo antes de instalar OpenPOS.', 'Your Windows 10 is 64-bit, but it is missing updates. Update it before installing OpenPOS.');
    return r('si', 'Tu Windows es de 64 bits y puede usar OpenPOS.', 'Your Windows is 64-bit and can run OpenPOS.');
  }

  if (/Linux/.test(ua) && !/CrOS/.test(ua)) {
    if (datos?.architecture === 'arm' || /aarch64|armv/.test(ua)) return r('no', 'Tu Linux usa un procesador ARM y el AppImage es para x86_64.', 'Your Linux runs on an ARM processor and the AppImage is for x86_64.');
    if (datos?.bitness === '32' || /i[3-6]86/.test(ua)) return r('no', 'Tu navegador es de 32 bits, así que tu Linux seguramente también. OpenPOS necesita uno de 64 bits.', 'Your browser is 32-bit, so your Linux probably is too. OpenPOS needs a 64-bit one.');
    if (datos?.bitness === '64') return r('si', 'Tu Linux es de 64 bits. Solo confirma que sea Ubuntu 24.04, Fedora 40 u otra distribución de 2024 en adelante.', 'Your Linux is 64-bit. Just make sure it is Ubuntu 24.04, Fedora 40 or another distribution from 2024 or later.');
    return r('duda', 'Usas Linux, pero tu navegador no confirma si es de 64 bits. Escribe uname -m en una terminal: si responde x86_64 y tu distribución es de 2024 en adelante, puedes usar OpenPOS.', 'You use Linux, but your browser does not confirm if it is 64-bit. Type uname -m in a terminal: if it answers x86_64 and your distribution is from 2024 or later, you can use OpenPOS.');
  }

  if (/Macintosh/.test(ua)) return r('no', 'OpenPOS no tiene instalador para Mac ni versión para iPad. Funciona en Windows, Linux y Android.', 'OpenPOS has no installer for Mac and no version for iPad. It works on Windows, Linux and Android.');
  return r('duda', 'No pudimos reconocer tu sistema. OpenPOS funciona en Windows y Linux de 64 bits, y en Android 7.0 o más nuevo.', 'We could not recognize your system. OpenPOS works on 64-bit Windows and Linux, and on Android 7.0 or later.');
}

if (typeof document !== 'undefined') {
  const caja = document.querySelector('.equipo-apto');
  const salida = caja.querySelector('[role=status]');
  caja.hidden = false;
  caja.querySelector('button').addEventListener('click', async () => {
    let datos;
    try {
      datos = await navigator.userAgentData?.getHighEntropyValues(['architecture', 'bitness', 'platformVersion', 'wow64']);
    } catch { /* el navegador no quiso darlos: se revisa con lo que hay */ }
    const idioma = document.documentElement.lang;
    const { estado, texto } = revisar(navigator.userAgent, datos, idioma);
    salida.innerHTML = '<strong></strong> <span></span>';
    salida.firstChild.textContent = (idioma === 'en'
      ? { si: 'It is compatible.', no: 'It is not compatible.', duda: 'Not confirmed yet.' }
      : { si: 'Sí es compatible.', no: 'No es compatible.', duda: 'Falta confirmarlo.' })[estado];
    salida.lastChild.textContent = texto;
  });
} else {
  module.exports = { revisar };
}
