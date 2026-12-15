'use strict';
// v54: los montos de la venta se pueden corregir a mano, a la vista (no escondidos). Lo que escribes tú manda:
// volver a escanear no lo pisa.

const _pg54 = ponerGuia;
ponerGuia = function (r) {
  if (F && F.montoManual) { const k = { n: F.netoFact, i: F.ivaFact, kg: F.kgFact, p: F.precio }; _pg54(r); F.netoFact = k.n; F.ivaFact = k.i; F.kgFact = k.kg; F.precio = k.p; const pr = $('#f_precio'); if (pr) pr.value = F.precio; pintarMontos54(); return; }
  _pg54(r);
};
function pintarMontos54() {
  const b = $('#montos54'); if (!b || !F) return;
  const neto = totalVenta(F), iva = ivaVenta(F);
  b.innerHTML = `<div class="m54-h"><b>Montos de la venta</b><span>${F.montoManual ? 'corregidos por ti' : 'si la foto se leyó mal, corrígelos aquí'}</span></div>
   <div class="m54-g">
    <label>Kilos de tu guía<input id="m54kg" inputmode="decimal" value="${esc(String(F.kgFact ?? ''))}" placeholder="${esc(String(Math.round(kgCobrar(F) * 10) / 10 || ''))}"></label>
    <label>Precio por kilo<input id="m54pr" inputmode="numeric" value="${esc(String(F.precio ?? ''))}"></label>
    <label>Neto (sin IVA)<input id="m54ne" inputmode="numeric" value="${esc(String(F.netoFact || ''))}" placeholder="${neto ? neto.toLocaleString('es-CL') : ''}"></label>
    <label>IVA<input id="m54iv" inputmode="numeric" value="${esc(String(F.ivaFact || ''))}" placeholder="${iva ? iva.toLocaleString('es-CL') : ''}"></label>
   </div>
   <div class="m54-t"><span>Total factura</span><b>${clp(neto + iva)}</b></div>
   ${F.montoManual ? `<button type="button" class="btn" onclick="F.montoManual=false;F.netoFact='';F.ivaFact='';pintarMontos54();calcV()">Volver a calcular solo</button>` : ''}`;
  const n = v => String(v).replace(/[^\d,.-]/g, '');
  const on = (idf, fn) => $(idf).addEventListener('change', e => { fn(e.target.value); F.montoManual = true; calcV(); pintarMontos54(); });
  on('#m54kg', v => { F.kgFact = num(n(v).replace(',', '.')) || ''; if (!$('#m54ne').value) F.netoFact = ''; });
  on('#m54pr', v => { F.precio = num(n(v).replace(/\./g, '')) || ''; const p = $('#f_precio'); if (p) p.value = F.precio; F.netoFact = ''; F.ivaFact = ''; });
  on('#m54ne', v => { F.netoFact = num(n(v).replace(/\./g, '')) || ''; F.ivaFact = ''; const i = $('#f_netoFact'); if (i) i.value = F.netoFact; });
  on('#m54iv', v => { F.ivaFact = num(n(v).replace(/\./g, '')) || ''; });
}
const _ev54 = editVenta;
editVenta = function () {
  const r = _ev54.apply(this, arguments);
  if (F && $('#calcV') && !$('#montos54')) {
    const ref = $('#resGuia') || $('#calcV');
    ref.insertAdjacentHTML('afterend', '<div id="montos54" class="card"></div>');
    // el neto escondido ya no hace falta a la vista
    const ni = $('#f_netoFact'); if (ni) { ni.previousElementSibling?.tagName === 'LABEL' && ni.previousElementSibling.remove(); ni.type = 'hidden'; }
    pintarMontos54();
  }
  return r;
};
const _cv54 = calcV;
calcV = function () { const r = _cv54.apply(this, arguments); const a = document.activeElement; if (!(a && /^m54/.test(a.id))) pintarMontos54(); return r; };
// En el comprobante: botón para ir directo a corregir
const _vr54 = verRegistro;
verRegistro = function (tipo, rid) {
  const r = _vr54.apply(this, arguments);
  if (tipo === 'venta') { const s = document.querySelector('.bol-sep'); if (s) s.insertAdjacentHTML('beforebegin', `<button type="button" class="btn" style="margin-top:14px" onclick="document.getElementById('montos54')?.scrollIntoView({behavior:'smooth',block:'center'})">Corregir montos</button>`); }
  return r;
};
if (!document.getElementById('css54')) document.head.insertAdjacentHTML('beforeend', `<style id="css54">
#montos54{padding:14px}.m54-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px}.m54-h span{font-size:12.5px;color:var(--tx2,#888)}
.m54-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}.m54-g label{margin:0;font-size:13px;color:var(--tx2,#777)}.m54-g input{margin-top:4px;width:100%}
.m54-t{display:flex;justify-content:space-between;align-items:baseline;margin-top:12px;padding-top:10px;border-top:1px solid color-mix(in srgb,currentColor 12%,transparent)}.m54-t b{font-size:22px}
#montos54 .btn{margin-top:10px}
</style>`);
