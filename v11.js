'use strict';
// v11: viaje con GPS (cuenta km reales), km con mapa (como en la app del carbón) y foto de la guía obligatoria.

document.head.insertAdjacentHTML('beforeend', `<style>
.viaje{display:flex;align-items:center;gap:12px;background:var(--hoja);color:#fff;border-radius:16px;padding:14px 16px;margin:0 0 14px}
.viaje b{display:block;font-size:30px;font-weight:850;font-stretch:68%;line-height:1}
.viaje small{opacity:.85}
.viaje .pt{width:12px;height:12px;border-radius:50%;background:#7CE3A3;flex:none;animation:late 1.6s infinite}
@keyframes late{50%{opacity:.25}}
.viaje button{margin-left:auto;flex:none;width:auto;min-height:48px;padding:0 16px;border-radius:12px;border:0;background:#fff;color:var(--hoja);font:800 15px Archivo,system-ui}
.kmAyuda{display:flex;gap:6px;margin-top:6px}.kmAyuda .btn{margin:0;min-height:44px;font-size:14px}
#mapaFr{position:fixed;inset:0;z-index:30;background:var(--bg);display:flex;flex-direction:column}
#mapaFr .top{padding:calc(10px + env(safe-area-inset-top)) 12px 8px;display:flex;gap:8px}
#mapaFr .top input{flex:1}
#mapaFr #mapaDiv{flex:1}
#mapaFr .pie{padding:10px 12px calc(12px + env(safe-area-inset-bottom));background:var(--card);border-top:1px solid var(--line)}
#mapaFr .res{max-height:180px;overflow:auto}
#mapaFr .res div{padding:10px;border-bottom:1px solid var(--line);font-size:14px;cursor:pointer}
.pregunta{position:fixed;inset:0;z-index:40;background:#18211Acc;display:flex;align-items:center;justify-content:center;padding:20px}
.pregunta>div{background:var(--bg);border-radius:20px;padding:22px 18px;max-width:380px;width:100%}
.pregunta h3{margin:0 0 6px;font-size:28px;font-weight:850;font-stretch:72%}
</style>`);

// ---------- Viaje con GPS ----------
const VKEY = 'frambuesa-viaje';
let VIAJE = JSON.parse(localStorage.getItem(VKEY) || 'null'), vWatch = null;
const vGuardar = () => VIAJE ? localStorage.setItem(VKEY, JSON.stringify(VIAJE)) : localStorage.removeItem(VKEY);
function distKm(a, b) { const R = 6371, r = x => x * Math.PI / 180, dLa = r(b.la - a.la), dLo = r(b.lo - a.lo); const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.la)) * Math.cos(r(b.la)) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
const kmViaje = () => VIAJE ? VIAJE.km + VIAJE.est : 0;

function iniciarViaje() {
  if (!navigator.geolocation) return toast('Este teléfono no entrega la ubicación');
  VIAJE = { ini: Date.now(), km: 0, est: 0, ult: null, mov: Date.now(), preg: Date.now() };
  vGuardar(); seguirViaje(); render(); toast('Viaje iniciado. Deja la app abierta.');
}
function seguirViaje() {
  if (!VIAJE || vWatch != null) return;
  vWatch = navigator.geolocation.watchPosition(p => {
    if (!VIAJE) return;
    const pt = { la: p.coords.latitude, lo: p.coords.longitude, t: Date.now() }, acc = p.coords.accuracy || 99;
    if (acc > 60) return;                                       // lectura mala, se ignora
    if (VIAJE.ult) {
      const d = distKm(VIAJE.ult, pt), gap = (pt.t - VIAJE.ult.t) / 1000;
      if (d < 0.02) return;                                     // menos de 20 m: quieto
      if (gap > 90) VIAJE.est += d * 1.25;                      // estuvo sin señal o con la app cerrada: tramo estimado
      else if (d / (gap / 3600) < 160) VIAJE.km += d;           // descarta saltos imposibles
      VIAJE.mov = pt.t;
    }
    VIAJE.ult = pt; vGuardar();
    const el = $('#vKm'); if (el) el.textContent = kg(kmViaje()).replace(' kg', ' km');
  }, e => { if (e.code === 1) { toast('Activa el permiso de ubicación para esta app'); } }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 });
  clearInterval(seguirViaje.t); seguirViaje.t = setInterval(revisarViaje, 60000);
}
function revisarViaje() {
  if (!VIAJE || $('.pregunta')) return;
  const quieto = (Date.now() - VIAJE.mov) / 60000, desde = (Date.now() - VIAJE.preg) / 60000;
  if ((quieto >= 15 && desde >= 15) || desde >= 60) preguntarViaje();
}
function preguntarViaje() {
  VIAJE.preg = Date.now(); vGuardar();
  const d = document.createElement('div'); d.className = 'pregunta';
  d.innerHTML = `<div><h3>¿Terminaste tu viaje?</h3><p class="sub">Llevas <b>${kg(kmViaje()).replace(' kg', ' km')}</b> desde las ${new Date(VIAJE.ini).toTimeString().slice(0, 5)}.</p>
  <button class="btn p" onclick="this.closest('.pregunta').remove();terminarViaje()">Sí, terminé</button>
  <button class="btn" onclick="this.closest('.pregunta').remove();toast('Sigo contando')">Aún no</button></div>`;
  document.body.appendChild(d);
}
function terminarViaje() {
  if (!VIAJE) return;
  if (vWatch != null) navigator.geolocation.clearWatch(vWatch); vWatch = null; clearInterval(seguirViaje.t);
  const km = Math.round(kmViaje() * 10) / 10, est = Math.round(VIAJE.est * 10) / 10, ini = VIAJE.ini;
  VIAJE = null; vGuardar();
  S.cfg.ultViaje = { km, est, fecha: HOY(), ini }; guardar();
  const k = cargaAbierta();
  F = { km };
  hoja(`<h3>Viaje terminado</h3><div class="calc">Recorriste <b>${String(km).replace('.', ',')} km</b>${est ? `<br><small>${String(est).replace('.', ',')} km son estimados por tramos sin señal o con la app cerrada</small>` : ''}<br>Costo del viaje: <b>${clp(flete(km))}</b></div>
  ${inp('km', 'Km a guardar')}
  ${k ? `<button class="btn p" onclick="kmACarga('${k.id}')">Usar en la carga de hoy</button>` : ''}
  <button class="btn ${k ? '' : 'p'}" onclick="S.viajes.push({id:id(),fecha:HOY(),km:num(F.km),fleteMonto:flete(num(F.km)),nota:'Viaje con GPS'});guardar();cerrar();render();toast('Viaje guardado')">Guardar como otro viaje</button>
  <button class="btn" onclick="cerrar();render()">No guardar</button>`);
  render();
}
function kmACarga(kid) {
  const k = cargas().find(x => x.id === kid); if (!k) return;
  k.km = num(F.km); k.kmFuente = 'gps'; k.fleteMonto = flete(k.km); guardar(); cerrar(); render(); toast('Km anotados en la carga');
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && VIAJE) { seguirViaje(); setTimeout(revisarViaje, 3000); } });
if (VIAJE) seguirViaje();

const _ini11 = V.inicio;
V.inicio = a => {
  const h = _ini11(a);
  const caja = VIAJE
    ? `<div class="viaje"><span class="pt"></span><div><small>Viaje en curso desde las ${new Date(VIAJE.ini).toTimeString().slice(0, 5)}</small><b id="vKm">${kg(kmViaje()).replace(' kg', ' km')}</b></div><button onclick="preguntarViaje()">Terminar</button></div>`
    : `<button class="btn" style="margin:0 0 14px" onclick="iniciarViaje()">Iniciar viaje con GPS</button>`;
  return h.replace('<button class="recibe"', caja + '<button class="recibe"');
};

// ---------- Km con mapa: búsqueda, toques en el mapa y ruta por calles ----------
function cargarLeaflet() {
  if (window.L) return Promise.resolve();
  return cargarLeaflet.p ||= new Promise((ok, mal) => {
    const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(c);
    const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'; s.onload = ok; s.onerror = () => { cargarLeaflet.p = null; mal(new Error('mapa')); }; document.head.appendChild(s);
  });
}
let MP = null;
async function mapaKm() {
  try { await cargarLeaflet(); } catch { return toast('Sin internet no se puede abrir el mapa'); }
  const d = document.createElement('div'); d.id = 'mapaFr';
  d.innerHTML = `<div class="top"><input id="mpQ" placeholder="Buscar lugar (ej: Coihueco, Vitafood Chillán)" enterkeyhint="search" onkeydown="if(event.key==='Enter')mpBuscar()"><button class="btn s" style="width:auto;padding:0 14px" onclick="mpBuscar()">Buscar</button></div>
  <div class="res" id="mpRes"></div><div id="mapaDiv"></div>
  <div class="pie"><p class="sub" id="mpInfo" style="margin:0 0 8px">Toca el mapa para marcar cada parada en orden: tu casa, los productores y la planta.</p>
  <label class="chk" style="margin:0 0 8px"><input type="checkbox" id="mpVuelta" checked onchange="mpRuta()"> Sumar la vuelta al punto de partida</label>
  <div class="row"><button class="btn s" onclick="mpAqui()">Estoy aquí</button><button class="btn s" onclick="mpDeshacer()">Quitar última</button></div>
  <div class="row" style="margin-top:6px"><button class="btn p s" id="mpOk" onclick="mpUsar()" disabled>Usar estos km</button><button class="btn s" onclick="mpCerrar()">Cancelar</button></div></div>`;
  document.body.appendChild(d);
  const m = L.map('mapaDiv', { zoomControl: false }).setView([-36.6, -71.95], 11);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m);
  MP = { m, pts: [], marks: [], linea: null, km: 0 };
  m.on('click', e => mpAgregar(e.latlng.lat, e.latlng.lng));
  setTimeout(() => m.invalidateSize(), 200);
}
function mpAgregar(la, lo) { MP.pts.push([la, lo]); MP.marks.push(L.marker([la, lo]).addTo(MP.m).bindTooltip(String(MP.pts.length), { permanent: true, direction: 'top' })); mpRuta(); }
function mpDeshacer() { if (!MP.pts.length) return; MP.pts.pop(); MP.m.removeLayer(MP.marks.pop()); mpRuta(); }
function mpAqui() { navigator.geolocation.getCurrentPosition(p => { mpAgregar(p.coords.latitude, p.coords.longitude); MP.m.setView([p.coords.latitude, p.coords.longitude], 13); }, () => toast('No se pudo leer tu ubicación'), { enableHighAccuracy: true, timeout: 15000 }); }
async function mpBuscar() {
  const q = $('#mpQ').value.trim(); if (!q) return;
  $('#mpRes').innerHTML = '<div>Buscando…</div>';
  try {
    const r = await (await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=cl&accept-language=es&q=' + encodeURIComponent(q))).json();
    $('#mpRes').innerHTML = r.map(x => `<div onclick="mpAgregar(${x.lat},${x.lon});MP.m.setView([${x.lat},${x.lon}],13);$('#mpRes').innerHTML=''">${esc(x.display_name)}</div>`).join('') || '<div>No encontré ese lugar. Toca el mapa en su lugar.</div>';
  } catch { $('#mpRes').innerHTML = '<div>Sin conexión para buscar.</div>'; }
}
async function mpRuta() {
  if (MP.linea) { MP.m.removeLayer(MP.linea); MP.linea = null; }
  const P = [...MP.pts]; if ($('#mpVuelta').checked && P.length > 1) P.push(P[0]);
  $('#mpOk').disabled = true;
  if (P.length < 2) { $('#mpInfo').textContent = 'Toca el mapa para marcar cada parada en orden: tu casa, los productores y la planta.'; return; }
  $('#mpInfo').textContent = 'Calculando ruta por calles…';
  try {
    const x = await (await fetch(`https://router.project-osrm.org/route/v1/driving/${P.map(p => p[1] + ',' + p[0]).join(';')}?overview=full&geometries=geojson`)).json();
    const ruta = x.routes[0]; MP.km = Math.round(ruta.distance / 100) / 10;
    MP.linea = L.geoJSON(ruta.geometry, { style: { color: '#C2185B', weight: 5 } }).addTo(MP.m);
    $('#mpInfo').innerHTML = `Ruta por calles: <b>${String(MP.km).replace('.', ',')} km</b> · costo ${clp(flete(MP.km))}`;
  } catch {
    MP.km = Math.round(P.slice(1).reduce((s, p, i) => s + distKm({ la: P[i][0], lo: P[i][1] }, { la: p[0], lo: p[1] }), 0) * 1.3 * 10) / 10;
    $('#mpInfo').innerHTML = `Sin ruta por calles; estimado en línea recta: <b>${String(MP.km).replace('.', ',')} km</b>`;
  }
  $('#mpOk').disabled = false;
}
function mpCerrar() { MP?.m.remove(); MP = null; $('#mapaFr')?.remove(); }
function mpUsar() { const km = MP.km; mpCerrar(); ponerKm(km, 'mapa'); }
function ponerKm(km, fuente) {
  const i = $('#f_km'); if (!i || !F) return;
  F.km = String(km); F.kmFuente = fuente; i.value = String(km);
  i.dispatchEvent(new Event('input')); toast('Km anotados: ' + String(km).replace('.', ','));
}
// Botones de ayuda bajo cada casilla de km
new MutationObserver(() => {
  const i = $('#f_km'); if (!i || i.dataset.ayuda) return; i.dataset.ayuda = 1;
  const u = S.cfg.ultViaje && S.cfg.ultViaje.fecha === HOY() ? S.cfg.ultViaje : null;
  i.insertAdjacentHTML('afterend', `<div class="kmAyuda"><button type="button" class="btn" onclick="mapaKm()">Calcular con mapa</button>${u ? `<button type="button" class="btn" onclick="ponerKm(${u.km},'gps')">GPS de hoy: ${String(u.km).replace('.', ',')} km</button>` : ''}</div>`);
}).observe(document.getElementById('sheetIn'), { childList: true, subtree: true });

// ---------- Venta: la foto de la guía es obligatoria ----------
const _gv11 = guardarVenta;
guardarVenta = function () {
  if (F && !F.guiaPend && !S.ventas.some(x => x.id === F.id) && !(F.fotos || []).some(f => /^Guía/.test(f.tipo))) {
    toast('Falta la foto de la guía. Toca "Guía de despacho" y sácale foto.');
    $('#fotosBox')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
  }
  return _gv11.apply(this, arguments);
};

render();
