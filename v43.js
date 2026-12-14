'use strict';
// v43: gastos pagados con plata de BRASCO = préstamo. No salen de la caja de la frambuesa,
// quedan como deuda con BRASCO y BRASCO recibe el aviso solo (tabla traspasos en Supabase).
const TRASP_URL = IA_NUBE.replace('/functions/v1/frambuesa-ia', '/rest/v1/traspasos');
const MEDIO_BR = 'plata de BRASCO';
const esBr = g => g.medio === MEDIO_BR;
function sinBrasco(fn) { return function (...a) { const g = S.gastos; S.gastos = g.filter(x => !esBr(x)); try { return fn.apply(this, a); } finally { S.gastos = g; } }; }
saldos = sinBrasco(saldos);
const _mc43 = sinBrasco(movimientosCaja);
movimientosCaja = function () {
  const L = _mc43();
  S.gastos.filter(esBr).forEach(g => L.push({ f: g.fecha, t: g.cat + (g.nota ? ': ' + g.nota : '') + ' · pagado con plata de BRASCO', b: 0, e: 0, ed: `editGasto('${g.id}')`, n: (g.fotos || []).length, ic: '' }));
  return L.sort((a, b) => a.f.localeCompare(b.f));
};
const deudaBrasco = () => Math.max(0, suma(S.gastos.filter(esBr), g => num(g.monto)) + suma(S.movs.filter(m => m.prestBrasco), m => num(m.monto)) - suma(S.movs.filter(m => m.devBrasco), m => num(m.monto)));
function avisarBrasco(o) {
  fetch(TRASP_URL, { method: 'POST', headers: { apikey: IA_ANON, Authorization: 'Bearer ' + IA_ANON, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(o) })
    .then(r => { if (!r.ok) throw 0; toast('BRASCO recibió el aviso'); })
    .catch(() => { (S.cfg.trasPend ||= []).push(o); guardar(); toast('Sin señal: le aviso a BRASCO cuando vuelva internet'); });
}
function reenviarBrasco() { const p = S.cfg.trasPend || []; if (!p.length || !navigator.onLine) return; S.cfg.trasPend = []; guardar(); p.forEach(avisarBrasco); }
window.addEventListener('online', reenviarBrasco); setTimeout(reenviarBrasco, 3000);

// En Gasto: tercera opción de pago. Si es plata de BRASCO, se elige si salió del efectivo o del banco de BRASCO.
function brCaja() {
  const b = document.getElementById('brBox'); if (!b || !F) return;
  if (!esBr(F)) { b.innerHTML = ''; return; }
  F.medioBr ||= 'efectivo';
  const op = (k, t) => `<button type="button" class="${F.medioBr === k ? 'on' : ''}" onclick="F.medioBr='${k}';brCaja()">${t}</button>`;
  b.innerHTML = `<label>¿De qué plata de BRASCO?</label><div class="seg">${op('efectivo', 'Efectivo de BRASCO')}${op('transferencia', 'Banco de BRASCO')}</div>
  <small>Queda como préstamo: no sale de tu caja y BRASCO lo anota solo.</small>`;
}
const _eg43 = editGasto;
editGasto = function (...a) {
  _eg43.apply(this, a); if (!F) return;
  const seg = [...document.querySelectorAll('#sheetIn label')].find(l => l.textContent === 'Pagado con')?.nextElementSibling;
  if (seg && !seg.querySelector('[data-br]')) {
    seg.insertAdjacentHTML('beforeend', `<button type="button" data-br class="${esBr(F) ? 'on' : ''}" onclick="F.medio='${MEDIO_BR}';this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on'));this.classList.add('on');brCaja()">Plata de BRASCO</button>`);
    seg.querySelectorAll('button:not([data-br])').forEach(x => x.addEventListener('click', brCaja));
    seg.insertAdjacentHTML('afterend', `<div id="brBox"></div>`);
    brCaja();
  }
};
const _up43 = upsert;
upsert = function (lista, obj) {
  if (lista === S.gastos && esBr(obj) && !obj.avisoBr) { obj.avisoBr = true; avisarBrasco({ tipo: 'prestamo', monto: Math.round(num(obj.monto)), fecha: obj.fecha, medio: obj.medioBr || 'efectivo', nota: (obj.cat + (obj.nota ? ': ' + obj.nota : '')).slice(0, 190), ref: obj.id }); }
  return _up43.apply(this, arguments);
};

// Cuenta con BRASCO: préstamos recibidos (en plata o gastos pagados por BRASCO) y devoluciones o abonos.
// Saldo con BRASCO en los dos sentidos: positivo = le debes a BRASCO; negativo = BRASCO te debe a ti.
const saldoBrasco = () => suma(S.gastos.filter(esBr), g => num(g.monto)) + suma(S.movs.filter(m => m.prestBrasco), m => num(m.monto)) - suma(S.movs.filter(m => m.devBrasco), m => num(m.monto));
const txtSaldoBr = (s = saldoBrasco()) => s > 0 ? 'Le debes ' + clp(s) + ' a BRASCO' : s < 0 ? 'BRASCO te debe ' + clp(-s) : 'Cuenta con BRASCO al día';
function prestamoBrasco(pagoDeuda) {
  const s = saldoBrasco();
  F = { id: id(), fecha: HOY(), tipo: 'aporte', medio: 'efectivo', monto: pagoDeuda && s < 0 ? -s : '', nota: '', prestBrasco: true };
  hoja(`<h3>${pagoDeuda ? 'BRASCO me pagó lo que me debía' : 'BRASCO me prestó plata'}</h3><p class="sub">${pagoDeuda ? 'BRASCO te debe ' + clp(-s) + '. La plata entra a la caja de la frambuesa.' : 'La plata entra a la caja de la frambuesa y queda como deuda con BRASCO.'}</p>
  ${inp('fecha', 'Fecha', { t: 'date' })}${inp('monto', 'Monto')}${seg('medio', 'Entró a', ['efectivo', 'transferencia'])}${inp('nota', 'Detalle', { t: 'txt', ph: pagoDeuda ? 'Opcional' : 'Ej: para pagar a cosecheros' })}
  ${pie(`if(!num(F.monto))return toast('Falta el monto');F.nota='${pagoDeuda ? 'BRASCO me devolvió lo que me debía' : 'Préstamo de BRASCO'}'+(F.nota?': '+F.nota:'');S.movs.push(F);guardar();avisarBrasco({tipo:'prestamo',monto:Math.round(num(F.monto)),fecha:F.fecha,medio:F.medio,nota:F.nota.slice(0,190),ref:F.id});cerrar();render();toast(txtSaldoBr())`)}`);
}
function devolverBrasco() {
  const d = Math.max(0, saldoBrasco());
  F = { id: id(), fecha: HOY(), tipo: 'retiro', medio: 'efectivo', monto: d || '', nota: '', devBrasco: true };
  hoja(`<h3>Le pagué a BRASCO</h3><p class="sub">${d ? 'Le debes ' + clp(d) + '. Puedes pagar todo, un abono o un billete más grande: si pagas de más, BRASCO te queda debiendo la diferencia.' : 'No le debes nada. Si le pasas plata, BRASCO te queda debiendo.'}</p>
  ${inp('fecha', 'Fecha', { t: 'date' })}${inp('monto', 'Monto que le pasé')}${seg('medio', 'Sale de', ['efectivo', 'transferencia'])}${inp('nota', 'Detalle', { t: 'txt', ph: 'Opcional' })}
  ${pie(`const m=num(F.monto);if(!m)return toast('Falta el monto');const d=Math.max(0,saldoBrasco()),r=d-m;if(r<0&&!confirm('Le pagas '+clp(-r)+' de más. BRASCO te va a quedar debiendo '+clp(-r)+'. ¿Está bien?'))return;F.nota=(r>0?'Abono a BRASCO':r<0?'Pagué a BRASCO (me debe el vuelto)':'Devolución del préstamo a BRASCO')+(F.nota?': '+F.nota:'');S.movs.push(F);guardar();avisarBrasco({tipo:'devolucion',monto:Math.round(m),fecha:F.fecha,medio:F.medio,nota:F.nota.slice(0,190),ref:F.id});cerrar();render();toast(txtSaldoBr())`)}`);
}
function hojaBrasco() {
  const s = saldoBrasco();
  const hist = [...S.gastos.filter(esBr).map(g => ({ f: g.fecha, t: g.cat + ' pagado por BRASCO', m: num(g.monto), ed: `cerrar();editGasto('${g.id}')` })),
    ...S.movs.filter(m => m.prestBrasco).map(m => ({ f: m.fecha, t: m.nota || 'Préstamo de BRASCO', m: num(m.monto), ed: `cerrar();editMov('${m.id}')` })),
    ...S.movs.filter(m => m.devBrasco).map(m => ({ f: m.fecha, t: m.nota || 'Devolución', m: -num(m.monto), ed: `cerrar();editMov('${m.id}')` }))].sort((a, b) => b.f.localeCompare(a.f));
  hoja(`<h3>Cuenta con BRASCO</h3>
  <div class="card" style="text-align:center"><div class="big" style="color:${s > 0 ? 'var(--bad)' : s < 0 ? 'var(--ok)' : 'inherit'}">${clp(Math.abs(s))}</div><span class="sub">${s > 0 ? 'le debes a BRASCO' : s < 0 ? 'BRASCO te debe a ti' : 'al día, nadie le debe a nadie'}</span></div>
  <p class="sub">+ es plata que BRASCO puso por la frambuesa · − es plata que le pasaste a BRASCO.</p>
  ${hist.map(h => `<div class="item" onclick="${h.ed}"><div><div class="t">${esc(h.t)}</div><div class="d">${fec(h.f)}</div></div><div class="m">${h.m > 0 ? '+' : '−'}${clp(Math.abs(h.m))}</div></div>`).join('') || '<p class="empty">Sin movimientos con BRASCO.</p>'}
  ${s > 0 ? `<button class="btn p" style="margin-top:16px" onclick="devolverBrasco()">Le pagué a BRASCO / abono</button>` : ''}
  ${s < 0 ? `<button class="btn p" style="margin-top:16px" onclick="prestamoBrasco(true)">BRASCO me pagó lo que me debía</button>` : ''}
  <div class="row" style="margin-top:8px"><button class="btn" onclick="prestamoBrasco()">BRASCO me prestó</button><button class="btn" onclick="devolverBrasco()">Le pasé plata</button></div>
  <button class="btn" onclick="cerrar()">Cerrar</button>`);
}
const _caja43 = V.caja;
V.caja = (...a) => { const s = saldoBrasco(); return _caja43(...a).replace(`<button class="btn" onclick="hojaCapital()">`, m => `<button class="btn" onclick="hojaBrasco()">Cuenta con BRASCO: ${s > 0 ? 'debes ' + clp(s) : s < 0 ? 'BRASCO te debe ' + clp(-s) : 'al día'}</button>` + m); };
document.head.insertAdjacentHTML('beforeend', '<style>html,body{overscroll-behavior:none}html{background:var(--bg)}</style>');
