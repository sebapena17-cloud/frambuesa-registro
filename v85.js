'use strict';
// v85: "Diferencias de pago": cuando pagaste un poco menos o un poco más de lo exacto.
// Pagué menos y quedó acordado → se cierra sin deuda. Pagué de más → se lo dejo, o se lo descuento en el próximo pago.
S.cfg.difOk ||= {};
const MAX85 = 5000;
function diferencias85() {
  const P = {};
  S.compras.forEach(c => { if (!(c.pagos || []).length && !(debeCompra(c) < -1)) return; (P[c.prodId] ||= []).push(c); });
  return Object.entries(P).map(([pid, L]) => ({ pid, L, d: Math.round(suma(L, debeCompra)) }))
    .filter(x => Math.abs(x.d) >= 10 && Math.abs(x.d) <= MAX85 && S.cfg.difOk[x.pid] !== x.d && x.L.some(c => (c.pagos || []).length));
}
function hojaDif85() {
  const D = diferencias85();
  hoja(`<h3>Diferencias de pago</h3><p class="sub">Productores a los que les pagaste un poco menos o un poco más de lo exacto. Elige qué pasó con cada uno y queda anotado.</p>
  ${D.map(x => { const n = esc(prod(x.pid).nombre);
    return x.d > 0 ? `<div class="card"><b>${n}</b><div class="sub">Le pagaste <b>${clp(x.d)} menos</b> de lo que le debías.</div>
      <button class="btn p" onclick="cerrarDif85('${x.pid}','acordado')">Me dijo que no importa</button>
      <button class="btn" onclick="cerrarDif85('${x.pid}','despues')">Se lo pago la próxima vez</button></div>`
    : `<div class="card"><b>${n}</b><div class="sub">Le pagaste <b>${clp(-x.d)} de más</b>.</div>
      <button class="btn p" onclick="cerrarDif85('${x.pid}','regalo')">Se lo dejo, no importa</button>
      <button class="btn" onclick="cerrarDif85('${x.pid}','descontar')">Se lo descuento en el próximo pago</button></div>`; }).join('') || '<p class="empty">No hay diferencias. Todos los pagos están exactos.</p>'}
  <button class="btn" onclick="cerrar()">Cerrar</button>`);
}
function cerrarDif85(pid, que) {
  const x = diferencias85().find(y => y.pid === pid); if (!x) return hojaDif85();
  const n = prod(pid).nombre, c = [...x.L].filter(c => (c.pagos || []).length).sort((a, b) => a.fecha.localeCompare(b.fecha)).pop();
  if (que === 'acordado' || que === 'regalo') {
    const m = x.d; // positivo: le debía; negativo: le pagué de más
    (c.descPlanta ||= []).push({ fecha: HOY(), monto: m, redondeo: true, dif: que, nota: que === 'acordado' ? `Le pagué ${clp(m)} menos y me dijo que no importa` : `Le pagué ${clp(-m)} de más y se lo dejé` });
    c._mod = new Date().toISOString(); delete S.cfg.difOk[pid];
    anotar('Diferencia de pago', `${n}: ${que === 'acordado' ? clp(m) + ' menos, acordado' : clp(-m) + ' de más, se lo dejé'}`);
    toast('Anotado');
  } else {
    S.cfg.difOk[pid] = x.d;
    anotar('Diferencia de pago', `${n}: ${que === 'despues' ? 'le debo ' + clp(x.d) + ', se lo pago la próxima' : 'me debe ' + clp(-x.d) + ', se lo descuento la próxima'}`);
    toast(que === 'despues' ? 'Queda como deuda para el próximo pago' : 'Se descuenta en el próximo pago');
  }
  guardar(); render(); hojaDif85();
}
// Aviso en Caja (Pagar a productores) y en Día de pago
const _caja85 = V.caja;
V.caja = (...a) => {
  const h = _caja85(...a), n = diferencias85().length;
  const b = `<button class="btn" onclick="hojaDif85()">Diferencias de pago${n ? ` · <b style="color:var(--warn)">${n} por revisar</b>` : ''}</button>`;
  const k = '<button class="btn" onclick="hojaPagosHechos()">Pagos hechos</button></div></div>';
  if (h.includes(k)) return h.replace(k, k + b);
  if (h.includes('<h2 class="sec75">Cuentas')) return h.replace('<h2 class="sec75">Cuentas', `<div class="card c75">${b}</div><h2 class="sec75">Cuentas`);
  return h.replace('</main>', b + '</main>');
};
const _hdp85 = hojaDiaPago;
hojaDiaPago = function () {
  _hdp85.apply(this, arguments);
  const n = diferencias85().length;
  if (n) document.querySelector('#sheetIn h3')?.insertAdjacentHTML('afterend', `<div class="aviso">${n} pago${n > 1 ? 's' : ''} con una diferencia chica. <button class="btn s" onclick="hojaDif85()">Revisar</button></div>`);
};
