'use strict';
// v97: el pago de la semana a la vista en Inicio. Dice cuándo toca y cuánto; el mismo día sube arriba de todo.
const pagoHoy97 = () => cortePago() === HOY() && hayAtraso();
function tarjetaPago97() {
  const dia = DIAS[num(S.cfg.diaPago)].toLowerCase(), k = cortePago(), atraso = hayAtraso(), hoy = pagoHoy97(), sig = masDias(k, 7), d = diasEntre(HOY(), sig);
  // Con la semana al día, muestra lo que se va juntando para el próximo pago
  const L = atraso ? pagosTocan() : Object.values(S.compras.filter(c => debeCompra(c) > 1).reduce((o, c) => { (o[c.prodId] ||= { pid: c.prodId, monto: 0 }).monto += debeCompra(c); return o; }, {})).filter(x => x.monto >= 10);
  const tot = suma(L, x => Math.floor(x.monto / 10) * 10), a = f => fec(f).slice(0, 5), ini = atraso ? [masDias(k, -7), ...L.map(x => x.desde)].sort()[0] : k, fin = masDias(k, atraso ? -1 : 6);
  if (!L.length && k !== HOY()) return '';
  return `<button type="button" class="cj93 pg97 ${hoy ? 'hoy' : ''}" onclick="hojaDiaPago()"><span class="cj93-h"><b>${hoy ? 'Hoy es día de pago' : atraso ? 'Falta pagar la semana pasada' : `Pagas el ${dia} ${a(sig)}`}</b><span>${atraso ? '' : d === 1 ? 'mañana ' : `en ${d} días `}›</span></span>
   <span class="pg97-m">${L.length ? clp(tot) : 'Semana pagada'}</span><span class="cj93-p">${L.length ? (L.length === 1 ? 'A ' + esc(prod(L[0].pid).nombre.trim()) : 'A ' + L.length + ' productores') + '. ' : ''}${L.length ? 'Cuenta' : 'Ahora cuenta'} del ${a(ini)} al ${a(fin)}.</span></button>`;
}
const _ai97 = armarInicio;
armarInicio = function () {
  _ai97.apply(this, arguments);
  const main = document.querySelector('#app main'), c = main?.querySelector('.cj93'); if (!c || main.querySelector('.pg97')) return;
  c.insertAdjacentHTML(pagoHoy97() ? 'beforebegin' : 'afterend', tarjetaPago97());
};
document.head.insertAdjacentHTML('beforeend', `<style>
.pg97-m{display:block;font-size:26px;font-weight:700;letter-spacing:-.02em;margin-top:4px}
.pg97.hoy{background:var(--ac);color:#fff}.pg97.hoy .cj93-h span,.pg97.hoy .cj93-p{color:rgba(255,255,255,.88)}
</style>`);
// Día de pago: qué semana se está pagando, y lo de hoy que queda para el próximo
const _hd97 = hojaDiaPago;
hojaDiaPago = function () {
  const r = _hd97.apply(this, arguments), k = cortePago(), a = f => fec(f).slice(0, 5), h = $('#sheetIn'), p = h?.querySelector('.sub'); if (!p) return r;
  const at = hayAtraso(), nuevo = at || k === HOY() ? suma(S.compras.filter(c => c.fecha >= k && esSemanal(c) && debeCompra(c) > 1), debeCompra) : 0, ini = at || k === HOY() ? masDias(k, -7) : k;
  p.textContent = `Semana del ${a(ini)} al ${a(masDias(ini, 6))}.${nuevo >= 10 ? ` Lo que te entregaron desde el ${a(k)}, ${clp(nuevo)}, va al pago del ${a(masDias(k, 7))}.` : ''}`;
  return r;
};
// "¿Te alcanza?" se mide contra lo que toca pagar, no contra lo de la semana nueva
const _fn97 = finanzas;
finanzas = function () { const r = _fn97.apply(this, arguments), d = r.totPagar - suma(pagosTocan(), x => x.monto); if (d > 0) { r.alcanza += d; r.conCobros += d; } return r; };
render();
