'use strict';
// v67: sobres. En la casa armas un sobre con el efectivo exacto de cada productor; la app reserva esos billetes.
// Cuando lo entregas, marcas "Entregar sobre" y se registra el pago con esos mismos billetes.
S.cfg.sobres ||= [];
const sobresListos = () => S.cfg.sobres.filter(s => s.estado === 'listo');
const sobreDe = pid => sobresListos().find(s => s.pid === pid);
// Billetes libres para pagar = los que tienes menos los que ya están en sobres
stockPago = function () {
  const st = stockBill(); if (!st) return null;
  sobresListos().forEach(s => aplicarBill(st, s.bill, -1));
  return st;
};
const aPagarEfe = () => finanzas().pagar.map(x => ({ ...x, p: prod(x.pid) })).filter(x => !(x.p.banco || x.p.nCta));

function hojaSobres() {
  const L = aPagarEfe(), SL = sobresListos(), libres = stockPago();
  hoja(`<h3>Sobres</h3><p class="sub">Arma en la casa un sobre con el efectivo exacto de cada productor. Cuando se lo entregues, toca "Entregar".</p>
  ${libres ? `<div class="sub">Billetes libres (sin sobre): ${billTxt(libres)}</div>` : '<div class="aviso">Primero cuenta tu efectivo en Caja para saber qué billetes tienes.</div>'}
  ${SL.length ? `<label>Sobres listos para entregar</label>${SL.map(s => `<div class="card sob67"><div class="t"><b>${esc(s.nombre)}</b> · ${clp(s.monto)}</div><div class="sub">${billTxt(Object.assign({ mon: 0 }, s.bill))} · armado el ${fec(s.fecha)}</div>
    <div class="row"><div><button class="btn p" onclick="entregarSobre('${s.id}')">Entregar</button></div><div><button class="btn" onclick="deshacerSobre('${s.id}')">Desarmar</button></div></div></div>`).join('')}` : ''}
  <label>Por armar</label>
  ${L.filter(x => !sobreDe(x.pid)).map(x => `<div class="item" onclick="armarSobre('${x.pid}')"><div><div class="t">${esc(x.p.nombre)}</div><div class="d">Armar sobre</div></div><div class="m">${clp(x.monto)}</div></div>`).join('') || '<p class="empty">No hay pagos en efectivo pendientes sin sobre.</p>'}
  <button class="btn" onclick="hojaDiaPago()">Volver a Día de pago</button>`);
}
function armarSobre(pid) {
  const x = aPagarEfe().find(y => y.pid === pid); if (!x) return toast('No le debes en efectivo');
  const st = stockPago(); if (!st) return toast('Primero cuenta tu efectivo en Caja');
  const m = Math.round(x.monto), { out, resto } = desglose(m, st);
  F = { pid, monto: m, fotos: [] };
  hoja(`<h3>Sobre para ${esc(x.p.nombre)}</h3>
  <div class="card" style="text-align:center"><b style="font-size:38px">${clp(m)}</b><div class="sub">Escribe en el sobre: ${esc(x.p.nombre)} · ${clp(m)}</div></div>
  <label>Mete en el sobre</label><div class="bil62">${out.map(([d, n]) => `<span><b>${n}</b> × ${clp(d)}${d < 1000 ? ' <small>moneda</small>' : ''}</span>`).join('')}</div>
  ${resto ? `<div class="aviso bad" style="margin-top:8px">Con tus billetes libres faltan ${clp(resto)} para completar exacto. Cambia billetes, gira del banco o paga esa parte por transferencia.</div>` : ''}
  <div id="fotosBox" data-t="mov"></div>
  ${resto ? '' : `<button class="btn p" style="margin-top:14px" onclick="guardarSobre()">Sobre listo</button>`}
  <button class="btn" onclick="hojaSobres()">Volver</button>`);
  F.out = out; F.resto = resto; repintarFotos();
}
function guardarSobre() {
  if (F.resto) return toast('Faltan billetes para completar el sobre');
  const p = prod(F.pid), bill = {}; let mon = 0;
  F.out.forEach(([d, n]) => { bill[d] = n; if (d < 1000) mon += n * d; });
  bill.monedas = mon;
  S.cfg.sobres.push({ id: id(), pid: F.pid, nombre: p.nombre, monto: F.monto, bill, fecha: HOY(), ts: ahora65(), estado: 'listo', fotos: F.fotos || [] });
  anotar('Sobre armado', `${p.nombre}: ${clp(F.monto)}`);
  guardar(); try { sonar('ok'); } catch (e) {} toast('Sobre listo'); hojaSobres();
}
function deshacerSobre(sid) {
  if (!confirm('¿Desarmar este sobre? Los billetes vuelven a quedar libres.')) return;
  S.cfg.sobres = S.cfg.sobres.filter(s => s.id !== sid); guardar(); hojaSobres();
}

// Entregar: abre el pago del productor con el efectivo del sobre ya puesto
let SOBRE_PEND = null, SOBRE_ACT = null;
function entregarSobre(sid) { const s = S.cfg.sobres.find(x => x.id === sid); if (!s) return; SOBRE_PEND = s; pagarProductor(s.pid); }
const _pp67 = pagarProductor;
pagarProductor = function (pid) {
  const s = SOBRE_PEND || sobreDe(pid); SOBRE_PEND = s && s.pid === pid ? s : null;
  _pp67.apply(this, arguments);
};
const _hp67 = hojaPago;
hojaPago = function (o) {
  SOBRE_ACT = SOBRE_PEND; SOBRE_PEND = null;
  _hp67.apply(this, arguments);
  if (!SOBRE_ACT) return;
  const s = SOBRE_ACT, i = document.getElementById('f_efe');
  F.efe = String(Math.min(s.monto, o.total)); if (i) i.value = F.efe; calcPago();
  document.querySelector('#sheetIn h3')?.insertAdjacentHTML('afterend', `<div class="aviso ok">Entregas el sobre de ${clp(s.monto)}.${Math.abs(s.monto - o.total) >= 1 ? ` <b>Ojo: ahora le debes ${clp(o.total)}, el sobre tiene ${clp(s.monto)}.</b>` : ''}</div>`);
};
// Al pagar con el sobre, salen justo los billetes del sobre
const _gb67 = gastarBill;
gastarBill = function (st, m) {
  const s = SOBRE_ACT; SOBRE_ACT = null;
  if (!s || Math.abs(num(m) - s.monto) >= 1) return _gb67.apply(this, arguments);
  S.cfg.billLog.push({ ts: ahora65(), fecha: HOY(), bill: { ...s.bill }, nota: 'Sobre entregado a ' + s.nombre });
  s.estado = 'entregado'; s.entregado = HOY(); guardar();
};
const _cp67 = confirmarPago;
confirmarPago = function () {
  const s = SOBRE_ACT; _cp67.apply(this, arguments);
  if (s && !PAGO) { SOBRE_ACT = null; if (s.estado === 'listo') { s.estado = 'entregado'; s.entregado = HOY(); guardar(); } }
};

// Botones: en Día de pago y en Caja
const _hdp67 = hojaDiaPago;
hojaDiaPago = function () {
  _hdp67.apply(this, arguments);
  const n = sobresListos().length;
  document.querySelector('#sheetIn h3')?.parentElement.querySelector('.btn.p')?.insertAdjacentHTML('afterend', `<button class="btn" onclick="hojaSobres()">Armar sobres${n ? ` · ${n} listo${n > 1 ? 's' : ''}` : ''}</button>`);
};
const _caja67 = V.caja;
V.caja = (...a) => { const n = sobresListos(); const h = _caja67(...a); return n.length ? h.replace('<button class="btn" onclick="cambiarBill()">', `<button class="btn" onclick="hojaSobres()">Sobres listos: ${n.length} (${clp(suma(n, s => s.monto))})</button><button class="btn" onclick="cambiarBill()">`) : h; };
if (!document.getElementById('css67')) document.head.insertAdjacentHTML('beforeend', `<style id="css67">.sob67{padding:12px 14px;margin:8px 0}.sob67 .t{font-size:17px}.sob67 .row{margin-top:8px}</style>`);
// En la ronda: si ya tiene sobre, lo dice en vez de calcular billetes
const _sp67 = siguientePago;
siguientePago = function () {
  _sp67.apply(this, arguments);
  if (!DIA || DIA.i >= DIA.cola.length) return;
  const s = sobreDe(DIA.cola[DIA.i]); if (!s) return;
  const lab = [...document.querySelectorAll('#sheetIn label')].find(l => l.textContent === 'Billetes que tienes que llevar'); if (!lab) return;
  lab.textContent = 'Su sobre ya está listo';
  const b = lab.nextElementSibling; if (b) b.outerHTML = `<div class="aviso ok">Entrégale el sobre de ${clp(s.monto)}: ${billTxt(Object.assign({ mon: 0 }, s.bill))}.</div>`;
  [...document.querySelectorAll('#sheetIn .sub, #sheetIn .aviso:not(.ok)')].filter(e => /Según tus billetes|faltan|no se completa|No te alcanza/.test(e.textContent)).forEach(e => e.remove());
};
