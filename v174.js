'use strict';
// v174: la carga, arriba de todo en Inicio. Dice el paso que toca: elegir la planta, cerrar la carga y registrar la venta. Se va sola cuando la carga ya está vendida.
const vendida174 = k => !!venta173(k) || comprasDe(k).some(c => S.ventas.some(v => v.lotes && c.id in v.lotes));
const pend174 = () => cargas().filter(k => comprasDe(k).length && (k.estado === 'abierta' || k.fecha >= masDias(HOY(), -21) && !vendida174(k))).sort((a, b) => (b.estado === 'abierta') - (a.estado === 'abierta') || a.fecha.localeCompare(b.fecha));
let cambia174 = '';
function fechas174(k) {
  const D = [...new Set(comprasDe(k).map(c => c.fecha))].sort(), d = f => String(+f.slice(8)); if (D.length === 1) return D[0] === HOY() ? 'De hoy' : `Del ${tNom(D[0])}`;
  return `Del ${D[0].slice(0, 7) === D[D.length - 1].slice(0, 7) ? d(D[0]) : tNom(D[0])} al ${tNom(D[D.length - 1])}`;
}
function planta174(kid, cid) { const k = carga173(kid); if (!k) return; cambia174 = ''; planta173(k, cid); listo173(cid); const y = scrollY; render(); scrollTo(0, y); }
function otra174(kid) { cambia174 = kid; const y = scrollY; render(); scrollTo(0, y); }
function carta174(k) {
  const r = resumenCarga(k), ab = k.estado === 'abierta', c = k.compId && S.compradores.find(x => x.id === k.compId), elige = !c || cambia174 === k.id, x = elige ? compara136(k.id) : null;
  const P = [['Planta', !!c], ['Cerrar', !ab], ['Vender', false]], toca = P.findIndex(p => !p[1]), bt = `<button type="button" class="btn ${elige && ab ? '' : 'p'}" onclick="${ab ? `cerrarCarga('${k.id}')` : `ventaDeCarga('${k.id}')`}">${ab ? 'Cerrar la carga' : 'Registrar la venta'}</button>`;
  return `<section class="cj93 cg174" data-k="${k.id}"><h2>${ab ? 'Falta cerrar la carga' : 'Falta vender la carga'}</h2><p>${esc(fechas174(k))}</p>
   <div class="nu174"><div><b>${coma135(Math.round(r.neto * 10) / 10)}</b><small>kilos netos</small></div><div><b>${r.cajas}</b><small>${r.cajas === 1 ? 'caja' : 'cajas'}</small></div><div><b>${clp(r.total)}</b><small>a productores</small></div></div>
   <ol class="ps174">${P.map(([t, ok], i) => `<li class="${ok ? 'ok' : i === toca ? 'va' : ''}"><i>${ok ? '' : i + 1}</i>${t}</li>`).join('')}</ol>
   ${elige ? '' : bt}${elige ? `<h3>¿A qué planta la llevas?</h3>${botones173(k.compId, x, 'planta174', k.id)}${dato173(x)}` : `<div class="va174"><span><small>${ab ? 'La llevas a' : 'La llevaste a'}</small><b>${esc(nom173(c))}</b></span><button type="button" onclick="otra174('${k.id}')">Cambiar</button></div>`}
   ${elige ? bt : ''}
   ${ab || typeof caja183 !== "function" ? "" : caja183(k)}<div class="ot174"><button type="button" onclick="avisoEntrega('${k.id}')">Avisar a la planta</button>${ab ? '' : `<button type="button" onclick="cerrarCarga('${k.id}')">Ver la carga</button>`}</div></section>`;
}
// "Vender", arriba en Inicio: si hay una sola carga esperando, abre la venta con esa fruta ya puesta
function vender174() { const L = pend174().filter(k => k.estado !== 'abierta'); L.length === 1 ? ventaDeCarga(L[0].id) : editVenta(); }
render = (_r => function () {
  const r = _r.apply(this, arguments); try {
    if (vista !== 'inicio' || esSec()) return r; const m = document.querySelector('#app main'); if (!m || m.querySelector('.cg174')) return r;
    document.querySelector('#app .hero .accion[onclick="editVenta()"]')?.setAttribute('onclick', 'vender174()');
    const L = pend174(); if (!L.length) return r; m.querySelectorAll('.vale2,.pl136').forEach(e => e.remove()); m.insertAdjacentHTML('afterbegin', L.map(carta174).join(''));
  } catch (e) { console.error('v174', e); } return r;
})(render);
document.head.insertAdjacentHTML('beforeend', `<style>
.cg174{cursor:default;padding:18px 16px}.cg174>p{margin:3px 0 0;font-size:16px;color:var(--tx2)}#app main .cg174 h2{margin:0;padding:0;font-size:24px;line-height:1.2;letter-spacing:-.01em}.cg174 h3{margin:18px 0 0;font-size:18px;line-height:1.25}
.nu174{display:flex;justify-content:space-between;gap:10px;margin:14px 0 16px}.nu174 b{display:block;font-size:27px;line-height:1.15;letter-spacing:-.02em;font-variant-numeric:tabular-nums;white-space:nowrap}.nu174 small{font-size:14px;color:var(--tx2)}
.ps174{display:grid;grid-template-columns:repeat(3,1fr);margin:0;padding:0;list-style:none}.ps174 li{position:relative;display:grid;justify-items:center;gap:6px;font-size:15px;color:var(--tx2)}.ps174 li+li:before{content:'';position:absolute;top:15px;right:calc(50% + 20px);width:calc(100% - 40px);height:2px;background:color-mix(in srgb,var(--tx) 18%,transparent)}
.ps174 i{position:relative;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;font-style:normal;font-size:16px;font-weight:700;background:color-mix(in srgb,var(--tx) 12%,transparent);color:var(--tx)}.ps174 .ok i{background:var(--ok)}.ps174 .ok i:after{content:'';width:7px;height:13px;margin-top:-3px;border:solid #fff;border-width:0 3px 3px 0;transform:rotate(45deg)}.ps174 .va{color:var(--tx);font-weight:700}.ps174 .va i{box-shadow:0 0 0 3px var(--card),0 0 0 5px var(--tx)}
.va174{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:12px 0 0;padding:12px 16px;border-radius:18px;background:color-mix(in srgb,var(--tx) 8%,transparent)}.va174 span{min-width:0}.va174 small{display:block;font-size:14px;color:var(--tx2)}.va174 b{display:block;font-size:19px;line-height:1.25;overflow-wrap:anywhere}.va174 button{flex:none;min-height:44px;padding:0 4px 0 12px;border:0;background:none;color:var(--tx);font:inherit;font-size:16px;font-weight:600;text-decoration:underline;text-underline-offset:4px;cursor:pointer}
.cg174>.btn{margin:16px 0 0;min-height:58px;font-size:19px}.cg174>.btn:not(.p){background:color-mix(in srgb,var(--tx) 12%,transparent)}.ot174{display:flex;justify-content:space-evenly;gap:8px;margin:6px 0 -8px}.ot174 button{min-height:46px;padding:0 8px;border:0;background:none;color:var(--tx2);font:inherit;font-size:16px;cursor:pointer}
</style>`);
render();
