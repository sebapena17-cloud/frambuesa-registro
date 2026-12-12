'use strict';
// v9: Caja como un banco. Dos cuentas, movimientos con saldo, ajustes con motivo, fotos del dinero y conteo de billetes.

document.head.insertAdjacentHTML('beforeend', `<style>
.cta{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}
.cta .k{cursor:pointer}.cta .k small{display:block;color:var(--tx2);margin-top:4px}
.acc3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin:10px 0}
.acc3 button,.acc3 label{min-height:64px;border:1px solid var(--line);background:var(--card);color:var(--tx);border-radius:16px;font:700 14px system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:6px;text-align:center}
.acc3 b{font-size:22px}
.dia{margin:16px 4px 4px;display:flex;justify-content:space-between;color:var(--tx2);font-size:14px}
.bill{display:grid;grid-template-columns:1fr 90px 1fr;gap:6px;align-items:center;margin:4px 0}
.bill input{min-height:44px;text-align:center}
</style>`);

S.cfg.cuadres ||= [];
let cajaVer = 'todo';
const MOTIVOS = ['Se me olvidó anotar algo', 'Error al anotar un monto', 'Comisión o cobro del banco', 'Intereses o devolución', 'Plata perdida o faltante', 'Otro'];
const TIPOS_MOV = [['Comprobante', ''], ['Billetes', ''], ['Otra', '']];
const BILLETES = [20000, 10000, 5000, 2000, 1000];
const cajaDe = md => md === 'transferencia' ? 'banco' : 'efectivo';

// Todos los movimientos de plata, con lo que le pasa a cada cuenta
function movimientosCaja() {
  const L = [], add = (f, t, b, e, ed, fotos, ic) => L.push({ f, t, b, e, ed, n: (fotos || []).length, ic });
  const de = (md, m) => cajaDe(md) === 'banco' ? [m, 0] : [0, m];
  S.compras.forEach(c => (c.pagos || []).forEach(p => add(p.fecha, 'Pago a ' + prod(c.prodId).nombre, ...de(p.medio, -num(p.monto)), `editCompra('${c.id}')`, c.fotos, '')));
  S.ventas.forEach(v => (v.cobros || []).forEach(p => add(p.fecha, 'Cobro a ' + comp(v.compId).nombre, ...de(p.medio, num(p.monto)), `editVenta('${v.id}')`, v.fotos, '')));
  S.gastos.forEach(g => add(g.fecha, g.cat + (g.nota ? ': ' + g.nota : '') + (g.conFactura ? ' · factura' : ''), ...de(g.medio, -num(g.monto)), `editGasto('${g.id}')`, g.fotos, g.cat === 'Combustible' ? '' : ''));
  S.movs.forEach(m => {
    const v = num(m.monto), ed = `editMov('${m.id}')`;
    if (m.tipo === 'deposito') add(m.fecha, 'Efectivo banco' + (m.nota ? ': ' + m.nota : ''), v, -v, ed, m.fotos, '');
    else if (m.tipo === 'giro') add(m.fecha, 'Banco efectivo' + (m.nota ? ': ' + m.nota : ''), -v, v, ed, m.fotos, '');
    else {
      const s = m.tipo === 'retiro' ? -v : v, t = { aporte: 'Entró plata', retiro: 'Salió plata', ajuste: 'Ajuste' }[m.tipo] || m.tipo;
      add(m.fecha, t + (m.motivo ? ' · ' + m.motivo : '') + (m.nota ? ': ' + m.nota : ''), ...de(m.medio, s), ed, m.fotos, m.tipo === 'ajuste' ? '' : s > 0 ? '' : '');
    }
  });
  return L.sort((a, b) => a.f.localeCompare(b.f));
}
const ultCuadre = caja => S.cfg.cuadres.find(c => c.caja === caja);
function estadoCuadre(caja) {
  const c = ultCuadre(caja); if (!c) return '<small style="color:var(--warn)">Nunca cuadrada</small>';
  const d = diasEntre(c.fecha, HOY()), ok = Math.abs(c.real - c.app) < 1 || c.ajustado;
  return `<small style="color:${d > 7 ? 'var(--warn)' : ok ? 'var(--ok)' : 'var(--bad)'}">${ok ? '✓' : ''} Cuadrada ${d === 0 ? 'hoy' : d === 1 ? 'ayer' : 'hace ' + d + ' días'}</small>`;
}

V.caja = () => {
  const s = saldos(), L = movimientosCaja();
  let sb = num(S.cfg.saldoBanco), se = num(S.cfg.saldoEfectivo);
  L.forEach(x => { sb += x.b; se += x.e; x.sb = sb; x.se = se; });
  const vis = L.filter(x => cajaVer === 'todo' || (cajaVer === 'banco' ? x.b : x.e)).reverse().slice(0, 120);
  const dias = {}; vis.forEach(x => (dias[x.f] ||= []).push(x));
  const monto = x => cajaVer === 'banco' ? x.b : cajaVer === 'efectivo' ? x.e : (x.b + x.e);
  const vacio = !L.length && !num(S.cfg.saldoBanco) && !num(S.cfg.saldoEfectivo);
  return head('Caja', 'Tu plata ordenada como en el banco.') + `<main>
  <div class="card" style="text-align:center"><span class="sub">Tu plata</span><br><b style="font-size:36px">${clp(s.banco + s.efectivo)}</b></div>
  ${vacio ? `<div class="aviso ok"><b>Empieza aquí:</b> anota con cuánta plata partes.<button class="btn p" style="margin-top:8px" onclick="saldoInicial()">Anotar saldo inicial</button></div>` : ''}
  <div class="cta">
   <div class="k ${cajaVer === 'banco' ? 'on' : ''}" onclick="cajaVer=cajaVer==='banco'?'todo':'banco';render()"><span>Banco</span><b>${clp(s.banco)}</b>${estadoCuadre('banco')}</div>
   <div class="k ${cajaVer === 'efectivo' ? 'on' : ''}" onclick="cajaVer=cajaVer==='efectivo'?'todo':'efectivo';render()"><span>Efectivo</span><b>${clp(s.efectivo)}</b>${estadoCuadre('efectivo')}</div>
  </div>
  <div class="acc3">
   <button onclick="editMov(null,'aporte')"><b></b>Entró plata</button>
   <button onclick="editMov(null,'retiro')"><b></b>Salió plata</button>
   <button onclick="editMov(null,'deposito')"><b></b>Traspaso</button>
   <button onclick="editGasto()"><b></b>Boleta o factura</button>
   <button onclick="cuadrar('banco')"><b></b>Cuadrar banco</button>
   <button onclick="cuadrar('efectivo')"><b></b>Contar efectivo</button>
  </div>
  <button class="btn" onclick="ir('mas/finanzas')">Finanzas: te deben, debes, ¿te alcanza?</button>
  <div class="chips">${[['todo', 'Todo'], ['banco', 'Banco'], ['efectivo', 'Efectivo']].map(([k, t]) => `<button class="${cajaVer === k ? 'on' : ''}" onclick="cajaVer='${k}';render()">${t}</button>`).join('')}</div>
  ${Object.entries(dias).map(([f, xs]) => `<div class="dia"><span>${fec(f)}</span><span>${(t => (t >= 0 ? '+' : '') + clp(t))(suma(xs, monto))}</span></div>
   ${xs.map(x => { const m = monto(x); return `<div class="item" onclick="${x.ed}"><div><div class="t">${x.ic} ${esc(x.t)}${x.n ? ' ' : ''}</div><div class="d">${x.b && x.e ? 'banco y efectivo' : x.b ? 'banco' : 'efectivo'}${cajaVer !== 'todo' ? ' · queda ' + clp(cajaVer === 'banco' ? x.sb : x.se) : ''}</div></div><div class="m" style="color:${m < 0 ? 'var(--bad)' : 'var(--ok)'}">${m > 0 ? '+' : ''}${clp(m)}</div></div>`; }).join('')}`).join('') || '<p class="empty">Todavía no hay movimientos.</p>'}
  </main>`;
};

function saldoInicial() {
  F = { b: S.cfg.saldoBanco || '', e: S.cfg.saldoEfectivo || '' };
  hoja(`<h3>Saldo inicial</h3><p class="sub">Con cuánta plata partes el negocio. Desde aquí la app suma y resta sola.</p>
  ${inp('b', 'En el banco')}${inp('e', 'En efectivo')}
  <button class="btn p" onclick="S.cfg.saldoBanco=num(F.b);S.cfg.saldoEfectivo=num(F.e);anotar('Saldo inicial','banco '+clp(num(F.b))+', efectivo '+clp(num(F.e)));guardar();cerrar();render();toast('Listo')">Guardar</button><button class="btn" onclick="cerrar()">Cancelar</button>`);
}

// Movimiento: entró, salió, traspaso o ajuste (con motivo y fotos)
editMov = function (mid, tipo) {
  const m = mid ? S.movs.find(x => x.id === mid) : null;
  F = m ? structuredClone(m) : { id: id(), fecha: HOY(), tipo: tipo || 'aporte', monto: '', medio: 'efectivo', nota: '', motivo: '' };
  if (F.tipo === 'ajuste' && num(F.monto) < 0) { F.monto = -num(F.monto); F.signo = '-'; }
  pintarMov(!!m);
};
function pintarMov(existe) {
  const T = [['aporte', 'Entró'], ['retiro', 'Salió'], ['deposito', 'Traspaso'], ['ajuste', 'Ajuste']];
  const tr = F.tipo === 'deposito' || F.tipo === 'giro';
  hoja(`<h3>${{ aporte: 'Entró plata', retiro: 'Salió plata', deposito: 'Traspaso', giro: 'Traspaso', ajuste: 'Ajuste' }[F.tipo]}</h3>
  <div class="seg">${T.map(([k, t]) => `<button type="button" class="${F.tipo === k || (k === 'deposito' && tr) ? 'on' : ''}" onclick="F.tipo='${k}';pintarMov(${existe})">${t}</button>`).join('')}</div>
  <p class="sub">${F.tipo === 'aporte' ? 'Plata que pones tú o que entra sin ser venta.' : F.tipo === 'retiro' ? 'Plata que sacas para ti o que sale sin ser compra ni gasto. Para boletas usa "Boleta o factura".' : tr ? 'Mover plata entre el banco y el efectivo. No cambia tu total.' : 'Corrige el saldo cuando no cuadra. Siempre con el motivo.'}</p>
  ${inp('fecha', 'Fecha', { t: 'date' })}${inp('monto', 'Monto')}
  ${tr ? `<label>Hacia dónde</label><div class="seg"><button type="button" class="${F.tipo === 'deposito' ? 'on' : ''}" onclick="F.tipo='deposito';pintarMov(${existe})">Efectivo Banco</button><button type="button" class="${F.tipo === 'giro' ? 'on' : ''}" onclick="F.tipo='giro';pintarMov(${existe})">Banco Efectivo</button></div>`
      : `<label>Cuenta</label><div class="seg"><button type="button" class="${F.medio !== 'transferencia' ? 'on' : ''}" onclick="F.medio='efectivo';pintarMov(${existe})">Efectivo</button><button type="button" class="${F.medio === 'transferencia' ? 'on' : ''}" onclick="F.medio='transferencia';pintarMov(${existe})">Banco</button></div>`}
  ${F.tipo === 'ajuste' ? `<label>¿Sube o baja?</label><div class="seg"><button type="button" class="${F.signo !== '-' ? 'on' : ''}" onclick="F.signo='+';pintarMov(${existe})">Hay más plata</button><button type="button" class="${F.signo === '-' ? 'on' : ''}" onclick="F.signo='-';pintarMov(${existe})">Hay menos plata</button></div>${sel('motivo', 'Motivo', [['', 'Elige...'], ...MOTIVOS.map(x => [x, x])])}` : ''}
  ${inp('nota', F.tipo === 'ajuste' ? 'Explica qué pasó' : 'Detalle', { t: 'txt' })}
  <div id="fotosBox" data-t="mov"></div>
  ${pie('guardarMov()', existe ? `quitar(S.movs,'${F.id}','este movimiento')` : '')}`);
  repintarFotos();
}
function guardarMov() {
  if (!num(F.monto)) return toast('Escribe el monto');
  if (F.tipo === 'ajuste' && !F.motivo) return toast('Elige el motivo del ajuste');
  if (F.tipo === 'ajuste' && F.motivo === 'Otro' && !String(F.nota || '').trim()) return toast('Explica qué pasó');
  const o = { ...F, monto: F.tipo === 'ajuste' && F.signo === '-' ? -Math.abs(num(F.monto)) : Math.abs(num(F.monto)) };
  if (o.tipo === 'deposito' || o.tipo === 'giro') o.medio = 'traspaso';
  delete o.signo; upsert(S.movs, o); cerrar(); render(); toast('Guardado');
}
const _rf9 = repintarFotos;
repintarFotos = function () {
  const b = $('#fotosBox'); if (!b || !['mov', 'cuadre'].includes(b.dataset.t)) return _rf9();
  b.innerHTML = tiraFotos(b.dataset.t === 'cuadre' ? [['Billetes', ''], ['Captura del banco', ''], ['Otra', '']] : TIPOS_MOV);
  b.querySelectorAll('img[data-f]').forEach(i => fotoLeer(i.dataset.f).then(v => { if (v) i.src = v; }));
};

// Cuadrar: contar billetes o mirar el banco, con foto. Si no cuadra, el ajuste lleva motivo.
cuadrar = function (caja) {
  F = { caja, real: '', bill: {}, monedas: '', motivo: '', nota: '', fotos: [] };
  const app = saldos()[caja];
  hoja(`<h3>${caja === 'banco' ? 'Cuadrar banco' : 'Contar efectivo'}</h3>
  <div class="calc">Según la app: <b>${clp(app)}</b></div>
  ${caja === 'efectivo' ? `<p class="sub">Escribe cuántos billetes hay de cada uno. Se suma solo.</p>
   ${BILLETES.map(v => `<div class="bill"><span>${clp(v)}</span><input inputmode="numeric" placeholder="0" oninput="F.bill[${v}]=num(this.value);sumaBill(${app})"><span id="bv${v}" class="sub"></span></div>`).join('')}
   <div class="bill"><span>Monedas</span><input inputmode="numeric" placeholder="$" oninput="F.monedas=num(this.value);sumaBill(${app})"><span></span></div>`
      : `<p class="sub">Abre la app de tu banco y escribe el saldo que sale. Sácale captura.</p>${inp('real', 'Saldo en el banco', { re: `difCuadre(${app})` })}`}
  <div class="calc" id="difC"></div>
  <div id="motC"></div>
  <div id="fotosBox" data-t="cuadre"></div>
  <button class="btn p" style="margin-top:16px" onclick="guardarCuadre('${caja}',${app})">Guardar cuadre</button><button class="btn" onclick="cerrar()">Cancelar</button>`);
  repintarFotos();
};
function sumaBill(app) {
  let t = num(F.monedas); BILLETES.forEach(v => { const n = num(F.bill[v]); t += n * v; $('#bv' + v).textContent = n ? clp(n * v) : ''; });
  F.real = String(t); difCuadre(app);
}
difCuadre = function (app) {
  const d = num(F.real) - app, el = $('#difC'), mo = $('#motC');
  if (F.real === '') { el.innerHTML = ''; mo.innerHTML = ''; return; }
  el.innerHTML = `Contaste: <b>${clp(num(F.real))}</b><br>` + (Math.abs(d) < 1 ? '<span style="color:var(--ok)">✓ Cuadra perfecto</span>' : `<b style="color:var(--bad)">${d > 0 ? 'Sobran' : 'Faltan'} ${clp(Math.abs(d))}</b><br><small>Antes de ajustar, revisa si falta anotar un pago, un cobro o una boleta.</small>`);
  if (Math.abs(d) < 1) { mo.innerHTML = ''; return; }
  if (!mo.innerHTML) mo.innerHTML = `${sel('motivo', '¿Por qué no cuadra?', [['', 'Aún no sé, solo guardar'], ...MOTIVOS.map(x => [x, x])])}${inp('nota', 'Explica', { t: 'txt' })}`;
};
guardarCuadre = function (caja, app) {
  if (F.real === '') return toast(caja === 'banco' ? 'Escribe el saldo del banco' : 'Cuenta los billetes');
  const real = num(F.real), d = real - app, ajustar = Math.abs(d) >= 1 && F.motivo;
  if (ajustar && F.motivo === 'Otro' && !String(F.nota || '').trim()) return toast('Explica qué pasó');
  S.cfg.cuadres.unshift({ fecha: HOY(), caja, real, app, bill: caja === 'efectivo' ? { ...F.bill, monedas: num(F.monedas) } : undefined, fotos: F.fotos, ajustado: !!ajustar, motivo: F.motivo || '' });
  if (ajustar) upsert(S.movs, { id: id(), fecha: HOY(), tipo: 'ajuste', monto: d, medio: caja === 'banco' ? 'transferencia' : 'efectivo', motivo: F.motivo, nota: (F.nota ? F.nota + ' · ' : '') + 'Cuadre de ' + caja, fotos: F.fotos });
  anotar('Cuadró', caja + ': real ' + clp(real) + ', app ' + clp(app) + (ajustar ? ' (ajustado: ' + F.motivo + ')' : ''));
  guardar(); cerrar(); render();
  toast(Math.abs(d) < 1 ? 'Cuadra ✓' : ajustar ? 'Ajustado' : 'Guardado: queda pendiente la diferencia');
};
contarEfectivo = () => cuadrar('efectivo');

// Alerta: si hace más de una semana que no cuadras
const _al9 = alertas;
alertas = function () {
  const a = _al9();
  if (S.compras.length || S.ventas.length) ['banco', 'efectivo'].forEach(c => { const u = ultCuadre(c); if (!u || diasEntre(u.fecha, HOY()) > 7) a.push(['', `Hace más de una semana que no cuadras el ${c}. Ve a Caja.`]); });
  return a;
};

render();
