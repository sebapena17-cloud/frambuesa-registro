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
function prestamoBrasco() {
  F = { id: id(), fecha: HOY(), tipo: 'aporte', medio: 'efectivo', monto: '', nota: '', prestBrasco: true };
  hoja(`<h3>BRASCO me prestó plata</h3><p class="sub">La plata entra a la caja de la frambuesa y queda como deuda con BRASCO.</p>
  ${inp('fecha', 'Fecha', { t: 'date' })}${inp('monto', 'Monto')}${seg('medio', 'Entró a', ['efectivo', 'transferencia'])}${inp('nota', 'Detalle', { t: 'txt', ph: 'Ej: para pagar a cosecheros' })}
  ${pie(`if(!num(F.monto))return toast('Falta el monto');F.nota='Préstamo de BRASCO'+(F.nota?': '+F.nota:'');S.movs.push(F);guardar();avisarBrasco({tipo:'prestamo',monto:Math.round(num(F.monto)),fecha:F.fecha,medio:F.medio,nota:F.nota.slice(0,190),ref:F.id});cerrar();render()`)}`);
}
function devolverBrasco() {
  const d = deudaBrasco();
  F = { id: id(), fecha: HOY(), tipo: 'retiro', medio: 'efectivo', monto: d || '', nota: '', devBrasco: true };
  hoja(`<h3>Le devolví plata a BRASCO</h3><p class="sub">${d ? 'Le debes ' + clp(d) + '. Puedes devolver todo o solo un abono.' : 'No hay deuda anotada con BRASCO.'}</p>
  ${inp('fecha', 'Fecha', { t: 'date' })}${inp('monto', 'Monto que le devolví')}${seg('medio', 'Sale de', ['efectivo', 'transferencia'])}${inp('nota', 'Detalle', { t: 'txt', ph: 'Opcional' })}
  ${pie(`const m=num(F.monto);if(!m)return toast('Falta el monto');const r=deudaBrasco()-m;F.nota=(r>0?'Abono a BRASCO':'Devolución del préstamo a BRASCO')+(F.nota?': '+F.nota:'');S.movs.push(F);guardar();avisarBrasco({tipo:'devolucion',monto:Math.round(m),fecha:F.fecha,medio:F.medio,nota:F.nota.slice(0,190),ref:F.id});cerrar();render();toast(r>0?'Abono anotado. Quedas debiendo '+clp(r):'Deuda con BRASCO pagada')`)}`);
}
const avisoDeuda = () => {
  const d = deudaBrasco();
  const hist = [...S.gastos.filter(esBr).map(g => ({ f: g.fecha, t: g.cat + ' pagado por BRASCO', m: num(g.monto) })),
    ...S.movs.filter(m => m.prestBrasco).map(m => ({ f: m.fecha, t: m.nota || 'Préstamo de BRASCO', m: num(m.monto) })),
    ...S.movs.filter(m => m.devBrasco).map(m => ({ f: m.fecha, t: m.nota || 'Devolución', m: -num(m.monto) }))].sort((a, b) => b.f.localeCompare(a.f)).slice(0, 4);
  return `<div class="aviso"><b>${d ? 'Le debes ' + clp(d) + ' a BRASCO' : 'Cuenta con BRASCO al día'}</b>
  ${hist.map(h => `<div class="d" style="display:flex;justify-content:space-between;gap:8px;margin-top:4px"><span>${fec(h.f)} · ${esc(h.t)}</span><span>${h.m > 0 ? '+' : '−'}${clp(Math.abs(h.m))}</span></div>`).join('')}
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px"><button class="btn" onclick="prestamoBrasco()">Me prestó plata</button><button class="btn p" onclick="devolverBrasco()">Le devolví / abono</button></div></div>`;
};
const _caja43 = V.caja;
V.caja = (...a) => { const h = _caja43(...a); return h.replace('<main>', '<main>' + avisoDeuda()); };
