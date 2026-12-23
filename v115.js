'use strict';
// v115: las cajas que saca Sebastián son de su tata y a él se las entrega Vitafood. La deuda es con el tata, no con la planta.
// Los registros no cambian: lo que Vitafood "prestó" es lo que sacó del tata, y lo que vuelve a Vitafood con fruta le baja la deuda.
const esTata115 = c => !!c && /vita\s*food/i.test(c.nombre || ''), vita115 = () => S.compradores.find(esTata115);
function tata115() {
  const c = vita115(); if (!c) return null; const M = movsCajas().filter(m => m.q === 'e:' + c.id && m.tipo !== 'Pallet'), s = {}; M.forEach(m => { s[m.tipo] = (s[m.tipo] || 0) + num(m.n); });
  const T = Object.keys(s).filter(t => s[t] < 0); return { c, debo: T.map(t => [t, -s[t]]), M: M.filter(m => S.cajas.some(k => k.quien === m.q && k.mov === 'recibi' && tipoC(k.tipo) === m.tipo)) };
}
const _pl115 = plantas113;
plantas113 = function () { return _pl115().map(x => esTata115(x.c) ? { ...x, debo: [], L: x.deben } : x).filter(x => x.L.length); };
const _ai115 = armarInicio;
armarInicio = function () {
  const r = _ai115.apply(this, arguments); if (esSec()) return r; const main = document.querySelector('#app main'), t = tata115(); if (!main || !t || main.querySelector('.ta115')) return r;
  const h = `<button type="button" class="cj93 ta115" onclick="hojaTata115()"><span class="cj93-h"><b>Cajas de mi tata</b><span>Ver ›</span></span>${t.debo.length ? t.debo.map(([k, n]) => `<span class="ta-n">${caja108(...COL108(k))}<span><b>${n}</b> ${esc(n === 1 ? k.toLowerCase() : pl(k))} por devolver</span></span>`).join('') : '<span class="ta-n">No le debes cajas</span>'}</button>`;
  const c = main.querySelector('.pl113') || main.querySelector('.pr98') || main.querySelector('.cj93[onclick="hojaStock()"]'); c ? c.insertAdjacentHTML('beforebegin', h) : main.insertAdjacentHTML('beforeend', h); return r;
};
function hojaTata115() {
  const t = tata115(); if (!t) return; const saque = suma(t.M.filter(m => m.n < 0), m => -m.n), volvio = suma(t.M.filter(m => m.n > 0), m => m.n), st = stockCajas().n, cf = conFruta98(), l = (a, b) => `<div class="ln98"><span><b>${a}</b></span><b>${b}</b></div>`;
  const otras = plantas113().filter(x => !esTata115(x.c) && x.deben.length);
  hoja(`<h3>Cajas de mi tata</h3><p class="sub">Vitafood se las entrega a él y tú las sacas.</p>${l('Has sacado', saque)}${l('Ya devolviste', volvio)}${l('Te falta devolver', saque - volvio)}
   <button class="btn p" onclick="mueve115('recibi')">Saqué cajas</button><button class="btn" onclick="mueve115('entregue')">Le devolví vacías</button>
   <h2>Dónde están las cajas</h2>${l('En la casa', st === null ? '<button class="btn s" onclick="hojaStock()">Contar</button>' : st)}${l('Con los productores', suma(conProd98(), x => x.n))}${cf ? l('Con fruta, por entregar', cf) : ''}${otras.map(x => l(esc(x.c.nombre.trim()), suma(x.deben, y => y[1]))).join('')}
   <h2>Movimientos</h2>${t.M.map(m => `<div class="ln98" onclick="${m.ref}"><span><b>${fec(m.f).slice(0, 5)}</b><small>${m.n < 0 ? 'Sacaste' : /con fruta/.test(m.t) ? 'Volvieron a Vitafood con fruta' : 'Devolviste vacías'}</small></span><b>${Math.abs(m.n)} ${esc(pl(m.tipo))}</b></div>`).join('')}<button class="btn" onclick="cerrar()">Cerrar</button>`);
}
function mueve115(mov, tipo) {
  const T = S.cfg.tiposCaja, t = tipo || (tata115().debo[0] || [])[0] || T[T.length - 1], v = $('#mv115')?.value || '';
  hoja(`<h3>${mov === 'recibi' ? 'Saqué cajas de mi tata' : 'Le devolví cajas a mi tata'}</h3><label>Color</label><div class="seg">${T.map(k => `<button type="button" class="${k === t ? 'on' : ''}" onclick="mueve115('${mov}','${esc(k)}')">${esc(k)}</button>`).join('')}</div><label for="mv115">Cuántas</label><input id="mv115" inputmode="numeric" value="${esc(v)}"><button class="btn p" onclick="guarda115('${mov}','${esc(t)}')">Guardar</button><button class="btn" onclick="hojaTata115()">Volver</button>`);
}
function guarda115(mov, tipo) {
  const v = $('#mv115').value.trim(), c = vita115(); if (!/^[1-9]\d*$/.test(v)) return toast('Escribe cuántas cajas');
  upsert(S.cajas, { id: id(), fecha: HOY(), quien: 'e:' + c.id, mov, n: v, tipo, guia: '', nota: 'De mi tata' }); guardar(); cerrar(); render(); try { sonar('ok'); } catch { } toast(mov === 'recibi' ? `Anotado: sacaste ${v}` : `Anotado: devolviste ${v}`);
}
// Los avisos y la pantalla Cajas también dicen que la deuda es con el tata
const _al115 = alertas; alertas = function () { const c = vita115(), a = _al115.apply(this, arguments); return c ? a.map(x => [x[0], String(x[1]).replace(`Le debes a <b>${esc(nomQ('e:' + c.id))}</b>`, 'Le debes a <b>Mi tata</b>'), ...x.slice(2)]) : a; };
const _me115 = V.m_envases; V.m_envases = function () { const h = _me115.apply(this, arguments), c = vita115(); if (!c) return h; const i = h.indexOf(`onclick="editComp('${c.id}')"`); if (i < 0) return h; const j = h.indexOf('class="item"', i + 10), k = j < 0 ? h.length : j; return h.slice(0, i) + h.slice(i, k).replace(/le debes/g, 'a tu tata le debes') + h.slice(k); };
const _td115 = todo107; todo107 = function () { const r = _td115.apply(this, arguments), t = tata115(); return typeof r === 'string' && t ? `CAJAS DEL TATA: las cajas que saca Sebastián son de su tata, y al tata se las entrega Vitafood. La deuda de cajas es con el tata, no con Vitafood. Le falta devolver: ${cx113(t.debo) || 'nada'}.\n` + r : r; };
document.head.insertAdjacentHTML('beforeend', `<style>.ta115{display:block;width:100%;text-align:left}.ta-n{display:flex;align-items:center;gap:14px;margin-top:12px;font-size:17px;color:var(--tx2)}.ta-n svg{width:74px;flex:none}.ta-n .fr{display:none}.ta-n b{font-size:34px;line-height:1;letter-spacing:-.03em;color:var(--tx)}</style>`);
render();
