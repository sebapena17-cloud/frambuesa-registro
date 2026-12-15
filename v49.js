'use strict';
// v49: venta más ordenada. Arriba: sacar foto a la guía y un resumen corto con lo importante
// (guía, kilos, precio, neto, IVA, total y cuánto ganas por kilo). Todos los demás datos de la guía quedan en una sección aparte, cerrada.

// Precio que pagaste a los productores por la fruta de esta venta ($/kg) y los kilos
function compraDeVenta(v) {
  let kgs = 0, pagado = 0, fl = 0;
  Object.entries(v.lotes || {}).forEach(([cid, k]) => {
    const c = S.compras.find(x => x.id === cid); if (!c || !kgNeto(c)) return;
    kgs += num(k); pagado += totalCompra(c) / kgNeto(c) * num(k); fl += fleteDe(c) / kgNeto(c) * num(k);
  });
  return { kgs, pagado, fl, pKg: kgs ? pagado / kgs : 0 };
}
const kgFacturados = v => num(v.kgFact) || num(v.kgEnv) || kgRecibidos(v);
const precioVentaKg = v => { const k = kgFacturados(v); return k ? totalVenta(v) / k : num(v.precio); };

function resumenVentaHTML(v) {
  const r = v.leidoGuia || {}, fila = (a, b, fuerte) => b == null || b === '' ? '' : `<div class="rg-f"><span>${a}</span>${fuerte ? `<b class="rg-g">${b}</b>` : `<b>${b}</b>`}</div>`;
  const cx = v.cxt && suma(Object.values(v.cxt), num) ? Object.entries(v.cxt).filter(x => num(x[1])).map(([t, n]) => num(n) + ' ' + pl(t)).join(' y ') : (num(v.cajas) ? num(v.cajas) + ' cajas' : '');
  const kgG = num(v.kgFact) || num(v.kgEnv), kgP = num(v.kgRec);
  const m = compraDeVenta(v), pv = precioVentaKg(v);
  let margen = '';
  if (m.kgs && pv) {
    const d = pv - m.pKg, tot = Math.round(d * Math.min(m.kgs, kgFacturados(v) || m.kgs));
    margen = `<div class="rg-m ${d >= 0 ? 'ok' : 'bad'}">
      <div class="rg-f"><span>Pagaste a los productores</span><b>${clp(m.pKg)}/kg</b></div>
      <div class="rg-f"><span>Te paga la planta</span><b>${clp(pv)}/kg</b></div>
      <div class="rg-f"><span>${d >= 0 ? 'Ganas' : 'Pierdes'} por kilo</span><b>${clp(Math.abs(d))}</b></div>
      <div class="rg-tot">${d >= 0 ? 'Ganas' : 'Pierdes'} <b>${clp(Math.abs(tot))}</b> en esta venta, antes del flete</div></div>`;
  } else if (pv) margen = `<div class="sub" style="margin-top:8px">Marca de qué carga o lotes es la fruta para ver cuánto ganas por kilo.</div>`;
  const vacio = !v.guia && !kgG && !num(v.netoFact);
  return `<div class="rg-tit">Resumen de la guía</div>
    ${vacio ? `<div class="sub" style="margin:4px 0 0">Sácale foto a la guía y aquí aparece lo importante, sin escribir nada.</div>` : `
    ${fila('Guía de despacho N°', v.guia)}${fila('Fecha', v.fecha ? fec(v.fecha) : '')}${fila('Cajas', cx)}
    ${fila('Kilos de tu guía', kgG ? kg(kgG) : '')}${fila('Kilos que pesó la planta', kgP ? kg(kgP) : '')}
    ${kgG && kgP ? `<div class="sub" style="margin:2px 0 6px">La planta pesó ${kg(Math.abs(kgP - kgG))} ${kgP >= kgG ? 'más' : 'menos'} que tu guía.</div>` : ''}
    ${fila('Precio por kilo', num(v.precio) ? clp(num(v.precio)) : '')}
    ${fila('Neto', clp(totalVenta(v)))}${v.iva ? fila('IVA 19%', clp(ivaVenta(v))) : ''}${fila('Total a cobrar', clp(brutoVenta(v)), true)}`}
    ${margen}${r.tipos && r.tipos.length ? `<div class="sub" style="margin-top:6px">Leído por la IA de ${r.tipos.length} hoja${r.tipos.length > 1 ? 's' : ''}. Revisa que coincida con el papel.</div>` : ''}`;
}
pintarResumenGuia = function () { const b = $('#resGuia'); if (b && F) b.innerHTML = resumenVentaHTML(F); };

if (!document.getElementById('css49')) document.head.insertAdjacentHTML('beforeend', `<style id="css49">
#guiaTop{margin:12px 0 4px}
#guiaTop .dos{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}
#guiaTop .dos .btn{min-width:0;width:auto;margin:0;white-space:normal;text-align:center}
#guiaTop,#resGuia{max-width:100%;box-sizing:border-box;min-width:0}
.rg-f span{min-width:0}.rg-f b{white-space:nowrap}
#resGuia{margin-top:10px;padding:14px 16px}
.rg-tit{font-weight:800;font-size:17px;margin-bottom:6px}
.rg-f{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:4px 0;border-bottom:1px solid color-mix(in srgb,currentColor 8%,transparent)}
.rg-f span{opacity:.7}
.rg-g{font-size:20px}
.rg-m{margin-top:12px;padding:10px 12px;border-radius:14px;background:color-mix(in srgb,var(--ok) 12%,transparent)}
.rg-m.bad{background:color-mix(in srgb,var(--bad) 12%,transparent)}
.rg-m .rg-f{border:0}
.rg-tot{margin-top:6px;font-size:15px}
.rg-m.ok .rg-tot b{color:var(--ok)}.rg-m.bad .rg-tot b{color:var(--bad)}
#datosGuia>summary small{font-weight:400}
</style>`);

const _ev49 = editVenta;
editVenta = function () {
  const res = _ev49.apply(this, arguments); if (!F || !$('#calcV')) return res;
  const sh = $('#sheetIn');
  // quitar el botón viejo y el resumen viejo
  sh.querySelectorAll('input[type=file][onchange^="leerGuia"]').forEach(i => i.closest('label')?.remove());
  $('#resGuia')?.remove();
  // arriba: foto de la guía + resumen
  const sub = sh.querySelector('p.sub');
  sub?.insertAdjacentHTML('afterend', `<div id="guiaTop">
    <div class="dos"><label class="btn p">Sacar foto a la guía<input type="file" accept="image/*" capture="environment" hidden onchange="leerGuia(this.files[0])"></label>
    <label class="btn">Elegir hojas<input type="file" accept="image/*" multiple hidden onchange="leerGuia(this.files[0],[...this.files].slice(1))"></label></div>
    <div class="sub" style="margin:6px 2px 0">Puedes elegir las 3 hojas juntas: guía de pesaje, anexo y tu guía de despacho.</div>
    <div id="resGuia" class="card"></div></div>`);
  // datos completos de la guía: cerrados y con el neto adentro
  const dg = $('#datosGuia');
  if (dg) {
    dg.open = false; const s = dg.querySelector('summary'); if (s) s.innerHTML = 'Todos los datos de la guía <small>para revisar o corregir</small>';
    const n = $('#f_netoFact'); if (n) { const l = n.previousElementSibling; dg.appendChild(l); dg.appendChild(n); }
  }
  pintarResumenGuia();
  return res;
};
const _cv49 = calcV;
calcV = function () { const r = _cv49.apply(this, arguments); pintarResumenGuia(); return r; };

// Reportes: margen por kilo, total y por venta
const _rep49 = V.m_reporte;
V.m_reporte = function () {
  const h = _rep49.apply(this, arguments);
  const mes = sub.mes || HOY().slice(0, 7), f = sub.rep === 'temp' ? enTemporada : x => delMes(x, mes);
  const Vs = S.ventas.filter(f).filter(v => compraDeVenta(v).kgs);
  if (!Vs.length) return h;
  let kgs = 0, pag = 0, cob = 0;
  const L = Vs.slice().sort((a, b) => b.fecha.localeCompare(a.fecha)).map(v => {
    const m = compraDeVenta(v), pv = precioVentaKg(v), d = pv - m.pKg; kgs += m.kgs; pag += m.pagado; cob += pv * m.kgs;
    return `<div class="item" onclick="editVenta('${v.id}')"><div><div class="t">Despacho N° ${v.folio || '—'} · ${fec(v.fecha)}</div><div class="d">Pagaste ${clp(m.pKg)}/kg · te pagan ${clp(pv)}/kg</div></div><div class="m" style="color:${d >= 0 ? 'var(--ok)' : 'var(--bad)'}">${d >= 0 ? '+' : '−'}${clp(Math.abs(d))}/kg</div></div>`;
  }).join('');
  const d = kgs ? (cob - pag) / kgs : 0;
  const bloque = `<h2 style="margin-left:4px">Cuánto ganas por kilo</h2>
  <div class="card"><table>
   <tr><td>Pagaste a los productores</td><td>${clp(kgs ? pag / kgs : 0)}/kg</td></tr>
   <tr><td>Te pagan las plantas</td><td>${clp(kgs ? cob / kgs : 0)}/kg</td></tr>
   <tr><td><b>${d >= 0 ? 'Ganas' : 'Pierdes'} por kilo</b></td><td style="color:${d >= 0 ? 'var(--ok)' : 'var(--bad)'}"><b>${clp(Math.abs(d))}</b></td></tr>
   <tr><td>En ${kg(kgs)} vendidos</td><td style="color:${d >= 0 ? 'var(--ok)' : 'var(--bad)'}">${d >= 0 ? '' : '−'}${clp(Math.abs(cob - pag))}</td></tr>
  </table><div class="sub" style="margin-top:6px">Antes de fletes y otros gastos. Solo ventas con lotes marcados.</div></div>${L}`;
  return h.replace(/(<h2 style="margin-left:4px">Productores<\/h2>)/, m => bloque + m);
};

// el resumen ya muestra lo importante: los datos completos de la guía se quedan cerrados
abrirGuia = function () { const d = $("#datosGuia"); if (d) d.open = false; };
