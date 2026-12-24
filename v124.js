'use strict';
// v124: todo lo que le hace bien o mal a la fruta, por día: lluvia, humedad, calor y viento, y cuál es el mejor día para cosechar.
// Moho: la espora germina si la fruta pasa mojada más de 8 a 12 horas (Michigan State). Hora mojada: llueve o hay 90 % de humedad o más. Quemado de sol: 32 °C (Kentucky). Viento de 50 km/h: criterio nuestro.
let C124 = {}; try { C124 = JSON.parse(localStorage.getItem('fr-cond') || '{}').c || {}; } catch { }
const T124 = 'https://api.open-meteo.com/v1/forecast?latitude=-36.63&longitude=-71.83&hourly=temperature_2m,relative_humidity_2m,precipitation,wind_gusts_10m&timezone=America%2FSantiago&past_days=1&forecast_days=7';
function lee124(j) {
  const H = j.hourly, I = {}, r = {}; H.time.forEach((t, i) => { I[t] = i; }); const p = n => String(n).padStart(2, '0');
  [...new Set(H.time.map(t => t.slice(0, 10)))].slice(1).forEach(f => {
    const ix = (d, a, b) => Array.from({ length: b - a + 1 }, (_, k) => I[`${d}T${p(a + k)}:00`]), dia = ix(f, 0, 23), mj = [...ix(tMas(f, -1), 18, 23), ...ix(f, 0, 14)];
    if ([...dia, ...mj].some(i => i === undefined || H.temperature_2m[i] === null || H.relative_humidity_2m[i] === null)) return;
    let w = 0, x = 0; mj.forEach(i => { w = H.relative_humidity_2m[i] >= 90 || H.precipitation[i] >= .1 ? w + 1 : 0; x = Math.max(x, w); });
    r[f] = { w: x, m: Math.round(Math.max(...dia.map(i => H.temperature_2m[i]))), v: Math.round(Math.max(...ix(f, 7, 20).map(i => H.wind_gusts_10m[i] || 0))) };
  });
  return r;
}
calor122trae = async function () {
  let g = {}; try { g = JSON.parse(localStorage.getItem('fr-cond') || '{}'); } catch { } if (Date.now() - (g.h || 0) < 36e5) return;
  try { const r = await fetch(T124, { cache: 'no-store' }); if (!r.ok) return; const c = lee124(await r.json()); if (!Object.keys(c).length) return; C124 = c; pon124(); localStorage.setItem('fr-cond', JSON.stringify({ c, h: Date.now() })); pone112(); } catch { }
};
const pon124 = () => { if (Object.keys(C124).length) max122 = Object.fromEntries(Object.entries(C124).map(([f, c]) => [f, c.m])); }; pon124();
// 0 bien, 1 ojo, 2 malo
function not124(d) {
  const c = C124[d.f], v = d.v0 || d.v, R = [['Hasta las 14', `${(d.no + d.ma).toLocaleString('es-CL', { maximumFractionDigits: d.no + d.ma < 1 ? 1 : 0 })} mm`, v === 'no' ? 2 : v === 'si' ? 0 : 1]];
  if (c) R.push(['Humedad', `${c.w} h mojada`, c.w >= 12 ? 2 : c.w >= 8 ? 1 : 0], ['Calor', `${c.m}°`, c.m >= CAL122 ? 2 : c.m >= 30 ? 1 : 0], ['Viento', `${c.v} km/h`, c.v >= 50 ? 1 : 0]);
  return R;
}
function mejor124() {
  const D = dias112().filter(d => d.f > HOY() && d.v === 'si' && C124[d.f]).slice(0, 5); if (!D.length) return null;
  const p = d => not124(d).reduce((a, x) => a + x[2] * 10, 0) + Math.max(0, C124[d.f].w - 4);   // empate: el más cercano
  return D.reduce((a, b) => p(b) < p(a) ? b : a);
}
function cua124(d) {
  const R = not124(d); if (R.length < 2) return ''; const h = R[1][2], b = mejor124();
  return `<div class="co124"><div>${R.map(([n, t, k]) => `<span class="k${k}"><small>${n}</small><b>${t}</b><em>${['Bien', 'Ojo', 'Malo'][k]}</em></span>`).join('')}</div>${h ? `<p>Con tantas horas mojada puede salir moho. Revisa la fruta y que aparten la blanda.</p>` : ''}${b ? `<strong>Mejor día para cosechar: ${tNom(b.f)}</strong>` : ''}</div>`;
}
const _ca124 = card112; card112 = function () { const h = _ca124.apply(this, arguments), d = foco112(); return d ? h.replace(/(<div class="(?:me123|vi122)">|<span class="ti-q">)/, m => cua124(d) + m) : h; };
const _hd124 = hojaDia112; hojaDia112 = function (f) { const r = _hd124.apply(this, arguments), d = dias112().find(x => x.f === f), a = $('#sheetIn .ln98'); if (d && a) a.insertAdjacentHTML('beforebegin', cua124(d)); return r; };
document.head.insertAdjacentHTML('beforeend', `<style>
.co124{margin-top:16px}.co124>div{display:grid;grid-template-columns:1fr 1fr;gap:7px}.co124 span{display:grid;grid-template-columns:1fr auto;align-items:baseline;gap:1px 6px;padding:10px 12px;border-radius:14px;background:color-mix(in srgb,var(--tx) 7%,transparent)}.co124 small{font-size:14px;color:var(--tx2)}.co124 b{grid-column:1/-1;grid-row:2;font-size:18px}.co124 em{font-style:normal;font-size:14px;font-weight:700;color:var(--ok)}.co124 .k1{background:color-mix(in srgb,#F3B229 20%,transparent)}.co124 .k1 em{color:var(--tx)}.co124 .k2{background:color-mix(in srgb,var(--bad) 17%,transparent)}.co124 .k2 em{color:var(--bad)}.ti112 .co124 p,.co124 p{margin:9px 0 0;font-size:15px;line-height:1.3}.co124 strong{display:block;margin-top:11px;font-size:17px}
</style>`);
render();
