'use strict';
// v60: cierre redondeado a tu favor al pagar, cuenta con fotos para el productor,
// ganancia real con todo lo que queda a tu favor y la sección Plata e IVA.

// El cierre se guarda como un descuento marcado "redondeo": la compra queda pagada y la caja no se mueve.
const esRed = d => !!(d && d.redondeo);
function redC(c) { return suma((c.descPlanta || []).filter(esRed), d => num(d.monto)); }
function descPlantaReal(c) { return suma((c.descPlanta || []).filter(d => !esRed(d)), d => num(d.monto)); }
function propCierre(t) {
  t = Math.round(num(t));
  const paso = t < 1000 ? 10 : t < 20000 ? 50 : 100;
  return Math.floor(t / paso) * paso;
}
const limiteCierre = t => Math.max(300, Math.round(t * 0.01));

// ---------- Pago: proponer el cierre ----------
const _hp60 = hojaPago;
hojaPago = function (o) { o.totalOrig = o.total; _hp60(o); pintarCierre(); };
function pintarCierre() {
  const o = PAGO; $('#cierre60')?.remove(); if (!o) return;
  const t = o.totalOrig, p = propCierre(t), calc = document.querySelector('#sheetIn .calc');
  if (!calc || t - p < 1) return;
  calc.insertAdjacentHTML('afterend', `<div id="cierre60" class="cie60">${o.cierre != null
    ? `<div><b>Cierras en ${clp(o.cierre)}</b><span class="sub">Total exacto ${clp(t)}. Quedan ${clp(t - o.cierre)} a tu favor.</span></div>
       <button type="button" class="btn s" onclick="quitarCierre()">Pagar el total exacto</button>`
    : `<div><span class="sub">Total exacto ${clp(t)}</span></div>
       <button type="button" class="btn s" onclick="ponerCierre(${p})">Cerrar en ${clp(p)}, ${clp(t - p)} a tu favor</button>
       <div class="row"><div><input id="cierreOtro" inputmode="numeric" placeholder="Otro monto para cerrar"></div><div><button type="button" class="btn s" onclick="ponerCierre($('#cierreOtro').value)">Usar ese</button></div></div>`}</div>`);
}
function ponerCierre(x) {
  const o = PAGO, t = o.totalOrig; x = Math.round(num(x));
  if (!x || x >= t) return toast('El cierre tiene que ser menor que el total');
  if (t - x > limiteCierre(t) && !confirm(`Vas a dejar ${clp(t - x)} a tu favor. Es harto y el productor lo puede notar. ¿Seguir?`)) return;
  o.cierre = x; o.total = x; actTotalPago();
}
function quitarCierre() { const o = PAGO; delete o.cierre; o.total = o.totalOrig; actTotalPago(); }
function actTotalPago() {
  const b = [...document.querySelectorAll('#sheetIn .calc')][0]?.querySelectorAll('b'); if (b && b.length) b[b.length - 1].textContent = clp(PAGO.total);
  F.efe = ''; F.tra = ''; if ($('#f_efe')) $('#f_efe').value = ''; if ($('#f_tra')) $('#f_tra').value = '';
  calcPago(); pintarCierre();
}
const _cp60 = confirmarPago;
confirmarPago = function () {
  const o = PAGO; if (!o || o.cierre == null) return _cp60();
  const s = num(F.efe) + num(F.tra), antes = new Map(S.compras.map(c => [c.id, (c.pagos || []).length]));
  _cp60();
  if (PAGO || s < o.cierre - 1) return; // no se pagó, o fue un abono: sin cierre
  let resto = Math.round(o.totalOrig - o.cierre);
  S.compras.filter(c => (c.pagos || []).length > (antes.get(c.id) || 0)).forEach(c => {
    const m = Math.min(Math.round(debeCompra(c)), resto); if (m <= 0) return;
    (c.descPlanta ||= []).push({ fecha: HOY(), monto: m, redondeo: true, nota: 'Cierre redondeado' });
    resto -= m; c._mod = new Date().toISOString();
  });
  anotar('Cierre', `${clp(o.totalOrig - o.cierre - resto)} a tu favor al cerrar en ${clp(o.cierre)}`);
  guardar(); toast(`Cerrado en ${clp(o.cierre)}`);
  if (o.volver) o.volver();
};

// ---------- Compra pagada al tiro: también se puede cerrar ----------
const _psa60 = pagoSegunAcuerdo;
pagoSegunAcuerdo = function () {
  _psa60.apply(this, arguments);
  const box = $('#pagoInfo'); if (!box || !$('#f_pagoEfe')) return;
  box.insertAdjacentHTML('beforeend', `<button type="button" class="btn s" style="margin-top:8px" onclick="cierreAlTiro()">Proponer un cierre redondeado</button>`);
};
function cierreAlTiro() {
  const t = totalCompra(F); if (!t) return toast('Primero anota los kilos y el precio');
  const p = propCierre(t); if (t - p < 1) return toast(`${clp(t)} ya es un número cerrado`);
  F.pagoEfe = p; F.pagoTra = ''; $('#f_pagoEfe').value = p; if ($('#f_pagoTra')) $('#f_pagoTra').value = '';
  toast(`Total ${clp(t)}: cierras en ${clp(p)}, ${clp(t - p)} a tu favor`);
}
const _gc60 = guardarCompra;
guardarCompra = function () {
  if (F && F._nuevo) {
    F.descPlanta = (F.descPlanta || []).filter(d => !esRed(d));
    const t = totalCompra(F), s = num(F.pagoEfe) + num(F.pagoTra), d = Math.round(t - s);
    if (s && d > 0 && propCierre(t) === s) F.descPlanta.push({ fecha: F.fecha, monto: d, redondeo: true, nota: 'Cierre redondeado' });
  }
  return _gc60.apply(this, arguments);
};

// ---------- Liquidación: fila del cierre y cuenta con fotos ----------
const _liq60 = liquidacion;
liquidacion = function (pid, ini) {
  _liq60(pid, ini);
  const fin = masDias(ini, 6), L = S.compras.filter(c => c.prodId === pid && c.fecha >= ini && c.fecha <= fin), r = suma(L, redC);
  const tb = $('#sheetIn table');
  const fp = tb && [...tb.rows].find(x => x.cells[0] && x.cells[0].textContent.trim() === 'Ya pagado');
  if (r && fp) fp.insertAdjacentHTML('afterend', `<tr><td>Cierre redondeado</td><td>−${clp(r)}</td></tr>`);
  const cerrarB = [...document.querySelectorAll('#sheetIn button.btn')].find(b => b.textContent.trim() === 'Cerrar');
  if (L.length && cerrarB) cerrarB.insertAdjacentHTML('beforebegin', `<button class="btn" onclick="cuentaProductor('${pid}','${ini}')">Mostrar la cuenta con fotos</button>`);
};
const _tl60 = textoLiquidacion;
textoLiquidacion = function (pid, ini) {
  const fin = masDias(ini, 6), r = suma(S.compras.filter(c => c.prodId === pid && c.fecha >= ini && c.fecha <= fin), redC), t = _tl60(pid, ini);
  return r ? t.replace(/\nPagado:/, `\nCierre redondeado: −${clp(r)}\nPagado:`) : t;
};
function cuentaProductor(pid, ini) {
  const fin = masDias(ini, 6), p = prod(pid), e = S.cfg.empresa || {};
  const L = S.compras.filter(c => c.prodId === pid && c.fecha >= ini && c.fecha <= fin).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const tot = suma(L, totalCompra), red = suma(L, redC), dp = suma(L, descPlantaReal), pag = suma(L, pagadoCompra), deb = suma(L, c => Math.max(0, debeCompra(c)));
  const fila = (a, b, neg) => `<tr><td>${a}</td><td>${neg ? '−' : ''}${b}</td></tr>`;
  hoja(`<h3>Cuenta de ${esc(p.nombre)}</h3><p class="sub">Del ${fec(ini)} al ${fec(fin)}${e.fantasia || e.razon ? ' · ' + esc(e.fantasia || e.razon) : ''}</p>
  ${L.map(c => {
    const P = c.pesadas || [], ta = num(c.tara ?? S.cfg.taraBandeja), F2 = c.fotos || [];
    return `<div class="card cp60"><div class="cp60h"><b>${fec(c.fecha)}</b><span class="sub">Vale N° ${esc(c.folio || 'sin número')}</span></div>
    ${P.length > 1 ? `<p class="sub">Pesadas: ${P.map(x => kg(num(x.kg))).join(' + ')}</p>` : ''}
    <table class="res">${fila('Peso en la pesa', kg(num(c.bruto)))}${fila(`${num(c.bandejas)} cajas de ${coma(ta)} kg`, kg(num(c.bandejas) * ta), 1)}
    ${fila('Fruta neta', kg(kgNeto(c)))}${num(c.desc) ? fila('Descuento por fruta mala', num(c.desc) + ' %', 1) : ''}${fila('Precio por kilo', clp(num(c.precio)))}
    <tr><td><b>Total</b></td><td><b>${clp(totalCompra(c))}</b></td></tr></table>
    ${F2.length ? `<div class="cp60f">${F2.map(f => `<figure><img data-cf="${esc(f.id)}" alt="${esc(f.tipo || 'Foto')}"><figcaption>${esc(f.tipo || 'Foto')}</figcaption></figure>`).join('')}</div>` : '<p class="sub">Esta compra no tiene fotos.</p>'}</div>`;
  }).join('')}
  <div class="card"><table class="res">${fila('Total de la semana', clp(tot))}${dp ? fila('Descuento de la planta', clp(dp), 1) : ''}${red ? fila('Cierre redondeado', clp(red), 1) : ''}${fila('Pagado', clp(pag))}
  <tr><td><b>Falta pagar</b></td><td><b>${clp(deb)}</b></td></tr></table>
  ${deb > 1 && deb - propCierre(deb) >= 1 ? `<p class="sub" style="margin:8px 0 0">Para cerrar la cuenta: ${clp(propCierre(deb))}</p>` : ''}</div>
  ${p.tel ? `<a class="btn wa" href="${wa(p.tel, textoLiquidacion(pid, ini))}" target="_blank">Mandarle la cuenta por WhatsApp</a>` : ''}
  <button class="btn" onclick="liquidacion('${pid}','${ini}')">Volver</button>`);
  document.querySelectorAll('#sheetIn img[data-cf]').forEach(i => fotoLeer(i.dataset.cf).then(v => { if (v) i.src = v; else i.closest('figure')?.remove(); }).catch(() => i.closest('figure')?.remove()));
}

// ---------- ¿Cuánto gané?: lo que juega a tu favor ----------
const _gan60 = V.m_ganancia;
V.m_ganancia = () => {
  const h = _gan60(), [f] = periodoF(sub.gan || 'semana');
  const C = S.compras.filter(f), Vv = S.ventas.filter(f);
  const red = suma(S.compras, c => suma((c.descPlanta || []).filter(d => esRed(d) && f(d)), d => num(d.monto)));
  const cajC = suma(C, c => difCompra(c).plata), cajV = suma(Vv, v => difVenta(v).plata);
  const m = h.match(/font-size:38px[^>]*>([^<]+)</), base = m ? (/[−-]/.test(m[1]) ? -1 : 1) * num(m[1].replace(/\D/g, '')) : 0;
  const col = v => `color:${v >= 0 ? 'var(--ok)' : 'var(--bad)'}`;
  const card = `<div class="card"><b>Lo que juega a tu favor</b><table class="res">
  <tr><td>Cierres redondeados a productores</td><td style="text-align:right;${col(red)}">+${clp(red)}</td></tr>
  <tr><td>Peso de las cajas al comprar</td><td style="text-align:right;${col(cajC)}">${cajC < 0 ? '−' : '+'}${clp(Math.abs(cajC))}</td></tr>
  <tr><td>Peso de las cajas en la planta</td><td style="text-align:right;${col(cajV)}">${cajV < 0 ? '−' : '+'}${clp(Math.abs(cajV))}</td></tr></table>
  <p class="sub" style="margin:8px 0">La ganancia de arriba ya resta la fruta, el combustible, los fletes y los gastos, y ya incluye lo de las cajas. Los cierres no estaban: se suman aquí.</p>
  <div style="text-align:center"><span class="sub">Ganancia real, con todo</span><br><b style="font-size:30px;${col(base + red)}">${clp(base + red)}</b></div></div>`;
  const i = h.indexOf('<div class="card"><table class="res">');
  return i < 0 ? h : h.slice(0, i) + card + h.slice(i);
};

// ---------- Plata e IVA ----------
V.m_plata = () => {
  const p = sub.pl || 'mes', [f, titulo] = periodoF(p), s = saldos();
  const fila = (t, v, o = {}) => `<tr><td${o.sub ? ' class="sub"' : ''}>${o.b ? '<b>' + t + '</b>' : t}</td><td style="text-align:right${o.c ? ';color:' + o.c : ''}">${o.b ? '<b>' : ''}${o.neg || v < 0 ? '−' : ''}${clp(Math.abs(v))}${o.b ? '</b>' : ''}</td></tr>`;
  const agrupar = (L, k) => Object.entries(L.reduce((a, x) => (a[x[k]] = (a[x[k]] || 0) + num(x.monto), a), {})).sort((a, b) => b[1] - a[1]);
  const cob = [], pag = [];
  S.ventas.forEach(v => (v.cobros || []).forEach(x => f(x) && x.medio !== 'retencion' && cob.push({ ...x, quien: comp(v.compId).nombre })));
  S.compras.forEach(c => (c.pagos || []).forEach(x => f(x) && pag.push({ ...x, quien: prod(c.prodId).nombre })));
  const G = S.gastos.filter(f), M = S.movs.filter(f), ap = M.filter(m => m.tipo === 'aporte'), re = M.filter(m => m.tipo === 'retiro');
  const entra = suma(cob, x => num(x.monto)) + suma(ap, x => num(x.monto)), sale = suma(pag, x => num(x.monto)) + suma(G, g => num(g.monto)) + suma(re, x => num(x.monto));
  const red = suma(S.compras, c => suma((c.descPlanta || []).filter(d => esRed(d) && f(d)), d => num(d.monto)));
  const deben = agrupar(S.ventas.filter(v => debeVenta(v) > 1).map(v => ({ quien: comp(v.compId).nombre, monto: debeVenta(v) })), 'quien');
  const debo = agrupar(S.compras.filter(c => debeCompra(c) > 1).map(c => ({ quien: prod(c.prodId).nombre, monto: debeCompra(c) })), 'quien');
  const Vv = S.ventas.filter(f), Gf = G.filter(g => g.conFactura);
  const neto = suma(Vv.filter(v => v.iva), totalVenta), ivaD = suma(Vv, ivaVenta), ivaC = suma(Gf, g => num(g.iva)), ret = suma(Vv, retVenta), ivaP = ivaD - ret - ivaC;
  return head('Plata e IVA', 'De dónde vino y a dónde se fue cada peso.') + `<main>${volver}
  ${tabs('pl', [['semana', 'Semana'], ['mes', 'Mes'], ['temp', 'Temporada']])}
  ${p === 'mes' ? `<input type="month" value="${sub.gmes || HOY().slice(0, 7)}" onchange="sub.gmes=this.value;render()">` : ''}
  <p class="sub">${titulo}</p>
  <div class="card"><b>Tienes ahora</b><table class="res">${fila('En el banco', s.banco)}${fila('En efectivo', s.efectivo)}${fila('Total', s.banco + s.efectivo, { b: 1 })}</table></div>
  <div class="card"><b>Entró</b><table class="res">${fila('Pagos de las plantas', suma(cob, x => num(x.monto)))}${agrupar(cob, 'quien').map(([q, v]) => fila(esc(q), v, { sub: 1 })).join('')}
  ${fila('Capital y aportes', suma(ap, x => num(x.monto)))}${fila('Total que entró', entra, { b: 1, c: 'var(--ok)' })}</table></div>
  <div class="card"><b>Salió</b><table class="res">${fila('Pagos a productores', suma(pag, x => num(x.monto)))}${agrupar(pag, 'quien').map(([q, v]) => fila(esc(q), v, { sub: 1 })).join('')}
  ${fila('Gastos', suma(G, g => num(g.monto)))}${agrupar(G.map(g => ({ ...g, quien: g.cat || 'Otros' })), 'quien').map(([q, v]) => fila(esc(q), v, { sub: 1 })).join('')}
  ${re.length ? fila('Retiros', suma(re, x => num(x.monto))) : ''}${fila('Total que salió', sale, { b: 1, c: 'var(--bad)' })}</table>
  <p class="sub" style="margin:8px 0 0">${entra - sale >= 0 ? 'Entró' : 'Salió'} ${clp(Math.abs(entra - sale))} más de lo que ${entra - sale >= 0 ? 'salió' : 'entró'} en este período.${red ? ` Además te ahorraste ${clp(red)} en cierres redondeados.` : ''}</p></div>
  <div class="card"><b>Pendiente</b><table class="res">${fila('Te deben las plantas', suma(deben, x => x[1]), { c: 'var(--ok)' })}${deben.map(([q, v]) => fila(esc(q), v, { sub: 1 })).join('')}
  ${fila('Les debes a productores', suma(debo, x => x[1]), { c: 'var(--warn)' })}${debo.map(([q, v]) => fila(esc(q), v, { sub: 1 })).join('')}</table></div>
  <div class="card"><b>IVA</b><table class="res">
  ${fila('Vendido con factura, sin IVA', neto)}${fila('IVA que te pagan las plantas', ivaD)}${fila('Total facturado con IVA', neto + ivaD)}
  ${ret ? fila(`La planta retiene y paga al SII (${num(S.cfg.retIVA)} %)`, ret, { neg: 1 }) + fila('IVA que te paga la planta', ivaD - ret) : ''}${fila('IVA de tus facturas de gastos', ivaC, { neg: 1 })}<tr><td class="sub">&nbsp;&nbsp;${Gf.length} facturas</td><td></td></tr>
  ${fila(ivaP >= 0 ? 'IVA a pagar al SII' : 'IVA a tu favor para el mes siguiente', ivaP, { b: 1, c: ivaP > 0 ? 'var(--warn)' : 'var(--ok)' })}</table>
  <p class="sub" style="margin:8px 0 0">El IVA de un mes se declara y se paga en el F29 hasta el día 20 del mes siguiente. Las compras a productores sin factura no te dan IVA a favor. Es un cálculo aproximado: confírmalo con tu contador.</p></div></main>`;
};
const _mas60 = V.mas;
V.mas = a => a ? _mas60(a) : _mas60(a).replace('<main>', `<main><div class="item" onclick="ir('mas/plata')"><div><div class="t">Plata e IVA</div><div class="d">Lo que entró, lo que salió, lo pendiente y el IVA</div></div></div>`);

document.head.insertAdjacentHTML('beforeend', `<style>
.cie60{margin-top:10px;padding:12px;border:1px solid var(--line,#ddd);border-radius:12px;display:grid;gap:8px}
.cie60 b{display:block}.cie60 .sub{display:block}.cie60 .btn{margin:0}
.cp60h{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px}
.cp60f{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
.cp60f figure{margin:0}.cp60f img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;display:block;background:#0001}
.cp60f figcaption{font-size:12px;color:var(--mut,#777);margin-top:3px}
</style>`);
