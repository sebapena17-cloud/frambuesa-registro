'use strict';
// v127: Clima tiene su pantalla. En Inicio queda una tarjeta corta que se toca; adentro el día se recorre con el dedo, hora por hora, y se ve por qué no conviene cosechar.
let CL127 = null, HS127 = null, AN127 = 0;   // día elegido, hora elegida, animación
// d.mj[h] = cuántos pronósticos dejan la fruta mojada a las h, con la misma película de agua de tClase
const _td127 = tDias; tDias = function (j) {
  const D = _td127.apply(this, arguments), T = {}, H = j.hourly; H.time.forEach((t, i) => { T[t] = i; });
  const ok = x => x !== null && x !== undefined, med = L => { const s = L.filter(ok).sort((a, b) => a - b), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : 0; }, ev = H.time.map((_, i) => med(T_MOD.map(m => (H['et0_fao_evapotranspiration_' + m] || [])[i])));
  D.forEach(d => {
    const c = Array(24).fill(0), a = T[`${tMas(d.f, -1)}T00:00`]; if (a === undefined) return;
    T_MOD.forEach(m => { const P = H['precipitation_' + m] || [], E = H['et0_fao_evapotranspiration_' + m] || []; if (!ok(P[a + 30])) return; let w = 0; for (let k = 0; k < 48; k++) { const i = a + k; w = Math.max(0, Math.min(.6, w + (P[i] || 0)) - (ok(E[i]) ? E[i] : ev[i] || 0)); if (k >= 24 && w > .05) c[k - 24]++; } });
    d.mj = c;
  });
  return D;
};
const moj127 = (d, h) => !!d.mj && d.mj[h] / d.n >= .5, llu127 = x => !!x && x[0] / x[2] >= .5 && x[1] >= .1;
// "de 9 a 21, más fuerte de 11 a 15". Vacío si no queda lluvia ese día
function tx127(d) {
  const a = d.f === HOY() ? new Date().getHours() : 0, L = (d.hr || []).map((x, h) => [x, h]).filter(([x, h]) => h >= a && llu127(x)), F = L.filter(([x]) => x[1] >= 1);
  return L.length ? tramos126(L.map(e => e[1])) + (F.length && F.length < L.length ? `, más fuerte ${tramos126(F.map(e => e[1]))}` : '') : '';
}
const tl127 = d => { const t = tx127(d); return t ? 'Llueve ' + t : d.f === HOY() && (d.hr || []).some((x, h) => h < new Date().getHours() && llu127(x)) ? 'La lluvia ya pasó' : d.no + d.ma + d.ta >= .3 ? 'Casi nada de lluvia' : 'Sin lluvia'; };
const _ms127 = msj112; msj112 = function (p, d) { const m = _ms127.apply(this, arguments), t = d.v === 'si' || d.visto ? '' : tx127(d); return t ? `${m} El pronóstico da lluvia ${t}.` : m; };

const FR127 = `<g class="hj"><path d="M50 26c-4-9-14-11-20-8 4 2 5 7 9 10M50 26c4-9 14-11 20-8-4 2-5 7-9 10M50 26c-1-7-1-12 3-17" fill="none" stroke="#3E8E4F" stroke-width="6" stroke-linecap="round"/></g><g>${[[36, 36], [50, 33], [64, 36], [29, 48], [43, 47], [57, 47], [71, 48], [33, 61], [50, 61], [67, 61], [40, 74], [60, 74], [50, 85]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9.5" fill="#D81B60"/><circle cx="${x - 3}" cy="${y - 3}" r="2.6" fill="#fff" opacity=".45"/>`).join('')}</g><g class="gt">${[[31, 44], [55, 40], [69, 56], [42, 66], [58, 80]].map(([x, y]) => `<path d="M${x} ${y}c5 6 6 8 6 11a6 6 0 0 1-12 0c0-3 1-5 6-11z" fill="#7DB8F5" stroke="#fff" stroke-width="1.2"/>`).join('')}</g>`;
const fru127 = m => `<svg class="fr127 ${m ? 'moj' : ''}" viewBox="0 0 100 100" aria-hidden="true">${FR127}</svg>`;
const barras127 = (V, max, cls) => V.map((x, i) => `<i class="${cls(x, i)}"><u style="height:${x > 0 ? Math.max(6, Math.round(Math.min(1, x / max) * 100)) : 0}%"></u></i>`).join('');

// Tarjeta de Inicio
const _ca127 = card112; card112 = function () {
  aplica122(); const D = dias112(), d = foco112(); if (!d || !d.hr || !d.mj) return _ca127.apply(this, arguments);
  const t = tx127(d), M = d.hr.map(x => x ? x[1] : 0), vieja = Date.now() - T112.h > 3 * 36e5;
  return `<section class="cj93 ti112 c127 ${d.v}"><button type="button" class="ab127" onclick="abre127('${d.f}')"><span class="ti-h">${ico112(d.v === 'si' && d.poca ? 'duda' : d.v)}<span><b class="ti-t">${tTexto(d, D, HOY()).t}</b><em>${vieja ? 'Pronóstico viejo, revisa tu internet' : tl127(d)}</em></span></span>
   ${t ? `<span class="mi127">${barras127(M, Math.max(2, ...M), () => '')}</span><span class="ej127"><small>0</small><small>6</small><small>12</small><small>18</small><small>24</small></span>` : ''}<span class="ve127">Ver el clima<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>${tira127(D, d.f)}</section>`;
};
const tira127 = (D, f) => `<div class="ti-d">${D.slice(0, 6).map(e => `<button type="button" class="${e.v} ${e.f === f ? 'on' : ''}" aria-pressed="${e.f === f}" onclick="abre127('${e.f}')"><small>${e.f === HOY() ? 'Hoy' : cap112(tNom(e.f).slice(0, 3)) + ' ' + Number(e.f.slice(8))}</small>${ico112(e.v === 'si' && e.poca ? 'duda' : e.v)}<b>${DIC112[e.v]}</b></button>`).join('')}</div>`;
function abre127(f) { const ya = vista === 'mas/clima'; CL127 = f; HS127 = null; if (ya) pinta127(); else ir('mas/clima'); }
hojaDia112 = f => { cerrar(); abre127(f); };

// La hora que más importa: la lluvia más fuerte antes de las 21; si no llueve, las 10
function hora127(d) { let b = 10, m = 0; d.hr.forEach((x, h) => { if (x && h >= 7 && h < 21 && llu127(x) && x[1] > m) { m = x[1]; b = h; } }); return b; }
function porque127(d) {
  const mm = d.no + d.ma, hm = [7, 8, 9, 10, 11, 12, 13].filter(h => moj127(d, h)).length, G = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 12c20 27 28 40 28 52a28 28 0 0 1-56 0c0-12 8-25 28-52z" fill="#4A90E2"/></svg>', SOL = '<svg viewBox="0 0 40 40" aria-hidden="true">' + IC112.sol + '</svg>';
  const CJ = ok => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M14 40h72l-7 42H21z" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/><path d="M32 54v15M50 54v15M68 54v15" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><circle cx="76" cy="28" r="20" fill="${ok ? 'var(--ok)' : 'var(--bad)'}"/><path d="${ok ? 'M67 28l7 7 12-13' : 'M69 21l14 14M83 21L69 35'}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const P = d.visto && d.visto !== 'seca' ? ['Por qué esperar', [G, D122[d.visto], 'dice el productor']] : d.v === 'no' || d.v === 'duda' ? [d.v === 'no' ? 'Por qué no cosechar' : 'Por qué esperar', [G, `${MM126(mm)} mm`, 'antes de las 14']] : d.v === 'tarde' ? ['Por qué cosechar temprano', [G, `Desde las ${d.hora || 14}`, 'empieza a llover']] : d.visto === 'seca' ? ['Por qué se puede', [SOL, 'Seca', 'dice el productor']] : ['Por qué se puede', [mm >= .3 ? G : SOL, mm >= .3 ? 'Poquita' : 'Sin lluvia', mm >= .3 ? `${MM126(mm)} mm y se seca` : 'antes de las 14']];
  const mal = d.v === 'no' || d.v === 'duda' || (d.visto && d.visto !== 'seca');
  const L = [P[1], mal ? [fru127(1), hm ? `${hm} de 7 horas` : 'Puede mojarse', hm ? 'mojada en la cosecha' : 'mientras cosechan'] : [fru127(0), 'Fruta seca', d.desde > 8 ? `desde las ${d.desde}` : 'desde temprano'], mal || d.v === 'tarde' ? [CJ(0), 'Block', d.v === 'tarde' ? 'si se moja' : 'o la rechazan'] : [CJ(1), 'La reciben', 'en la planta']];
  return `<section class="cj93 pq127"><h2>${P[0]}</h2><div>${L.map(([s, a, b]) => `<span>${s}<b>${a}</b><small>${b}</small></span>`).join('<i></i>')}</div></section>`;
}
function cayo127() {
  const K = M123 && M123.k && M123.k.viva && M123.k.f === tMas(HOY(), -1) ? M123.k : null, fresca = M123 && M123.l && M123.l.length && Date.now() - M123.l[M123.l.length - 1][0] < 5 * 36e5, ini = new Date(tMas(HOY(), -1) + 'T00:00');
  const fila = L => { const V = Array(48).fill(0); L.forEach(([t, mm]) => { const i = Math.round((t - ini) / 36e5); if (i >= 0 && i < 48) V[i] += mm; }); return V; };
  const R = [['Coihueco', fila(((M123 && M123.kl) || []).map(x => [x[1] - 36e5, x[2]]))], ['San Ignacio', fresca ? fila(M123.l.map(x => [x[0] - 36e5, x[1]])) : []]].filter(r => r[1].some(x => x >= .1));
  if (!K && !R.length) return '';
  const top = V => V.reduce((b, x, i) => x > V[b] ? i : b, 0), mx = Math.max(2, ...R.flatMap(r => r[1]));
  return `<section class="cj93 cy127"><h2>Lo que ya cayó</h2>${K ? `<div class="dos127"><span><small>Ayer</small><b>${MM126(K.ayer)} mm</b></span><span><small>Hoy</small><b>${K.hoy === null ? 'Sin dato' : MM126(K.hoy) + ' mm'}</b></span></div><p>Medido en Coihueco</p>` : ''}
   ${R.map(([n, V], r) => `<div class="me127"><div><b>${n}</b><span id="me127${r}">${lee127(V, top(V))}</span></div><div class="ba127" data-v="${V.map(x => Math.round(x * 10) / 10).join()}" data-r="${r}">${barras127(V, mx, (x, i) => (i === top(V) ? 'on ' : '') + (i === 24 ? 'hoy' : ''))}</div><div class="ej127 d"><small>Ayer</small><small>Hoy</small></div></div>`).join('')}${K || R.length ? '<p>Datos de INIA, Forestal Arauco y Ogimet</p>' : ''}</section>`;
}
const lee127 = (V, i) => `${i < 24 ? 'Ayer' : 'Hoy'} de ${i % 24} a ${i % 24 + 1}, <b>${MM126(+V[i])} mm</b>`;
function cuerpo127() {
  aplica122(); const D = dias112(); let d = D.find(x => x.f === CL127) || foco112(); if (!d || !d.hr || !d.mj) return `<div id="cl127">${T112.mal ? '<p class="empty">No pude leer el pronóstico. Revisa tu internet.</p><button type="button" class="btn" onclick="trae112(true)">Probar de nuevo</button>' : '<p class="empty">Buscando el pronóstico…</p>'}</div>`;
  CL127 = d.f; if (HS127 === null) HS127 = hora127(d); const x = tTexto(d, D, HOY()), M = d.hr.map(q => q ? q[1] : 0), mx = Math.max(2, ...M), vieja = Date.now() - T112.h > 3 * 36e5, hm = new Date(T112.h).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false });
  const Q = d.quien.map(([i, k, ta]) => ({ n: Q121[i], a: AC125[i], m: k > 1 || ta, t: k === 3 ? 'Mojada' : k === 2 ? 'A medias' : ta ? 'En la tarde' : k ? 'Poquita' : 'Seca' })).sort((a, b) => b.a - a.a);
  return `<div id="cl127">${tira127(D, d.f)}
  <section class="cj93 ti112 g127 ${d.v}"><b class="ti-t">${x.t}</b><p class="qh127">${x.c}</p>
   <div class="es127" id="es127"></div>
   <div class="li127" id="li127" role="slider" tabindex="0" aria-label="Hora del día" aria-valuemin="0" aria-valuemax="23"><div class="fa127"><span>Cosechan</span><span>Retiras</span></div><div class="ba127">${barras127(M, mx, (q, h) => d.hr[h] && d.hr[h][0] / d.hr[h][2] >= 1 / 3 && !llu127(d.hr[h]) ? 'qz' : '')}</div><div class="hu127">${M.map((_, h) => `<i class="${moj127(d, h) ? 'm' : ''}"></i>`).join('')}</div></div>
   <div class="ej127"><small>0</small><small>6</small><small>12</small><small>18</small><small>24</small></div>
   <div class="le127"><span><i class="a"></i>Lluvia</span><span><i class="m"></i>Fruta mojada</span><span><i class="s"></i>Fruta seca</span></div>
   <strong class="to127">${tl127(d)}</strong></section>
  ${porque127(d)}
  <button type="button" class="btn p" onclick="avisa112('${d.f}')">Avisar a los productores</button>
  <section class="cj93">${cua124(d)}</section>
  ${cayo127()}
  ${pre122() ? `<section class="cj93">${pre122().replace('productor?', 'productor hoy?')}</section>` : ''}
  <section class="cj93 qu127"><h2>Quién lo dice</h2>${barra121(d)}<div class="en127"><small>Aciertos en un año</small><small>Fruta</small></div>${Q.map(q => `<div><span>${q.n}</span><i><u style="width:${q.a}%"></u></i><em>${q.a}%</em><b class="${q.m ? 'm' : ''}">${q.t}</b></div>`).join('')}</section>
  ${T112.push ? '' : '<button type="button" class="btn" onclick="activa112(this)">Avísame si va a llover</button>'}
  <p class="ti-f ${vieja ? 'mal' : ''}">${vieja ? 'Pronóstico viejo, de las' : 'Actualizado a las'} ${hm}. Datos de <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></p></div>`;
}
V.m_clima = () => `<header class="hc127"><div><h1>Clima</h1><p class="sub">Coihueco</p></div><button type="button" aria-label="Cerrar" onclick="ir('inicio')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></header><main>${cuerpo127()}</main>`;

// Muestra una hora: la fruta, la lluvia y los milímetros
function pon127(h) {
  const d = dias112().find(x => x.f === CL127), e = $('#es127'), l = $('#li127'); if (!d || !e || !l) return; HS127 = h; const x = d.hr[h] || [0, 0, d.n], ll = llu127(x), qz = !ll && x[0] / x[2] >= 1 / 3, m = moj127(d, h), n = ll ? Math.min(14, 4 + Math.round(x[1] * 5)) : 0;
  const k = `${n}|${m}`; if (e.dataset.k !== k) { e.dataset.k = k; e.innerHTML = `<div class="ce127 ${ll ? 'll' : ''}">${Array.from({ length: n }, (_, i) => `<i style="left:${(i * 37 + 9) % 96}%;animation-delay:-${(i * .23 % 1).toFixed(2)}s"></i>`).join('')}${fru127(m)}</div><div class="le"></div>`; }
  e.lastElementChild.innerHTML = `<small>De ${h} a ${h + 1}</small><b>${ll ? MM126(x[1]) + ' mm' : qz ? 'Quizás llueve' : 'Sin lluvia'}</b><span class="${m ? 'm' : ''}">${m ? 'Fruta mojada' : 'Fruta seca'}</span><small>${x[0] ? `${x[0]} de ${x[2]} ven lluvia` : 'Ninguno ve lluvia'}</small>`;
  l.querySelectorAll('.ba127 i,.hu127 i').forEach((q, i) => q.classList.toggle('on', i % 24 === h)); l.setAttribute('aria-valuenow', h); l.setAttribute('aria-valuetext', `${h} horas, ${ll ? MM126(x[1]) + ' milímetros' : 'sin lluvia'}`);
}
function vivo127(corre) {
  const l = $('#li127'); if (!l) return; clearInterval(AN127); const fin = HS127, de = ev => { const r = l.getBoundingClientRect(); return Math.max(0, Math.min(23, Math.floor((ev.clientX - r.left) / r.width * 24))); };
  const va = ev => { clearInterval(AN127); const h = de(ev); if (h !== HS127) pon127(h); };
  l.onpointerdown = ev => { try { l.setPointerCapture(ev.pointerId); } catch { } va(ev); }; l.onpointermove = ev => { if (ev.buttons || ev.pointerType === 'touch') va(ev); };
  l.onkeydown = ev => { const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key]; if (s) { ev.preventDefault(); clearInterval(AN127); pon127(Math.max(0, Math.min(23, HS127 + s))); } };
  document.querySelectorAll('.me127 .ba127').forEach(b => { const V = b.dataset.v.split(','), f = ev => { const r = b.getBoundingClientRect(), i = Math.max(0, Math.min(47, Math.floor((ev.clientX - r.left) / r.width * 48))); $('#me127' + b.dataset.r).innerHTML = lee127(V, i); [...b.children].forEach((q, k) => q.classList.toggle('on', k === i)); }; b.onpointerdown = ev => { try { b.setPointerCapture(ev.pointerId); } catch { } f(ev); }; b.onpointermove = ev => { if (ev.buttons || ev.pointerType === 'touch') f(ev); }; });
  if (!corre || quieto105() || fin < 2) return pon127(fin);
  let h = 0; pon127(0); AN127 = setInterval(() => { if (!$('#li127')) return clearInterval(AN127); pon127(++h); if (h >= fin) clearInterval(AN127); }, 90);   // recorre el día una vez al abrir
}
function pinta127() { const e = $('#cl127'); if (e) { e.outerHTML = cuerpo127(); vivo127(true); } }
const _po127 = pone112; pone112 = function () { if (vista !== 'mas/clima') return _po127.apply(this, arguments); const e = $('#cl127'); if (e) { const y = scrollY; e.outerHTML = cuerpo127(); vivo127(false); scrollTo(0, y); } };
const _rn127 = render; render = function () { const r = _rn127.apply(this, arguments); if (vista === 'mas/clima') { vivo127(true); trae112(); } else clearInterval(AN127); return r; };

document.head.insertAdjacentHTML('beforeend', `<style>
.ab127{display:block;width:100%;padding:0;border:0;background:none;color:var(--tx);font:inherit;text-align:left;cursor:pointer}.ab127 .ti-h>span{display:block}.ab127 em{display:block;margin-top:4px;font-style:normal;font-size:16px;line-height:1.3;color:var(--tx2)}.c127 .ti-d{margin-top:12px}
.mi127{display:flex;align-items:flex-end;gap:2px;height:38px;margin-top:14px}.mi127 i{flex:1;height:100%;display:flex;align-items:flex-end;border-radius:3px;background:color-mix(in srgb,var(--tx) 5%,transparent)}.mi127 u,.ba127 u{display:block;width:100%;border-radius:4px 4px 0 0;background:#4A90E2;text-decoration:none}
.ej127{display:flex;justify-content:space-between;margin-top:4px}.ej127 small{font-size:13px;color:var(--tx2)}.ej127.d{justify-content:flex-start}.ej127.d small{width:50%}
.ve127{display:flex;align-items:center;justify-content:space-between;min-height:44px;margin-top:8px;font-size:17px;font-weight:700}.ve127 svg{width:20px;height:20px}
.hc127{display:flex!important;align-items:center;justify-content:space-between}.hc127 button{display:grid;place-items:center;width:44px;height:44px;border:0;border-radius:50%;background:color-mix(in srgb,var(--tx) 9%,transparent);color:var(--tx);cursor:pointer}.hc127 svg{width:22px;height:22px}
#cl127>.ti-d{margin-bottom:12px}#cl127 .cj93 h2{margin:0 0 12px;font-size:20px}#cl127 .cj93>.co124{margin-top:0}#cl127 .vi122{margin-top:0;border-top:0;padding-top:0}#cl127>.btn{margin:0 0 12px}#cl127>.ti-f{margin:4px 0 0;font-size:13px;color:var(--tx2)}.g127 .qh127{margin-top:6px;font-size:16px;line-height:1.35;color:var(--tx2)}
.es127{display:grid;grid-template-columns:132px 1fr;gap:16px;align-items:center;margin-top:16px}.ce127{position:relative;height:140px;border-radius:20px;overflow:hidden;background:color-mix(in srgb,#F3B229 16%,transparent);display:grid;place-items:center}.ce127.ll{background:color-mix(in srgb,#4A90E2 22%,transparent)}.ce127 .fr127{width:100px;height:100px}.ce127>i{position:absolute;top:-16px;width:3px;height:14px;border-radius:3px;background:#4A90E2;animation:ll127 .8s linear infinite}@keyframes ll127{to{transform:translateY(170px)}}
.fr127 .gt{opacity:0;transition:opacity .2s}.fr127.moj .gt{opacity:1}
.es127 .le small{display:block;font-size:15px;color:var(--tx2)}.es127 .le b{display:block;font-size:28px;line-height:1.1;letter-spacing:-.02em;margin:3px 0}.es127 .le span{display:block;font-size:17px;font-weight:700;color:#D81B60;margin-bottom:3px}.es127 .le span.m{color:#3B7FD0}
.li127{position:relative;margin-top:16px;touch-action:pan-y;cursor:pointer;user-select:none;-webkit-user-select:none}.li127 .ba127{height:104px}.fa127 span{position:absolute;top:0;height:128px;padding-top:4px;border-radius:10px;font-size:13px;text-align:center;color:var(--tx2);background:color-mix(in srgb,var(--tx) 5%,transparent);left:calc(100%/24*7);width:calc(100%/24*7 - 2px)}.fa127 span+span{left:calc(100%/24*14);width:calc(100%/24*6)}
.ba127{position:relative;display:flex;align-items:flex-end;padding-top:24px;box-sizing:content-box}.ba127 i{flex:1;height:100%;display:flex;align-items:flex-end;padding:0 1px}.ba127 i.on{background:color-mix(in srgb,var(--tx) 14%,transparent);border-radius:4px 4px 0 0}.ba127 i.on u{background:#1F6FD1}
.hu127{position:relative;display:flex;margin-top:4px}.hu127 i{flex:1;height:10px;background:#E94B86;border:0 solid var(--card);border-width:0 1px}.hu127 i.m{background:#7DB8F5}.hu127 i.on{transform:scaleY(1.6)}
.le127{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:8px}.le127 span{display:flex;align-items:center;gap:6px;font-size:14px;color:var(--tx2)}.le127 i{width:12px;height:12px;border-radius:4px;background:#4A90E2}.le127 .m{background:#7DB8F5}.le127 .s{background:#E94B86}.to127{display:block;margin-top:12px;font-size:18px;line-height:1.3}
.pq127>div{display:grid;grid-template-columns:1fr 14px 1fr 14px 1fr;align-items:start}.pq127 span{display:block;text-align:center}.pq127 span svg{display:block;width:58px;height:58px;margin:0 auto 8px}.pq127 b{display:block;font-size:16px;line-height:1.2}.pq127 small{display:block;margin-top:3px;font-size:13.5px;line-height:1.25;color:var(--tx2)}.pq127>div>i{width:9px;height:9px;margin-top:24px;border:solid var(--tx2);border-width:3px 3px 0 0;transform:rotate(45deg)}
.dos127{display:grid;grid-template-columns:1fr 1fr;gap:8px}.dos127 span{padding:10px 12px;border-radius:14px;background:color-mix(in srgb,#4A90E2 18%,transparent)}.dos127 small{display:block;font-size:14px;color:var(--tx2)}.dos127 b{font-size:24px}.cy127 p{margin:8px 0 0;font-size:13px;color:var(--tx2)}
.me127{margin-top:16px}.me127>div:first-child{display:flex;justify-content:space-between;gap:10px;font-size:16px}.me127 .ba127{height:64px;padding-top:8px;touch-action:pan-y;cursor:pointer;border-bottom:2px solid var(--line)}.me127 .ba127 i{padding:0 .5px}.me127 .ba127 i.hoy{box-shadow:inset 1px 0 var(--tx2)}
.qu127>div:not(.ac121){display:grid;grid-template-columns:1fr 56px 38px 82px;align-items:center;gap:8px;min-height:42px;border-top:1px solid var(--line);font-size:15px;line-height:1.2}.qu127 .en127{display:flex!important;justify-content:space-between;border:0!important;min-height:30px!important}.en127 small{font-size:13px;color:var(--tx2)}.qu127>div:not(.ac121)>i{height:7px;border-radius:4px;background:color-mix(in srgb,var(--tx) 10%,transparent);overflow:hidden}.qu127>div:not(.ac121)>i>u{display:block;height:100%;background:var(--tx2)}.qu127 em{font-style:normal;font-size:14px;color:var(--tx2)}.qu127>div:not(.ac121)>b{text-align:right;color:#D81B60}.qu127>div>b.m{color:#3B7FD0!important}
</style>`);
if (!T112.d || !T112.d[0] || !T112.d[0].mj) T112.h = 0;
render(); trae112();
