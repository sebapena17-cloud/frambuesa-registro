'use strict';
// v139: la app se viste sola en las fechas y después vuelve a la normalidad. Dibujos propios, sin tocar botones ni números.
// También limpia los pagos de una venta: la retención dice qué es y se ve cuánto sería con los kilos de la planta.
const D139 = { prueba: '' };
const FIESTAS139 = [['navidad', '12-08', '12-25'], ['nuevo', '12-30', '01-01'], ['patrias', '09-10', '09-20']];
const fiesta139 = f => { if (S.cfg.sinFiestas) return ''; if (D139.prueba) return D139.prueba; const d = (f || HOY()).slice(5); return (FIESTAS139.find(([, a, b]) => a <= b ? d >= a && d <= b : d >= a || d <= b) || [''])[0]; };
const saludo139 = () => ({ '12-24': 'Feliz Navidad', '12-25': 'Feliz Navidad', '01-01': 'Feliz Año Nuevo', '09-18': 'Feliz Dieciocho', '09-19': 'Feliz Diecinueve' })[HOY().slice(5)] || (D139.prueba ? { navidad: 'Feliz Navidad', nuevo: 'Feliz Año Nuevo', patrias: 'Feliz Dieciocho' }[D139.prueba] : '');
const uri139 = (w, h, s) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`)}")`;
const az139 = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };   // azar fijo: siempre el mismo dibujo
// Guirnalda de luces: cable y ampolletas, en dos capas que se alternan
const cable139 = x => 3 + 11 * (1 - ((x - 48) / 48) ** 2);
const luz139 = (x, c, on) => { const y = cable139(x); return `<g transform="translate(${x} ${y})">${on ? `<circle cy="9" r="9" fill="${c}" opacity=".28"/>` : ''}<rect x="-2" y="0" width="4" height="4" rx="1" fill="#7C6A3C"/><path d="M-3.4 6.500C-3.400 3 3.400 3 3.400 6.500 3.400 10 1.500 13 0 14c-1.500-1-3.400-4-3.400-7.500z" fill="${c}"/><path d="M-1.500 6c0-1 .6-1.700 1.300-1.900" stroke="#fff" stroke-width="1" stroke-linecap="round" fill="none" opacity=".8"/></g>`; };
const L139 = [[10, '#F6C453'], [29, '#E5484D'], [48, '#3FA66B'], [67, '#F6C453'], [86, '#5B9BE0']];
const cab139 = '<path d="M0 3Q48 25 96 3" fill="none" stroke="#5E7A55" stroke-width="1.6"/>';
// Rama de pino con frambuesas
function pino139() {
  let s = '<path d="M0 11h120" stroke="#4A5B34" stroke-width="2"/>';
  for (let i = 0; i < 74; i++) { const x = i / 74 * 120, up = i % 2 ? -1 : 1, l = 7 + az139(i) * 4, dx = 5 + az139(i + 9) * 3; for (const k of [0, 120, -120]) s += `<path d="M${(x + k).toFixed(1)} 11l${dx.toFixed(1)} ${(up * l).toFixed(1)}" stroke="${['#2F6B45', '#3E8557', '#245538'][i % 3]}" stroke-width="1.7" stroke-linecap="round"/>`; }
  const fr = (x, y) => `<g transform="translate(${x} ${y})">${[[-3, -2], [0, -3], [3, -2], [-3.6, 1], [0, .4], [3.600, 1], [-2, 4], [2, 4], [0, 6.400]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="2.300" fill="${i % 2 ? '#D0185A' : '#B5134D'}"/><circle cx="${a - .6}" cy="${b - .7}" r=".6" fill="#fff" opacity=".6"/>`).join('')}<path d="M-3.500-4.500L0-3l3.500-1.500L1.500-6.500h-3z" fill="#5FA66F"/></g>`;
  return s + fr(22, 12) + fr(31, 9) + fr(84, 12);
}
// Año Nuevo: tiras con estrellas doradas y una serpentina
const estr139 = (x, y, r, c) => `<path transform="translate(${x} ${y})" d="M0-${r}L${r * .28}-${r * .28} ${r} 0 ${r * .28} ${r * .28} 0 ${r}-${r * .28} ${r * .28}-${r} 0-${r * .28}-${r * .28}z" fill="${c}"/>`;
const tiras139 = p => [[10, 9, 4], [30, 20, 5.500], [50, 12, 3.500], [68, 23, 5], [87, 14, 4]].map(([x, y, r], i) => i % 2 === p ? `<path d="M${x} 0V${y - r}" stroke="#D9AE4E" stroke-width="1"/>${estr139(x, y, r, '#F0C45A')}` : '').join('');
const serp139 = '<path d="M0 9C10-3 20-3 30 9s20 12 30 0 20-12 30 0 20 12 30 0" fill="none" stroke="#C99A3C" stroke-width="4" stroke-linecap="round"/><path d="M0 9C10-3 20-3 30 9s20 12 30 0 20-12 30 0 20 12 30 0" fill="none" stroke="#F4D27A" stroke-width="1.6"/>' + estr139(15, 14, 4, '#D0185A') + estr139(75, 14, 4, '#D0185A') + '<circle cx="45" cy="4" r="2" fill="#5B9BE0"/><circle cx="105" cy="4" r="2" fill="#5B9BE0"/>';
// Fiestas Patrias: banderines y copihues
const band139 = '<path d="M0 3Q48 19 96 3" fill="none" stroke="#8A7A66" stroke-width="1.4"/>' + [[4, '#D52B1E'], [27, '#F4F1EA'], [50, '#0A3A8C'], [73, '#F4F1EA']].map(([x, c]) => { const y = a => 3 + 8 * (1 - ((a - 48) / 48) ** 2); return `<path d="M${x} ${y(x)}L${x + 19} ${y(x + 19)} ${x + 9.500} ${y(x + 9) + 16}z" fill="${c}" stroke="#00000018" stroke-width=".6"/>`; }).join('');
const cop139 = '<path d="M0 8Q30 2 60 8t60 0" fill="none" stroke="#4A6B3A" stroke-width="1.8"/>' + [10, 40, 70, 100].map((x, i) => `<path d="M${x} 7q8-9 15-2-7 7-15 2z" fill="${i % 2 ? '#3E8557' : '#2F6B45'}"/>`).join('') + [32, 92].map(x => `<path d="M${x} 5c-5 3-6 9-5 14l2.500-2.500L${x} 19l2.500-2.500L${x + 5} 19c1-5 0-11-5-14z" fill="#C8173F"/><path d="M${x} 7v8" stroke="#F3A7B8" stroke-width="1.200" stroke-linecap="round"/>`).join('');
const FONDO139 = {
  navidad: { a: uri139(96, 32, cab139 + L139.map(([x, c]) => luz139(x, c)).join('')), b: uri139(96, 32, L139.filter((_, i) => i % 2 === 0).map(([x, c]) => luz139(x, c, 1)).join('')), c: uri139(96, 32, L139.filter((_, i) => i % 2).map(([x, c]) => luz139(x, c, 1)).join('')), n: uri139(120, 24, pino139()) },
  nuevo: { a: uri139(96, 32, tiras139(0) + tiras139(1)), n: uri139(120, 20, serp139) },
  patrias: { a: uri139(96, 32, band139), n: uri139(120, 22, cop139) }
};
// Fuegos artificiales, solo detrás de la portada
const fuego139 = () => `<svg class="fu139" viewBox="0 0 375 340" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">${[[302, 146, 38, '#F4D27A', 0], [344, 212, 24, '#FF9DBB', 1.1]].map(([x, y, r, c, d]) => `<g transform="translate(${x} ${y})"><g style="animation-delay:${d}s">${Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, f = i % 2 ? 1 : .72; return `<path d="M${(Math.cos(a) * r * .34).toFixed(1)} ${(Math.sin(a) * r * .34).toFixed(1)}L${(Math.cos(a) * r * f).toFixed(1)} ${(Math.sin(a) * r * f).toFixed(1)}" stroke="${c}" stroke-width="2" stroke-linecap="round"/><circle cx="${(Math.cos(a) * r * (f + .14)).toFixed(1)}" cy="${(Math.sin(a) * r * (f + .14)).toFixed(1)}" r="1.5" fill="${c}"/>`; }).join('')}</g></g>`).join('')}</svg>`;
// Leonidas también se viste. En septiembre queda con su chupalla
const GORRO139 = {
  navidad: '<path d="M36 40C37 17 53 5 72 8c16 2 25 13 27 27-7-7-13-9-19-7 3 4 5 8 5 12z" fill="#C8202F"/><path d="M72 8c16 2 25 13 27 27-7-7-13-9-19-7-1-8-3-14-8-20z" fill="#9E1522"/><circle cx="99" cy="36" r="6.500" fill="#fff"/><rect x="29" y="34" width="62" height="14" rx="7" fill="#fff"/><path d="M35 44q25 4 50 0" stroke="#D9D5D0" stroke-width="1.500" fill="none"/>',
  nuevo: '<path d="M36 50C35 34 46 28 60 28s25 6 24 22c-8-6-40-6-48 0z" fill="#DAD5D0"/><path d="M43 39L60 6l17 33c-9 5-25 5-34 0z" fill="#D9AE4E"/><path d="M48 29l23-1 3 6-29 1zM54 17l11-1 3 6-17 1z" fill="#A3124A"/><circle cx="60" cy="6" r="5" fill="#F4D27A"/>'
};
let chu139 = '';
function viste139() {
  const f = disenoNuevo() ? fiesta139() : '', app = $('#app'), nav = $('#nav'), so = $('#sofia .chu'); document.body.dataset.fiesta = f;
  if (so) { if (!so.dataset.f) { chu139 ||= so.innerHTML; so.dataset.f = 'no'; } const q = GORRO139[f] ? f : 'no'; if (so.dataset.f !== q) { so.innerHTML = GORRO139[q] || chu139; so.dataset.f = q; } }
  document.querySelectorAll('.lu139,.pi139,.fu139').forEach(e => e.remove()); if (!f) return;
  app.insertAdjacentHTML('beforeend', '<div class="lu139" aria-hidden="true"><i></i><i></i><i></i></div>'); nav?.insertAdjacentHTML('beforeend', '<div class="pi139" aria-hidden="true"></div>');
  const h = app.querySelector('.hero:not(.caja)'); if (h && f === 'nuevo') h.insertAdjacentHTML('afterbegin', fuego139());
  const t = h?.querySelector('h1'), s = saludo139(); if (t && s && !esSec() && /^Hola,/.test(t.textContent)) t.textContent = t.textContent.replace('Hola', s);
}
const _ren139 = render; render = function () { const r = _ren139.apply(this, arguments); try { viste139(); } catch (e) { console.error('v139', e); } return r; };
function fiestas139(v) { S.cfg.sinFiestas = !v; guardar(); render(); hojaTema(); }
const _ht139 = hojaTema; hojaTema = function () {
  _ht139.apply(this, arguments); const b = [...document.querySelectorAll('#sheetIn .btn.p')].pop(); if (!b || !disenoNuevo()) return;
  b.insertAdjacentHTML('beforebegin', `<label>Decorar en fechas especiales</label><div class="seg">${[[true, 'Sí'], [false, 'No']].map(([k, t]) => `<button type="button" class="${!S.cfg.sinFiestas === k ? 'on' : ''}" onclick="fiestas139(${k})">${t}</button>`).join('')}</div><p class="sub">Navidad, Año Nuevo y Fiestas Patrias. Después vuelve a lo normal sola.</p>`);
};
document.head.insertAdjacentHTML('beforeend', `<style>
#app{position:relative}.lu139{position:absolute;left:0;right:0;top:max(0px,calc(env(safe-area-inset-top) - 12px));height:32px;pointer-events:none;z-index:2}.lu139 i{position:absolute;inset:0;background-repeat:round no-repeat;background-size:96px 32px}
.pi139{position:absolute;left:0;right:0;top:-12px;height:24px;pointer-events:none;z-index:-1;background-repeat:round no-repeat;background-position:0 0}
${Object.entries(FONDO139).map(([k, o]) => `[data-fiesta=${k}] .lu139 i:nth-child(1){background-image:${o.a}}${o.b ? `[data-fiesta=${k}] .lu139 i:nth-child(2){background-image:${o.b};animation:lu139 3.2s ease-in-out infinite}[data-fiesta=${k}] .lu139 i:nth-child(3){background-image:${o.c};animation:lu139 3.2s ease-in-out -1.6s infinite}` : ''}[data-fiesta=${k}] .pi139{background-image:${o.n}}`).join('')}
body:not([data-fiesta=""]) #app>.hero header{padding-top:20px}body:not([data-fiesta=""]) #app>header{border-top:20px solid transparent}
.hero{position:relative}.hero>:not(.fu139){position:relative}.fu139{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.fu139 g g{transform-box:fill-box;transform-origin:center;animation:fu139 3.6s ease-out infinite both}
@keyframes lu139{0%,100%{opacity:0}50%{opacity:1}}@keyframes fu139{0%{transform:scale(.15);opacity:0}18%{opacity:.75}45%{transform:scale(1);opacity:.5}75%,100%{transform:scale(1.08);opacity:0}}
@media(prefers-reduced-motion:reduce){.lu139 i,.fu139 g g{animation:none!important;opacity:.6}}@media(min-width:900px){.lu139,.pi139{display:none}}
</style>`);

// ---------- Pagos de una venta ----------
const _ev139 = editVenta; editVenta = function (vid) {
  const r = _ev139.apply(this, arguments), v = S.ventas.find(x => x.id === vid); if (!v) return r;
  document.querySelectorAll('#sheetIn .item .d').forEach(d => { if (/retencion$/.test(d.textContent.trim())) { d.textContent = 'IVA que la planta le paga al SII por ti. No te llega a ti.'; d.closest('.item').querySelector('button')?.remove(); } });
  const m = $('#pMedio'), q = m?.closest('.row')?.previousElementSibling, a = num(v.kgFact), b = num(v.kgRec); if (m) m.value = 'transferencia';
  if (q && a > b && b > 0 && !(v.cobros || []).some(x => x.medio !== 'retencion')) q.insertAdjacentHTML('afterend', `<p class="sub">Es con los ${n139(a)} kg de tu guía. Si pagan los ${n139(b)} kg que pesaron ellos, serían ${clp(debeVenta(v) * b / a)}.</p>`);
  return r;
};
const n139 = x => x.toLocaleString('es-CL', { maximumFractionDigits: 2 });
const _cv139 = calcV; calcV = function () { const r = _cv139.apply(this, arguments), e = $('#calcV'); if (e) { const h = e.innerHTML, n = h.replace(/<br>Por el peso real de las cajas:[\s\S]*?<\/b>(\s*<small>[^<]*<\/small>)?/, ''); if (n !== h) e.innerHTML = n; } return r; };
render();
