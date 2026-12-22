'use strict';
// v86: "Corregir lo que le pagué": en un pago ya anotado, escribir lo que de verdad le pasaste.
// La diferencia queda a la vista y se cierra como acordada ("no importa") o pasa al próximo pago.
function corregirPago86(k) {
  const g = gruposPagos().find(x => x.k === k); if (!g) return;
  const tot = g.efe + g.tra;
  window._cp86 = { k, tot, real: tot, medio: g.efe >= g.tra ? 'efectivo' : 'transferencia' };
  hoja(`<h3>Corregir lo que le pagué</h3><p class="sub">${esc(prod(g.pid).nombre)} · ${fec(g.fecha)}. Anotado: <b>${clp(tot)}</b>.</p>
  <label>¿Cuánto le pasaste de verdad?</label><input inputmode="numeric" value="${tot}" oninput="_cp86.real=num(this.value);pinta86()">
  <div class="calc" id="c86"></div>
  <button class="btn p" onclick="guardarCorrPago86()">Guardar</button><button class="btn" onclick="verPagoHecho('${k}')">Cancelar</button>`);
  pinta86();
}
function pinta86() { const q = _cp86, d = q.real - q.tot; $('#c86').innerHTML = !d ? 'Igual a lo anotado.' : d > 0 ? `Le pasaste <b>${clp(d)} de más</b>.` : `Le pasaste <b>${clp(-d)} menos</b>.`; }
function guardarCorrPago86() {
  const q = _cp86, g = gruposPagos().find(x => x.k === q.k); if (!g) return cerrar();
  const d = Math.round(q.real - q.tot); if (!d) return verPagoHecho(q.k);
  // la diferencia va en el último pago de ese día (mismo medio si se puede)
  const C = [...g.cs].sort((a, b) => b.fecha.localeCompare(a.fecha));
  let p = null, c = null;
  for (const x of C) { const L = (x.pagos || []).filter(y => y.fecha === g.fecha && num(y.monto)); const y = L.find(z => z.medio === q.medio) || L[0]; if (y) { p = y; c = x; break; } }
  if (!p) return toast('No encontré el pago');
  if (num(p.monto) + d <= 0) return toast('El monto no puede quedar en cero');
  p.monto = num(p.monto) + d; p.corregido = (p.corregido || 0) + d; c._mod = new Date().toISOString();
  anotar('Corrigió un pago', `${prod(g.pid).nombre} ${fec(g.fecha)}: ${clp(q.tot)} → ${clp(q.real)}`);
  guardar(); render();
  const pid = g.pid, n = prod(pid).nombre;
  hoja(`<h3>Listo, quedó ${clp(q.real)}</h3>
  <p class="sub">${d < 0 ? `A ${esc(n)} le pasaste ${clp(-d)} menos.` : `A ${esc(n)} le pasaste ${clp(d)} de más.`} ¿Qué acordaron?</p>
  ${d < 0 ? `<button class="btn p" onclick="cerrarDif85('${pid}','acordado');cerrar()">Me dijo que no importa</button><button class="btn" onclick="cerrarDif85('${pid}','despues');cerrar()">Se lo pago la próxima vez</button>`
   : `<button class="btn p" onclick="cerrarDif85('${pid}','regalo');cerrar()">Se lo dejo, no importa</button><button class="btn" onclick="cerrarDif85('${pid}','descontar');cerrar()">Se lo descuento en el próximo pago</button>`}`);
}
const _vph86 = verPagoHecho;
verPagoHecho = function (k) {
  _vph86.apply(this, arguments);
  const b = [...document.querySelectorAll('#sheetIn button')].find(x => x.textContent === 'Volver');
  b?.insertAdjacentHTML('beforebegin', `<button class="btn" onclick="corregirPago86('${k}')">Corregir lo que le pagué</button>`);
};
// En Diferencias de pago, explicar cómo llegar si el pago se anotó exacto
const _hd86 = hojaDif85;
hojaDif85 = function () {
  _hd86.apply(this, arguments);
  document.querySelector('#sheetIn h3')?.insertAdjacentHTML('afterend', '<div class="aviso">¿Lo anotaste como pagado exacto? Entra a <b>Pagos hechos</b>, toca el pago y "Corregir lo que le pagué". <button class="btn s" onclick="hojaPagosHechos()">Ir a Pagos hechos</button></div>');
};
