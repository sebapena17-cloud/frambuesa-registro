'use strict';
// v8: Finanzas. Qué te deben, qué debes, cuándo, si te alcanza, y cuadrar banco y efectivo.

S.cfg.diaPago ??= 0;        // día del pago semanal a productores (0 = domingo)
S.cfg.cuadres ||= [];       // [{fecha, caja, real, app}]
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const diasEntre = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
function proximoPago() { const d = new Date(HOY() + 'T12:00'); while (d.getDay() !== num(S.cfg.diaPago)) d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); }
const venceVenta = v => masDias(v.fecha, num(v.diasPago ?? comp(v.compId).diasPago) || 0);

function finanzas() {
  const s = saldos(), hoy = HOY(), pp = proximoPago();
  const cobrar = S.ventas.filter(v => debeVenta(v) > 1).map(v => ({ v, monto: debeVenta(v), vence: venceVenta(v) })).sort((a, b) => a.vence.localeCompare(b.vence));
  const pagarP = {}; S.compras.filter(c => debeCompra(c) > 1).forEach(c => { const x = pagarP[c.prodId] ||= { pid: c.prodId, monto: 0, desde: c.fecha, n: 0 }; x.monto += debeCompra(c); x.n++; if (c.fecha < x.desde) x.desde = c.fecha; });
  S.compras.filter(c => debeCompra(c) < -1 && pagarP[c.prodId]).forEach(c => { pagarP[c.prodId].monto += debeCompra(c); });
  const pagar = Object.values(pagarP).filter(x => x.monto > 1).sort((a, b) => b.monto - a.monto);
  const totCobrar = suma(cobrar, x => x.monto), totPagar = suma(pagar, x => x.monto);
  const vencido = suma(cobrar.filter(x => x.vence < hoy), x => x.monto);
  const cobroAntesPago = suma(cobrar.filter(x => x.vence <= pp), x => x.monto);
  return { s, hoy, pp, cobrar, pagar, totCobrar, totPagar, vencido, plata: s.banco + s.efectivo, alcanza: s.banco + s.efectivo - totPagar, conCobros: s.banco + s.efectivo + cobroAntesPago - totPagar };
}
function flujoSemanas(n = 6) {
  const W = [], l0 = lunes(HOY());
  for (let i = n - 1; i >= 0; i--) {
    const ini = masDias(l0, -7 * i), fin = masDias(ini, 6), en = f => f >= ini && f <= fin;
    const entra = suma(S.ventas, v => suma((v.cobros || []).filter(p => en(p.fecha)), p => num(p.monto))) + suma(S.movs.filter(m => m.tipo === 'aporte' && en(m.fecha)), m => num(m.monto));
    const sale = suma(S.compras, c => suma((c.pagos || []).filter(p => en(p.fecha)), p => num(p.monto))) + suma(S.gastos.filter(g => en(g.fecha)), g => num(g.monto)) + suma(S.movs.filter(m => m.tipo === 'retiro' && en(m.fecha)), m => num(m.monto));
    W.push({ ini, entra, sale });
  }
  return W;
}

V.m_finanzas = () => {
  const r = finanzas(), W = flujoSemanas(), mx = Math.max(1, ...W.map(w => Math.max(w.entra, w.sale)));
  const col = x => x >= 0 ? 'var(--ok)' : 'var(--bad)';
  const fila = (t, v, c) => `<tr><td>${t}</td><td style="text-align:right;${c ? 'color:' + c : ''}"><b>${clp(v)}</b></td></tr>`;
  return head('Finanzas', 'Lo que tienes, lo que te deben y lo que debes. Todo cuadrado.') + `<main>${volver}
  <div class="card" style="text-align:center"><span class="sub">Tu plata hoy</span><br><b style="font-size:34px">${clp(r.plata)}</b><br><span class="sub">Banco ${clp(r.s.banco)} · Efectivo ${clp(r.s.efectivo)}</span></div>
  <div class="card"><table class="res">
   ${fila('Te deben las empresas', r.totCobrar, 'var(--ok)')}${r.vencido ? fila('&nbsp;&nbsp;de eso, ya vencido', r.vencido, 'var(--bad)') : ''}
   ${fila('Debes a productores', -r.totPagar, 'var(--warn)')}
   ${fila('Si cobras y pagas todo, te queda', r.plata + r.totCobrar - r.totPagar, col(r.plata + r.totCobrar - r.totPagar))}</table></div>
  <div class="card"><b>¿Te alcanza para el pago del ${DIAS[num(S.cfg.diaPago)].toLowerCase()} ${fec(r.pp).slice(0, 5)}?</b><br>
   ${r.alcanza >= 0 ? `<span style="color:var(--ok)">✓ Sí. Con lo que tienes hoy pagas a todos y te sobran <b>${clp(r.alcanza)}</b>.</span>`
    : r.conCobros >= 0 ? `<span style="color:var(--warn)">Solo si te pagan antes. Hoy te faltan <b>${clp(-r.alcanza)}</b>; con los cobros que vencen antes del pago alcanzas.</span>`
    : `<span style="color:var(--bad)">✕ No. Te faltan <b>${clp(-r.conCobros)}</b> aunque te paguen lo que vence antes. Cobra lo vencido o habla con los productores.</span>`}
   <label style="margin-top:10px">Día de pago a productores</label><select onchange="S.cfg.diaPago=num(this.value);guardar();render()">${DIAS.map((d, i) => `<option value="${i}" ${i === num(S.cfg.diaPago) ? 'selected' : ''}>${d}</option>`).join('')}</select></div>

  <h2 style="margin-left:4px">Por cobrar</h2>
  ${r.cobrar.map(x => { const d = diasEntre(x.vence, r.hoy); return `<div class="item" onclick="editVenta('${x.v.id}')"><div><div class="t">${esc(comp(x.v.compId).nombre)}</div><div class="d">Despacho N° ${x.v.folio || '—'}${x.v.guia ? ' · guía ' + esc(x.v.guia) : ''} · ${fec(x.v.fecha)} · ${d > 0 ? `<span style="color:var(--bad)">vencido hace ${d} días</span>` : d === 0 ? 'vence hoy' : `vence el ${fec(x.vence)}`}</div></div><div class="m" style="color:var(--ok)">${clp(x.monto)}</div></div>`; }).join('') || '<p class="empty">Nadie te debe. </p>'}

  <h2 style="margin-left:4px">Por pagar</h2>
  ${r.pagar.map(x => `<div class="item" onclick="liquidacion('${x.pid}','${lunes(x.desde)}')"><div><div class="t">${esc(prod(x.pid).nombre)}</div><div class="d">${x.n} ${x.n === 1 ? 'recepción' : 'recepciones'} desde el ${fec(x.desde)}${diasEntre(x.desde, r.hoy) > 7 ? ' · <span style="color:var(--bad)">más de una semana</span>' : ''}</div></div><div class="m" style="color:var(--warn)">${clp(x.monto)}</div></div>`).join('') || '<p class="empty">No le debes a nadie. </p>'}

  <h2 style="margin-left:4px">Entró y salió por semana</h2>
  <div class="card">${W.map(w => `<div style="margin:6px 0"><div class="sub">Semana del ${fec(w.ini).slice(0, 5)}</div>
   <div style="display:flex;align-items:center;gap:6px"><div style="height:10px;border-radius:5px;background:var(--ok);width:${w.entra / mx * 70}%"></div><small>${clp(w.entra)}</small></div>
   <div style="display:flex;align-items:center;gap:6px"><div style="height:10px;border-radius:5px;background:var(--bad);width:${w.sale / mx * 70}%"></div><small>${clp(w.sale)}</small></div></div>`).join('')}
   <p class="sub" style="margin:6px 0 0"><span style="color:var(--ok)">■</span> entró · <span style="color:var(--bad)">■</span> salió</p></div>

  <h2 style="margin-left:4px">Cuadrar</h2>
  <div class="row"><button class="btn" onclick="cuadrar('banco')">Cuadrar banco</button><button class="btn" onclick="cuadrar('efectivo')">Cuadrar efectivo</button></div>
  ${S.cfg.cuadres.slice(0, 5).map(c => `<div class="item"><div><div class="t">${c.caja === 'banco' ? 'Banco' : 'Efectivo'} · ${fec(c.fecha)}</div><div class="d">Real ${clp(c.real)} · app ${clp(c.app)}</div></div><div class="m" style="color:${Math.abs(c.real - c.app) < 1 ? 'var(--ok)' : 'var(--bad)'}">${Math.abs(c.real - c.app) < 1 ? '✓ cuadra' : (c.real > c.app ? '+' : '−') + clp(Math.abs(c.real - c.app))}</div></div>`).join('')}
  <p class="sub">Cuadra al menos una vez por semana: mira tu cuenta del banco y cuenta el efectivo. Si no cuadra, falta anotar algo.</p></main>`;
};
function cuadrar(caja) {
  const app = saldos()[caja];
  F = { real: '' };
  hoja(`<h3>Cuadrar ${caja}</h3><p class="sub">${caja === 'banco' ? 'Abre la app de tu banco y escribe el saldo que sale.' : 'Cuenta los billetes y monedas.'}</p>
  <div class="calc">Según la app: <b>${clp(app)}</b></div>${inp('real', caja === 'banco' ? 'Saldo real en el banco' : 'Efectivo que contaste', { re: 'difCuadre(' + app + ')' })}<div class="calc" id="difC"></div>
  <button class="btn p" onclick="guardarCuadre('${caja}',${app},false)">Guardar</button><button class="btn" onclick="guardarCuadre('${caja}',${app},true)">Guardar y ajustar la app a lo real</button><button class="btn" onclick="cerrar()">Cancelar</button>`);
}
function difCuadre(app) { const d = num(F.real) - app; $('#difC').innerHTML = F.real === '' ? '' : Math.abs(d) < 1 ? '<span style="color:var(--ok)">✓ Cuadra perfecto</span>' : `Diferencia: <b style="color:var(--bad)">${d > 0 ? 'sobran' : 'faltan'} ${clp(Math.abs(d))}</b><br><small>Revisa si te falta anotar un pago, un cobro o un gasto antes de ajustar.</small>`; }
function guardarCuadre(caja, app, ajustar) {
  if (F.real === '') return toast('Escribe el monto real');
  const real = num(F.real), d = real - app;
  S.cfg.cuadres.unshift({ fecha: HOY(), caja, real, app });
  if (ajustar && Math.abs(d) >= 1) upsert(S.movs, { id: id(), fecha: HOY(), tipo: 'ajuste', monto: d, medio: caja === 'banco' ? 'transferencia' : 'efectivo', nota: 'Cuadre de ' + caja });
  anotar('Cuadró', caja + ': real ' + clp(real) + ', app ' + clp(app)); guardar(); cerrar(); render(); toast(Math.abs(d) < 1 ? 'Cuadra ✓' : ajustar ? 'Ajustado' : 'Guardado');
}

// Venta: fecha en que la empresa debería pagar
const _ev8 = editVenta;
editVenta = function (vid) {
  _ev8(vid); if (!F || !$('#f_kgEnv')) return;
  F.diasPago ??= comp(F.compId).diasPago || '';
  const g = $('#f_guia'); if (g) g.insertAdjacentHTML('beforebegin', `<div class="row"><div>${inp('diasPago', 'Días para pagarte', { ph: 'Ej: 30', re: 'calcV()' })}</div><div>${inp('nFactura', 'N° de factura', { t: 'txt' })}</div></div><label style="margin-top:6px"></label>`);
  calcV();
};
const _cv8 = calcV;
calcV = function () { _cv8(); const el = $('#calcV'); if (el && F && num(F.diasPago)) el.insertAdjacentHTML('beforeend', `<br>Te deberían pagar el <b>${fec(masDias(F.fecha, num(F.diasPago)))}</b>`); };

// Accesos
const _vmas8 = V.mas;
V.mas = a => a ? _vmas8(a) : _vmas8(a).replace('<main>', `<main><div class="item" onclick="ir('mas/finanzas')"><div><div class="t">Finanzas</div><div class="d">Te deben, debes, ¿te alcanza?, cuadrar</div></div></div>`);
const _caja8 = V.caja;
V.caja = () => _caja8().replace('<button class="btn" onclick="contarEfectivo()">', `<button class="btn p" onclick="ir('mas/finanzas')">Finanzas: cobrar, pagar y cuadrar</button><button class="btn" onclick="contarEfectivo()">`);
const _al8 = alertas;
alertas = function () {
  const a = _al8(), r = finanzas();
  if (r.vencido) a.unshift(['bad', `Tienes <b>${clp(r.vencido)}</b> por cobrar ya vencido. Revisa Finanzas.`]);
  if (r.totPagar && r.conCobros < 0) a.unshift(['bad', `No te alcanza para el pago del ${DIAS[num(S.cfg.diaPago)].toLowerCase()}: faltan <b>${clp(-r.conCobros)}</b>.`]);
  return a;
};

render();
