'use strict';
// v22: la fecha de la carga sigue a sus recepciones, y juntar dos cargas en una.

function fechaCargas() {
  let cambio = false;
  cargas().forEach(k => {
    const f = comprasDe(k).map(c => c.fecha).filter(Boolean).sort()[0];
    if (f && f !== k.fecha) { k.fecha = f; cambio = true; }
  });
  return cambio;
}
if (fechaCargas()) guardar();
const _gc22 = guardarCompra;
guardarCompra = function () { const r = _gc22.apply(this, arguments); if (fechaCargas()) { guardar(); render(); } return r; };

function juntarCargas(deId, aId) {
  const de = cargas().find(k => k.id === deId), a = cargas().find(k => k.id === aId); if (!de || !a) return;
  S.compras.forEach(c => { if (c.cargaId === de.id) c.cargaId = a.id; });
  S.ventas.forEach(v => { if (v.cargaId === de.id) v.cargaId = a.id; });
  a.fotos = [...(a.fotos || []), ...(de.fotos || [])];
  a.km = (num(a.km) + num(de.km)) || '';
  a.nota = [a.nota, de.nota].filter(Boolean).join(' · ');
  if (num(de.kgEntregar)) a.kgEntregar = num(a.kgEntregar) + num(de.kgEntregar);
  if (!a.compId) a.compId = de.compId;
  if (de.estado === 'abierta' || a.estado === 'abierta') a.estado = 'abierta';
  S.cargas = cargas().filter(k => k.id !== de.id);
  fechaCargas();
  const r = resumenCarga(a); a.fleteMonto = flete(a.km);
  r.C.forEach(c => { c.km = ''; c.fleteMonto = r.neto ? Math.round(a.fleteMonto * kgNeto(c) / r.neto) : 0; });
  anotar('Juntó cargas', `en la del ${fec(a.fecha)}: ${txtCarga(r)}`);
  guardar(); render(); toast('Cargas juntadas'); cerrarCarga(a.id);
}
function elegirJuntar(kid) {
  const k = cargas().find(x => x.id === kid), otras = cargas().filter(x => x.id !== kid).sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 12);
  if (!otras.length) return toast('No hay otra carga para juntar');
  hoja(`<h3>Juntar con otra carga</h3><p class="sub">Elige la carga con la que va junta. Las recepciones, fotos y km quedan en una sola.</p>
  ${otras.map(o => `<div class="item" onclick="if(confirm('¿Juntar estas dos cargas en una sola?'))juntarCargas('${kid}','${o.id}')"><div><div class="t">Carga del ${fec(o.fecha)}${o.estado === 'abierta' ? ' <span class="tag">Abierta</span>' : ''}</div><div class="d">${txtCarga(resumenCarga(o))}</div></div><div class="m">›</div></div>`).join('')}
  <button class="btn" onclick="cerrarCarga('${kid}')">Volver</button>`);
}
const _cc22 = cerrarCarga;
cerrarCarga = function (kid) {
  _cc22(kid);
  if (cargas().length > 1) $('#sheetIn .btn.p')?.insertAdjacentHTML('beforebegin', `<button class="btn" style="margin-top:12px" onclick="elegirJuntar('${kid}')">Juntar con otra carga</button>`);
};

render();
