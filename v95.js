'use strict';
// v95: de quién eran las cajas en que entregó. La primera compra de un productor siempre es en cajas suyas,
// y esas se le devuelven. Después la app ve si tenía cajas tuyas; si no le alcanzan, pregunta en el cierre.
const NOMDE95 = { el: 'Del productor', mias: 'Mías' };
const dia95 = pid => S.compras.filter(c => c.prodId === pid).map(c => c.fecha).sort()[0];
const primera95 = c => { const p = dia95(c.prodId); return !p || c.fecha <= p || !S.compras.some(x => x.prodId === c.prodId && x.id !== c.id && x.fecha < c.fecha); };
// Cajas TUYAS que tenía el productor justo antes de esta compra, por color. Las suyas van aparte y no se mezclan.
function tenia95(c) {
  const o = Object.fromEntries(COL91().map(t => [t, 0])), q = 'p:' + c.prodId, orden = x => x.fecha + String(num(x.folio)).padStart(8, '0');
  const E = [...S.compras.filter(x => x.id !== c.id && x.prodId === c.prodId && orden(x) < orden(c)).map(x => ({ k: orden(x), x })),
    ...S.cajas.filter(m => m.quien === q && m.fecha <= c.fecha && !m.cierre && tipoC(m.tipo) in o).map(m => ({ k: m.fecha, m }))].sort((a, b) => a.k.localeCompare(b.k));
  E.forEach(({ x, m }) => {
    if (m) { const t = tipoC(m.tipo); o[t] = Math.max(0, o[t] + (m.mov === 'recibi' ? -1 : 1) * num(m.n)); return; }
    if (!(x.cajasDeOk ? x.cajasDe === 'el' : primera95(x))) { const n = trajo95(x); COL91().forEach(t => o[t] = Math.max(0, o[t] - n[t])); }
    const t = tipoC(x.tipoDej || x.tipoCaja); if (t in o) o[t] += num(x.bDejadas);
  });
  return o;
}
const trajo95 = c => { const o = Object.fromEntries(COL91().map(t => [t, num(cxtDe(c)[t])])), d = tipoC(c.tipoDev || c.tipoCaja); if (num(c.bDevueltas) && d in o) o[d] += num(c.bDevueltas); return o; };
// Cajas que entregó y que no calzan con las tuyas que tenía
const sobra95 = c => { const t = tenia95(c), n = trajo95(c); return COL91().map(k => [k, Math.max(0, n[k] - t[k])]).filter(x => x[1] > 0); };
const auto95 = c => primera95(c) ? 'el' : sobra95(c).length ? '' : 'mias';
const de95 = c => c.cajasDeOk ? c.cajasDe : auto95(c);

// ---- En la compra ----
function pintarDe95() {
  const box = $('#cxtBox'); if (!box || !F || !('bandejas' in F)) return;
  let d = $('#de95'); if (!d) { box.insertAdjacentHTML('afterend', '<div id="de95"></div>'); d = $('#de95'); }
  const v = de95(F), hay = suma(Object.values(trajo95(F)), x => x) > 0;
  d.innerHTML = `<label>¿De quién eran las cajas?</label><div class="seg">${Object.entries(NOMDE95).map(([k, l]) => `<button type="button" class="${v === k ? 'on' : ''}" onclick="F.cajasDe='${k}';F.cajasDeOk=true;pintarDe95()">${l}</button>`).join('')}</div>
  <p class="sub" style="margin:6px 0 0">${v === 'el' ? (primera95(F) ? 'Es su primera compra: son suyas y se las devuelves.' : 'Son suyas: se las devuelves.') : v === 'mias' ? 'Son tuyas: no se las devuelves.' : hay ? `No aparece que le hayas dejado ${sobra95(F).map(([c, n]) => nCol94(c, n)).join(' y ')}. Marca de quién eran.` : 'Se marca sola al poner las cajas.'}</p>`;
}
const _ec95 = editCompra;
editCompra = function () { const r = _ec95.apply(this, arguments); pintarDe95(); return r; };
const _cc95 = calcC;
calcC = function () { const r = _cc95.apply(this, arguments); pintarDe95(); return r; };
const _cp95 = cambioProd;
cambioProd = function () { const r = _cp95.apply(this, arguments); if (F && !S.compras.some(c => c.id === F.id)) delete F.cajasDeOk; pintarDe95(); return r; };
const _bc95 = boletaCompra;
boletaCompra = function (c) {
  const v = de95(c); if (!v) return _bc95.apply(this, arguments);
  return _bc95.apply(this, arguments).replace('<div class="bol-sec">Pago</div>', m => filaB('Las cajas eran', v === 'el' ? 'Suyas, se le devuelven' : 'Mías') + m);
};

// ---- En el cierre ----
const dudaDe95 = () => { const D = new Set(dudosas94().map(m => m.quien)); return S.compras.filter(c => !D.has('p:' + c.prodId) && de95(c) !== 'el' && sobra95(c).length).sort((a, b) => a.fecha.localeCompare(b.fecha)); };
function de95Cierre(cid, k) {
  const c = S.compras.find(x => x.id === cid); if (!c) return;
  if (k === 'mias') {
    // Eran tuyas, así que faltó anotar que se las dejaste. No cambia lo que ya contaste en la casa.
    const ts = new Date().toISOString(), con = stockCajas().con;
    sobra95(c).forEach(([t, n]) => { const m = { id: id(), fecha: c.fecha, quien: 'p:' + c.prodId, mov: 'entregue', n: String(n), tipo: t, nota: 'Faltaba anotar que se las dejaste', colOk: true, _creado: ts, _mod: ts }; S.cajas.push(m); if (con && c.fecha <= con.fecha) (con.antesMov = con.antesMov || []).push(m.id); });
  }
  c.cajasDe = k; c.cajasDeOk = true; c._mod = new Date().toISOString();
  anotar('Marcó de quién eran las cajas', `${prod(c.prodId).nombre} ${fec(c.fecha)}: ${NOMDE95[k].toLowerCase()}`); guardar(); render(); hojaCierre();
}
const _hc95 = hojaCierre;
hojaCierre = function () {
  _hc95.apply(this, arguments);
  const h = $('#sheetIn'), L = dudaDe95();
  h.querySelectorAll('.nm94').forEach(b => {
    const p = S.productores.find(x => x.nombre === b.textContent); if (!p) return;
    const f = dia95(p.id), C = S.compras.filter(c => c.prodId === p.id && c.fecha === f), T = COL91().map(t => [t, suma(C, c => trajo95(c)[t])]).filter(x => x[1]);
    if (T.length && C.every(c => de95(c) === 'el')) b.insertAdjacentHTML('afterend', `<p class="sub pr95">Su primera compra, el ${fec(f).slice(0, 5)}, fue en cajas suyas: ${T.map(([t, n]) => nCol94(t, n)).join(' y ')}.</p>`);
  });
  if (L.length) h.querySelector('.sub').insertAdjacentHTML('afterend', `<div class="card rv94"><b>¿De quién eran estas cajas?</b><p class="sub">No aparece que se las hayas dejado tú.</p>
   ${L.map(c => `<div class="rf94"><span>${esc(prod(c.prodId).nombre.trim())}: ${sobra95(c).map(([t, n]) => nCol94(t, n)).join(' y ')}<small>Compra del ${fec(c.fecha)} · vale ${esc(String(c.folio || '—'))}${num(c.bDevueltas) ? ` · ${num(c.bDevueltas)} venían vacías` : ''}</small></span><div class="row"><button class="btn s" onclick="/*94(*/de95Cierre('${c.id}','el')">Suyas</button><button class="btn s" onclick="/*94(*/de95Cierre('${c.id}','mias')">Mías</button></div></div>`).join('')}</div>`);
};
document.head.insertAdjacentHTML('beforeend', '<style>.pr95{margin:0 0 6px}</style>');
render();
