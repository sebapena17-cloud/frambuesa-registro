'use strict';
// v65: billetes al anotar efectivo. En "Entró plata", "Salió plata" y "Traspaso" puedes escribir cuántos billetes
// de cada uno; se suma solo el monto. La app lleva la cuenta de tus billetes desde el último "Contar efectivo",
// suma los que entran, resta los que salen y los que pagas en la ronda "Toca pagar".
S.cfg.billLog ||= [];
const ahora65 = () => new Date().toISOString();
const tsCuadre = c => c.ts || (c.fecha + 'T23:59:59');
const tsMov = m => m.ts || (m.fecha + 'T12:00:00');
// +1 si los billetes entran al efectivo, -1 si salen
const signoBill = m => m.tipo === 'aporte' || m.tipo === 'giro' ? 1 : m.tipo === 'retiro' || m.tipo === 'deposito' ? -1 : 0;
const movConBill = m => m.bill && (m.medio === 'efectivo' || m.tipo === 'deposito' || m.tipo === 'giro') && signoBill(m);

const MON65 = [500, 100, 50, 10], DEN65 = [...BILL, ...MON65];
const coinVal = b => MON65.reduce((t, d) => t + num(b[d]) * d, 0);
// st[d] = cuántos hay de cada billete y moneda; st.mon = monedas anotadas solo como total (sin detalle)
function aplicarBill(st, b, s) { DEN65.forEach(d => st[d] = (st[d] || 0) + s * num(b[d])); st.mon = (st.mon || 0) + s * Math.max(0, num(b.monedas) - coinVal(b)); }
stockBill = function () {
  const c = (S.cfg.cuadres || []).find(c => c.caja === 'efectivo' && c.bill); if (!c) return null;
  const st = { mon: 0, fecha: c.fecha }; aplicarBill(st, c.bill, 1);
  const t0 = tsCuadre(c);
  S.movs.filter(m => movConBill(m) && tsMov(m) > t0).forEach(m => aplicarBill(st, m.bill, signoBill(m)));
  S.cfg.billLog.filter(l => l.ts > t0).forEach(l => aplicarBill(st, l.bill, -1));
  st.cambio = S.movs.some(m => movConBill(m) && tsMov(m) > t0) || S.cfg.billLog.some(l => l.ts > t0);
  return st;
};
function billTxt(st) {
  const L = DEN65.filter(d => st[d] > 0).map(d => `${st[d]} de ${clp(d)}`);
  if (st.mon > 0) L.push(clp(st.mon) + ' en monedas sin detalle');
  return L.join(', ') || 'nada';
}
// Filas de monedas por tipo, en vez de una sola casilla "Monedas"
const filasMon65 = (fn) => MON65.map(d => `<div class="bill"><span>${clp(d)} <small>moneda</small></span><input inputmode="numeric" placeholder="0" data-c="${d}" value="${num(F.bill && F.bill[d]) || ''}" oninput="F.bill[${d}]=num(this.value);F.bill.monedas=coinVal(F.bill);${fn}"><span class="sub" id="mv${d}"></span></div>`).join('');
function reemplazarMonedas(fn) {
  const row = [...document.querySelectorAll('#sheetIn .bill')].find(r => r.firstElementChild && r.firstElementChild.textContent.trim() === 'Monedas'); if (!row) return;
  row.outerHTML = filasMon65(fn);
}

// ---- Formulario de movimiento: contador de billetes ----
const _pm65 = pintarMov;
pintarMov = function (existe) {
  _pm65.apply(this, arguments);
  const efe = F.tipo === 'deposito' || F.tipo === 'giro' || (F.medio !== 'transferencia' && (F.tipo === 'aporte' || F.tipo === 'retiro'));
  const box = document.getElementById('fotosBox'); if (!efe || !box) return;
  F.bill ||= {};
  box.insertAdjacentHTML('beforebegin', `<label>¿Cuántos billetes? <small>opcional: se suma solo y tu caja cuadra sola</small></label>
  <div class="bm65">${BILL.map(v => `<div class="bill"><span>${clp(v)}</span><input inputmode="numeric" placeholder="0" value="${num(F.bill[v]) || ''}" oninput="F.bill[${v}]=num(this.value);sumaMov65()"></div>`).join('')}
  ${filasMon65('sumaMov65()')}</div>`);
};
function sumaMov65() {
  const t = BILL.reduce((s, v) => s + num(F.bill[v]) * v, 0) + num(F.bill.monedas);
  if (!t) return;
  F.monto = String(t); const i = document.getElementById('f_monto'); if (i) i.value = t;
}
const _gm65 = guardarMov;
guardarMov = function () {
  if (F) {
    const t = F.bill ? BILL.reduce((s, v) => s + num(F.bill[v]) * v, 0) + num(F.bill.monedas) : 0;
    if (!t || F.medio === 'transferencia' && F.tipo !== 'deposito' && F.tipo !== 'giro') delete F.bill;
    else if (Math.abs(t - num(F.monto)) >= 1) return toast(`Los billetes suman ${clp(t)} y el monto dice ${clp(num(F.monto))}`);
    F.ts ||= ahora65();
  }
  return _gm65.apply(this, arguments);
};

// ---- Cuadre: guardar la hora y mostrar lo que debería haber ----
const _gc65 = guardarCuadre;
guardarCuadre = function () { const n = S.cfg.cuadres.length; _gc65.apply(this, arguments); if (S.cfg.cuadres.length > n) { S.cfg.cuadres[0].ts = ahora65(); guardar(); } };
const _cq65 = cuadrar;
cuadrar = function (caja) {
  _cq65.apply(this, arguments);
  if (caja === 'efectivo') {
    F.bill ||= {};
    const mi = [...document.querySelectorAll('#sheetIn .bill input')].find(i => /F\.monedas/.test(i.getAttribute('oninput') || ''));
    const app = mi ? (mi.getAttribute('oninput').match(/sumaBill\(([^)]*)\)/) || [])[1] : '0';
    reemplazarMonedas(`F.monedas=String(coinVal(F.bill));sumaBill(${app})`);
  }
  const st = caja === 'efectivo' && stockBill(); if (!st) return;
  const ins = [...document.querySelectorAll('#sheetIn .bill input')];
  document.querySelector('#sheetIn .calc')?.insertAdjacentHTML('afterend', `<div class="aviso">Según la app deberías tener: <b>${billTxt(st)}</b>.
   <button class="btn s" style="margin-top:6px" onclick="usarStock65()">Poner estos y yo corrijo</button></div>`);
};
function usarStock65() {
  const st = stockBill(); if (!st) return;
  const ins = [...document.querySelectorAll('#sheetIn .bill input')];
  BILL.forEach((v, i) => { if (ins[i]) { ins[i].value = Math.max(0, st[v]) || ''; ins[i].dispatchEvent(new Event('input')); } });
  ins.filter(i => i.dataset.c).forEach(i => { i.value = Math.max(0, st[i.dataset.c]) || ''; i.dispatchEvent(new Event('input')); });
  if (st.mon > 0) toast('Tenías ' + clp(st.mon) + ' en monedas sin detalle: cuéntalas por tipo');
}
contarEfectivo = () => cuadrar('efectivo');

// ---- Ronda "Toca pagar": los billetes entregados salen de tu cuenta de billetes ----
gastarBill = function (st, m) {
  if (!st || !num(m)) return;
  const b = {}; let mon = 0;
  desglose(m, st).out.forEach(([d, n]) => {
    if (d >= 1000) { st[d] -= n; b[d] = n; return; }
    const k = Math.min(n, Math.max(0, st[d] || 0)); st[d] -= k; if (k) b[d] = k; st.mon -= (n - k) * d; mon += n * d;
  });
  if (mon) b.monedas = mon;
  S.cfg.billLog.push({ ts: ahora65(), fecha: HOY(), bill: b, nota: 'Pago en efectivo' }); guardar();
};

// ---- Caja: mostrar los billetes que tienes ----
const _caja65 = V.caja;
V.caja = (...a) => {
  const h = _caja65(...a), st = stockBill(); if (!st) return h;
  return h.replace('<button class="btn" onclick="hojaCuadres()">', `<div class="card bt65"><span class="sub">Billetes en tu efectivo${st.cambio ? '' : ' (tu último conteo)'}</span><div>${billTxt(st)}</div></div><button class="btn" onclick="hojaCuadres()">`);
};
if (!document.getElementById('css65')) document.head.insertAdjacentHTML('beforeend', `<style id="css65">
.bm65 .bill{display:grid;grid-template-columns:90px 1fr;gap:8px;align-items:center;margin:4px 0}
.bt65{padding:12px 14px}.bt65 div{font-size:17px;font-weight:600;margin-top:2px}
</style>`);

// ---- Todo pago en efectivo (en la ronda o fuera de ella) descuenta los billetes entregados ----
const _cp65 = confirmarPago;
confirmarPago = function () {
  const efe = num(F && F.efe), habia = !!PAGO, st = stockBill();
  _cp65.apply(this, arguments);
  if (habia && !PAGO && efe > 0 && st) { gastarBill(st, efe); if (typeof DIA !== 'undefined' && DIA) DIA.stock = stockBill(); }
};
