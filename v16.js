'use strict';
// v16: pagos en efectivo, transferencia o mixto; la compra solo pide pago si el trato es al tiro;
// protecciones para que la caja no se descuadre al borrar cosas.

// ---------- Hoja de pago: efectivo + transferencia ----------
let PAGO = null;
function hojaPago(o) {
  PAGO = o; F = { efe: '', tra: '', fechaPago: HOY() };
  hoja(`<h3>${o.titulo}</h3><p class="sub">${o.sub || ''}</p>
  <div class="calc">${o.detalle || ''}A pagar: <b>${clp(o.total)}</b></div>
  <div class="seg" style="margin-top:14px"><button type="button" onclick="llenarPago('efe')">Todo en efectivo</button><button type="button" onclick="llenarPago('tra')">Todo por transferencia</button></div>
  <div class="row"><div>${inp('efe', 'En efectivo', { re: 'calcPago()', ph: '0' })}</div><div>${inp('tra', 'Por transferencia', { re: 'calcPago()', ph: '0' })}</div></div>
  ${inp('fechaPago', 'Fecha del pago', { t: 'date' })}
  <div id="pagoRes" class="calc"></div>
  <button class="btn p" style="margin-top:16px" onclick="confirmarPago()">Registrar pago</button>
  <button class="btn" onclick="cerrar();PAGO&&PAGO.volver&&PAGO.volver()">Cancelar</button>`);
  calcPago();
}
function llenarPago(k) { F.efe = k === 'efe' ? PAGO.total : ''; F.tra = k === 'tra' ? PAGO.total : ''; $('#f_efe').value = F.efe; $('#f_tra').value = F.tra; calcPago(); }
function calcPago() {
  const s = num(F.efe) + num(F.tra), d = PAGO.total - s, el = $('#pagoRes'); if (!el) return;
  el.innerHTML = !s ? 'Escribe cuánto pagas en efectivo y cuánto por transferencia. Puede ser mixto.'
    : Math.abs(d) < 1 ? `<b style="color:var(--ok)">✓ Cuadra: ${clp(s)}</b>`
    : d > 0 ? `Pagas ${clp(s)}. <b>Quedan ${clp(d)} pendientes</b> para el próximo pago.`
    : `<b style="color:var(--bad)">Te pasaste por ${clp(-d)}.</b> Revisa los montos.`;
}
function confirmarPago() {
  const efe = num(F.efe), tra = num(F.tra), s = efe + tra;
  if (!s) return toast('Escribe el monto');
  if (s - PAGO.total > 1) return toast('El pago es mayor que lo que debes');
  if (efe > 0) { const caja = saldos().efectivo; if (efe > caja + 1 && !confirm(`La app dice que tienes ${clp(caja)} en efectivo y vas a pagar ${clp(efe)}. ¿Seguir igual?`)) return; }
  const o = PAGO, fecha = F.fechaPago || HOY(); PAGO = null;
  o.ok(efe, tra, fecha);
}
// Reparte el efectivo y la transferencia entre las compras, de la más antigua a la más nueva
function repartirPago(L, efe, tra, fecha, extra = {}) {
  let quedaE = efe, quedaT = tra;
  L.slice().sort((a, b) => a.fecha.localeCompare(b.fecha)).forEach(c => {
    let d = Math.round(debeCompra(c));
    const mE = Math.min(quedaE, d); if (mE > 0) { (c.pagos ||= []).push({ fecha, monto: mE, medio: 'efectivo', ...extra }); quedaE -= mE; d -= mE; }
    const mT = Math.min(quedaT, d); if (mT > 0) { (c.pagos ||= []).push({ fecha, monto: mT, medio: 'transferencia', ...extra }); quedaT -= mT; }
    c._mod = new Date().toISOString();
  });
}

// ---------- Pago semanal / quincenal / mensual ----------
function aplicarCredito(pid, L) {
  const cred = -suma(creditosDe(pid), debeCompra); if (cred <= 1 || !L.length) return 0;
  const aplica = Math.min(cred, suma(L, debeCompra)); let resto = aplica;
  creditosDe(pid).forEach(c => { if (resto <= 0) return; const m = Math.min(-debeCompra(c), resto); (c.descPlanta ||= []).push({ fecha: HOY(), monto: -m, nota: 'Traspasado al pago siguiente' }); resto -= m; });
  resto = aplica;
  L.slice().sort((a, b) => a.fecha.localeCompare(b.fecha)).forEach(c => { if (resto <= 0) return; const m = Math.min(debeCompra(c), resto); (c.descPlanta ||= []).push({ fecha: HOY(), monto: m, nota: 'Descuento de la planta de semanas pasadas' }); resto -= m; });
  return aplica;
}
pagarSemana = function (pid, ini) {
  const fin = masDias(ini, 6), incl = F && F.inclAntes;
  const L = S.compras.filter(c => c.prodId === pid && debeCompra(c) > 1 && c.fecha <= fin && (incl || c.fecha >= ini));
  if (!L.length) return toast('No hay nada por pagar');
  const bruto = suma(L, debeCompra), cred = Math.min(-suma(creditosDe(pid), debeCompra), bruto), p = prod(pid);
  hojaPago({
    titulo: 'Pagar a ' + p.nombre.split(' ')[0], sub: `${L.length} compra${L.length > 1 ? 's' : ''} · ${frecDe(p).toLowerCase()}`,
    detalle: cred > 1 ? `Compras: ${clp(bruto)}<br>Descuento de la planta: −${clp(cred)}<br>` : '',
    total: Math.round(bruto - Math.max(0, cred)),
    volver: () => liquidacion(pid, ini),
    ok: (efe, tra, fecha) => {
      aplicarCredito(pid, L);
      repartirPago(L.filter(c => debeCompra(c) > 1), efe, tra, fecha, { semana: ini });
      anotar('Pagó', `${clp(efe + tra)} a ${p.nombre} (${[efe && 'efectivo ' + clp(efe), tra && 'transferencia ' + clp(tra)].filter(Boolean).join(' + ')})`);
      guardar(); liquidacion(pid, ini); toast('Pago registrado');
    }
  });
};
// La liquidación ya no pide el medio antes: lo pregunta la hoja de pago
const _liq16 = liquidacion;
liquidacion = function (pid, ini) {
  _liq16(pid, ini);
  const b = [...document.querySelectorAll('#sheetIn button.btn.p')].find(x => /Registrar pago/.test(x.textContent));
  if (b) { const s = b.previousElementSibling; if (s && s.classList.contains('seg')) { s.previousElementSibling?.remove(); s.remove(); } b.textContent = 'Pagar'; }
};

// ---------- Compra: el pago al momento solo si el trato es al tiro ----------
pagoSegunAcuerdo = function () {
  if (!F || !$('#f_pagoHoy')) return;
  const p = S.productores.find(x => x.id === F.prodId), frec = frecDe(p), alTiro = frec === 'Al tiro';
  const ph = $('#f_pagoHoy');
  ph.style.display = 'none'; ph.previousElementSibling.style.display = 'none';
  const labM = [...document.querySelectorAll('#sheetIn label')].find(l => l.textContent === 'Cómo le pagaste');
  if (labM) { labM.style.display = 'none'; labM.nextElementSibling.style.display = 'none'; }
  F.pagoHoy = '';
  $('#pagoInfo')?.remove();
  if (!p || !F._nuevo) return;
  ph.insertAdjacentHTML('beforebegin', alTiro
    ? `<div id="pagoInfo"><label>Le pagaste ahora</label><div class="row"><div>${inp('pagoEfe', 'En efectivo', { ph: '0' })}</div><div>${inp('pagoTra', 'Por transferencia', { ph: '0' })}</div></div><small class="sub">Si queda debiendo algo, déjalo en blanco y págalo después.</small></div>`
    : `<div class="aviso" id="pagoInfo">A ${esc(p.nombre.split(' ')[0])} le pagas ${frec.toLowerCase()}. Esta compra se paga el ${fec(cuandoPagar(F.fecha, frec))}.</div>`);
};
const _gc16 = guardarCompra;
guardarCompra = function () {
  if (F && F._nuevo) {
    const e = num(F.pagoEfe), t = num(F.pagoTra), tot = totalCompra(F);
    if (e + t > tot + 1) return toast(`Le pagaste ${clp(e + t)} y la compra es de ${clp(tot)}`);
    F.pagos = [...(F.pagos || [])];
    if (e) F.pagos.push({ fecha: F.fecha, monto: e, medio: 'efectivo' });
    if (t) F.pagos.push({ fecha: F.fecha, monto: t, medio: 'transferencia' });
    delete F.pagoEfe; delete F.pagoTra; F.pagoHoy = '';
  }
  return _gc16.apply(this, arguments);
};

// ---------- Borrar sin descuadrar la caja ----------
const _quitar16 = quitar;
quitar = function (lista, idx, que) {
  const o = (lista || []).find(x => x.id === idx);
  if (o && lista === S.compras) {
    const v = S.ventas.find(v => (v.lotes || {})[idx]);
    if (v) return toast(`Esta compra está en la venta N° ${v.folio || '—'}. Sácala de esa venta primero.`);
    const pg = pagadoCompra(o);
    if (pg && !confirm(`Esta compra tiene pagos por ${clp(pg)}. Si la borras, esa plata vuelve a aparecer en tu caja. ¿Borrarla igual?`)) return;
  }
  if (o && lista === S.ventas) {
    const cb = cobradoVenta(o);
    if (cb && !confirm(`Esta venta tiene cobros por ${clp(cb)}. Si la borras, esa plata sale de tu caja. ¿Borrarla igual?`)) return;
  }
  const n = lista.length;
  _quitar16(lista, idx, que);
  if (lista === S.ventas && lista.length < n) {
    S.compras.forEach(c => { if ((c.descPlanta || []).some(d => d.ventaId === idx)) c.descPlanta = c.descPlanta.filter(d => d.ventaId !== idx); });
    guardar();
  }
};

// ---------- Respaldo: avisa si hace más de una semana que no descargas uno ----------
const _exp16 = exportar, _expF16 = exportarConFotos;
exportar = function () { S.cfg.ultRespaldo = HOY(); guardar(); return _exp16.apply(this, arguments); };
exportarConFotos = async function () { S.cfg.ultRespaldo = HOY(); guardar(); return _expF16.apply(this, arguments); };
const _al16 = alertas;
alertas = function () {
  const a = _al16();
  if ((S.compras.length || S.ventas.length) && (!S.cfg.ultRespaldo || diasEntre(S.cfg.ultRespaldo, HOY()) > 7))
    a.push(['bad', `${S.cfg.ultRespaldo ? 'Hace más de una semana que no' : 'Nunca has'} descargado un respaldo. Si pierdes el teléfono, pierdes todo. Ve a Más, Respaldo.`]);
  return a;
};

// ---------- La ventana nunca queda debajo de la hora y la batería del iPhone ----------
document.head.insertAdjacentHTML('beforeend', `<style>
#sheet .in{max-height:calc(100vh - env(safe-area-inset-top) - 16px);max-height:calc(100dvh - env(safe-area-inset-top) - 16px);overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
#sheet input[type=date]{display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;-webkit-appearance:none;appearance:none;text-align:left}
#sheet input,#sheet select{box-sizing:border-box;max-width:100%}
.xCerrar{top:-6px;background:var(--card2,#e9e9ee);box-shadow:0 1px 4px #0002}
</style>`);

render();
