'use strict';
// v15: el descuento lo hace la planta; se le traspasa a cada productor y se descuenta en su próximo pago.

// ---------- Compra: sin descuento propio ----------
const _ec15 = editCompra;
editCompra = function (cid, pidPre, pre) {
  _ec15(cid, pidPre, pre);
  if (!F || !$('#f_desc')) return;
  if (!num(F.desc)) { const box = $('#f_desc').closest('.row > div'); if (box) box.style.display = 'none'; }
  const dp = descPlantaC(F);
  if (dp) $('#calcC')?.insertAdjacentHTML('beforebegin', `<div class="aviso bad">Descuento de la planta traspasado a esta compra: −${clp(dp)}</div>`);
};

// ---------- Cuánto le toca a cada productor del descuento de una venta ----------
function repartoDescuento(v) {
  const rec = kgRecibidos(v), env = suma(Object.values(v.lotes || {}), num);
  if (!rec || !env) return [];
  const fDesc = num(v.desc) / 100, fBlock = Math.min(num(v.kgJugo), rec) / rec;
  if (!fDesc && !fBlock) return [];
  return Object.entries(v.lotes || {}).map(([cid, k]) => {
    const c = S.compras.find(x => x.id === cid); if (!c) return null;
    const pr = num(c.precio), kgDesc = num(k) * fDesc, kgBlock = num(k) * (1 - fDesc) * fBlock;
    const monto = Math.round(kgDesc * pr + kgBlock * Math.max(0, pr - num(v.precioJugo)));
    return { cid, pid: c.prodId, kgDesc, kgBlock, monto };
  }).filter(x => x && x.monto > 0);
}
function htmlReparto() {
  const R = repartoDescuento(F);
  if (!num(F.desc) && !num(F.kgJugo)) return '';
  if (!Object.keys(F.lotes || {}).length) return `<div class="aviso">Marca de qué lotes es la fruta para repartir el descuento entre los productores.</div>`;
  if (!R.length) return '';
  const porP = {}; R.forEach(r => { (porP[r.pid] ||= { kg: 0, monto: 0 }); porP[r.pid].kg += r.kgDesc + r.kgBlock; porP[r.pid].monto += r.monto; });
  return `<label class="chk"><input type="checkbox" ${F.pasarDesc !== false ? 'checked' : ''} onchange="F.pasarDesc=this.checked;calcV()"><span>Pasar el descuento a los productores en su próximo pago</span></label>
  ${F.pasarDesc !== false ? `<div class="card" style="padding:6px 14px">${Object.entries(porP).map(([pid, x]) => `<div class="row" style="margin:6px 0"><span style="flex:2">${esc(prod(pid).nombre)}<br><small class="sub">${kg(x.kg)} castigados</small></span><b style="text-align:right">−${clp(x.monto)}</b></div>`).join('')}</div>` : ''}`;
}
const _cv15 = calcV;
calcV = function () {
  _cv15(); if (!F || !$('#calcV')) return;
  $('#repartoBox')?.remove();
  $('#calcV').insertAdjacentHTML('afterend', `<div id="repartoBox">${htmlReparto()}</div>`);
};

// Al guardar la venta: deja el descuento anotado en cada compra (si se edita la venta, se recalcula)
const _gv15 = guardarVenta;
guardarVenta = function () {
  const vid = F && F.id, pasar = F && F.pasarDesc !== false, R = F ? repartoDescuento(F) : [];
  const n0 = S.ventas.length, v0 = S.ventas.find(x => x.id === vid), mod0 = v0 && v0._mod;
  const r = _gv15.apply(this, arguments);
  const v = S.ventas.find(x => x.id === vid);
  if (!v || (S.ventas.length === n0 && v._mod === mod0 && v0)) return r;   // no se guardó
  S.compras.forEach(c => { if ((c.descPlanta || []).some(d => d.ventaId === vid)) c.descPlanta = c.descPlanta.filter(d => d.ventaId !== vid); });
  if (pasar) R.forEach(x => { const c = S.compras.find(y => y.id === x.cid); (c.descPlanta ||= []).push({ ventaId: vid, fecha: v.fecha, monto: x.monto, kg: Math.round((x.kgDesc + x.kgBlock) * 10) / 10, nota: `Descuento de la planta, despacho N° ${v.folio || '—'}` }); c._mod = new Date().toISOString(); });
  guardar();
  return r;
};

// ---------- Liquidación: muestra el descuento y lo resta del pago ----------
const creditosDe = pid => S.compras.filter(c => c.prodId === pid && debeCompra(c) < -1);
const _liq15 = liquidacion;
liquidacion = function (pid, ini) {
  _liq15(pid, ini);
  const fin = masDias(ini, 6), L = S.compras.filter(c => c.prodId === pid && c.fecha >= ini && c.fecha <= fin);
  const dSem = suma(L, descPlantaReal), aFavor = -suma(creditosDe(pid).filter(c => !L.includes(c)), debeCompra);
  const tb = $('#sheetIn table'); if (!tb) return;
  const filaPag = [...tb.rows].find(r => r.cells[0] && r.cells[0].textContent.trim() === 'Ya pagado');
  if (dSem && filaPag) filaPag.insertAdjacentHTML('afterend', `<tr><td>Descuento de la planta</td><td style="color:var(--bad)">−${clp(dSem)}</td></tr>`);
  if (aFavor > 1) tb.closest('.card').insertAdjacentHTML('afterend', `<div class="aviso bad">Descuento de la planta pendiente de semanas pasadas: −${clp(aFavor)}. Se resta de este pago.</div>`);
  if (aFavor > 1 && !$('#sheetIn button.btn.p') && suma(S.compras.filter(c => c.prodId === pid && debeCompra(c) > 1), debeCompra) > 1) {
    const btn = [...$('#sheetIn').querySelectorAll('button.btn')].pop();
    btn.insertAdjacentHTML('beforebegin', `${seg('medio', 'Cómo le pagas', ['efectivo', 'transferencia'])}<button class="btn p" style="margin-top:14px" onclick="pagarSemana('${pid}','${ini}')">Registrar pago</button>`);
  }
};
// Al pagar: el descuento que quedó a favor se pasa a las compras por pagar, y se paga la diferencia
const _ps15 = pagarSemana;
pagarSemana = function (pid, ini) {
  const fin = masDias(ini, 6);
  const L = S.compras.filter(c => c.prodId === pid && debeCompra(c) > 1 && c.fecha <= fin && (F.inclAntes || c.fecha >= ini)).sort((a, b) => a.fecha.localeCompare(b.fecha));
  let credito = -suma(creditosDe(pid), debeCompra);
  if (credito > 1 && L.length) {
    const bruto = suma(L, debeCompra), aplica = Math.min(credito, bruto);
    if (!confirm(`Se descuentan ${clp(aplica)} por el castigo de la planta. Le pagarías ${clp(bruto - aplica)}. ¿Seguir?`)) return;
    let resto = aplica;
    creditosDe(pid).forEach(c => { if (resto <= 0) return; const m = Math.min(-debeCompra(c), resto); (c.descPlanta ||= []).push({ fecha: HOY(), monto: -m, nota: 'Traspasado al pago siguiente' }); resto -= m; });
    resto = aplica;
    L.forEach(c => { if (resto <= 0) return; const m = Math.min(debeCompra(c), resto); (c.descPlanta ||= []).push({ fecha: HOY(), monto: m, nota: 'Descuento de la planta de semanas pasadas' }); resto -= m; c._mod = new Date().toISOString(); });
    guardar();
    if (suma(L, debeCompra) <= 1) { liquidacion(pid, ini); return toast('Todo quedó cubierto por el descuento'); }
  }
  return _ps15(pid, ini);
};
const _tl15 = textoLiquidacion;
textoLiquidacion = function (pid, ini) {
  const fin = masDias(ini, 6), L = S.compras.filter(c => c.prodId === pid && c.fecha >= ini && c.fecha <= fin), d = suma(L, descPlantaReal);
  const t = _tl15(pid, ini);
  return d ? t.replace(/\nPagado:/, `\nDescuento de la planta: −${clp(d)}\nPagado:`) : t;
};

render();
