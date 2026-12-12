'use strict';
// v21: permisos al iniciar viaje, pantalla encendida durante el viaje y notificaciones.

const notiOk = () => 'Notification' in window && Notification.permission === 'granted';
async function pedirNoti() {
  if (!('Notification' in window)) return 'no';
  if (Notification.permission === 'default') { try { await Notification.requestPermission(); } catch (e) { } }
  return Notification.permission;
}
async function avisar(titulo, cuerpo, tag) {
  if (!notiOk()) return false;
  try {
    const r = await navigator.serviceWorker?.ready;
    if (r) await r.showNotification(titulo, { body: cuerpo, tag: tag || 'frambuesa', renotify: true });
    else new Notification(titulo, { body: cuerpo, tag });
    return true;
  } catch (e) { return false; }
}

// Pantalla encendida mientras hay viaje: así el iPhone no corta el GPS
let wl = null;
async function pantallaOn() { try { if (VIAJE && 'wakeLock' in navigator && !wl) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); } } catch (e) { } }
function pantallaOff() { try { wl?.release(); } catch (e) { } wl = null; }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pantallaOn(); });

// Iniciar viaje: primero los permisos, después parte
const _iv21 = iniciarViaje;
iniciarViaje = function () {
  if (!navigator.geolocation) return toast('Este teléfono no entrega la ubicación');
  hoja(`<h3>Iniciar viaje</h3>
  <p class="sub">La app te va a pedir dos permisos. Acepta los dos.</p>
  <div class="item"><div><div class="t">Ubicación</div><div class="d">Para contar los km del viaje.</div></div><div class="m" id="pUbi">…</div></div>
  <div class="item"><div><div class="t">Notificaciones</div><div class="d">Para preguntarte si terminaste el viaje.</div></div><div class="m" id="pNoti">…</div></div>
  <div class="al">El iPhone no deja que una app web use el GPS con la pantalla apagada. Durante el viaje la app mantiene la pantalla encendida: déjala abierta en el soporte, idealmente cargando.</div>
  <button class="btn p" id="pGo" onclick="partirViaje()">Dar permisos e iniciar</button>
  <button class="btn" onclick="cerrar()">Cancelar</button>`);
  estadoPermisos();
};
async function estadoPermisos() {
  const u = $('#pUbi'), n = $('#pNoti'); if (!u) return;
  try { const s = await navigator.permissions?.query({ name: 'geolocation' }); u.textContent = s ? ({ granted: 'Lista', denied: 'Bloqueada', prompt: 'Pendiente' })[s.state] : 'Pendiente'; } catch (e) { u.textContent = 'Pendiente'; }
  n.textContent = !('Notification' in window) ? 'Abre la app desde el ícono' : ({ granted: 'Lista', denied: 'Bloqueada', default: 'Pendiente' })[Notification.permission];
}
function partirViaje() {
  const b = $('#pGo'); if (b) { b.disabled = true; b.textContent = 'Pidiendo permisos…'; }
  pedirNoti().finally(() => {
    navigator.geolocation.getCurrentPosition(() => { cerrar(); _iv21(); pantallaOn(); avisar('Viaje iniciado', 'Estoy contando los km. Deja la app abierta.', 'viaje'); },
      e => { estadoPermisos(); if (b) { b.disabled = false; b.textContent = 'Dar permisos e iniciar'; }
        toast(e.code === 1 ? 'Ubicación bloqueada. Ve a Ajustes del iPhone, Privacidad, Localización, Safari y elige Mientras se usa.' : 'No pude leer tu ubicación. Prueba de nuevo.'); },
      { enableHighAccuracy: true, timeout: 20000 });
  });
}
if (typeof VIAJE !== 'undefined' && VIAJE) pantallaOn();

// La pregunta "¿Terminaste tu viaje?" también llega como notificación
const _pv21 = preguntarViaje;
preguntarViaje = function () { _pv21.apply(this, arguments); avisar('¿Terminaste tu viaje?', `Llevas ${kg(kmViaje()).replace(' kg', ' km')}. Abre la app para responder.`, 'viaje'); };
const _tv21 = terminarViaje;
terminarViaje = function () { pantallaOff(); return _tv21.apply(this, arguments); };

// Más → Permisos y notificaciones, con botón de prueba
function hojaPermisos() {
  hoja(`<h3>Permisos y notificaciones</h3>
  <div class="item"><div><div class="t">Ubicación</div></div><div class="m" id="pUbi">…</div></div>
  <div class="item"><div><div class="t">Notificaciones</div></div><div class="m" id="pNoti">…</div></div>
  <button class="btn p" onclick="probarNoti()">Probar una notificación</button>
  <p class="sub">Si dice Bloqueada: Ajustes del iPhone, Notificaciones, Mi Frambuesa, y activa Permitir notificaciones.</p>
  <button class="btn" onclick="cerrar()">Listo</button>`);
  estadoPermisos();
}
async function probarNoti() {
  const p = await pedirNoti(); estadoPermisos();
  if (p !== 'granted') return toast(p === 'no' ? 'Abre la app desde el ícono de la pantalla de inicio para usar notificaciones' : 'Las notificaciones están bloqueadas');
  toast((await avisar('Mi Frambuesa', 'Las notificaciones funcionan.', 'prueba')) ? 'Notificación enviada' : 'No se pudo mostrar');
}
const _vmas21 = V.mas;
V.mas = a => a ? _vmas21(a) : _vmas21(a).replace('<main>', () => `<main><div class="item" onclick="hojaPermisos()"><div><div class="t">Permisos y notificaciones</div><div class="d">Ubicación para el GPS y avisos del viaje</div></div><div class="m">›</div></div>`);

render();
