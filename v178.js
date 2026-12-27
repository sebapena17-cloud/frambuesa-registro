'use strict';
// v178: cada pantalla ordenada por lo que se necesita primero. En Inicio: lo que hay que hacer hoy, mañana, la semana, las cajas, el negocio y al final lo de leer.
// Nada se saca: solo cambia de lugar. Lo que no está en la lista queda al final de su pantalla.
const falta178 = () => orden176().filter(k => ventaK132(k) && !real132(k) && !ojo132(k) && k.fecha >= masDias(HOY(), -14));
function tarjeta178() {   // el resultado de la planta no apura: una línea, abajo
  const L = falta178(); if (!L.length) return ''; return `<button type="button" class="cj93 fa178" onclick="hojaAn176('${L[0].id}')"><span class="cj93-h"><b>Análisis por pedir</b><span>${L.length === 1 ? '1 carga' : L.length + ' cargas'} ›</span></span><span class="cj93-p">Sin apuro. Cuando te lo den, lo anotas aquí.</span></button>`;
}
// [grupo, prueba]. El primero que calza manda
const INICIO178 = [
  ['', e => e.matches('.ti112.no') && e.closest('main').querySelector('.cg174') === null], ['', '.cg174'], ['', '.pg97.hoy'], ['', e => e.matches('.pg97') && /^Falta pagar/.test(e.innerText.trim())], ['', '.ti112.no'],
  ['', '.ca135'], ['', '.fm132'], ['', '.av177'], ['', '.fh175'],
  ['Mañana', '.ti112'], ['Mañana', '.s129'], ['Mañana', '.t111'],
  ['Esta semana', '.oc169'], ['Esta semana', '.pg97'], ['Esta semana', '.av93'], ['Esta semana', '.tc137'], ['Esta semana', '.fa178'],
  ['Cajas', 'button.cj93'], ['Cajas', '.pr98'], ['Cajas', '.ta171'], ['Cajas', '.pl113'],
  ['Cómo va el negocio', '.libro'], ['Cómo va el negocio', '.ga133'], ['Cómo va el negocio', '.sm98'], ['Cómo va el negocio', '.pr116'], ['Cómo va el negocio', '.pe135'], ['Cómo va el negocio', '.eq134'],
  ['Para saber', '.ds140'], ['Para saber', '.dia-mini'], ['Para saber', '*']];
const calza178 = (e, p) => typeof p === 'function' ? p(e) : e.matches(p);
function pone178(m, L) { if (L.length && L.some((e, i) => m.children[i] !== e)) L.forEach(e => m.append(e)); }   // solo mueve si algo está fuera de lugar
function inicio178(m) {
  if (!m.querySelector('.fa178')) m.insertAdjacentHTML('beforeend', tarjeta178());
  m.querySelectorAll('h2.sec').forEach(h => { if (/^Cómo va el negocio/.test(h.textContent.trim())) h.remove(); });
  const H = {}, E = [...m.children].filter(e => { if (e.matches('.g178')) { H[e.textContent] = e; return false; } return true; });
  const R = E.map((e, i) => ({ e, i, n: INICIO178.findIndex(x => calza178(e, x[1])) })).sort((a, b) => a.n - b.n || a.i - b.i), L = []; let g = '';
  R.forEach(({ e, n }) => { const t = INICIO178[n][0]; if (t !== g && t) { let h = H[t]; if (!h) { h = document.createElement('h2'); h.className = 'g178'; h.textContent = t; } delete H[t]; L.push(h); } g = t; L.push(e); }); Object.values(H).forEach(h => h.remove());
  pone178(m, L);
}
function lista178(m, P, resto) {   // P: orden de arriba; lo demás conserva su orden, en el lugar de resto
  const n = e => { const i = P.findIndex(p => calza178(e, p)); return i < 0 ? resto : i; }; pone178(m, [...m.children].map((e, i) => ({ e, i, n: n(e) })).sort((a, b) => a.n - b.n || a.i - b.i).map(x => x.e));
}
function caja178(m) {   // cada título se mueve con lo que tiene debajo
  const B = []; [...m.children].forEach(e => { if (e.matches('.sec75')) B.push({ t: e.textContent.trim(), L: [e] }); else if (B.length && B[B.length - 1].t) B[B.length - 1].L.push(e); else B.push({ t: '', L: [e] }); });
  const N = [b => b.L[0].matches('.nube88') && NB.rol !== 'dueno', b => b.L[0].matches('.hero'), b => b.L[0].matches('.acc3'), b => b.L[0].matches('.cta'), b => /^Pagar a/.test(b.t), b => /^Te deben/.test(b.t), b => /^Billetes/.test(b.t), b => /^Cuentas/.test(b.t), b => !b.t && !b.L[0].matches('.nube88'), b => /^Movimientos/.test(b.t), () => true];
  pone178(m, B.map((b, i) => ({ b, i, n: N.findIndex(f => f(b)) })).sort((a, b) => a.n - b.n || a.i - b.i).flatMap(x => x.b.L));
}
function ordena178() {
  if (esSec()) return; const m = document.querySelector('#app main'); if (!m) return;
  try {
    if (vista === 'inicio') inicio178(m);
    else if (vista === 'comprar' && m.querySelector('.ti142')) lista178(m, ['.tabs', '.btn.p', '.ti142', '.card', '.av177'], 9);
    else if (vista === 'vender' && m.querySelector('.he99')) lista178(m, ['.tabs', '.btn.p', '.he99', '.btn'], 9);
    else if (vista === 'caja') caja178(m);
  } catch (e) { console.error('v178', e); }
}
render = (_r => function () { const r = _r.apply(this, arguments); ordena178(); return r; })(render);
let t178 = 0; new MutationObserver(() => { if (t178) return; t178 = setTimeout(() => { t178 = 0; ordena178(); }, 40); }).observe($('#app'), { childList: true, subtree: true });   // lo que llega después, como el clima o el diésel
document.head.insertAdjacentHTML('beforeend', `<style id="css178">#app main>h2.g178{margin:26px 2px 10px;padding:0;font-size:22px;font-weight:700;line-height:1.2;letter-spacing:-.02em;color:var(--tx);text-transform:none}</style>`);
render();
