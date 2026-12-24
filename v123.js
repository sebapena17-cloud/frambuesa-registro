'use strict';
// v123: la lluvia que midió la estación oficial más cercana con datos abiertos, Chillán Mayulermo, a 22 km. Solo informa: no cambia la conclusión.
let M123 = null; try { M123 = JSON.parse(localStorage.getItem('fr-medido') || 'null'); } catch { }
function medido123() {
  if (!M123 || !M123.l || !M123.l.length) return ''; const L = M123.l, fin = L[L.length - 1][0]; if (Date.now() - fin > 5 * 36e5) return '';   // la estación dejó de mandar
  const ini = new Date(); ini.setDate(ini.getDate() - 1); ini.setHours(14, 0, 0, 0);
  const R = L.filter(x => x[0] > +ini), t = R.reduce((a, x) => a + x[1], 0), u = R.filter(x => x[1] >= .1).pop(), hh = m => new Date(m).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false }), mm = n => n.toLocaleString('es-CL', { maximumFractionDigits: 1 });
  const dia = u && new Date(u[0]).toDateString() === new Date().toDateString() ? 'hoy' : 'ayer';
  return `<div class="me123"><b>${!u ? 'No llovió' : `Llovió ${mm(t)} mm`}</b><span>${!u ? 'Desde ayer a las 14' : fin - u[0] < 1 ? `Todavía llovía a las ${hh(fin)}` : `Dejó de llover ${dia} a las ${hh(u[0])}`}. Medido desde ayer a las 14 hasta las ${hh(fin)} en la estación de San Ignacio, a 22 km de Coihueco.</span></div>`;
}
const _ca123 = card112; card112 = function () { const h = _ca123.apply(this, arguments), m = medido123(); return m ? h.replace('<div class="vi122">', m + '<div class="vi122">') : h; };
async function trae123() {
  if (esSec() || (M123 && Date.now() - M123.h < 30 * 6e4)) return;
  try { const j = await pide112({ que: 'medido' }); if (!j.l) return; M123 = { h: Date.now(), l: j.l }; localStorage.setItem('fr-medido', JSON.stringify(M123)); pone112(); } catch { }
}
const _tr123 = trae112; trae112 = async function () { const r = await _tr123.apply(this, arguments); await trae123(); return r; };
document.head.insertAdjacentHTML('beforeend', `<style>.me123{margin-top:14px;padding:12px 14px;border-radius:14px;background:color-mix(in srgb,#4A90E2 18%,transparent)}.me123 b{display:block;font-size:18px}.me123 span{font-size:15px;line-height:1.3}</style>`);
render();
