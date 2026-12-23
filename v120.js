'use strict';
// v120: (1) todo vale que no se ha pagado queda en decenas, también los anotados antes del redondeo. Lo ya pagado no se toca.
// (2) Planilla Excel de un solo día.
function decenas120() {
  if (esSec()) return 0; const L = S.compras.filter(c => !c.r10 && !(c.pagos || []).length && !(c.descPlanta || []).length && totalCompra(c) % 10); if (!L.length) return 0;
  L.forEach(c => { c.r10 = true; c._mod = new Date().toISOString(); }); guardar(); return L.length;
}
const _ai120 = armarInicio; armarInicio = function () { const n = decenas120(), r = _ai120.apply(this, arguments); if (n) setTimeout(render, 0); return r; };
const _hx120 = hojaExcel106; hojaExcel106 = function () {
  const r = _hx120.apply(this, arguments), g = $('#sheetIn .dos106'); if (!g) return r;
  const K = {}; S.compras.filter(enTemporada).forEach(c => K[c.fecha] = (K[c.fecha] || 0) + kgNeto(c)); const D = Object.keys(K).sort().reverse(); if (!D.length) return r;
  g.insertAdjacentHTML('beforebegin', '<h2>Varios días</h2>');
  g.insertAdjacentHTML('afterend', `<h2>Un solo día</h2><div class="di120">${D.slice(0, 8).map(f => `<button type="button" onclick="bajarExcel106('${f}..${f}')"><b>${fecha99(f)}</b><small>${kg98(K[f])}</small></button>`).join('')}</div>${D.length > 8 ? `<label for="ot120">Otro día</label><input id="ot120" type="date" min="${D[D.length - 1]}" max="${D[0]}" onchange="this.value&&bajarExcel106(this.value+'..'+this.value)">` : ''}`); return r;
};
const _ex120 = excel106; excel106 = function (p) { const x = _ex120.apply(this, arguments), m = /^(\d{4}-\d\d-\d\d)\.\.\1$/.exec(p || ''); if (x && m) x.nombre = x.nombre.replace(/\S+ al \S+\.xlsx$/, `${fec(m[1])}.xlsx`); return x; };
document.head.insertAdjacentHTML('beforeend', `<style>.di120{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}.di120 button{min-height:62px;padding:10px 14px;border:0;border-radius:16px;background:color-mix(in srgb,var(--tx) 8%,transparent);color:var(--tx);font:inherit;text-align:left;cursor:pointer}.di120 button:active{transform:scale(.97)}.di120 b{display:block;font-size:16px;line-height:1.2}.di120 small{display:block;margin-top:3px;font-size:14px;color:var(--tx2)}</style>`);
render();
