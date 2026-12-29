'use strict';
// v62: cuadratura exacta. Pago al peso (sin cierre redondeado), retención de IVA de la planta (14 % / 5 %),
// cuadratura por productor y por venta con kilos al gramo, talonario ordenado, documento para la secretaria
// y día de pago con billetes y foto del pago.

S.cfg.cierreRedondeo ??= false;   // pagar exacto: el cierre redondeado queda apagado
S.cfg.retIVA ??= 14;              // % del IVA que retiene la planta y paga ella al SII

// ---------- Kilos al gramo ----------
const kg3 = n => (Math.round(num(n) * 1000) / 1000).toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 3 }) + ' kg';
const gramos = n => Math.round(num(n) * 1000).toLocaleString('es-CL') + ' g';

// ---------- Pago exacto ----------
const _pc62 = pintarCierre;
pintarCierre = function () { if (!S.cfg.cierreRedondeo) { $('#cierre60')?.remove(); return; } _pc62(); };
const _psa62 = pagoSegunAcuerdo;
pagoSegunAcuerdo = function () {
  _psa62.apply(this, arguments);
  if (!S.cfg.cierreRedondeo) document.querySelectorAll('#pagoInfo button').forEach(b => { if (/cierre redondeado/i.test(b.textContent)) b.remove(); });
};

// ---------- Retención de IVA: la planta paga el neto + 5 %, el 14 % lo paga ella al SII ----------
const esRetC = p => p && p.medio === 'retencion';
function retVenta(v) { return v.iva && !v.sinRet ? Math.round(totalVenta(v) * num(S.cfg.retIVA) / 100) : 0; }
const ivaRecibido = v => ivaVenta(v) - retVenta(v);
function syncRet() {
  S.ventas.forEach(v => {
    const r = retVenta(v), L = v.cobros ||= [], i = L.findIndex(esRetC);
    if (r > 0) { if (i < 0) L.push({ fecha: v.fecha, monto: r, medio: 'retencion', nota: 'IVA retenido por la planta' }); else if (num(L[i].monto) !== r) L[i].monto = r; }
    else if (i >= 0) L.splice(i, 1);
  });
}
const _g62 = guardar;
guardar = function () { try { syncRet(); } catch (e) {} return _g62.apply(this, arguments); };
syncRet();
// La retención no es plata que entra a tu caja: se saca de los saldos, del libro de caja y del flujo.
function sinRet(fn) {
  return function () {
    const guarda = [];
    S.ventas.forEach(v => { if ((v.cobros || []).some(esRetC)) { guarda.push([v, v.cobros]); v.cobros = v.cobros.filter(p => !esRetC(p)); } });
    try { return fn.apply(this, arguments); } finally { guarda.forEach(([v, c]) => { v.cobros = c; }); }
  };
}
saldos = sinRet(saldos);
movimientosCaja = sinRet(movimientosCaja);
if (typeof flujoSemanas === 'function') flujoSemanas = sinRet(flujoSemanas);

// ---------- Billetes para pagar en efectivo ----------
const BILL = [20000, 10000, 5000, 2000, 1000], MON = [500, 100, 50, 10];
// Billetes según tu último "Contar efectivo": la app reparte con los billetes que de verdad tienes.
function stockPago() { return stockBill(); }
function stockBill() {
  const c = (S.cfg.cuadres || []).find(c => c.caja === 'efectivo' && c.bill); if (!c) return null;
  const st = { mon: num(c.bill.monedas), fecha: c.fecha }; BILL.forEach(d => st[d] = num(c.bill[d])); return st;
}
function desglose(m, st) {
  let r = Math.round(num(m)); const out = [];
  if (!st) { [...BILL, ...MON].forEach(d => { const n = Math.floor(r / d); if (n) { out.push([d, n]); r -= n * d; } }); return { out, resto: r }; }
  const cnt = {};
  [...BILL, ...MON].forEach(d => { const n = Math.min(Math.floor(r / d), Math.max(0, st[d] || 0)); if (n) { cnt[d] = n; r -= n * d; } });
  let pool = Math.max(0, st.mon || 0);
  MON.forEach(d => { const n = Math.min(Math.floor(r / d), Math.floor(pool / d)); if (n) { cnt[d] = (cnt[d] || 0) + n; r -= n * d; pool -= n * d; } });
  [...BILL, ...MON].forEach(d => { if (cnt[d]) out.push([d, cnt[d]]); });
  return { out, resto: r };
}
function gastarBill(st, m) { if (!st) return; desglose(m, st).out.forEach(([d, n]) => d >= 1000 ? st[d] -= n : st.mon -= n * d); }
const desgloseHTML = (m, st) => {
  st = st || (typeof DIA !== 'undefined' && DIA && DIA.stock) || stockPago();
  let { out, resto } = desglose(m, st), ideal = false;
  const tienes = st ? `<div class="sub" style="margin-top:6px">Según tus billetes contados (desde el ${fec(st.fecha)}) tienes: ${billTxt(st)}.</div>` : `<div class="sub" style="margin-top:6px">Cuenta tu efectivo en Caja para que la app use los billetes que de verdad tienes.</div>`;
  const falta = ideal ? 'Con los billetes que tienes contados no se completa exacto: arriba va lo ideal. Si metes otros, corrige tus billetes en Caja.' : !resto ? '' : resto < 10 ? `Quedan ${clp(resto)} que no existen en monedas. Para pagar exacto, pasa esa parte por transferencia o cheque.`
    : st && [...BILL, ...MON].reduce((t, d) => t + Math.max(0, st[d] || 0) * d, 0) + Math.max(0, st.mon || 0) < Math.round(num(m)) ? `No te alcanza el efectivo que contaste: faltan ${clp(resto)}. Gira del banco o transfiere esa parte.`
    : st ? `Con los billetes que tienes no se completa exacto: faltan ${clp(resto)}. Paga con un billete más grande y pide vuelto, gira del banco o transfiere esa parte.` : '';
  return `<div class="bil62">${out.map(([d, n]) => `<span><b>${n}</b> × ${clp(d)}${d < 1000 ? ' <small>moneda</small>' : ''}</span>`).join('')}</div>${tienes}
  ${falta ? `<div class="aviso" style="margin-top:6px">${falta}</div>` : ''}`;
};
const _calc62 = calcPago;
calcPago = function () {
  _calc62.apply(this, arguments);
  const el = $('#pagoRes'), e = num(F && F.efe); if (!el || !e) return;
  el.insertAdjacentHTML('beforeend', `<div style="margin-top:8px"><span class="sub">Billetes para ${clp(e)} en efectivo</span>${desgloseHTML(e)}</div>`);
};

// ---------- Cuadratura ----------
const nombreEmisor = id => (S.cfg.emisores.find(e => e.id === id) || {}).nombre || '';
function datosCuadra(f) {
  const C = S.compras.filter(f).sort((a, b) => a.fecha.localeCompare(b.fecha)), Vv = S.ventas.filter(f).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const P = {};
  C.forEach(c => {
    const x = P[c.prodId] ||= { pid: c.prodId, nombre: prod(c.prodId).nombre, vales: [], cajas: 0, bruto: 0, neto: 0, total: 0, pagado: 0, debe: 0 };
    x.vales.push(c.folio || 's/n'); x.cajas += num(c.bandejas); x.bruto += num(c.bruto); x.neto += kgNeto(c);
    x.total += totalCompra(c); x.pagado += pagadoCompra(c) + descPlantaC(c); x.debe += Math.max(0, debeCompra(c));
  });
  const prods = Object.values(P).sort((a, b) => a.nombre.localeCompare(b.nombre));
  const ven = Vv.map(v => ({ v, lleve: num(v.kgEnv), planta: kgRecibidos(v), dif: kgRecibidos(v) - num(v.kgEnv), neto: totalVenta(v), iva: ivaVenta(v), ret: retVenta(v), ivaR: ivaRecibido(v), deposita: totalVenta(v) + ivaRecibido(v), cobrado: suma((v.cobros || []).filter(p => !esRetC(p)), p => num(p.monto)), falta: Math.max(0, debeVenta(v)), emisor: nombreEmisor(v.emisorId) }));
  const kgComp = suma(prods, x => x.neto), kgLleve = suma(ven, x => x.lleve), kgPlanta = suma(ven, x => x.planta);
  const compras = suma(prods, x => x.total), ventaNeta = suma(ven, x => x.neto);
  const fl = suma(C, fleteDe) + suma(Vv, fleteDe) + suma(S.viajes.filter(f), fleteDe), G = S.gastos.filter(f), Q = ganancia101(x => f({ fecha: x })), gas = Q.otros, porPeso = Math.round(ventaNeta - Q.neto), sinVender = Math.round(compras - Q.fruta);
  // Lo que todavía no se vende no está perdido: va aparte
  const kgSin = Math.round(suma(C, c => { const q = kgNeto(c) - suma(S.ventas, v => num((v.lotes || {})[c.id])); return q > .3 ? q : 0; }) * 1000) / 1000;
  const ivaTata = suma(ven, x => x.ivaR), ivaCredTata = {};
  G.filter(g => g.conFactura).forEach(g => { const n = nombreEmisor(g.emisorId) || 'Sin emisor'; ivaCredTata[n] = (ivaCredTata[n] || 0) + num(g.iva); });
  return { C, Vv, prods, ven, kgSin, kgComp, kgLleve, kgPlanta, compras, ventaNeta, fl: Math.max(0, Math.round(num(Q.comb))), gas, porPeso, sinVender, gan: Math.round(Q.tot), ivaTata, ivaCredTata, ret: suma(ven, x => x.ret) };
}
function talonario(C) {
  const con = C.filter(c => /^\d+$/.test(String(c.folio || '').trim())).sort((a, b) => num(a.folio) - num(b.folio));
  const sin = C.filter(c => !/^\d+$/.test(String(c.folio || '').trim()));
  const ns = con.map(c => num(c.folio)), falta = [], rep = [];
  for (let i = 1; i < ns.length; i++) { if (ns[i] === ns[i - 1]) rep.push(ns[i]); for (let k = ns[i - 1] + 1; k < ns[i] && falta.length < 40; k++) falta.push(k); }
  return { con, sin, falta, rep: [...new Set(rep)] };
}
V.m_cuadra = () => {
  const p = sub.cq || 'semana', [f, titulo] = periodoF(p), D = datosCuadra(f), T = talonario(D.C);
  const td = (x, b) => `<td style="text-align:right">${b ? '<b>' + x + '</b>' : x}</td>`;
  const fila = (t, v, o = {}) => `<tr><td>${o.b ? '<b>' + t + '</b>' : t}</td><td style="text-align:right${o.c ? ';color:' + o.c : ''}">${o.b ? '<b>' : ''}${v}${o.b ? '</b>' : ''}</td></tr>`;
  const dif = D.kgPlanta - D.kgLleve;
  return head('Cuadratura', 'Todo exacto, al gramo y al peso, para mostrarlo.') + `<main>${volver}
  ${tabs('cq', [['semana', 'Semana'], ['pasada', 'Semana pasada'], ['mes', 'Mes'], ['temp', 'Temporada']])}
  ${p === 'mes' ? `<input type="month" value="${sub.gmes || HOY().slice(0, 7)}" onchange="sub.gmes=this.value;render()">` : ''}
  <p class="sub">${titulo}</p>
  <div class="row"><div><button class="btn p" onclick="docSecretaria()">Documento para la secretaria</button></div><div><button class="btn" onclick="hojaDiaPago()">Día de pago</button></div></div>

  <div class="card"><b>Kilos</b><table class="res">
  ${fila('Kilos netos que compraste', kg3(D.kgComp))}${D.kgSin ? fila('Todavía sin vender', kg3(D.kgSin)) : ''}${fila('Kilos que llevaste a la planta', kg3(D.kgLleve))}${fila('Kilos que contó la planta', kg3(D.kgPlanta))}
  ${D.ven.length ? fila(dif < 0 ? 'La planta contó de menos' : 'La planta contó de más', kg3(Math.abs(dif)), { b: 1, c: dif < 0 ? 'var(--bad)' : 'var(--ok)' }) : ''}</table></div>

  <div class="card"><b>Plata</b><table class="res">
  ${fila('Venta a las plantas, sin IVA', clp(D.ventaNeta))}${Math.abs(D.porPeso) > 1 ? fila('Si pagan los kilos que pesó la planta', (D.porPeso > 0 ? '−' : '+') + clp(Math.abs(D.porPeso))) : ''}${fila('Pagado o por pagar a productores', '−' + clp(D.compras))}${D.sinVender > 1 ? fila('Fruta que todavía no vendes', '+' + clp(D.sinVender)) : ''}${fila('Fletes y combustible', '−' + clp(D.fl))}${fila('Otros gastos', '−' + clp(D.gas))}
  ${fila('Te queda a ti', clp(D.gan), { b: 1, c: D.gan >= 0 ? 'var(--ok)' : 'var(--bad)' })}</table></div>

  <div class="card"><b>IVA y tu tata</b><table class="res">
  ${fila('IVA de las facturas de venta (19 %)', clp(suma(D.ven, x => x.iva)))}${fila(`Lo retiene la planta y lo paga ella al SII (${num(S.cfg.retIVA)} %)`, '−' + clp(D.ret))}
  ${fila(`IVA que te deposita la planta (${19 - num(S.cfg.retIVA)} %)`, clp(D.ivaTata), { b: 1 })}</table>
  <p class="sub" style="margin:8px 0 0">Ese IVA es de quien emite la factura${D.ven[0] && D.ven[0].emisor ? ' (' + esc(D.ven[0].emisor) + ')' : ''}: no es ganancia tuya. Él lo declara en su F29.${Object.keys(D.ivaCredTata).length ? ' IVA de facturas de gastos: ' + Object.entries(D.ivaCredTata).map(([n, v]) => esc(n) + ' ' + clp(v)).join(', ') + ', le sirve para pagar menos.' : ''}</p></div>

  <div class="card"><b>Productores</b><div class="tw62"><table class="t62"><tr><th>Productor</th><th>Vales</th><th>Cajas</th><th>Bruto</th><th>Neto</th><th>Total</th><th>Falta</th></tr>
  ${D.prods.map(x => `<tr><td>${esc(x.nombre)}</td><td>${x.vales.join(', ')}</td>${td(x.cajas)}${td(kg3(x.bruto))}${td(kg3(x.neto))}${td(clp(x.total))}${td(x.debe ? clp(x.debe) : 'Pagado')}</tr>`).join('')}
  <tr class="tot"><td>Total</td><td>${D.C.length}</td>${td(suma(D.prods, x => x.cajas), 1)}${td(kg3(suma(D.prods, x => x.bruto)), 1)}${td(kg3(D.kgComp), 1)}${td(clp(D.compras), 1)}${td(clp(suma(D.prods, x => x.debe)), 1)}</tr></table></div></div>

  <div class="card"><b>Ventas a plantas</b>${D.ven.length ? D.ven.map(x => `<div class="v62"><div class="cp60h"><b>${fec(x.v.fecha)} · ${esc(comp(x.v.compId).nombre)}</b><span class="sub">Guía ${esc(x.v.guia || 's/n')}</span></div><table class="res">
  ${fila('Llevaste', kg3(x.lleve))}${fila('Contó la planta', kg3(x.planta))}${fila('Diferencia', (x.dif < 0 ? '−' : '+') + gramos(Math.abs(x.dif)))}
  ${fila('Neto', clp(x.neto))}${x.iva ? fila('IVA 19 %', clp(x.iva)) + fila('Retiene la planta', '−' + clp(x.ret)) : ''}${fila('Te deposita', clp(x.deposita), { b: 1 })}${fila('Cobrado', clp(x.cobrado))}${x.falta > 1 ? fila('Falta que te paguen', clp(x.falta), { c: 'var(--warn)' }) : ''}</table></div>`).join('') : '<p class="sub">Sin ventas en este período.</p>'}</div>

  <div class="card"><b>Talonario de vales</b>
  ${T.falta.length ? `<div class="aviso bad">Faltan los vales N° ${T.falta.join(', ')}. Si se anularon, anótalo.</div>` : D.C.length ? '<p class="sub">Los números de vale van seguidos, sin saltos.</p>' : ''}
  ${T.rep.length ? `<div class="aviso bad">Vales repetidos: N° ${T.rep.join(', ')}.</div>` : ''}
  ${T.sin.length ? `<div class="aviso">${T.sin.length} compra${T.sin.length > 1 ? 's' : ''} sin número de vale.</div>` : ''}
  ${[...T.con, ...T.sin].map(c => `<div class="item" onclick="verCompra('${c.id}')"><div><div class="t">Vale N° ${esc(c.folio || 's/n')} · ${esc(prod(c.prodId).nombre)}</div><div class="d">${fec(c.fecha)} · ${kg3(kgNeto(c))} · ${(c.fotos || []).length ? (c.fotos || []).length + ' fotos' : 'sin fotos'}</div></div><div class="m">${clp(totalCompra(c))}</div></div>`).join('')}</div>

  <div class="card"><b>Ajustes de la cuadratura</b>
  <label class="chk"><input type="checkbox" ${S.cfg.cierreRedondeo ? 'checked' : ''} onchange="S.cfg.cierreRedondeo=this.checked;guardar()"><span>Proponer cierre redondeado al pagar (apagado: se paga exacto)</span></label>
  <label>IVA que retiene la planta (%)</label><input inputmode="numeric" value="${num(S.cfg.retIVA)}" onchange="S.cfg.retIVA=num(this.value);guardar();render()"></div></main>`;
};
function verCompra(cid) {
  const c = S.compras.find(x => x.id === cid); if (typeof boletaCompra === 'function' && c) return boletaCompra(c);
  return editCompra(cid);
}

// ---------- Documento para la secretaria (se abre en el computador, como talonario) ----------
async function fotoChica(id) {
  try {
    const d = await fotoLeer(id); if (!d) return '';
    return await new Promise(ok => { const im = new Image(); im.onload = () => { const e = Math.min(1, 1000 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * e); c.height = Math.round(im.height * e); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.62)); }; im.onerror = () => ok(''); im.src = d; });
  } catch (e) { return ''; }
}
async function docSecretaria() {
  const [f, titulo] = periodoF(sub.cq || 'semana'), D = datosCuadra(f), T = talonario(D.C), e = S.cfg.empresa || {};
  toast('Armando el documento...');
  const fila = (a, b, bold) => `<tr><td>${a}</td><td class="r">${bold ? '<b>' + b + '</b>' : b}</td></tr>`;
  const fotos = async L => { let h = ''; for (const x of (L || []).slice(0, 6)) { const d = await fotoChica(x.id); if (d) h += `<figure><img src="${d}"><figcaption>${esc(x.tipo || 'Foto')}</figcaption></figure>`; } return h ? `<div class="fotos">${h}</div>` : '<p class="sub">Sin fotos.</p>'; };
  const paginas = [];
  paginas.push(`<section><h1>Cuadratura</h1><p class="sub">${esc(titulo)}${e.razon || e.fantasia ? ' · ' + esc(e.razon || e.fantasia) : ''} · hecha el ${fec(HOY())}</p>
  <h2>Kilos</h2><table>${fila('Kilos netos comprados', kg3(D.kgComp))}${D.kgSin ? fila('Todavía sin vender', kg3(D.kgSin)) : ''}${fila('Kilos llevados a la planta', kg3(D.kgLleve))}${fila('Kilos que contó la planta', kg3(D.kgPlanta))}${fila('Diferencia entre lo llevado y lo que contó la planta', kg3(D.kgPlanta - D.kgLleve), 1)}</table>
  <h2>Plata</h2><table>${fila('Venta neta a plantas', clp(D.ventaNeta))}${Math.abs(D.porPeso) > 1 ? fila('Si pagan los kilos que pesó la planta', (D.porPeso > 0 ? '−' : '+') + clp(Math.abs(D.porPeso))) : ''}${fila('Compras a productores', '−' + clp(D.compras))}${D.sinVender > 1 ? fila('Fruta todavía sin vender', '+' + clp(D.sinVender)) : ''}${fila('Fletes y combustible', '−' + clp(D.fl))}${fila('Otros gastos', '−' + clp(D.gas))}${fila('Resultado', clp(D.gan), 1)}</table>
  <h2>IVA</h2><table>${fila('IVA facturas de venta (19 %)', clp(suma(D.ven, x => x.iva)))}${fila(`Retiene la planta (${num(S.cfg.retIVA)} %)`, '−' + clp(D.ret))}${fila('IVA depositado por la planta', clp(D.ivaTata), 1)}</table></section>`);
  paginas.push(`<section><h1>Productores</h1><table class="ancha"><tr><th>Productor</th><th>Vales</th><th>Cajas</th><th>Bruto</th><th>Neto</th><th>Total</th><th>Pagado</th><th>Falta</th></tr>
  ${D.prods.map(x => `<tr><td>${esc(x.nombre)}</td><td>${x.vales.join(', ')}</td><td class="r">${x.cajas}</td><td class="r">${kg3(x.bruto)}</td><td class="r">${kg3(x.neto)}</td><td class="r">${clp(x.total)}</td><td class="r">${clp(x.pagado)}</td><td class="r">${clp(x.debe)}</td></tr>`).join('')}
  <tr class="tot"><td>Total</td><td>${D.C.length}</td><td class="r">${suma(D.prods, x => x.cajas)}</td><td class="r">${kg3(suma(D.prods, x => x.bruto))}</td><td class="r">${kg3(D.kgComp)}</td><td class="r">${clp(D.compras)}</td><td class="r">${clp(suma(D.prods, x => x.pagado))}</td><td class="r">${clp(suma(D.prods, x => x.debe))}</td></tr></table>
  ${T.falta.length ? `<p class="alerta">Faltan los vales N° ${T.falta.join(', ')}.</p>` : ''}${T.rep.length ? `<p class="alerta">Vales repetidos: N° ${T.rep.join(', ')}.</p>` : ''}</section>`);
  for (const c of [...T.con, ...T.sin]) {
    const ta = num(c.tara ?? S.cfg.taraBandeja), Pz = c.pesadas || [];
    paginas.push(`<section><h1>Vale N° ${esc(c.folio || 's/n')}</h1><p class="sub">${fec(c.fecha)} · ${esc(prod(c.prodId).nombre)}</p>
    <table>${Pz.length > 1 ? fila('Pesadas', Pz.map(x => kg3(x.kg)).join(' + ')) : ''}${fila('Peso en la pesa', kg3(c.bruto))}${fila(`${num(c.bandejas)} cajas × ${coma(ta)} kg`, '−' + kg3(num(c.bandejas) * ta))}${fila('Fruta neta', kg3(kgNeto(c)), 1)}
    ${num(c.desc) ? fila('Descuento por fruta mala', num(c.desc) + ' %') : ''}${fila('Precio por kilo', clp(num(c.precio)))}${fila('Total', clp(totalCompra(c)), 1)}${fila('Pagado', clp(pagadoCompra(c)))}${fila('Falta', clp(Math.max(0, debeCompra(c))))}</table>
    ${(c.pagos || []).length ? `<p class="sub">Pagos: ${c.pagos.map(x => fec(x.fecha) + ' ' + esc(x.medio || '') + ' ' + clp(num(x.monto))).join(' · ')}</p>` : ''}${await fotos(c.fotos)}</section>`);
  }
  for (const x of D.ven) {
    paginas.push(`<section><h1>Venta · Guía ${esc(x.v.guia || 's/n')}</h1><p class="sub">${fec(x.v.fecha)} · ${esc(comp(x.v.compId).nombre)}${x.emisor ? ' · factura de ' + esc(x.emisor) : ''}</p>
    <table>${fila('Kilos llevados', kg3(x.lleve))}${fila('Kilos que contó la planta', kg3(x.planta))}${fila('Diferencia', gramos(x.dif))}${fila('Neto', clp(x.neto), 1)}${x.iva ? fila('IVA 19 %', clp(x.iva)) + fila('Retiene la planta', '−' + clp(x.ret)) : ''}${fila('Deposita la planta', clp(x.deposita), 1)}${fila('Cobrado', clp(x.cobrado))}${fila('Falta', clp(x.falta))}</table>${await fotos(x.v.fotos)}</section>`);
  }
  const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cuadratura ${esc(titulo)}</title><style>
  *{box-sizing:border-box}body{margin:0;font:16px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;background:#e9e4dc;color:#2a1e1c}
  .barra{position:sticky;top:0;display:flex;gap:10px;align-items:center;justify-content:center;padding:10px;background:#3b1220;color:#fff;z-index:2}
  .barra button{font:inherit;padding:8px 16px;border:0;border-radius:8px;background:#fff;color:#3b1220;cursor:pointer}.barra span{min-width:110px;text-align:center}
  .libro{perspective:1600px;max-width:820px;margin:24px auto;padding:0 12px}
  section{display:none;background:#fffdf8;border-radius:6px;padding:32px 36px;min-height:70vh;box-shadow:0 2px 0 #d8d0c4,0 12px 30px #0002;transform-origin:left center}
  section.on{display:block;animation:hoja .45s ease}@keyframes hoja{from{transform:rotateY(-22deg);opacity:.2}to{transform:none;opacity:1}}
  section.on.atras{animation:hojaB .45s ease}@keyframes hojaB{from{transform:rotateY(22deg);opacity:.2}to{transform:none;opacity:1}}
  h1{margin:0 0 4px;font-size:26px}h2{font-size:18px;margin:22px 0 6px}.sub{color:#7a6a64;margin:0 0 12px}
  table{width:100%;border-collapse:collapse;margin:6px 0}td,th{padding:6px 4px;border-bottom:1px solid #eee3d6;text-align:left;vertical-align:top}th{font-size:13px;color:#7a6a64}
  .r{text-align:right;white-space:nowrap}.tot td{font-weight:700;border-top:2px solid #3b1220}.ancha{font-size:14px}
  .fotos{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin-top:14px}figure{margin:0}figure img{width:100%;border-radius:6px;display:block}figcaption{font-size:13px;color:#7a6a64}
  .alerta{background:#fde8e6;color:#8a1c12;padding:8px 10px;border-radius:6px}
  @media print{.barra{display:none}section{display:block!important;box-shadow:none;page-break-after:always;min-height:0;animation:none!important}body{background:#fff}}
  </style></head><body><div class="barra"><button onclick="ir(-1)">Anterior</button><span id="n"></span><button onclick="ir(1)">Siguiente</button><button onclick="print()">Imprimir</button></div>
  <div class="libro">${paginas.join('')}</div><script>
  const P=[...document.querySelectorAll('section')];let i=0;function ver(d){P.forEach((p,k)=>{p.classList.toggle('on',k===i);p.classList.toggle('atras',d<0)});document.getElementById('n').textContent='Página '+(i+1)+' de '+P.length;scrollTo(0,0)}
  function ir(d){const j=Math.max(0,Math.min(P.length-1,i+d));if(j!==i){i=j;ver(d)}}ver(1);
  addEventListener('keydown',e=>{if(e.key==='ArrowRight')ir(1);if(e.key==='ArrowLeft')ir(-1)});let x0=null;addEventListener('touchstart',e=>x0=e.touches[0].clientX);addEventListener('touchend',e=>{if(x0==null)return;const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>60)ir(d<0?1:-1);x0=null});
  <\/script></body></html>`;
  const nombre = 'Cuadratura ' + titulo.replace(/[^\w\dáéíóúñ -]/gi, '').trim() + '.html', file = new File([html], nombre, { type: 'text/html' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Cuadratura' }); return toast('Documento listo'); } catch (err) { if (err && err.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); toast('Documento descargado');
}

// ---------- Día de pago ----------
function hojaDiaPago() {
  const r = finanzas(), s = saldos();
  const L = pagosTocan().map(x => { const p = prod(x.pid); return { ...x, p, banco: !!(p.banco || p.nCta) }; });
  const tot = suma(L, x => x.monto), totB = suma(L.filter(x => x.banco), x => x.monto), totE = tot - totB;
  hoja(`<h3>Día de pago</h3><p class="sub">Lo que le debes a cada productor, exacto al peso.</p>
  <div class="card" style="text-align:center"><span class="sub">Total a pagar</span><br><b style="font-size:34px">${clp(tot)}</b>
  <div class="sub">Por transferencia ${clp(totB)} (tienes ${clp(s.banco)}) · En efectivo ${clp(totE)} (tienes ${clp(s.efectivo)})</div></div>
  ${totE > s.efectivo + 1 ? `<div class="aviso bad">Te faltan ${clp(totE - s.efectivo)} en efectivo. Gira del banco antes de salir.</div>` : ''}
  ${totB > s.banco + 1 ? `<div class="aviso bad">Te faltan ${clp(totB - s.banco)} en el banco.</div>` : ''}
  ${L.length ? `<button class="btn p" onclick="iniciarRonda()">Toca pagar: uno por uno</button>` : ''}
  ${L.length ? L.map(x => `<div class="item" onclick="DIA=null;pagarProductor('${x.pid}')"><div><div class="t">${esc(x.p.nombre)}</div><div class="d">${x.n} vale${x.n > 1 ? 's' : ''} desde el ${fec(x.desde)} · ${x.banco ? 'tiene cuenta: transferencia' : 'efectivo'}</div></div><div class="m">${clp(x.monto)}</div></div>`).join('') : '<p class="sub">No le debes a nadie. Todo pagado.</p>'}
  ${totE ? `<label>Billetes para todo el efectivo</label>${desgloseHTML(totE)}` : ''}
  <button class="btn" onclick="cerrar()">Cerrar</button>`);
}
function pagarProductor(pid) {
  const L = S.compras.filter(c => c.prodId === pid && debeCompra(c) > 1 && tocaPagar(c)).sort((a, b) => a.fecha.localeCompare(b.fecha)), p = prod(pid);
  if (!L.length) return toast('No le debes nada');
  const cred = Math.max(0, Math.min(-suma(creditosDe(pid), debeCompra), suma(L, debeCompra)));
  hojaPago({
    titulo: 'Pagar a ' + p.nombre.split(' ')[0], sub: `${L.length} vale${L.length > 1 ? 's' : ''}: N° ${L.map(c => c.folio || 's/n').join(', ')}`,
    detalle: `${L.map(c => `${fec(c.fecha).slice(0, 5)} · vale ${esc(c.folio || 's/n')} · ${kg3(kgNeto(c))}: ${clp(debeCompra(c))}`).join('<br>')}<br>${cred > 1 ? `Descuento de la planta: −${clp(cred)}<br>` : ''}${(s => s >= 1 ? `Redondeo, sin monedas chicas: −${clp(s)}<br>` : '')(Math.round(suma(L, debeCompra) - cred) - pago76(pid, suma(L, debeCompra) - cred))}`,
    total: pago76(pid, suma(L, debeCompra) - cred),
    volver: () => DIA ? siguientePago() : hojaDiaPago(),
    ok: (efe, tra, fecha) => {
      aplicarCredito(pid, L);
      repartirPago(L.filter(c => debeCompra(c) > 1), efe, tra, fecha, {});
      anotar('Pagó', `${clp(efe + tra)} a ${p.nombre} (${[efe && 'efectivo ' + clp(efe), tra && 'transferencia ' + clp(tra)].filter(Boolean).join(' + ')})`);
      registrarOrigen(efe, tra, fecha, p.nombre);
      if (DIA) DIA.hechos.push({ nombre: p.nombre, monto: efe + tra });
      guardar(); fotoDelPago(L.map(c => c.id), efe + tra, p.nombre);
    }
  });
  F.orig = 'caja'; F.origQuien = ''; F.origClase = 'inversion'; pintarOrigen();
}
// De dónde sale la plata del pago: caja del negocio, alguien que la puso (inversión o préstamo) o tu bolsillo
function pintarOrigen() {
  const r = $('#pagoRes'); if (!r) return; $('#orig62')?.remove();
  const b = (k, t) => `<button type="button" class="${F.orig === k ? 'on' : ''}" onclick="F.orig='${k}';pintarOrigen()">${t}</button>`;
  const nombres = [...new Set(S.movs.filter(m => m.capital).map(m => m.quien).filter(Boolean))];
  r.insertAdjacentHTML('afterend', `<div id="orig62"><label>¿De dónde sale esta plata?</label><div class="seg">${b('caja', 'Del negocio')}${b('otro', 'Me la pasó alguien')}${b('yo', 'De mi bolsillo')}</div>
  ${F.orig === 'otro' ? `<input id="f_origQuien" value="${esc(F.origQuien)}" placeholder="¿Quién la puso? Ej: Mi tata" oninput="F.origQuien=this.value" style="margin-top:8px">
  ${nombres.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${nombres.map(n => `<button type="button" class="btn s" style="width:auto;padding:0 12px" onclick="F.origQuien='${esc(n)}';$('#f_origQuien').value=F.origQuien">${esc(n)}</button>`).join('')}</div>` : ''}
  <div class="seg" style="margin-top:8px"><button type="button" class="${F.origClase !== 'prestamo' ? 'on' : ''}" onclick="F.origClase='inversion';pintarOrigen()">Inversión</button><button type="button" class="${F.origClase === 'prestamo' ? 'on' : ''}" onclick="F.origClase='prestamo';pintarOrigen()">Préstamo, hay que devolverla</button></div>` : ''}
  ${F.orig === 'yo' ? '<p class="sub" style="margin:6px 0 0">Queda anotado en Mi sueldo como plata que pusiste.</p>' : ''}</div>`);
}
function registrarOrigen(efe, tra, fecha, nombre) {
  if (!F || !F.orig || F.orig === 'caja') return;
  const base = F.orig === 'yo' ? { personal: true, nota: 'Para pagar a ' + nombre } : { capital: true, quien: (F.origQuien || '').trim() || 'Sin nombre', clase: F.origClase || 'inversion', nota: 'Para pagar a ' + nombre };
  [['efectivo', efe], ['transferencia', tra]].forEach(([medio, m]) => { if (m > 0) S.movs.push({ id: id(), fecha, tipo: 'aporte', monto: m, medio, fotos: [], ...base }); });
}

// ---------- Ronda de pagos: uno por uno, sin perderse ----------
let DIA = null;
function iniciarRonda() {
  DIA = { cola: pagosTocan().map(x => x.pid), i: 0, hechos: [], saltados: [], stock: stockPago() };
  siguientePago();
}
function siguientePago() {
  if (!DIA) return hojaDiaPago();
  while (DIA.i < DIA.cola.length && !S.compras.some(c => c.prodId === DIA.cola[DIA.i] && debeCompra(c) > 1 && tocaPagar(c))) DIA.i++;
  if (DIA.i >= DIA.cola.length) return finRonda();
  const pid = DIA.cola[DIA.i], p = prod(pid), L = S.compras.filter(c => c.prodId === pid && debeCompra(c) > 1 && tocaPagar(c)), m = pago76(pid, suma(L, debeCompra) - Math.max(0, Math.min(-suma(creditosDe(pid), debeCompra), suma(L, debeCompra)))), banco = !!(p.banco || p.nCta), n = DIA.cola.length;
  hoja(`<div class="ron62"><div class="ron62b"><i style="width:${Math.round(DIA.i / n * 100)}%"></i></div><span class="sub">Pago ${DIA.i + 1} de ${n}</span></div>
  <h3 style="margin-top:6px">Te toca pagarle a ${esc(p.nombre)}</h3>
  <div class="card" style="text-align:center"><b style="font-size:38px">${clp(m)}</b><div class="sub">${L.length} vale${L.length > 1 ? 's' : ''}: N° ${L.map(c => c.folio || 's/n').join(', ')} · ${kg3(suma(L, kgNeto))}</div></div>
  ${banco ? `<div class="calc">Transferencia a ${esc(p.banco || '')} ${esc(p.tipoCta || '')} ${esc(p.nCta || '')}${p.rut ? ' · RUT ' + esc(p.rut) : ''}</div>` : `<label>Billetes que tienes que llevar</label>${desgloseHTML(m)}`}
  <button class="btn p" style="margin-top:14px" onclick="pagarProductor('${pid}')">Pagarle ahora</button>
  <button class="btn" onclick="DIA.saltados.push('${esc(p.nombre)}');DIA.i++;siguientePago()">Saltar por ahora</button>
  <button class="btn" onclick="DIA=null;hojaDiaPago()">Terminar la ronda</button>`);
}
function finRonda() {
  const R = DIA; DIA = null;
  hoja(`<h3>Ronda de pagos terminada</h3>
  <div class="card" style="text-align:center"><span class="sub">Pagaste a ${R.hechos.length} persona${R.hechos.length === 1 ? '' : 's'}</span><br><b style="font-size:34px">${clp(suma(R.hechos, x => x.monto))}</b></div>
  ${R.hechos.map(x => `<div class="item"><div><div class="t">${esc(x.nombre)}</div></div><div class="m">${clp(x.monto)}</div></div>`).join('')}
  ${R.saltados.length ? `<div class="aviso">Quedaron pendientes: ${R.saltados.join(', ')}.</div>` : ''}
  <button class="btn p" onclick="hojaDiaPago()">Listo</button>`);
}
let PAGO_FOTO = null;
function trasFoto() { PAGO_FOTO = null; if (DIA) { DIA.i++; siguientePago(); } else hojaDiaPago(); }
function fotoDelPago(ids, monto, nombre) {
  PAGO_FOTO = ids;
  hoja(`<h3>Pago registrado</h3><p class="sub">${clp(monto)} a ${esc(nombre)}. Saca una foto como respaldo: el comprobante de la transferencia, el cheque o el productor recibiendo la plata.</p>
  <div class="row"><label class="btn p">Sacar foto<input type="file" accept="image/*" capture="environment" hidden onchange="guardarFotoPago(this.files)"></label><label class="btn">Galería<input type="file" accept="image/*" hidden onchange="guardarFotoPago(this.files)"></label></div>
  <button class="btn" onclick="trasFoto()">Ahora no</button>`);
}
async function guardarFotoPago(files) {
  if (!files || !files.length || !PAGO_FOTO) return;
  const d = await comprimir(files[0], 1400), k = 'f' + id(); await fotoGuardar(k, d);
  PAGO_FOTO.forEach(cid => { const c = S.compras.find(x => x.id === cid); if (c) { (c.fotos ||= []).push({ id: k, tipo: 'Pago', ts: new Date().toISOString() }); c._mod = new Date().toISOString(); } });
  guardar(); PAGO_FOTO = null; toast('Foto del pago guardada'); trasFoto();
}

// ---------- Accesos ----------
const _mas62 = V.mas;
V.mas = a => a ? _mas62(a) : _mas62(a).replace('<main>', `<main><div class="item" onclick="ir('mas/cuadra')"><div><div class="t">Cuadratura</div><div class="d">Kilos al gramo, pagos exactos, IVA, talonario y documento para la secretaria</div></div></div><div class="item" onclick="hojaDiaPago()"><div><div class="t">Día de pago</div><div class="d">A quién pagarle hoy, cuánto y con qué billetes</div></div></div>`);
const _caja62 = V.caja;
V.caja = () => _caja62().replace('<main>', `<main><div class="row" style="margin-bottom:8px"><div><button class="btn p" onclick="hojaDiaPago()">Día de pago</button></div><div><button class="btn" onclick="ir('mas/cuadra')">Cuadratura</button></div></div>`);

document.head.insertAdjacentHTML('beforeend', `<style>
.tw62{overflow-x:auto;margin-top:8px}.t62{border-collapse:collapse;font-size:13px;min-width:560px;width:100%}
.t62 th,.t62 td{padding:6px 5px;border-bottom:1px solid var(--line,#e5e5e5);text-align:left;white-space:nowrap}.t62 th{color:var(--mut,#777);font-weight:500}
.t62 tr.tot td{font-weight:700;border-top:2px solid currentColor}
.v62{padding:10px 0;border-bottom:1px solid var(--line,#e5e5e5)}.v62:last-child{border:0}
.ron62{display:grid;gap:4px}.ron62b{height:6px;border-radius:3px;background:var(--line,#e5e5e5);overflow:hidden}.ron62b i{display:block;height:100%;background:var(--ok,#2a7);transition:width .4s}
.bil62{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.bil62 span{padding:6px 10px;border:1px solid var(--line,#ddd);border-radius:10px;font-size:14px}
</style>`);
