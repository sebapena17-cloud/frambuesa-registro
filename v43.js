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
const deudaBrasco = () => Math.max(0, suma(S.gastos.filter(esBr), g => num(g.monto)) - suma(S.movs.filter(m => m.devBrasco), m => num(m.monto)));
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

// Devolver la plata a BRASCO
function devolverBrasco() {
  F = { id: id(), fecha: HOY(), tipo: 'retiro', medio: 'efectivo', monto: deudaBrasco(), nota: 'Devolución del préstamo a BRASCO', devBrasco: true };
  hoja(`<h3>Devolver plata a BRASCO</h3><p class="sub">Le debes ${clp(deudaBrasco())}. Anota cuánto le devuelves y de dónde sale.</p>
  ${inp('fecha', 'Fecha', { t: 'date' })}${inp('monto', 'Monto')}${seg('medio', 'Sale de', ['efectivo', 'transferencia'])}
  ${pie(`if(!num(F.monto))return toast('Falta el monto');S.movs.push(F);guardar();avisarBrasco({tipo:'devolucion',monto:Math.round(num(F.monto)),fecha:F.fecha,medio:F.medio,nota:'Devolución desde la frambuesa',ref:F.id});cerrar();render()`)}`);
}
const avisoDeuda = () => deudaBrasco() ? `<div class="aviso"><b>Le debes ${clp(deudaBrasco())} a BRASCO</b> por gastos pagados con su plata.<button class="btn" style="margin-top:8px" onclick="devolverBrasco()">Devolví la plata</button></div>` : '';
const _caja43 = V.caja;
V.caja = (...a) => { const h = _caja43(...a); return h.replace('<main>', '<main>' + avisoDeuda()); };
