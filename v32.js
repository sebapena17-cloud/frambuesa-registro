'use strict';
// v32: la venta toma sola los km de la carga de sus lotes (y calcula la ruta si la carga aún no los tiene).

function cargaDeLotes() {
  const ks = [...new Set(Object.keys(F.lotes || {}).map(cid => (S.compras.find(c => c.id === cid) || {}).cargaId).filter(Boolean))];
  return ks.map(id => cargas().find(k => k.id === id)).filter(Boolean)[0] || null;
}
async function kmDeCarga() {
  if (!F || !$('#sheetIn')) return;
  if (!F.cargaId) { const k = cargaDeLotes(); if (!k) return; F.cargaId = k.id; }
  const k = cargas().find(x => x.id === F.cargaId), lk = [...document.querySelectorAll('#sheetIn label')].find(l => /^Km ida y vuelta/.test(l.textContent));
  if (!k || !lk) return;
  const i = $('#f_km'); F.km = ''; if (i) i.value = '';
  if (!$('#kmCarga')) {
    const comb = [...document.querySelectorAll('#sheetIn label')].find(l => l.textContent === '¿Quién pone el combustible?');
    [comb, comb?.nextElementSibling, comb?.nextElementSibling?.nextElementSibling].filter(e => e && e.id !== 'calcV' && e.id !== 'fotosBox').forEach(e => e.style.display = 'none');
    const col = lk.parentElement, row = col.closest('.row');
    if (row && col !== row) { col.style.display = 'none'; row.style.display = 'block'; } else [lk, i, i?.nextElementSibling].forEach(e => e && (e.style.display = 'none'));
    (row || lk).insertAdjacentHTML('afterend', `<div class="calc" id="kmCarga"></div>`);
  }
  const box = $('#kmCarga'), pinta = () => { box.innerHTML = `Km de la carga del ${fec(k.fecha).slice(0, 5)}: <b>${kmTxt(num(k.km))}</b> · <b>${clp(num(k.fleteMonto) || flete(k.km))}</b> de combustible. Ya están contados en la carga, no se cobran dos veces.`; };
  if (num(k.km)) { pinta(); calcV(); return; }
  // La carga aún no tiene km: calcular la ruta con la planta de esta venta
  box.textContent = 'Calculando los km del recorrido…';
  const { P, N, K, falta } = puntosCarga(k, F.compId || k.compId);
  if (P.length < 3) { box.innerHTML = `Para sacar los km solos falta marcar: <b>${falta.map(esc).join(', ')}</b>.`; return; }
  const r = await rutaKm(P), tot = Math.round(r.tramos.reduce((s, t, j) => s + (kmFijo(K[j], K[j + 1]) ?? t), 0) * 10) / 10;
  if (!F || F.cargaId !== k.id || !$('#kmCarga')) return;
  k.km = tot; k.kmFuente = 'auto'; if (!k.compId && F.compId) k.compId = F.compId; guardar();
  pinta(); box.insertAdjacentHTML('beforeend', `<div class="sub" style="margin-top:4px">${N.map(esc).join(' → ')}</div>`); calcV();
}
const _ml32 = marcarLote;
marcarLote = function () { const r = _ml32.apply(this, arguments); if (F && !F._carga) kmDeCarga(); return r; };
const _ev32 = editVenta;
editVenta = function () { const r = _ev32.apply(this, arguments); kmDeCarga(); return r; };

render();
