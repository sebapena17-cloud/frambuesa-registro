'use strict';
// v17: mapa satelital (como Google Maps), buscar por coordenadas o link de Google Maps, y tu casa como punto de partida.

document.head.insertAdjacentHTML('beforeend', `<style>
#mpCapa{position:absolute;right:12px;top:12px;z-index:500;border:0;border-radius:12px;background:#fff;box-shadow:0 2px 8px #0003;padding:9px 14px;font:600 14px -apple-system,system-ui;color:#111}
#mapaDiv{position:relative}
</style>`);

// Lee coordenadas en cualquier forma: "(-36.64, -71.82)", "-36.64 -71.82" o un link de Google Maps
function leerCoords(t) {
  t = String(t || '');
  const pats = [/@(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/, /[?&](?:q|ll|query|destination)=(-?\d{1,2}\.\d+)(?:,|%2C)\s*(-?\d{1,3}\.\d+)/i, /!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/, /(-?\d{1,2}\.\d{3,})\s*[,; ]\s*(-?\d{1,3}\.\d{3,})/];
  for (const p of pats) { const m = t.match(p); if (m) { const la = +m[1], lo = +m[2]; if (Math.abs(la) <= 90 && Math.abs(lo) <= 180) return [la, lo]; } }
  return null;
}

const _mapa17 = mapaKm;
mapaKm = async function () {
  await _mapa17.apply(this, arguments);
  if (!MP) return;
  const m = MP.m;
  m.eachLayer(l => { if (l instanceof L.TileLayer) m.removeLayer(l); });
  const sat = L.layerGroup([
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Imágenes © Esri' }),
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 }),
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 })
  ]);
  const calles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' });
  MP.capas = { sat, calles }; MP.capa = 'sat'; sat.addTo(m);
  $('#mapaDiv').insertAdjacentHTML('beforeend', `<button id="mpCapa" onclick="mpCambiarCapa()">Mapa</button>`);
  L.DomEvent.disableClickPropagation($('#mpCapa'));
  $('#mpQ').placeholder = 'Lugar, coordenadas o link de Google Maps';
  // Tu casa: punto de partida guardado
  const fila = $('#mapaFr .pie .row');
  if (fila) fila.insertAdjacentHTML('beforeend', `<button class="btn s" onclick="mpCasa()">${S.cfg.casa ? 'Mi casa' : 'Guardar mi casa'}</button>`);
  if (S.cfg.casa) { mpAgregar(S.cfg.casa[0], S.cfg.casa[1]); m.setView(S.cfg.casa, 14); }
};
function mpCambiarCapa() {
  const m = MP.m, { sat, calles } = MP.capas;
  if (MP.capa === 'sat') { m.removeLayer(sat); calles.addTo(m); MP.capa = 'calles'; $('#mpCapa').textContent = 'Satélite'; }
  else { m.removeLayer(calles); sat.addTo(m); MP.capa = 'sat'; $('#mpCapa').textContent = 'Mapa'; }
}
function mpCasa() {
  if (S.cfg.casa) { mpAgregar(S.cfg.casa[0], S.cfg.casa[1]); MP.m.setView(S.cfg.casa, 14); return; }
  const p = MP.pts[MP.pts.length - 1];
  if (!p) return toast('Primero marca tu casa en el mapa, o toca Estoy aquí estando en tu casa');
  S.cfg.casa = p; guardar(); toast('Casa guardada. Desde ahora el mapa parte desde ahí.');
}
const _buscar17 = mpBuscar;
mpBuscar = async function () {
  const q = $('#mpQ').value.trim(), c = leerCoords(q);
  if (c) { mpAgregar(c[0], c[1]); MP.m.setView(c, 16); $('#mpRes').innerHTML = ''; $('#mpQ').value = ''; return toast('Punto agregado'); }
  if (/goo\.gl|maps\.app/i.test(q)) { $('#mpRes').innerHTML = '<div>Ese link corto no trae las coordenadas. En Google Maps mantén apretado el punto, copia los números que aparecen arriba y pégalos aquí.</div>'; return; }
  return _buscar17.apply(this, arguments);
};

render();
