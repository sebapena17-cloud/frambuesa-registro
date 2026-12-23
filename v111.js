'use strict';
// v111: llamar a los productores con un toque, desde Inicio. Si falta el número se guarda ahí mismo.
const num111 = t => { let d = String(t || '').replace(/\D/g, '').replace(/^00/, ''); if (d.length === 8) d = '9' + d; if (d.length === 9) d = '56' + d; return d.length === 11 && d.startsWith('56') ? '+' + d : ''; };
const lindo111 = t => { const n = num111(t); return n ? `${n.slice(3, 4)} ${n.slice(4, 8)} ${n.slice(8)}` : String(t || ''); };
const FON111 = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1z"/></svg>';
// Primero los que entregaron hace menos
function lista111() { const u = p => S.compras.reduce((m, c) => c.prodId === p.id && c.fecha > m ? c.fecha : m, ''); return S.productores.map(p => [p, u(p)]).sort((a, b) => b[1].localeCompare(a[1]) || a[0].nombre.localeCompare(b[0].nombre)).map(x => x[0]); }
const boton111 = p => { const n = num111(p.tel), nom = esc(p.nombre.trim()); return n
  ? `<a class="ll111" href="tel:${n}" aria-label="Llamar a ${nom}"><i>${FON111}</i><span>${nom}</span></a>`
  : `<button type="button" class="ll111 no" onclick="tel111('${p.id}')"><i>${FON111}</i><span>${nom}<small>Poner número</small></span></button>`; };
function tel111(pid) {
  const p = prod(pid);
  hoja(`<h3>Número de ${esc(p.nombre.trim())}</h3><label for="tel111">Teléfono</label><input id="tel111" type="tel" inputmode="tel" autocomplete="off" placeholder="9 1234 5678" value="${esc(p.tel ? lindo111(p.tel) : '')}" onkeydown="if(event.key==='Enter')guardaTel111('${pid}')">
  <button class="btn p" onclick="guardaTel111('${pid}')">Guardar</button>`);
  setTimeout(() => $('#tel111')?.focus(), 80);
}
function guardaTel111(pid) {
  const v = $('#tel111').value.trim(), n = num111(v), p = S.productores.find(x => x.id === pid); if (!p) return;
  if (v && !n) return toast('Revisa el número: son 9 dígitos y parte con 9');
  p.tel = n; p._mod = new Date().toISOString(); guardar(); cerrar(); render(); toast(n ? 'Número guardado' : 'Número borrado');
}
function hojaTels111() {
  hoja(`<h3>Números</h3><p class="sub">Toca uno para cambiarlo.</p>${lista111().map(p => `<button type="button" class="p98" onclick="tel111('${p.id}')"><span><b>${esc(p.nombre.trim())}</b><small>${p.tel ? esc(lindo111(p.tel)) : 'Sin número'}</small></span></button>`).join('')}<button class="btn" onclick="cerrar()">Cerrar</button>`);
}
const _ai111 = armarInicio;
armarInicio = function () {
  const r = _ai111.apply(this, arguments); if (esSec() || !S.productores.length) return r;
  const main = document.querySelector('#app main'); if (!main || main.querySelector('.t111')) return r;
  const h = `<section class="cj93 t111"><span class="cj93-h"><b>Llamar a un productor</b><button type="button" onclick="hojaTels111()">Cambiar números</button></span><div class="g111">${lista111().map(boton111).join('')}</div></section>`, c = main.querySelector('.cj93:not(.pg97)');
  c ? c.insertAdjacentHTML('beforebegin', h) : main.insertAdjacentHTML('beforeend', h); return r;
};
// También en la hoja de cajas de cada productor
const _hp111 = hojaProd98; hojaProd98 = function (pid) { const r = _hp111.apply(this, arguments), h = $('#sheetIn h3'); if (h && !esSec()) h.insertAdjacentHTML('afterend', `<div class="g111 u">${boton111(prod(pid))}</div>`); return r; };
document.head.insertAdjacentHTML('beforeend', `<style>
.t111 .cj93-h button{min-height:44px;margin:-12px 0;padding:0;border:0;background:none;color:var(--tx2);font:inherit;font-size:15px;text-decoration:underline;cursor:pointer}
.g111{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.g111.u{grid-template-columns:1fr;margin-bottom:12px}
.ll111{display:flex;align-items:center;gap:10px;min-width:0;min-height:58px;padding:8px 10px;border:0;border-radius:14px;background:color-mix(in srgb,var(--tx) 8%,transparent);color:var(--tx);font:inherit;font-size:16px;font-weight:600;line-height:1.15;text-align:left;text-decoration:none;cursor:pointer}.ll111:active{transform:scale(.97)}
.ll111 i{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#1E8E4E;color:#fff}.ll111 svg{width:21px}.ll111 span{min-width:0;overflow-wrap:anywhere}.ll111 small{display:block;margin-top:2px;font-size:14px;font-weight:400;color:var(--tx2)}.ll111.no i{background:color-mix(in srgb,var(--tx) 14%,transparent);color:var(--tx2)}
</style>`);
render();
