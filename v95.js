'use strict';
// v95: de quién eran las cajas en que entregó. La primera compra de un productor siempre es en cajas suyas,
// y esas se le devuelven. Desde la segunda, son siempre de Sebastián, salvo que él marque lo contrario.
const NOMDE95 = { el: 'Del productor', mias: 'Mías' };
const dia95 = pid => S.compras.filter(c => c.prodId === pid).map(c => c.fecha).sort()[0];
const primera95 = c => { const p = dia95(c.prodId); return !p || c.fecha <= p || !S.compras.some(x => x.prodId === c.prodId && x.id !== c.id && x.fecha < c.fecha); };
// Cajas TUYAS que tenía el productor justo antes de esta compra, por color. Las suyas van aparte y no se mezclan.
// Descuenta por color; lo que falte de un color sale del otro (él las usó igual, solo cambia el color)
const usa95 = (o, n) => { const s = []; COL91().forEach(t => { const x = Math.min(o[t], n[t] || 0); o[t] -= x; s.push([t, (n[t] || 0) - x]); }); return s.filter(x => x[1] > 0).map(([t, r]) => { let q = r; const de = []; COL91().forEach(k => { const x = Math.min(o[k], q); if (x) { o[k] -= x; q -= x; de.push([k, x]); } }); return [t, r, de]; }); };
function tenia95(c) {
  const o = Object.fromEntries(COL91().map(t => [t, 0])), q = 'p:' + c.prodId, orden = x => x.fecha + String(num(x.folio)).padStart(8, '0');
  const E = [...S.compras.filter(x => x.id !== c.id && x.prodId === c.prodId && orden(x) < orden(c)).map(x => ({ k: orden(x), x })),
    ...S.cajas.filter(m => m.quien === q && m.fecha <= c.fecha && !m.cierre && tipoC(m.tipo) in o).map(m => ({ k: m.fecha, m }))].sort((a, b) => a.k.localeCompare(b.k));
  E.forEach(({ x, m }) => {
    if (m) { const t = tipoC(m.tipo); o[t] = Math.max(0, o[t] + (m.mov === 'recibi' ? -1 : 1) * num(m.n)); return; }
    if (de95(x) !== 'el') usa95(o, trajo95(x));
    const t = tipoC(x.tipoDej || x.tipoCaja); if (t in o) o[t] += num(x.bDejadas);
  });
  return o;
}
const trajo95 = c => { const o = Object.fromEntries(COL91().map(t => [t, num(cxtDe(c)[t])])), d = tipoC(c.tipoDev || c.tipoCaja); if (num(c.bDevueltas) && d in o) o[d] += num(c.bDevueltas); return o; };
// Cajas que entregó y que no calzan con las tuyas que tenía
const sobra95 = c => { const t = tenia95(c), n = trajo95(c); return COL91().map(k => [k, Math.max(0, n[k] - t[k])]).filter(x => x[1] > 0); };
const auto95 = c => primera95(c) ? 'el' : 'mias';
// Desde el 22-12 una compra que no es la primera es siempre en cajas de Sebastián, aunque haya quedado marcada "Del productor" sin querer.
// La excepción se confirma aparte (deProd). Lo que él marcó antes de esa fecha se respeta.
const de95 = c => !primera95(c) && c.fecha >= '2026-12-22' ? (c.deProd ? 'el' : 'mias') : c.cajasDeOk ? c.cajasDe : auto95(c);
function cambiaDe95() {
  if (!F.deProd && !confirm('¿Estas cajas eran del productor y no tuyas? Se las vas a tener que devolver, y no se descuentan de las tuyas que él tiene.')) return;
  F.deProd = !F.deProd; pintarDe95();
}

// ---- En la compra ----
function pintarDe95() {
  const box = $('#cxtBox'); if (!box || !F || !('bandejas' in F)) return;
  let d = $('#de95'); if (!d) { box.insertAdjacentHTML('afterend', '<div id="de95"></div>'); d = $('#de95'); }
  const v = de95(F);
  if (!primera95(F) && F.fecha >= '2026-12-22') { d.innerHTML = `<p class="sub" style="margin:8px 0 0">${v === 'el' ? 'Cajas del productor: se las devuelves.' : 'Cajas tuyas: se descuentan de las que él tiene.'} <button type="button" class="lk95" onclick="cambiaDe95()">${v === 'el' ? 'Eran mías' : 'Eran del productor'}</button></p>`; return; }
  d.innerHTML = `<label>¿De quién eran las cajas?</label><div class="seg">${Object.entries(NOMDE95).map(([k, l]) => `<button type="button" class="${v === k ? 'on' : ''}" onclick="F.cajasDe='${k}';F.cajasDeOk=true;pintarDe95()">${l}</button>`).join('')}</div>
  <p class="sub" style="margin:6px 0 0">${v === 'el' ? (primera95(F) ? 'Es su primera compra: son suyas y se las devuelves.' : 'Son suyas: se las devuelves.') : 'Son tuyas: no se las devuelves.'}</p>`;
}
const _ec95 = editCompra;
editCompra = function () { const r = _ec95.apply(this, arguments); pintarDe95(); return r; };
const _cc95 = calcC;
calcC = function () { const r = _cc95.apply(this, arguments); pintarDe95(); return r; };
const _cp95 = cambioProd;
cambioProd = function () { const r = _cp95.apply(this, arguments); if (F && !S.compras.some(c => c.id === F.id)) { delete F.cajasDeOk; delete F.deProd; } pintarDe95(); return r; };
const _bc95 = boletaCompra;
boletaCompra = function (c) {
  const v = de95(c); if (!v) return _bc95.apply(this, arguments);
  return _bc95.apply(this, arguments).replace('<div class="bol-sec">Pago</div>', m => filaB('Las cajas eran', v === 'el' ? 'Suyas, se le devuelven' : 'Mías') + m);
};

// ---- En el cierre ----
// Si entregó en cajas tuyas y no alcanzan las anotadas, es que faltó anotar que se las dejaste: no quedan como deuda tuya.
// Es solo para la cuenta con el productor; no cambia las que contaste en la casa.
const falto95 = c => {
  if (de95(c) !== 'mias') return [];
  const o = {}; usa95(tenia95(c), trajo95(c)).forEach(([t, n, de]) => { o[t] = (o[t] || 0) + n; de.forEach(([k, x]) => o[k] = (o[k] || 0) - x); });
  return Object.entries(o).filter(x => x[1]);
};
const _mc95 = movsCajas;
movsCajas = function () {
  const L = _mc95.apply(this, arguments);
  S.compras.filter(c => de95(c) === 'mias').forEach(c => usa95(tenia95(c), trajo95(c)).forEach(([t, n, de]) => {
    const m = (tipo, k, tx) => L.push({ f: c.fecha, q: 'p:' + c.prodId, tipo, n: k, t: tx, ref: `editCompra('${c.id}')` });
    m(t, n, `Eran tuyas: ${n} anotadas en otro color o sin anotar`); de.forEach(([k, x]) => m(k, -x, `Se descuentan de las ${plural91(k)} que tenía`));
  }));
  return L.sort((a, b) => b.f.localeCompare(a.f));
};
// Con las cajas contadas por ti, este aviso calculado ya no aporta
const _al95 = alertas;
alertas = function () { const a = _al95.apply(this, arguments); return stockCajas().n === null ? a : a.filter(x => !/^Según los registros tienes/.test(x[1])); };
const _hc95 = hojaCierre;
hojaCierre = function () {
  _hc95.apply(this, arguments);
  const h = $('#sheetIn');
  h.querySelectorAll('.nm94').forEach(b => {
    const p = S.productores.find(x => x.nombre === b.textContent); if (!p) return;
    const f = dia95(p.id), C = S.compras.filter(c => c.prodId === p.id && c.fecha === f), T = COL91().map(t => [t, suma(C, c => trajo95(c)[t])]).filter(x => x[1]);
    if (T.length && C.every(c => de95(c) === 'el')) b.insertAdjacentHTML('afterend', `<p class="sub pr95">Su primera compra, el ${fec(f).slice(0, 5)}, fue en cajas suyas: ${T.map(([t, n]) => nCol94(t, n)).join(' y ')}.</p>`);
  });
};
document.head.insertAdjacentHTML('beforeend', '<style>.pr95{margin:0 0 6px}</style>');
render();
