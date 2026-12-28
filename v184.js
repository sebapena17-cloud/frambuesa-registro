'use strict';
// v184: probar los avisos del celular y repararlos ahí mismo si no llegan. Apple puede contestar que recibió el aviso y el iPhone igual no mostrarlo.
const AV184 = { paso: '', malo: 0, falla: '' };
const hay184 = () => 'PushManager' in window && 'Notification' in window && 'serviceWorker' in navigator;
const est184 = () => !hay184() ? 'icono' : Notification.permission === 'denied' ? 'bloq' : T112.push && Notification.permission === 'granted' ? 'si' : 'no';
const AJ184 = `<ol class="aj184"><li>Abre <b>Ajustes</b> del iPhone y entra a <b>Notificaciones</b>.</li><li>Busca <b>Frambuesa</b> y prende <b>Permitir notificaciones</b>, <b>Pantalla bloqueada</b> y <b>Sonidos</b>.</li><li>Si está en el <b>resumen programado</b>, cámbiala a entrega inmediata.</li><li>Revisa que no tengas puesto <b>No molestar</b>.</li></ol>`;
function hojaAvisos184(p) {
  if (p !== undefined) AV184.paso = p; else { AV184.paso = ''; AV184.malo = 0; } const e = est184(), k = AV184.paso, b = (t, f, c) => `<button type="button" class="btn ${c || ''}" onclick="${f}">${t}</button>`;
  const x = e === 'icono' ? ['Ábrela desde el ícono', 'Los avisos solo funcionan si entras por el ícono de Frambuesa en tu pantalla de inicio.', '']
    : e === 'bloq' ? ['El iPhone los tiene bloqueados', '', AJ184 + b('Ya lo cambié', "hojaAvisos184('')", 'p')]
    : k === 'manda' ? ['Mandando el aviso', 'Espera un momento.', '<div class="rv-esp"><span class="rv-sp"></span></div>']
    : k === 'falla' ? ['No se pudo mandar', AV184.falla, b('Probar de nuevo', AV184.malo ? 'renueva184()' : 'prueba184()', 'p')]
    : k === 'salio' ? ['¿Te llegó?', 'Se llama "Avisos del tiempo activados". Puede demorar unos segundos.', b('Sí, me llegó', "hojaAvisos184('bien')", 'p') + b('No me llegó', AV184.malo ? "hojaAvisos184('ajustes')" : 'renueva184()')]
    : k === 'bien' ? ['Los avisos funcionan', 'Te avisa cuando termine el análisis de una foto, si va a llover y si cambia el diésel.', b('Listo', 'cerrar()', 'p')]
    : k === 'ajustes' ? ['Falta un ajuste del iPhone', 'El aviso sale bien, pero tu iPhone no lo muestra.', AJ184 + b('Mandar otro', 'prueba184()', 'p')]
    : e === 'si' ? ['Avisos activados', 'Mándate uno para ver si llega.', b('Mandar uno de prueba', 'prueba184()', 'p')]
    : ['Avisos apagados', 'Actívalos para saber cuándo termina el análisis de una foto y si va a llover.', b('Activar los avisos', 'renueva184()', 'p')];
  hoja(`<div id="av184"><h3>${x[0]}</h3>${x[1] ? `<p>${x[1]}</p>` : ''}${x[2]}${k === 'bien' ? '' : b('Cerrar', 'cerrar()')}</div>`);
}
const muestra184 = p => { if ($('#sheet.on #av184')) hojaAvisos184(p); else AV184.paso = p; };
async function manda184(s) {
  const r = await plazo183(pide112({ que: 'prueba', endpoint: s.endpoint }), 20000); if (!(r.estado >= 200 && r.estado < 300)) throw new Error(`Apple no lo aceptó${r.estado ? `, código ${r.estado}` : ''}.`);
}
const falla184 = e => { console.error('v184', e); AV184.falla = /^Apple/.test(e.message) ? e.message : e.message === 'espera' ? 'Espera 20 segundos y prueba de nuevo.' : 'Revisa tu internet y prueba de nuevo.'; muestra184('falla'); };
async function prueba184() {
  hojaAvisos184('manda'); try { const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (!s) return renueva184(); await manda184(s); muestra184('salio'); } catch (e) { if (e.message === 'no anotado') return renueva184(); falla184(e); }
}
// Bota la inscripción vieja y hace una nueva: arregla el teléfono que quedó anotado con una instalación anterior
async function renueva184() {
  if (NB.rol !== 'dueno' || !NB.sb) { cerrar(); toast('Primero activa el respaldo con tu correo, en Caja'); return ir('caja'); }
  const per = await pedirNoti(); if (per !== 'granted') return hojaAvisos184(''); AV184.malo = 1; hojaAvisos184('manda');
  try {
    const reg = await navigator.serviceWorker.ready, k = T112.clave || (T112.clave = (await pide112({ que: 'clave' })).clave), v = await reg.pushManager.getSubscription(); if (v) await v.unsubscribe();
    const s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: de112(k) }); await anota112(s); T112.push = true; localStorage.setItem('fr-push', '1'); pone112(); await manda184(s); muestra184('salio');
  } catch (e) { falla184(e); }
}
V.mas = (_m => a => { const h = _m(a); return a || esSec() ? h : h.replace('<main>', () => `<main><div class="item" onclick="hojaAvisos184()"><div><div class="t">Avisos al celular</div><div class="d">${est184() === 'si' ? 'Activados. Prueba si te llegan' : 'Apagados. Toca para activarlos'}</div></div><div class="m">›</div></div>`); })(V.mas);
document.head.insertAdjacentHTML('beforeend', `<style>.aj184{margin:14px 0 18px;padding-left:24px;font-size:17px;line-height:1.4}.aj184 li{margin:10px 0;padding-left:4px}</style>`);
