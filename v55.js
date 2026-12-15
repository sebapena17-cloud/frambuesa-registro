'use strict';
// v55: en Cuentas pendientes, "Me pasó plata": lo recibido paga la deuda y lo que sobra entra como capital
// (inversión o préstamo) de esa persona, con foto del comprobante. Y "Cerrar sin cobrar" para dar una deuda por saldada.

const nomCapital = k => k === 'agricola' ? 'Mi tata' : k === 'brasco' ? 'BRASCO' : k.replace(/^otro:/, '');
function recibirCuenta(de, a) {
  const x = cuentas().find(c => c.de === de && c.a === a), saldo = Math.max(0, Math.round(x ? x.saldo : 0));
  F = { id: id(), fecha: HOY(), de, a, recibido: '', medio: 'efectivo', clase: 'inversion', quien: nomCapital(de), nota: '', fotos: [], _saldo: saldo };
  pintarRecibir();
}
function pintarRecibir() {
  const r = num(F.recibido), s = F._saldo, paga = Math.min(r, s), sobra = Math.max(0, r - s);
  const op = (k, v, t) => `<button type="button" class="${F[k] === v ? 'on' : ''}" onclick="F['${k}']='${v}';pintarRecibir()">${t}</button>`;
  const toca = F.a === 'frambuesa' || sobra > 0;
  hoja(`<h3>${esc(NomParte(F.de))} me pasó plata</h3>
  <p class="sub">Debe ${clp(s)} a ${esc(nomParte(F.a))}. Lo que te pasa primero paga esa deuda; si te pasa más, lo que sobra queda como capital de ${esc(F.quien)} en la frambuesa.</p>
  <label>¿Cuánto te pasó?</label><input id="f_recibido" inputmode="numeric" value="${esc(String(F.recibido))}" placeholder="Ej: 50.000" onchange="F.recibido=num(this.value.replace(/\\D/g,''));pintarRecibir()">
  ${inp('fecha', 'Fecha', { t: 'date' })}
  ${inp('nota', '¿De dónde viene la plata?', { t: 'txt', ph: 'Ej: venta de fierros que me mandó a vender' })}
  ${r ? `<div class="card rec55">
     <div class="fila55"><span>Paga la deuda</span><b>${clp(paga)}</b></div>
     ${sobra ? `<div class="fila55"><span>Sobra, queda como capital de ${esc(F.quien)}</span><b>${clp(sobra)}</b></div>` : r < s ? `<div class="fila55"><span>Sigue debiendo</span><b>${clp(s - r)}</b></div>` : ''}
   </div>` : ''}
  ${sobra ? `<label>Lo que sobra, ¿hay que devolverlo?</label><div class="seg">${op('clase', 'inversion', 'No, es inversión')}${op('clase', 'prestamo', 'Sí, es préstamo')}</div>
     <label>Nombre en el capital</label><input value="${esc(F.quien)}" onchange="F.quien=this.value.trim()||'${esc(nomCapital(F.de))}'">` : ''}
  ${toca ? `<label>${F.a === 'frambuesa' ? 'La plata entró a' : 'El capital entró a'}</label><div class="seg">${op('medio', 'efectivo', 'Efectivo')}${op('medio', 'transferencia', 'Banco')}</div>` : ''}
  <label>Foto del comprobante</label><div id="fotosBox" data-t="mov"></div>
  <p class="sub" style="margin-top:6px">Guarda la boleta o el comprobante para saber siempre de dónde vino la plata.</p>
  ${pie('guardarRecibir()')}`);
  repintarFotos();
}
function guardarRecibir() {
  const r = num(F.recibido), s = F._saldo; if (!r) return toast('Escribe cuánto te pasó');
  if (!(F.fotos || []).length && !confirm('No tiene foto del comprobante. ¿Guardar igual?')) return;
  const paga = Math.min(r, s), sobra = Math.max(0, r - s), nota = F.nota.trim();
  const base = { fecha: F.fecha, medio: F.medio, fotos: F.fotos || [] };
  if (paga) {
    const p = { id: id(), ...base, de: F.de, a: F.a, monto: paga, nota: 'Me pasó plata' + (nota ? ': ' + nota : ''), recibido: r };
    upsert(S.pagosCuenta, p);
    if (F.a === 'frambuesa' || F.de === 'frambuesa') S.movs.push({ id: id(), fecha: p.fecha, tipo: F.a === 'frambuesa' ? 'aporte' : 'retiro', medio: F.medio, monto: paga, nota: `${NomParte(F.de)} → ${nomParte(F.a)}: ${p.nota}`, cuentaRef: p.id });
  }
  if (sobra) {
    const q = (F.quien || nomCapital(F.de)).trim();
    upsert(S.movs, { id: id(), ...base, tipo: 'aporte', capital: true, quien: q, clase: F.clase, monto: sobra, motivo: '', detalle: nota, nota: 'Capital de ' + q + ' · ' + (nota || 'lo que sobró al pagar la deuda') });
  }
  guardar(); render(); try { sonar('ok'); } catch (e) {}
  toast(sobra ? `Deuda pagada y ${clp(sobra)} como capital` : 'Pago anotado'); hojaCuentas();
}
function cerrarSinCobrar(de, a) {
  const x = cuentas().find(c => c.de === de && c.a === a), s = Math.max(0, Math.round(x ? x.saldo : 0)); if (!s) return;
  F = { id: id(), fecha: HOY(), de, a, monto: s, nota: '', fotos: [] };
  hoja(`<h3>Cerrar sin cobrar</h3><p class="sub">${esc(NomParte(de))} debe ${clp(s)} a ${esc(nomParte(a))}. La deuda se da por saldada y no se mueve plata. Queda guardado el motivo.</p>
  ${inp('fecha', 'Fecha', { t: 'date' })}${inp('nota', 'Motivo', { t: 'txt', ph: 'Ej: una cosa por otra, me pasó los fierros' })}
  <div id="fotosBox" data-t="mov"></div>
  ${pie(`if(!F.nota.trim())return toast('Escribe el motivo');F.nota='Cerrada sin cobrar: '+F.nota.trim();F.condonado=true;upsert(S.pagosCuenta,structuredClone(F));guardar();render();toast('Deuda cerrada');hojaCuentas()`)}`);
  repintarFotos();
}
// Botones nuevos en cada cuenta
const _hc55 = hojaCuentas;
hojaCuentas = function () {
  _hc55.apply(this, arguments);
  document.querySelectorAll('#sheetIn .cta53 .btn.p').forEach(b => {
    const m = (b.getAttribute('onclick') || '').match(/editPagoCuenta\(null,'([^']*)','([^']*)'\)/); if (!m) return;
    const [, de, a] = m;
    b.insertAdjacentHTML('afterend', `<div class="row55"><button class="btn" onclick="recibirCuenta('${de}','${a}')">Me pasó plata (y sobra)</button><button class="btn" onclick="cerrarSinCobrar('${de}','${a}')">Cerrar sin cobrar</button></div>`);
  });
};
// Los pagos que no movieron plata (cerrados sin cobrar) no tocan la caja al editarlos
const _gp55 = guardarPagoCuenta;
guardarPagoCuenta = function () { if (F && F.condonado) { upsert(S.pagosCuenta, structuredClone(F)); guardar(); render(); toast('Guardado'); return hojaCuentas(); } return _gp55.apply(this, arguments); };
if (!document.getElementById('css55')) document.head.insertAdjacentHTML('beforeend', `<style id="css55">
.rec55{padding:12px 14px;margin-top:10px}.fila55{display:flex;justify-content:space-between;gap:10px;padding:4px 0}.fila55 b{white-space:nowrap}
.row55{display:flex;gap:8px;margin-top:8px}.row55 .btn{margin:0;flex:1;font-size:14px}
</style>`);
