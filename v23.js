'use strict';
// v23: recepciones sueltas del mismo día se suman a la carga; ubicación de la empresa en el mapa; Vitafood lista.

// ---------- Recepciones del mismo día que quedaron fuera de la carga ----------
const sueltasDe = k => S.compras.filter(c => c.fecha === k.fecha && c.cargaId !== k.id &&
  (!c.cargaId || !cargas().some(x => x.id === c.cargaId) || cargas().find(x => x.id === c.cargaId).estado === 'cerrada' && comprasDe(cargas().find(x => x.id === c.cargaId)).length < 2));
function sumarSueltas(kid) {
  const k = cargas().find(x => x.id === kid); if (!k) return;
  const L = sueltasDe(k), viejas = new Set(L.map(c => c.cargaId).filter(Boolean));
  L.forEach(c => { c.cargaId = k.id; });
  viejas.forEach(id => { const o = cargas().find(x => x.id === id); if (o && !comprasDe(o).length) { k.fotos = [...(k.fotos || []), ...(o.fotos || [])]; S.cargas = cargas().filter(x => x.id !== id); } });
  const r = resumenCarga(k); k.fleteMonto = flete(k.km);
  r.C.forEach(c => { c.km = ''; c.fleteMonto = r.neto ? Math.round(k.fleteMonto * kgNeto(c) / r.neto) : 0; });
  anotar('Sumó recepciones a la carga', `del ${fec(k.fecha)}: ${txtCarga(r)}`);
  guardar(); render(); toast(L.length === 1 ? 'Recepción sumada' : L.length + ' recepciones sumadas'); cerrarCarga(k.id);
}
const _cc23 = cerrarCarga;
cerrarCarga = function (kid) {
  _cc23(kid);
  const k = cargas().find(x => x.id === kid); if (!k) return;
  if (!F.compId) { const v = S.compradores.find(e => /vita/i.test(e.nombre + ' ' + (e.fantasia || ''))) || (S.compradores.length === 1 ? S.compradores[0] : null); if (v) { F.compId = v.id; const s = $('#f_compId'); if (s) s.value = v.id; } }
  const L = sueltasDe(k); if (!L.length) return;
  $('#sheetIn .card')?.insertAdjacentHTML('beforebegin', `<div class="al" style="margin:10px 0">Hay ${L.length === 1 ? 'una recepción' : L.length + ' recepciones'} del ${fec(k.fecha).slice(0, 5)} fuera de esta carga: <b>${L.map(c => esc(prod(c.prodId).nombre)).join(', ')}</b>.
  <button class="btn p" style="margin-top:8px" onclick="sumarSueltas('${kid}')">Sumarlas a esta carga</button></div>`);
};
// En Inicio, la tarjeta de la carga avisa lo mismo
const _ini23 = V.inicio;
V.inicio = a => { const h = _ini23(a), k = cargaAbierta(); if (!k) return h; const n = sueltasDe(k).length; if (!n) return h;
  return h.replace('<div class="vale2">', () => `<div class="al" style="margin:0 0 10px" onclick="cerrarCarga('${k.id}')">Falta sumar ${n === 1 ? 'una recepción' : n + ' recepciones'} del ${fec(k.fecha).slice(0, 5)} a esta carga. Toca aquí.</div><div class="vale2">`); };

// ---------- Vitafood lista ----------
if (!S.compradores.some(e => /vita/i.test(e.nombre + ' ' + (e.fantasia || '')))) {
  S.compradores.push({ id: id(), nombre: 'Vitafood', fantasia: 'Vitafood', tipo: 'Congeladora / IQF', rut: '', giro: '', dir: '', comuna: 'Chillán', contacto: '', cargo: '', tel: '', correo: '', diasPago: '', sag: '', km: '', precio: '', nota: '' });
  guardar();
}

// ---------- Ubicación de la empresa ----------
const _ec23 = editComp;
editComp = function (cid, luego) {
  _ec23(cid, luego);
  const i = $('#f_comuna'); if (!i) return;
  i.insertAdjacentHTML('afterend', `<label>Ubicación de la planta</label><div class="item" onclick="ubicEmpresa()"><div><div class="t" id="ubicTxt">${F.ubic ? 'Marcada en el mapa' : 'Sin marcar'}</div><div class="d">${F.ubic ? F.ubic.map(x => x.toFixed(5)).join(', ') : 'Tócala para marcarla en el mapa'}</div></div><div class="m">${F.ubic ? 'Cambiar' : 'Marcar'}</div></div>`);
};
let UB = null;
async function ubicEmpresa() {
  UB = structuredClone(F);
  await mapaKm(); if (!MP) return;
  MP.pick = true;
  MP.marks.forEach(m => MP.m.removeLayer(m)); MP.marks = []; MP.pts = [];
  if (MP.linea) { MP.m.removeLayer(MP.linea); MP.linea = null; }
  $('#mpQ').value = [UB.nombre, UB.comuna].filter(Boolean).join(' ');
  $('#mapaFr .pie').innerHTML = `<p class="sub" id="mpInfo" style="margin:0 0 8px">Busca la planta o toca el mapa justo donde está la entrada.</p>
  <div class="row"><button class="btn p s" id="mpOk" onclick="ubicGuardar()" disabled>Guardar ubicación</button><button class="btn s" onclick="mpCerrar()">Cancelar</button></div>`;
  if (UB.ubic) { mpAgregar(UB.ubic[0], UB.ubic[1]); MP.m.setView(UB.ubic, 16); }
}
const _mpa23 = mpAgregar;
mpAgregar = function (la, lo) {
  if (!MP?.pick) return _mpa23(la, lo);
  MP.marks.forEach(m => MP.m.removeLayer(m)); MP.marks = [L.marker([la, lo]).addTo(MP.m)]; MP.pts = [[la, lo]];
  $('#mpOk').disabled = false; $('#mpInfo').textContent = 'Listo. Toca Guardar ubicación.';
};
function ubicGuardar() {
  const p = MP.pts[0]; mpCerrar(); if (!p || !UB) return;
  const e = S.compradores.find(x => x.id === UB.id);
  F = UB; F.ubic = p; if (e) { e.ubic = p; guardar(); }
  editComp(e ? e.id : null); F.ubic = p; toast('Ubicación guardada');
}
// En el mapa de km: botón para agregar la planta de la empresa elegida
const _mk23 = mapaKm;
mapaKm = async function () {
  await _mk23.apply(this, arguments); if (!MP || MP.pick) return;
  const e = F && F.compId && S.compradores.find(x => x.id === F.compId && x.ubic);
  const E = e ? [e] : S.compradores.filter(x => x.ubic);
  const fila = $('#mapaFr .pie .row'); if (!fila || !E.length) return;
  fila.insertAdjacentHTML('afterend', `<div class="row" style="margin-top:6px">${E.slice(0, 2).map(x => `<button class="btn s" onclick="mpAgregar(${x.ubic[0]},${x.ubic[1]})">Planta ${esc(x.fantasia || x.nombre)}</button>`).join('')}</div>`);
};

render();
