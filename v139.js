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
// Año Nuevo: tiras con estrellas doradas
const estr139 = (x, y, r, c) => `<path transform="translate(${x} ${y})" d="M0-${r}L${r * .28}-${r * .28} ${r} 0 ${r * .28} ${r * .28} 0 ${r}-${r * .28} ${r * .28}-${r} 0-${r * .28}-${r * .28}z" fill="${c}"/>`;
const tiras139 = p => [[10, 9, 4], [30, 20, 5.500], [50, 12, 3.500], [68, 23, 5], [87, 14, 4]].map(([x, y, r], i) => i % 2 === p ? `<path d="M${x} 0V${y - r}" stroke="#D9AE4E" stroke-width="1"/>${estr139(x, y, r, '#F0C45A')}` : '').join('');
// Fiestas Patrias: banderines
const band139 = '<path d="M0 3Q48 19 96 3" fill="none" stroke="#8A7A66" stroke-width="1.4"/>' + [[4, '#D52B1E'], [27, '#F4F1EA'], [50, '#0A3A8C'], [73, '#F4F1EA']].map(([x, c]) => { const y = a => 3 + 8 * (1 - ((a - 48) / 48) ** 2); return `<path d="M${x} ${y(x)}L${x + 19} ${y(x + 19)} ${x + 9.500} ${y(x + 9) + 16}z" fill="${c}" stroke="#00000018" stroke-width=".6"/>`; }).join('');
const FONDO139 = {
  navidad: { a: uri139(96, 32, cab139 + L139.map(([x, c]) => luz139(x, c)).join('')), b: uri139(96, 32, L139.filter((_, i) => i % 2 === 0).map(([x, c]) => luz139(x, c, 1)).join('')), c: uri139(96, 32, L139.filter((_, i) => i % 2).map(([x, c]) => luz139(x, c, 1)).join('')) },
  nuevo: { a: uri139(96, 32, tiras139(0) + tiras139(1)) },
  patrias: { a: uri139(96, 32, band139) }
};
// Fuegos artificiales, solo detrás de la portada
const fuego139 = () => `<svg style="inset:0;width:100%;height:100%" viewBox="0 0 375 340" preserveAspectRatio="xMaxYMin slice">${[[302, 146, 38, '#F4D27A', 0], [344, 212, 24, '#FF9DBB', 1.1]].map(([x, y, r, c, d]) => `<g transform="translate(${x} ${y})"><g style="animation-delay:${d}s">${Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, f = i % 2 ? 1 : .72; return `<path d="M${(Math.cos(a) * r * .34).toFixed(1)} ${(Math.sin(a) * r * .34).toFixed(1)}L${(Math.cos(a) * r * f).toFixed(1)} ${(Math.sin(a) * r * f).toFixed(1)}" stroke="${c}" stroke-width="2" stroke-linecap="round"/><circle cx="${(Math.cos(a) * r * (f + .14)).toFixed(1)}" cy="${(Math.sin(a) * r * (f + .14)).toFixed(1)}" r="1.5" fill="${c}"/>`; }).join('')}</g></g>`).join('')}</svg>`;
// Nieve o papel picado cayendo despacio, siempre detrás de los números
const cae139 = (n, col, papel) => Array.from({ length: n }, (_, i) => { const t = 7 + az139(i + 3) * 7, w = papel ? 5 : 2 + az139(i + 7) * 3.500; return `<i class="ca139" style="left:${(az139(i + 1) * 100).toFixed(1)}%;width:${w.toFixed(1)}px;height:${(papel ? 8 : w).toFixed(1)}px;background:${col[i % col.length]};border-radius:${papel ? '1px' : '50%'};--x:${((az139(i + 5) - .5) * 50).toFixed(0)}px;--g:${papel ? 540 : 0}deg;opacity:${(.35 + az139(i + 2) * .45).toFixed(2)};animation-duration:${t.toFixed(1)}s;animation-delay:-${(az139(i + 11) * t).toFixed(1)}s"></i>`; }).join('');
// El árbol: ramas nevadas, frambuesas y ampolletas de adorno
const bola139 = (x, y, c, d) => `<g transform="translate(${x} ${y})"><circle r="7" fill="${c}" class="br139" style="animation-delay:${d}s"/><circle r="3.200" fill="${c}"/><circle cx="-1" cy="-1" r=".9" fill="#fff" opacity=".9"/></g>`;
const fram139 = (x, y) => `<g transform="translate(${x} ${y})">${[[-2.400, -1.500], [0, -2.300], [2.400, -1.500], [-2.800, 1], [0, .4], [2.800, 1], [-1.500, 3.300], [1.500, 3.300], [0, 5.300]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="1.900" fill="${i % 2 ? '#F2316F' : '#D0185A'}"/>`).join('')}<path d="M-3-3.500L0-2.300l3-1.200-1.800-2h-2.400z" fill="#8FD19E"/></g>`;
const arbol139 = () => `<svg class="ar139" viewBox="0 0 110 142"><ellipse cx="55" cy="132" rx="52" ry="9" fill="#fff" opacity=".9"/><path d="M50 112h10v18H50z" fill="#6B4226"/>
 <path d="M55 62L96 116q-9 5-16 0-8 6-16 1-9 5-17 0-8 5-16-1-8 5-17 0z" fill="#1B5E3F"/><path d="M55 38L87 82q-7 5-14 0-8 5-18 0-9 5-17 0-8 4-15 0z" fill="#23754E"/><path d="M55 14L77 50q-6 4-11 0-6 4-11 0-6 4-11 0-6 4-11 0z" fill="#2E8C5F"/>
 <path d="M96 116q-9 5-16 0-8 6-16 1-9 5-17 0-8 5-16-1-8 5-17 0l3-4q8 3 14-1 8 4 16 0 9 4 17 0 7 4 16-1 6 3 14 0zM87 82q-7 5-14 0-8 5-18 0-9 5-17 0-8 4-15 0l3-4q6 2 12-1 8 4 17 0 10 4 18 0 6 3 12 1zM77 50q-6 4-11 0-6 4-11 0-6 4-11 0-6 4-11 0l2-4q5 2 9-1 6 3 11 0 6 3 11 0 4 3 9 1z" fill="#F4FAFF"/>
 ${bola139(47, 38, '#FFD36B', 0)}${fram139(62, 37)}${bola139(68, 68, '#8EC5FF', .8)}${fram139(50, 66)}${bola139(36, 71, '#FFD36B', 1.500)}${fram139(33, 103)}${bola139(52, 101, '#FF9D9D', .4)}${fram139(70, 100)}${bola139(83, 107, '#FFD36B', 1.200)}
 <g class="br139" style="opacity:1"><path d="M55 1l3.600 8.200 8.900.8-6.700 5.900 2 8.700L55 20l-7.800 4.600 2-8.700L42.500 10l8.900-.8z" fill="#FFD36B"/></g>
 <g><path d="M12 118h22v15H12z" fill="#C8202F"/><path d="M21 118h4v15h-4zM10 114h26v5H10z" fill="#FFD36B"/><path d="M23 114c-7-1-9-8-5-8s5 5 5 8c0-3 1-8 5-8s2 7-5 8z" fill="#FFD36B"/></g><g><path d="M78 121h17v12H78z" fill="#2B6CB0"/><path d="M85 121h3v12h-3zM76.500 117.500h20v4h-20z" fill="#F4FAFF"/></g></svg>`;
const pinito139 = (x, h, o) => `<path transform="translate(${x} ${74 - h}) scale(${h / 60})" opacity="${o}" d="M0 0l10 18H6l9 17H9l11 21H-20L-9 35h-6l9-17h-4z" fill="#0B2E22"/>`;
const campo139 = () => `<svg style="left:0;bottom:-1px;width:100%;height:76px" viewBox="0 0 375 76" preserveAspectRatio="none">${[[14, 58, .5], [42, 40, .35], [108, 48, .4], [136, 34, .3], [196, 44, .35], [262, 52, .4], [290, 36, .3], [338, 46, .4], [364, 62, .5]].map(a => pinito139(...a)).join('')}<path d="M0 66q48-12 98-3t104-3 96 3 77-5v18H0z" fill="#fff" opacity=".92"/></svg>`;
// Septiembre: volantines
const volan139 = (x, y, a, b, d) => `<g style="animation-delay:${d}s" class="vo139"><g transform="translate(${x} ${y}) rotate(14)"><path d="M0-22L20 0 0 22-20 0z" fill="${a}"/><path d="M0-22L20 0H-20z" fill="${b}"/><path d="M0 22q8 14-3 26t4 26" stroke="#fff" stroke-opacity=".6" stroke-width="1.500" fill="none"/></g></g>`;
const ESC139 = {
  navidad: () => `<div class="fu139" aria-hidden="true">${campo139()}${cae139(20, ['#fff'])}${arbol139()}</div>`,
  nuevo: () => `<div class="fu139" aria-hidden="true">${fuego139()}${cae139(16, ['#F4D27A', '#fff', '#FF9DBB', '#8EC5FF'], true)}</div>`,
  patrias: () => `<div class="fu139" aria-hidden="true"><svg style="inset:0;width:100%;height:100%" viewBox="0 0 375 340" preserveAspectRatio="xMaxYMin slice">${volan139(316, 128, '#D52B1E', '#fff', 0)}${volan139(262, 118, '#0A3A8C', '#F4F1EA', 1.300)}</svg></div>`
};
// Nieve acumulada en el borde de arriba de cada tarjeta. No tapa texto: cae menos de lo que mide el margen
const nieve139 = i => `<svg class="nv139" viewBox="0 0 320 16" preserveAspectRatio="none" aria-hidden="true" ${i % 2 ? 'style="transform:scaleX(-1)"' : ''}><path d="M2 8C6 3 30 2 60 2.500S130 1 165 2s80-1 110 0 38 2 43 6c1 3-6 3-10 1-6-2-7 5-13 5s-6-6-13-6-9 3-16 3-8-4-17-4-9 8-17 8-8-7-17-7-12 3-20 3-10-4-19-4-9 6-17 6-9-6-18-6-10 9-18 9-8-8-17-8-10 4-18 4-9-5-17-5-9 7-16 7S39 8 31 8s-8 4-14 4S1 12 2 8z" fill="var(--nv2)"/><path d="M4 7C9 2.500 32 1 60 1.500S130 0 165 1s80-1 110 0 36 2 41 5c-3 3-8 0-13 0s-6 5-12 5-7-5-13-5-9 3-16 3-8-4-17-4-9 7-17 7-8-6-17-6-12 3-20 3-10-4-19-4-9 5-17 5-9-5-18-5-10 8-18 8-8-7-17-7-10 4-18 4-9-5-17-5-9 6-16 6-9-5-17-5S8 10 4 7z" fill="var(--nv1)"/></svg>`;
let tn139 = 0;
function nieva139() {
  if (document.body.dataset.fiesta !== 'navidad') return; let n = 0;
  document.querySelectorAll('#app main>.cj93,#app main>.card,#app main>.ds140,#app main>.calc').forEach(e => { if (e.offsetHeight < 60) return; n++; if (e.querySelector(':scope>.nv139')) return; const c = getComputedStyle(e); if (c.overflow !== 'visible') return; if (c.position === 'static') e.style.position = 'relative'; e.insertAdjacentHTML('beforeend', nieve139(n)); });
}
new MutationObserver(() => { if (document.body.dataset.fiesta !== 'navidad' || tn139) return; tn139 = setTimeout(() => { tn139 = 0; nieva139(); }, 250); }).observe($('#app'), { childList: true, subtree: true });
// Regalo del 24 y 25: se toca, se abre y muestra lo que ha hecho en la temporada
const caja139 = '<svg viewBox="0 0 84 84" aria-hidden="true"><path d="M12 38h60v38a4 4 0 01-4 4H16a4 4 0 01-4-4z" fill="#C8202F"/><path d="M37 38h10v42H37z" fill="#FFD36B"/><g class="ta139"><path d="M7 26h70a2 2 0 012 2v10H5V28a2 2 0 012-2z" fill="#E0374A"/><path d="M37 26h10v12H37z" fill="#FFE09A"/><path d="M42 26C24 25 16 6 27 5s15 13 15 21c0-8 4-22 15-21s3 20-15 21z" fill="#FFD36B"/><circle cx="42" cy="25" r="5" fill="#F0B93F"/></g></svg>';
function regalo139() {
  if (esSec() || !(D139.prueba || ['12-24', '12-25'].includes(HOY().slice(5))) || !S.compras.length) return; const m = $('#app main'); if (!m || m.querySelector('.rg139')) return;
  const ab = S.cfg.regalo139 === HOY().slice(0, 4), k = suma(S.compras, kgNeto), p = new Set(S.compras.map(c => c.prodId)).size, c = cargas().filter(x => comprasDe(x).length).length;
  m.insertAdjacentHTML('afterbegin', ab ? `<section class="rg139 ab"><span>${caja139}</span><div><small>Tu temporada hasta hoy</small><b>${Math.round(k).toLocaleString('es-CL')} kg</b><p>de frambuesa en ${c} ${c === 1 ? 'carga' : 'cargas'}, de ${p} productores que confían en ti.</p></div></section>` : `<button type="button" class="rg139" onclick="abre139(this)"><span>${caja139}</span><div><b>Tienes un regalo</b><small>Toca para abrirlo</small></div></button>`);
}
function abre139(b) {
  if (b.classList.contains('va')) return; b.classList.add('va'); sonar('ok');
  b.insertAdjacentHTML('beforeend', Array.from({ length: 26 }, (_, i) => `<i class="cf139" style="--a:${(az139(i) * 300 - 60).toFixed(0)}px;--b:${(-30 - az139(i + 4) * 110).toFixed(0)}px;--r:${(az139(i + 8) * 720).toFixed(0)}deg;background:${['#FFD36B', '#C8202F', '#2E8C5F', '#8EC5FF', '#F2316F'][i % 5]}"></i>`).join(''));
  setTimeout(() => { S.cfg.regalo139 = HOY().slice(0, 4); guardar(); b.remove(); regalo139(); }, 1150);
}
// Leonidas también se viste. En septiembre queda con su chupalla
const GORRO139 = {
  navidad: '<path d="M36 40C37 17 53 5 72 8c16 2 25 13 27 27-7-7-13-9-19-7 3 4 5 8 5 12z" fill="#C8202F"/><path d="M72 8c16 2 25 13 27 27-7-7-13-9-19-7-1-8-3-14-8-20z" fill="#9E1522"/><circle cx="99" cy="36" r="6.500" fill="#fff"/><rect x="29" y="34" width="62" height="14" rx="7" fill="#fff"/><path d="M35 44q25 4 50 0" stroke="#D9D5D0" stroke-width="1.500" fill="none"/>',
  nuevo: '<path d="M36 50C35 34 46 28 60 28s25 6 24 22c-8-6-40-6-48 0z" fill="#DAD5D0"/><path d="M43 39L60 6l17 33c-9 5-25 5-34 0z" fill="#D9AE4E"/><path d="M48 29l23-1 3 6-29 1zM54 17l11-1 3 6-17 1z" fill="#A3124A"/><circle cx="60" cy="6" r="5" fill="#F4D27A"/>'
};
let chu139 = '';
function viste139() {
  const f = disenoNuevo() ? fiesta139() : '', app = $('#app'), so = $('#sofia .chu'); document.body.dataset.fiesta = f;
  if (so) { if (!so.dataset.f) { chu139 ||= so.innerHTML; so.dataset.f = 'no'; } const q = GORRO139[f] ? f : 'no'; if (so.dataset.f !== q) { so.innerHTML = GORRO139[q] || chu139; so.dataset.f = q; } }
  document.querySelectorAll('.lu139,.fu139,.nv139,.rg139').forEach(e => e.remove()); if (!f) return;
  app.insertAdjacentHTML('beforeend', '<div class="lu139" aria-hidden="true"><i></i><i></i><i></i></div>');
  const h = app.querySelector('.hero:not(.caja)'); if (h && ESC139[f]) h.insertAdjacentHTML('afterbegin', ESC139[f]());
  if (h && f === 'navidad') regalo139(); if (f === 'navidad') nieva139();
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
${Object.entries(FONDO139).map(([k, o]) => `[data-fiesta=${k}] .lu139 i:nth-child(1){background-image:${o.a}}${o.b ? `[data-fiesta=${k}] .lu139 i:nth-child(2){background-image:${o.b};animation:lu139 3.2s ease-in-out infinite}[data-fiesta=${k}] .lu139 i:nth-child(3){background-image:${o.c};animation:lu139 3.2s ease-in-out -1.6s infinite}` : ''}`).join('')}
body:not([data-fiesta=""]) #app>.hero header{padding-top:20px}body:not([data-fiesta=""]) #app>header{border-top:20px solid transparent}
.hero{position:relative}.hero>:not(.fu139){position:relative}.fu139{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:hidden;border-radius:inherit}.fu139 svg{position:absolute;display:block}.fu139 g g{transform-box:fill-box;transform-origin:center;animation:fu139 3.6s ease-out infinite both}
:root{--nv1:#E4F0FA;--nv2:#9FC0DB}:root.oscuro{--nv1:#fff;--nv2:#CFE0EE}.ar139{right:8px;top:calc(env(safe-area-inset-top) + 104px);width:88px;height:114px}.br139{transform-box:fill-box;transform-origin:center;opacity:.35;animation:br139 2.600s ease-in-out infinite}
.fu139>.ca139{position:absolute;top:-14px;animation:ca139 linear infinite}.vo139{transform-box:fill-box;transform-origin:center;animation:vo139 5s ease-in-out infinite alternate}
.nv139{position:absolute;left:12px;right:12px;top:-6px;width:calc(100% - 24px);height:15px;pointer-events:none;z-index:1}[data-fiesta=navidad] #app main>.cj93,[data-fiesta=navidad] #app main>.card,[data-fiesta=navidad] #app main>.ds140{margin-top:20px}
.rg139{position:relative;display:flex;align-items:center;gap:16px;width:100%;text-align:left;font:inherit;color:#fff;border:0;border-radius:24px;padding:16px 18px;margin:0 0 12px;background:linear-gradient(135deg,#14523A,#1F7A55);cursor:pointer}.rg139>span{width:72px;flex:none}.rg139 svg{display:block;width:100%;overflow:visible}.rg139 b{display:block;font-size:22px;line-height:1.2;letter-spacing:-.02em}.rg139 small{font-size:16px;color:#ffffffd9}.rg139 p{margin:2px 0 0;font-size:16px;line-height:1.35}.rg139.ab{cursor:default}.rg139.ab b{font-size:34px;font-variant-numeric:tabular-nums}
.ta139{transform-box:fill-box;transform-origin:85% 100%}button.rg139:not(.va)>span{animation:rg139 2.800s ease-in-out infinite}.rg139.va .ta139,.rg139.ab .ta139{transform:translateY(-6px) rotate(18deg);transition:transform .35s cubic-bezier(.2,1.400,.4,1)}
.cf139{position:absolute;left:52px;top:40px;width:7px;height:10px;border-radius:1px;animation:cf139 1.100s cubic-bezier(.15,.7,.4,1) both}
@keyframes ca139{to{transform:translate(var(--x),420px) rotate(var(--g))}}@keyframes br139{50%{opacity:.05}}@keyframes vo139{from{transform:translate(0,4px) rotate(-3deg)}to{transform:translate(-6px,-8px) rotate(4deg)}}@keyframes rg139{0%,70%,100%{transform:none}76%{transform:rotate(-5deg)}82%{transform:rotate(5deg)}88%{transform:rotate(-3deg)}94%{transform:rotate(2deg)}}@keyframes cf139{to{transform:translate(var(--a),var(--b)) rotate(var(--r));opacity:0}}
@keyframes lu139{0%,100%{opacity:0}50%{opacity:1}}@keyframes fu139{0%{transform:scale(.15);opacity:0}18%{opacity:.75}45%{transform:scale(1);opacity:.5}75%,100%{transform:scale(1.08);opacity:0}}
@media(prefers-reduced-motion:reduce){.ca139,.cf139{display:none}.rg139>span,.vo139,.br139{animation:none!important}.lu139 i,.fu139 g g{animation:none!important;opacity:.6}}@media(min-width:900px){.lu139{display:none}}
</style>`);

// ---------- Pagos de una venta ----------
const _ev139 = editVenta; editVenta = function (vid) {
  const r = _ev139.apply(this, arguments), v = S.ventas.find(x => x.id === vid); if (!v) return r;
  const h = [...document.querySelectorAll('#sheetIn h3')].find(x => x.textContent.trim() === 'Pagos recibidos'), ret = (v.cobros || []).find(x => x.medio === 'retencion');
  document.querySelectorAll('#sheetIn .item .d').forEach(d => { if (/retencion$/.test(d.textContent.trim())) d.closest('.item').remove(); });
  if (h && ret && !(v.cobros || []).some(x => x.medio !== 'retencion')) h.insertAdjacentHTML('afterend', '<p>Todavía no te han pagado esta venta.</p>');
  if (h && ret) (h.parentNode.querySelector('#pMonto')?.closest('.row')?.previousElementSibling || h).insertAdjacentHTML('afterend', `<p class="sub">Aparte, la planta le paga ${clp(num(ret.monto))} de IVA al SII. Esa plata no pasa por ti.</p>`);
  const m = $('#pMedio'), q = m?.closest('.row')?.previousElementSibling, a = num(v.kgFact), b = num(v.kgRec); if (m) m.value = 'transferencia';
  if (q && a > b && b > 0 && !(v.cobros || []).some(x => x.medio !== 'retencion')) q.insertAdjacentHTML('afterend', `<p class="sub">Es con los ${n139(a)} kg de tu guía. Si pagan los ${n139(b)} kg que pesaron ellos, serían ${clp(debeVenta(v) * b / a)}.</p>`);
  return r;
};
const n139 = x => x.toLocaleString('es-CL', { maximumFractionDigits: 2 });
const _cv139 = calcV; calcV = function () { const r = _cv139.apply(this, arguments), e = $('#calcV'); if (e) { const h = e.innerHTML, n = h.replace(/<br>Por el peso real de las cajas:[\s\S]*?<\/b>(\s*<small>[^<]*<\/small>)?/, ''); if (n !== h) e.innerHTML = n; } return r; };
render();
