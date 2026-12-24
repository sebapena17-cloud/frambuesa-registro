'use strict';
// v130: lo que ya pasó hoy no se muestra como si hubiera llovido. Se dice lo medido y aparte lo que daba el pronóstico. Sebastián retira hasta las 6.
const paso130 = (d, h) => d.f === HOY() && h < new Date().getHours();
function med130(h) {
  if (!M123) return null; const t = new Date(HOY() + 'T00:00'); t.setHours(h + 1); const cerca = (a, b) => Math.abs(a - b) < 20 * 6e4;
  const k = (M123.kl || []).find(x => cerca(x[1], +t) && x[2] >= .1); if (k) return ['Coihueco', k[2]];
  const s = (M123.l || []).find(x => cerca(x[0], +t)); return s ? ['San Ignacio, a 22 km', s[1]] : null;
}
const _ho130 = hora127; hora127 = function (d) {
  if (d.f !== HOY()) return _ho130.apply(this, arguments); const a = new Date().getHours(); let b = Math.min(23, Math.max(10, a)), m = 0;
  d.hr.forEach((x, h) => { if (x && h >= a && llu127(x) && x[1] > m) { m = x[1]; b = h; } }); return b;
};
const _po130 = pon127; pon127 = function (h) {
  const r = _po130.apply(this, arguments), d = dias112().find(x => x.f === CL127), e = $('#es127'), l = $('#li127'); if (!d || !e || !l) return r;
  if (d.f === HOY()) l.querySelectorAll('.ba127>i').forEach((i, n) => i.classList.toggle('ya130', paso130(d, n)));
  if (!paso130(d, h) || !e.lastElementChild) return r;
  const m = med130(h), x = d.hr[h] || [0, 0, d.n], f = llu127(x) ? `daba ${MM126(x[1])} mm` : "no daba lluvia", c = e.querySelector('.ce127');
  if (c && !(m && m[1] >= .1)) { c.classList.remove('ll'); c.querySelectorAll(':scope>i').forEach(i => i.remove()); e.dataset.k = ''; }
  e.lastElementChild.innerHTML = `<small>De ${h} a ${h + 1}, ya pasó</small><b>${m ? (m[1] >= .1 ? MM126(m[1]) + ' mm' : 'No llovió') : 'Sin dato'}</b>${m ? `<small>Medido en ${m[0]}</small>` : ''}<small>El pronóstico ${f}</small>`;
  return r;
};
document.head.insertAdjacentHTML('beforeend', `<style>.fa127 span+span{width:calc(100%/24*4)}.ba127>i.ya130{opacity:.3}</style>`);
render();
