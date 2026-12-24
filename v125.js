'use strict';
// v125: lluvia medida en Coihueco (estación El Kayser) y cuánto acertó cada pronóstico en un año contra esa estación.
const AC125 = [89, 90, 87, 90, 89, 90, 87, 91, 85];   // % de 322 días, dic 2025 a dic 2026, avisando el día antes si caía 1 mm o más. Mismo orden que Q121
const _me125 = medido123; medido123 = function () {
  const k = M123 && M123.k, mm = n => n.toLocaleString('es-CL', { maximumFractionDigits: 1 }), v = _me125.apply(this, arguments);
  if (!k || !k.viva || k.ayer === null || k.f !== tMas(HOY(), -1)) return v;
  const t = k.ayer + (k.hoy || 0), fin = />(Dejó de llover [^.<]*|Todavía llovía [^.<]*)\./.exec(v);   // la hora sale de San Ignacio, si esa estación también vio lluvia
  return `<div class="me123"><b>${t < .3 ? 'No llovió ayer ni hoy' : `Ayer ${mm(k.ayer)} mm${k.hoy === null ? '' : `, hoy ${mm(k.hoy)} mm`}`}</b><span>Lluvia medida en Coihueco, estación El Kayser.${t >= .3 && fin ? ` En San Ignacio ${fin[1][0].toLowerCase()}${fin[1].slice(1)}.` : ''}</span><small>Datos de INIA y Forestal Arauco</small></div>`;
};
trae123 = async function () {
  if (esSec() || (M123 && 'k' in M123 && Date.now() - M123.h < 60 * 6e4)) return;
  try { const j = await pide112({ que: 'medido' }); if (!j.l) return; M123 = { h: Date.now(), l: j.l, k: j.k || null }; localStorage.setItem('fr-medido', JSON.stringify(M123)); pone112(); } catch { }
};
const _hd125 = hojaDia112; hojaDia112 = function (f) {
  const r = _hd125.apply(this, arguments), q = document.querySelector('#sheetIn .qu121'), d = dias112().find(x => x.f === f); if (!q || !d) return r;
  const E = [...q.children]; E.forEach((e, i) => { const k = d.quien[i]; if (k) { e.dataset.a = AC125[k[0]]; e.firstElementChild.insertAdjacentHTML('beforeend', `<small class="ac122">Acertó ${AC125[k[0]]} de cada 100 días</small>`); } });
  E.sort((a, b) => b.dataset.a - a.dataset.a).forEach(e => q.appendChild(e));
  const s = q.nextElementSibling; if (s) s.textContent = `${diasEntre(HOY(), f) > 3 ? 'Falta harto para ese día, así que puede cambiar. ' : ''}Medido durante un año contra la lluvia real de Coihueco, avisando el día antes. Con 6 de los 9 de acuerdo acertaron 91 de cada 100 días, igual que el mejor, y se les pasaron menos lluvias.`;
  return r;
};
document.head.insertAdjacentHTML('beforeend', '<style>.me123 small{display:block;margin-top:4px;font-size:13px;color:var(--tx2)}</style>');
if (M123 && !('k' in M123)) M123.h = 0;
T112.h = Math.min(T112.h, Date.now() - 31 * 6e4);   // vuelve a calcular con los límites nuevos
render();
