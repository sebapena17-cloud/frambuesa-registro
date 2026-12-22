'use strict';
// v14: tara automática en compras, pago según acuerdo con cada productor, fruta que la planta pagó como block y análisis de calidad.

const FRECUENCIAS = ['Al tiro', 'Semanal', 'Cada 15 días', 'Mensual'];
const frecDe = p => (p && p.frecPago) || 'Semanal';
function cuandoPagar(fecha, frec) {
  const d = new Date((fecha || HOY()) + 'T12:00');
  if (frec === 'Al tiro') return fecha;
  if (frec === 'Cada 15 días') { d.setDate(d.getDate() + 15); return d.toISOString().slice(0, 10); }
  if (frec === 'Mensual') { d.setMonth(d.getMonth() + 1); return d.toISOString().slice(0, 10); }
  d.setDate(d.getDate() + 1); // lo del mismo día de pago va al siguiente
  while (d.getDay() !== num(S.cfg.diaPago)) d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

// ---------- Productor: cada cuánto le pagas ----------
const _pp14 = pintarProd;
pintarProd = function (existe, luego) {
  F.frecPago ||= 'Semanal';
  _pp14(existe, luego);
  const lab = [...document.querySelectorAll('#sheetIn label')].find(l => l.textContent === 'Cómo le pagas');
  if (lab) lab.insertAdjacentHTML('beforebegin', `<label>Cada cuánto le pagas</label><div class="seg">${FRECUENCIAS.map(o => `<button type="button" class="${F.frecPago === o ? 'on' : ''}" onclick="F.frecPago='${o}';pintarProd(${existe},${!!luego})">${o}</button>`).join('')}</div>`);
};

// ---------- Compra: sin tara ni peso de cajas; el pago según el acuerdo ----------
const _ec14 = editCompra;
editCompra = function (cid, pidPre, pre) {
  _ec14(cid, pidPre, pre);
  if (!F || !$('#calcC')) return;
  F.tara = num(F.tara) || num(S.cfg.taraBandeja);
  const t = $('#f_tara');
  if (t) { const box = t.closest('.row > div'); if (box) box.style.display = 'none'; else { t.style.display = 'none'; t.previousElementSibling.style.display = 'none'; } }
  pagoSegunAcuerdo();
};
function pagoSegunAcuerdo() {
  if (!F || !$('#f_pagoHoy')) return;
  const p = S.productores.find(x => x.id === F.prodId), frec = frecDe(p), alTiro = frec === 'Al tiro';
  const ph = $('#f_pagoHoy'), medio = ph.nextElementSibling, medioLab = medio && medio.previousElementSibling;
  [ph, ph.previousElementSibling].forEach(e => e && (e.style.display = alTiro ? '' : 'none'));
  if (medio && medio.classList.contains('seg')) medio.style.display = alTiro ? '' : 'none';
  $('#pagoInfo')?.remove();
  if (!alTiro && p) ph.insertAdjacentHTML('beforebegin', `<div class="aviso" id="pagoInfo">A ${esc(p.nombre.split(' ')[0])} le pagas ${frec.toLowerCase()}. Esta compra se paga el ${fec(cuandoPagar(F.fecha, frec))}.</div>`);
  if (!alTiro) F.pagoHoy = '';
}
const _ep14 = elegirProd;
elegirProd = function (pid) { _ep14(pid); pagoSegunAcuerdo(); };
// El peso real de las cajas no se muestra al comprar: está en Más, Peso real de las cajas
const _cc14 = calcC;
calcC = function () {
  _cc14(); const el = $('#calcC'); if (!el) return;
  el.innerHTML = el.innerHTML.replace(/<br>(<small>)?Pesa una caja[\s\S]*?(<\/small>)/, '').replace(/<br>Por el peso real de las cajas:[\s\S]*?<\/b>(\s*<small>[^<]*<\/small>)?/, '');
};

// ---------- Venta: kilos que la planta pagó como block y análisis de calidad ----------
const _ev14 = editVenta;
editVenta = function (vid) {
  _ev14(vid);
  if (!F || !$('#f_kgRec')) return;
  const row = $('#f_kgRec').closest('.row');
  if (F._nuevo && !F.precioJugo && S.cfg.precioBlock) F.precioJugo = S.cfg.precioBlock;
  row.insertAdjacentHTML('afterend', `<div class="row"><div>${inp('kgJugo', 'Kilos pagados como block', { re: 'calcV()', ph: '0' })}</div><div>${inp('precioJugo', 'Precio del block', { re: 'calcV()', ph: S.cfg.precioBlock ? String(S.cfg.precioBlock) : '$ por kilo' })}</div></div>${inp('analisis', 'Análisis de la planta', { t: 'txt', ph: 'Lo que te dijeron: hongos, blanda, % a block... Si te lo pasan en papel, sácale foto abajo' })}`);
  calcV();
};
const _cv14 = calcV;
calcV = function () {
  _cv14(); const el = $('#calcV'); if (!el || !F) return;
  const j = kgJugoV(F);
  if (j) {
    const pierde = Math.round(j * (num(F.precio) - num(F.precioJugo)));
    el.insertAdjacentHTML('afterbegin', `<div class="aviso bad">La planta pagó ${kg(j)} como block${num(F.precioJugo) ? ` a ${clp(num(F.precioJugo))}` : ''}. Dejaste de ganar ${clp(pierde)}.</div>`);
  }
};

// El último precio del block que anotaste queda guardado para la próxima venta
const _gv14 = guardarVenta;
guardarVenta = function () { if (F && num(F.precioJugo)) S.cfg.precioBlock = num(F.precioJugo); return _gv14.apply(this, arguments); };

render();
