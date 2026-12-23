'use strict';
// v110: (1) El vale sale en decenas de pesos, igual a lo que se paga, y lo dice. (2) En "¿Cuánto me quedó?", lo que deja cada productor por kilo.
const _ec110 = editCompra;
editCompra = function () { const r = _ec110.apply(this, arguments); if (F && F._nuevo && 'bandejas' in F && !('r10' in F)) { F.r10 = true; if ($('#calcC')) calcC(); }
  const d = $('#v6'); if (d && F?.r10 && !$('#r10n')) d.insertAdjacentHTML('afterend', '<div class="d" id="r10n">Total sin pesos sueltos, en decenas</div>'); return r; };

// Lo que paga la planta por esos kilos menos lo que se le pagó a cada uno
function deja110(ff) {
  const A = {};
  S.ventas.filter(v => ff(v.fecha)).forEach(v => { const L = Object.entries(v.lotes || {}).map(([i, k]) => [S.compras.find(c => c.id === i), num(k)]).filter(x => x[0] && x[1]), kt = suma(L, x => x[1]); if (!kt) return;
    const neto = totalVenta(v); L.forEach(([c, k]) => { const a = A[c.prodId] ||= { pid: c.prodId, kg: 0, pago: 0, planta: 0 }; a.kg += k; a.pago += totalCompra(c) * (kgNeto(c) ? k / kgNeto(c) : 0); a.planta += neto * k / kt; }); });
  return Object.values(A).map(a => ({ ...a, dif: a.planta - a.pago, x: (a.planta - a.pago) / a.kg })).sort((p, q) => q.kg - p.kg);
}
const _mq110 = V.m_quedo;
V.m_quedo = function () {
  const h = _mq110.apply(this, arguments); if (esSec()) return h;
  const L = deja110(filtro80(PER84.p)[0]); if (!L.length) return h;
  const kt = suma(L, a => a.kg), x = suma(L, a => a.dif) / kt, mx = Math.max(...L.map(a => Math.abs(a.x)), 1);
  const card = `<div class="card c84 dj110"><b class="t98">Cuánto te deja cada productor</b><p class="sub">Por kilo, antes de gastos. En promedio <b>${clp(Math.round(x))}</b>. El % es su parte de tu fruta.</p>
   ${L.map(a => `<div class="dj"><span><b>${esc(prod(a.pid).nombre.trim())}</b><small>${kg(a.kg)}, ${Math.round(a.kg / kt * 100)}%</small></span><i><u class="${a.x < 0 ? 'mal' : ''}" style="width:${Math.max(3, Math.abs(a.x) / mx * 100)}%"></u></i><em>${clp(Math.round(a.x))}</em></div>`).join('')}</div>`;
  const i = h.indexOf('<div class="card c84"><div class="h84">'); return i < 0 ? h.replace('</main>', card + '</main>') : h.slice(0, i) + card + h.slice(i);
};
document.head.insertAdjacentHTML('beforeend', `<style>#r10n{font-size:15px;white-space:normal;opacity:.85;padding-top:2px}.dj110 .sub{margin:2px 0 10px}.dj{display:grid;grid-template-columns:1fr 92px 58px;gap:10px;align-items:center;min-height:54px;border-top:1px solid var(--line)}.dj b{display:block;font-size:17px;line-height:1.15}.dj small{font-size:14px;color:var(--tx2)}.dj i{display:block;height:10px;border-radius:5px;background:color-mix(in srgb,var(--tx) 10%,transparent);overflow:hidden}.dj u{display:block;height:100%;border-radius:5px;background:var(--ok)}.dj u.mal{background:var(--bad)}.dj em{font-style:normal;font-weight:700;font-size:18px;text-align:right}</style>`);
