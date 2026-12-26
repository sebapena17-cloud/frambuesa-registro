'use strict';
// v126: a qué hora llueve y cuántos milímetros, hora por hora. Pronóstico para Coihueco y lo que ya midieron las estaciones.
const MM126 = n => n.toLocaleString('es-CL', { maximumFractionDigits: 1 }), HR126 = h => String(h % 24).padStart(2, '0');
// d.hr[h] = [cuántos pronósticos ven lluvia entre las h y las h+1, milímetros al medio de todos, cuántos contestaron]
const _td126 = tDias; tDias = function (j) {
  const D = _td126.apply(this, arguments), T = {}; j.hourly.time.forEach((t, i) => { T[t] = i; });
  D.forEach(d => { d.hr = Array.from({ length: 24 }, (_, h) => {
    const i = T[`${h === 23 ? tMas(d.f, 1) : d.f}T${HR126(h + 1)}:00`], L = T_MOD.map(m => (j.hourly['precipitation_' + m] || [])[i]).filter(x => x !== null && x !== undefined).sort((a, b) => a - b), n = L.length;
    return n ? [L.filter(x => x >= .1).length, Math.round((L[(n - 1) >> 1] + L[n >> 1]) / 2 * 10) / 10, n] : null;
  }); });
  return D;
};
const tramos126 = H => { const R = []; H.forEach(h => { const u = R[R.length - 1]; u && h - u[1] <= 1 ? u[1] = h + 1 : R.push([h, h + 1]); }); return R.map(([a, b]) => `de ${a} a ${b}`).join(' y '); };
const _ho126 = horas122; horas122 = function (d) {
  if (!d.hr || d.hr.filter(Boolean).length < 20) return _ho126.apply(this, arguments);
  const aho = new Date().getHours(), ya = h => d.f < HOY() || (d.f === HOY() && h < aho), H = d.hr.map((x, h) => ({ h, x })).filter(e => e.x && !ya(e.h) && e.x[0] / e.x[2] >= 1 / 3), si = e => e.x[0] / e.x[2] >= .5 && e.x[1] >= .1;
  const fu = H.filter(si).map(e => e.h), fz = H.filter(e => si(e) && e.x[1] >= 1).map(e => e.h), paso = d.hr.some((x, h) => x && ya(h) && x[0] / x[2] >= .5 && x[1] >= .1);   // lo que ya pasó no se muestra: abajo está lo medido
  const t = fu.length ? `Llueve ${tramos126(fu)}${fz.length && fz.length < fu.length ? `, más fuerte ${tramos126(fz)}` : ''}` : H.length ? 'Puede caer algo, pocos lo ven' : paso ? 'La lluvia ya pasó' : 'Sin lluvia a ninguna hora';
  if (!H.length) return `<div class="ho126"><b>${t}</b></div>`;
  return `<div class="ho126"><b>${t}</b><div>${H.map(e => `<span class="${si(e) ? '' : 'q'}"><small>${e.h} a ${e.h + 1}</small><em>${si(e) ? MM126(e.x[1]) + ' mm' : 'Quizás'}</em></span>`).join('')}</div>${H.some(e => !si(e)) ? '<p>Quizás: menos de la mitad de los pronósticos ve lluvia a esa hora.</p>' : ''}</div>`;
};
// Lo medido. L: [desde, hasta, mm], solo horas con lluvia
function hechas126(L) {
  const hh = m => new Date(Math.round(m / 36e5) * 36e5).getHours(), dia = m => new Date(m).toLocaleDateString('sv-SE'), G = {};
  L.forEach(x => { (G[dia(x[0])] = G[dia(x[0])] || []).push(x); });
  return Object.keys(G).sort().map(f => `<div class="me126"><small>${f === HOY() ? 'Hoy' : f === tMas(HOY(), -1) ? 'Ayer' : tNom(f)}</small><div>${G[f].map(x => `<span><small>${hh(x[0])} a ${hh(x[1]) || 24}</small><em>${MM126(x[2])} mm</em></span>`).join('')}</div></div>`).join('');
}
const _me126 = medido123; medido123 = function () {
  const v = _me126.apply(this, arguments); if (!v || !M123) return v;
  const ini = new Date(HOY() + 'T00:00'); ini.setDate(ini.getDate() - 1);
  const K = (M123.kl || []).filter(x => x[0] >= +ini && x[2] >= .1), S = (M123.l || []).map(x => [x[0] - 36e5, x[0], x[1]]).filter(x => x[0] >= +ini && x[2] >= .1), h = (K.length ? `<b class="t126">Coihueco, hora por hora</b>${hechas126(K)}` : '') + (S.length ? `<b class="t126">San Ignacio, hora por hora</b>${hechas126(S)}` : '');
  return h ? v.replace(/<\/div>$/, h + '</div>') : v;
};
trae123 = async function () {
  if (esSec() || (M123 && 'e' in M123 && Date.now() - M123.h < 30 * 6e4)) return;
  try { const j = await pide112({ que: 'medido' }); if (!j.l) return; M123 = { h: Date.now(), l: j.l, k: j.k || null, kl: j.kl || [], e: j.e || null }; localStorage.setItem('fr-medido', JSON.stringify(M123)); pone112(); } catch { }
};
document.head.insertAdjacentHTML('beforeend', `<style>.ho126{margin-top:16px}.ho126>b{font-size:18px;line-height:1.25}.ho126>div,.me126>div{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}
.ho126 span,.me126 span{display:block!important;padding:8px 2px;border-radius:12px;text-align:center;background:color-mix(in srgb,#4A90E2 26%,transparent)}.ho126 span.q{background:color-mix(in srgb,var(--tx) 8%,transparent)}
.ho126 span small,.me123 .me126 span small{display:block;margin:0;font-size:13px;color:var(--tx2)}.ho126 em,.me126 em{display:block;margin-top:2px;font-style:normal;font-size:16px;font-weight:700;white-space:nowrap}.ho126 p{margin:6px 0 0!important;font-size:13px!important;color:var(--tx2)}
.me123 b.t126{margin-top:12px;font-size:15px}.me126{margin-top:6px}.me126>div{margin-top:4px}</style>`);
if (!T112.d || !T112.d[0] || !T112.d[0].hr) T112.h = 0;
render(); trae112();
