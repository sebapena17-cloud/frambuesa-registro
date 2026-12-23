'use strict';
// v113: cajas con las plantas, a la vista en Inicio: quién te debe, a quién le debes, y anotar cuando te las devuelven.
function plantas113() {
  const M = movsCajas().filter(m => m.q.startsWith('e:') && m.tipo !== 'Pallet');
  return S.compradores.map(c => { const s = {}; M.filter(m => m.q === 'e:' + c.id).forEach(m => { s[m.tipo] = (s[m.tipo] || 0) + num(m.n); }); const L = Object.entries(s).filter(x => x[1]); return { c, L, deben: L.filter(x => x[1] > 0), debo: L.filter(x => x[1] < 0) }; }).filter(x => x.L.length).sort((a, b) => (b.deben.length > 0) - (a.deben.length > 0) || a.debo.length - b.debo.length);
}
const cx113 = L => L.map(([t, n]) => `${Math.abs(n)} ${Math.abs(n) === 1 ? t.toLowerCase() : pl(t)}`).join(' y ');
const _ai113 = armarInicio;
armarInicio = function () {
  const r = _ai113.apply(this, arguments); if (esSec()) return r; const main = document.querySelector('#app main'), P = plantas113(); if (!main || !P.length || main.querySelector('.pl113')) return r;
  const h = `<section class="cj93 pl113"><span class="cj93-h"><b>Cajas con las plantas</b></span>${P.map(x => `<button type="button" onclick="planta113('${x.c.id}')"><b>${esc(x.c.nombre.trim())}</b>${x.deben.length ? `<span class="si">Te debe ${cx113(x.deben)}</span>` : ''}${x.debo.length ? `<span>Le debes ${cx113(x.debo)}</span>` : ''}</button>`).join('')}</section>`;
  const c = main.querySelector('.pr98') || main.querySelector('.cj93[onclick="hojaStock()"]'); c ? c.insertAdjacentHTML('afterend', h) : main.insertAdjacentHTML('beforeend', h); return r;
};
function planta113(cid) {
  const x = plantas113().find(y => y.c.id === cid); if (!x) return; const M = movsCajas().filter(m => m.q === 'e:' + cid && m.tipo !== 'Pallet');
  hoja(`<h3>Cajas con ${esc(x.c.nombre.trim())}</h3>${x.deben.length ? `<div class="g113">${x.deben.map(([t, n]) => `<div>${caja108(...COL108(t))}<span>Te debe<b>${n} ${n === 1 ? t.toLowerCase() : pl(t)}</b></span></div>`).join('')}</div>` : ''}${x.debo.length ? `<p>Le debes ${cx113(x.debo)}.</p>` : ''}
   ${x.deben.map(([t, n]) => `<button class="btn p" onclick="devol113('${cid}','${esc(t)}',${n})">Me devolvió ${x.deben.length > 1 ? pl(t) : 'cajas'}</button>`).join('')}<button class="btn" onclick="editCajaMov(null,'e:${cid}','recibi')">Me prestó cajas</button>
   <h2>Movimientos</h2>${M.map(m => `<div class="ln98" onclick="${m.ref}"><span><b>${fec(m.f).slice(0, 5)}</b><small>${esc(m.t)}</small></span><b>${esc(m.tipo)}</b></div>`).join('')}<button class="btn" onclick="cerrar()">Cerrar</button>`);
}
function devol113(cid, t, n) {
  hoja(`<h3>${esc(comp(cid).nombre.trim())} me devolvió</h3><label for="dv113">Cuántas ${esc(pl(t))}</label><input id="dv113" inputmode="numeric" value="${n}"><button class="btn p" onclick="guarda113('${cid}','${esc(t)}')">Guardar</button><button class="btn" onclick="planta113('${cid}')">Volver</button>`);
}
function guarda113(cid, t) {
  const v = $('#dv113').value.trim(); if (!/^[1-9]\d*$/.test(v)) return toast('Escribe cuántas te devolvió');
  upsert(S.cajas, { id: id(), fecha: HOY(), quien: 'e:' + cid, mov: 'recibi', n: v, tipo: t, guia: '', nota: 'Devolución' }); guardar(); cerrar(); render(); try { sonar('ok'); } catch { } toast(`Anotado: te devolvió ${v}`);
}
document.head.insertAdjacentHTML('beforeend', `<style>.pl113>button{display:block;width:100%;min-height:58px;padding:11px 0;border:0;border-top:1px solid var(--line);background:none;color:var(--tx);font:inherit;text-align:left;cursor:pointer}.pl113>.cj93-h{margin-bottom:10px}.pl113 button b{display:block;font-size:17px}.pl113 button span{display:block;margin-top:2px;font-size:16px;color:var(--tx2)}.pl113 button .si{color:var(--ok);font-weight:600}.g113>div{display:flex;align-items:center;gap:14px;margin:12px 0}.g113 svg{width:84px;flex:none}.g113 .fr{display:none}.g113 span{font-size:16px;color:var(--tx2)}.g113 b{display:block;font-size:26px;line-height:1.1;color:var(--tx)}</style>`);
render();
