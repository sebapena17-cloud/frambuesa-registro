'use strict';
// v118: al final de Día de pago, cuántos billetes y monedas de cada uno hay que sacar del banco, dibujados.
// Se cuentan sobre por sobre, no del total: así alcanza para armar cada uno exacto.
const SB118 = { modo: 'todo' };
function pagos118() {   // lo que toca pagar ahora o, si está al día, lo que se junta para el próximo pago
  const k = cortePago(), toca = pagosTocan().filter(x => x.monto >= 10), ya = hayAtraso() && toca.length > 0;
  const L = ya ? toca : Object.values(S.compras.filter(c => debeCompra(c) > 1).reduce((o, c) => { (o[c.prodId] ||= { pid: c.prodId, monto: 0 }).monto += debeCompra(c); return o; }, {}));
  const T = L.map(x => ({ pid: x.pid, m: pago76(x.pid, x.monto), p: prod(x.pid) })).filter(x => x.m > 0), efe = T.filter(x => !(x.p.banco || x.p.nCta));
  return { ya, fecha: ya ? HOY() : masDias(k, 7), efe: efe.filter(x => !sobreDe(x.pid)), listos: efe.filter(x => sobreDe(x.pid)).length, tra: suma(T.filter(x => x.p.banco || x.p.nCta), x => x.m) };
}
function sacar118(L, st) {   // st: billetes libres que se usan primero; lo que falte se pide al banco
  const B = {}, mio = st && { ...st, 10: 0, 50: Math.floor(Math.max(0, st[50] || 0) / 2) * 2 }; let usa = 0;
  [...L].sort((a, b) => b.m - a.m).forEach(x => { let r = x.m;
    if (mio) { const d = desglose(r, mio); d.out.forEach(([v, n]) => { const t = Math.min(n, Math.max(0, mio[v] || 0)); mio[v] = (mio[v] || 0) - t; mio.mon = (mio.mon || 0) - (n - t) * v; }); usa += r - d.resto; r = d.resto; }
    desglose(r, null).out.forEach(([v, n]) => B[v] = (B[v] || 0) + n); });
  const out = [...BILL, ...MON].filter(v => B[v]).map(v => [v, B[v]]); return { out, tot: suma(out, x => x[0] * x[1]), usa };
}
function banco118() {
  const D = pagos118(); if (!D.efe.length) return D.listos ? '<h2>Para sacar del banco</h2><p class="sub">Nada. Todos los sobres ya están listos.</p>' : '';
  const st = stockPago(), falta = SB118.modo === 'falta' && st, R = sacar118(D.efe, falta ? st : null), hay = Math.round(saldos().banco - D.tra), dia = fecha99(D.fecha).toLowerCase();
  const fila = ([v, n]) => `<div class="sa118">${plata109(v)}<b>${n}</b><span>${v >= 1000 ? (n > 1 ? 'billetes' : 'billete') : (n > 1 ? 'monedas' : 'moneda')} de ${clp(v)}</span><em>${clp(v * n)}</em></div>`;
  return `<h2>Para sacar del banco</h2><p class="sub">Pago ${D.ya ? 'de hoy' : 'del ' + dia}, ${D.efe.length} ${D.efe.length > 1 ? 'productores' : 'productor'} en efectivo${D.listos ? `. ${D.listos} ya ${D.listos > 1 ? 'tienen' : 'tiene'} su sobre` : ''}.${D.ya ? '' : ' Si compras más antes, esto sube.'}</p>
   ${st ? `<div class="seg">${[['todo', 'Todo'], ['falta', 'Solo lo que me falta']].map(([k, t]) => `<button type="button" class="${(falta ? 'falta' : 'todo') === k ? 'on' : ''}" onclick="SB118.modo='${k}';pinta118()">${t}</button>`).join('')}</div>` : ''}
   <div class="to118"><b>${clp(R.tot)}</b>${falta ? `<span>${R.usa ? `Usando ${clp(R.usa)} que ya tienes` : 'Lo que tienes no te sirve para estos sobres'}</span>` : ''}</div>
   ${R.out.length ? R.out.map(fila).join('') : '<p class="sub">Te alcanza con lo que tienes.</p>'}
   ${R.tot > hay ? `<div class="aviso bad">En el banco tienes ${clp(Math.max(0, hay))}${D.tra ? ' después de las transferencias' : ''}. Faltan ${clp(R.tot - Math.max(0, hay))}.</div>` : ''}
   ${R.out.length ? '<p class="sub">Pídelo en la caja del banco. El cajero automático no da monedas ni billetes chicos.</p>' : ''}`;
}
function pinta118() { const c = $('#ba118'); if (c) c.innerHTML = banco118(); }
const _hd118 = hojaDiaPago;
hojaDiaPago = function () {
  const r = _hd118.apply(this, arguments), s = $('#sheetIn'); if (!s || esSec()) return r;
  // Reemplaza el recuadro anterior, que sumaba todo junto
  const lab = [...s.querySelectorAll('label')].find(l => /^(Billetes para todo el efectivo|Efectivo que falta poner en sobres)$/.test(l.textContent));
  if (lab) { while (lab.nextElementSibling && !lab.nextElementSibling.matches('button')) lab.nextElementSibling.remove(); lab.remove(); }
  const B = [...s.querySelectorAll(':scope > button')], fin = B.reverse().find(b => b.textContent.trim() === 'Cerrar'), h = `<section id="ba118">${banco118()}</section>`;
  fin ? fin.insertAdjacentHTML('beforebegin', h) : s.insertAdjacentHTML('beforeend', h); return r;
};
document.head.insertAdjacentHTML('beforeend', `<style>#ba118{margin:18px 0}#ba118>.sub{margin:0 0 12px}.to118{margin:14px 0 6px}.to118 b{display:block;font-size:38px;line-height:1;letter-spacing:-.03em}.to118 span{display:block;margin-top:5px;color:var(--tx2);font-size:15px}
.sa118{display:grid;grid-template-columns:92px 40px 1fr auto;gap:10px;align-items:center;min-height:64px;border-top:1px solid var(--line)}.sa118 .bl109{width:92px;display:block}.sa118 .mn109{width:44px;display:block;margin:0 auto}.sa118 b{font-size:28px;line-height:1;text-align:right}.sa118 span{font-size:15px;line-height:1.2;color:var(--tx2)}.sa118 em{font-style:normal;font-weight:600;font-size:16px}</style>`);
