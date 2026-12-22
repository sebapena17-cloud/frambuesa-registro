'use strict';
// v97: el pago de la semana a la vista en Inicio. Dice cuándo toca y cuánto; el mismo día sube arriba de todo.
function tarjetaPago97() {
  const L = finanzas().pagar, tot = suma(L, x => x.monto), dia = DIAS[num(S.cfg.diaPago)].toLowerCase(), pp = proximoPago(), hoy = pp === HOY();
  if (!L.length && !hoy) return '';
  const falta = hoy ? '' : diasEntre(HOY(), pp) === 1 ? 'mañana' : `en ${diasEntre(HOY(), pp)} días`;
  return `<button type="button" class="cj93 pg97 ${hoy && L.length ? 'hoy' : ''}" onclick="hojaDiaPago()"><span class="cj93-h"><b>${hoy ? 'Hoy es día de pago' : `Pagas el ${dia} ${fec(pp).slice(0, 5)}`}</b><span>${falta} ›</span></span>
   <span class="pg97-m">${L.length ? clp(tot) : 'Todo pagado'}</span>${L.length ? `<span class="cj93-p">${L.length === 1 ? 'A ' + esc(prod(L[0].pid).nombre.trim()) : 'A ' + L.length + ' productores'}. Se paga todos los ${dia === 'sábado' || dia === 'domingo' ? dia + 's' : dia}.</span>` : ''}</button>`;
}
const _ai97 = armarInicio;
armarInicio = function () {
  _ai97.apply(this, arguments);
  const main = document.querySelector('#app main'), c = main?.querySelector('.cj93'); if (!c || main.querySelector('.pg97')) return;
  c.insertAdjacentHTML(proximoPago() === HOY() ? 'beforebegin' : 'afterend', tarjetaPago97());
};
document.head.insertAdjacentHTML('beforeend', `<style>
.pg97-m{display:block;font-size:26px;font-weight:700;letter-spacing:-.02em;margin-top:4px}
.pg97.hoy{background:var(--ac);color:#fff}.pg97.hoy .cj93-h span,.pg97.hoy .cj93-p{color:rgba(255,255,255,.88)}
</style>`);
render();
