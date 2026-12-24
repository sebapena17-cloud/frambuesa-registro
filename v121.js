'use strict';
// v121: el clima dice la conclusión de los 9 pronósticos, cuántos coinciden y qué dice cada uno.
const Q121 = ['Centro europeo', 'Estados Unidos', 'Alemania', 'Francia', 'Canadá', 'Reino Unido', 'Japón', 'China', 'Europeo con inteligencia artificial'];
// Cuántos respaldan la conclusión. Con lluvia en la tarde se cuenta la tarde.
function acuerdo121(d) {
  const a = d.v === 'no' ? d.mal : d.v === 'tarde' ? d.tar : d.v === 'duda' ? d.mal + d.medio : d.quien ? d.quien.filter(q => q[1] < 2 && !q[2]).length : d.n - d.mal, p = a / d.n;
  return { a, t: d.v === 'duda' ? 'No está claro' : p >= .85 && diasEntre(HOY(), d.f) <= 3 ? 'Casi seguro' : p >= .65 ? 'Lo más probable' : 'Puede cambiar' };
}
const barra121 = d => { const x = acuerdo121(d); return `<div class="ac121"><div><b>${x.t}</b><span>${d.v === 'duda' ? `${d.mal + d.medio} de ${d.n} dicen mojada` : `${x.a} de ${d.n} coinciden`}</span></div><i>${Array.from({ length: d.n }, (_, i) => `<u class="${i < x.a ? 'on ' + d.v : ''}"></u>`).join('')}</i></div>`; };
const _ca121 = card112; card112 = function () {
  const h = _ca121.apply(this, arguments), d = foco112(); if (!d || !('poca' in d)) return h;
  return h.replace('<span class="ti-q">', `<button type="button" class="bt121" onclick="hojaDia112('${d.f}')" aria-label="Ver qué dice cada pronóstico">${barra121(d)}</button><span class="ti-q">`);
};
const _hd121 = hojaDia112; hojaDia112 = function (f) {
  const r = _hd121.apply(this, arguments), d = dias112().find(x => x.f === f), s = $('#sheetIn .sub'); if (!d || !s || !('poca' in d)) return r;
  const lejos = diasEntre(HOY(), f) > 3;
  s.outerHTML = `${barra121(d)}<h2>Qué dice cada uno</h2><div class="qu121">${d.quien.map(([i, k, t]) => `<div><span>${Q121[i]}</span><b class="${k > 1 || t ? 'm' : ''}">${k === 3 ? 'Fruta mojada' : k === 2 ? 'A medias' : t ? 'Lluvia en la tarde' : k ? 'Poquita y se seca' : 'Seco'}</b></div>`).join('')}</div>
   <p class="sub">${lejos ? 'Falta harto para ese día, así que puede cambiar.' : 'Dice que no cuando caen más de 5 mm o la fruta no alcanza a secarse para cosechar. En saber si llovía o no, juntarlos acertó 9 de cada 10 mañanas.'}</p>`; return r;
};
document.head.insertAdjacentHTML('beforeend', `<style>.bt121{display:block;width:100%;margin-top:14px;padding:0;border:0;background:none;color:var(--tx);font:inherit;text-align:left;cursor:pointer}.ac121{margin:12px 0}.bt121 .ac121{margin:0}.ac121>div{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.ac121 b{font-size:18px}.ac121 span{font-size:15px;color:var(--tx2)}.ac121 i{display:flex;gap:4px;margin-top:8px}.ac121 u{flex:1;height:9px;border-radius:5px;background:color-mix(in srgb,var(--tx) 14%,transparent)}.ac121 u.on{background:var(--ok)}.ac121 u.no,.ac121 u.tarde{background:#4A90E2}.ac121 u.duda{background:#F3B229}.qu121>div{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:44px;border-top:1px solid var(--line);font-size:16px}.qu121 b{white-space:nowrap;color:var(--ok)}.qu121 b.m{color:#4A90E2}</style>`);
if (T112.d && !('poca' in (T112.d[0] || {}))) { T112.h = 0; }   // lo guardado era con la regla antigua
render();
