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
const aPagarEfe = () => pagosTocan().map(x => ({ ...x, p: prod(x.pid) })).filter(x => !(x.p.banco || x.p.nCta));

function hojaSobres() {
  const L = aPagarEfe(), SL = sobresListos(), libres = stockPago();
  hoja(`<h3>Sobres</h3><p class="sub">Arma en la casa un sobre con el efectivo exacto de cada productor. Cuando se lo entregues, toca "Entregar".</p>
  ${libres ? `<div class="sub">Billetes libres (sin sobre): ${billTxt(libres)}</div>` : '<div class="aviso">Primero cuenta tu efectivo en Caja para saber qué billetes tienes.</div>'}
  ${SL.length ? `<label>Sobres listos para entregar</label>${SL.map(s => `<div class="card sob67"><div class="t"><b>${esc(s.nombre)}</b> · ${s.kg ? kg3(s.kg) + ' · ' : ''}${clp(s.monto)}</div><div class="sub">${billTxt(Object.assign({ mon: 0 }, s.bill))} · armado el ${fec(s.fecha)}</div>
    <div class="row"><div><button class="btn p" onclick="entregarSobre('${s.id}')">Entregar</button></div><div><button class="btn" onclick="deshacerSobre('${s.id}')">Desarmar</button></div></div></div>`).join('')}` : ''}
  <label>Por armar</label>
  ${L.filter(x => !sobreDe(x.pid)).map(x => `<div class="item" onclick="armarSobre('${x.pid}')"><div><div class="t">${esc(x.p.nombre)}</div><div class="d">Armar sobre</div></div><div class="m">${clp(x.monto)}</div></div>`).join('') || '<p class="empty">No hay pagos en efectivo pendientes sin sobre.</p>'}
  <button class="btn" onclick="hojaVolverSobre()">Lo anoté pagado pero aún no lo entrego</button>
  ${S.cfg.sobres.length ? `<button class="btn" onclick="historialSobres()">Historial de sobres (${S.cfg.sobres.length})</button>` : ''}
  <button class="btn" onclick="hojaDiaPago()">Volver a Día de pago</button>`);
}
function armarSobre(pid) {
  const x = aPagarEfe().find(y => y.pid === pid); if (!x) return toast('No le debes en efectivo');
  const st = stockPago(); if (!st) return toast('Primero cuenta tu efectivo en Caja');
  const m = Math.round(x.monto), { out, resto } = desglose(m, st);
  const LC = S.compras.filter(c => c.prodId === pid && debeCompra(c) > 1 && tocaPagar(c)), kgS = suma(LC, kgNeto);
  F = { pid, monto: m, fotos: [], kg: kgS, vales: LC.map(c => c.folio || 's/n') };
  hoja(`<h3>Sobre para ${esc(x.p.nombre)}</h3>
  <div class="card" style="text-align:center"><b style="font-size:38px">${clp(m)}</b><div class="sub">Escribe en el sobre: <b>${esc(x.p.nombre)} · ${kg3(kgS)} · ${clp(m)}</b><br>Vale${LC.length > 1 ? 's' : ''} N° ${LC.map(c => esc(c.folio || 's/n')).join(', ')}</div></div>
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
  S.cfg.sobres.push({ id: id(), pid: F.pid, nombre: p.nombre, monto: F.monto, kg: F.kg, vales: F.vales, bill, fecha: HOY(), ts: ahora65(), estado: 'listo', fotos: F.fotos || [] });
  anotar('Sobre armado', `${p.nombre}: ${clp(F.monto)}`);
  guardar(); try { sonar('ok'); } catch (e) {} toast('Sobre listo'); hojaSobres();
}
// Desarmar no borra: el sobre queda en el historial como "desarmado", con fecha y motivo.
function deshacerSobre(sid) {
  const s = S.cfg.sobres.find(x => x.id === sid); if (!s) return;
  F = { sid, motivo: '' };
  hoja(`<h3>Desarmar sobre</h3><p class="sub">Sobre de ${esc(s.nombre)} por ${clp(s.monto)}. Los billetes vuelven a quedar libres y el sobre queda en el historial como desarmado; no se borra.</p>
  <div class="aviso">Ojo: solo desármalo si de verdad sacaste la plata del sobre. Queda registrado quién, cuándo y por qué.</div>
  <label>¿Por qué lo desarmas?</label><div class="seg seg53">${['Me pidió transferencia', 'Cambió lo que le debo', 'Necesité la plata', 'Me equivoqué al armarlo'].map(t => `<button type="button" onclick="F.motivo='${t}';document.getElementById('f_motivo').value='${t}'">${t}</button>`).join('')}</div>
  ${inp('motivo', 'Motivo', { t: 'txt', ph: 'Escribe o elige uno' })}
  <button class="btn p" style="margin-top:14px;background:var(--bad)" onclick="confirmarDesarmar()">Desarmar sobre</button><button class="btn" onclick="hojaSobres()">Cancelar</button>`);
}
function confirmarDesarmar() {
  const s = S.cfg.sobres.find(x => x.id === F.sid); if (!s) return;
  const mot = String(F.motivo || '').trim(); if (!mot) return toast('Escribe por qué lo desarmas');
  if (!confirm(`¿Seguro? El sobre de ${s.nombre} (${clp(s.monto)}) queda desarmado. Esto queda en el historial.`)) return;
  s.estado = 'desarmado'; s.desarmado = HOY(); s.tsDesarmado = ahora65(); s.motivo = mot;
  anotar('Sobre desarmado', `${s.nombre}: ${clp(s.monto)} · ${mot}`);
  guardar(); toast('Sobre desarmado'); hojaSobres();
}
// Historial de todos los sobres (no se borra ninguno)
function historialSobres() {
  const L = S.cfg.sobres.slice().sort((a, b) => (b.ts || '').localeCompare(a.ts || ''));
  const est = s => s.estado === 'listo' ? ['Listo', 'var(--warn)'] : s.estado === 'entregado' ? ['Entregado ' + fec(s.entregado || s.fecha), 'var(--ok)'] : ['Desarmado ' + fec(s.desarmado || s.fecha), 'var(--bad)'];
  hoja(`<h3>Historial de sobres</h3><p class="sub">Todos los sobres que has armado: listos, entregados y desarmados. Toca uno para ver el detalle.</p>
  ${L.length ? L.map(s => { const [t, c] = est(s); return `<div class="item" onclick="verSobre('${s.id}')"><div><div class="t">${esc(s.nombre)}</div><div class="d">${s.kg ? kg3(s.kg) + ' · ' : ''}Armado ${fec(s.fecha)} · <span style="color:${c}">${t}</span>${s.motivo ? ' · ' + esc(s.motivo) : ''}</div></div><div class="m">${clp(s.monto)}</div></div>`; }).join('') : '<p class="empty">Todavía no has armado sobres.</p>'}
  <button class="btn" onclick="hojaSobres()">Volver</button>`);
}
function verSobre(sid) {
  const s = S.cfg.sobres.find(x => x.id === sid); if (!s) return;
  const fila = (t, v) => `<div class="fila55"><span>${t}</span><b>${v}</b></div>`;
  hoja(`<h3>Sobre de ${esc(s.nombre)}</h3>
  <div class="card" style="text-align:center"><b style="font-size:34px">${clp(s.monto)}</b></div>
  <label>Billetes del sobre</label><div class="g64">${DEN65.filter(d => num(s.bill[d])).map(d => { const n = num(s.bill[d]); return `<div class="b64"><b>${n}</b><span>${d < 1000 ? (n > 1 ? 'monedas' : 'moneda') : (n > 1 ? 'billetes' : 'billete')} de ${clp(d)}</span><em>${clp(n * d)}</em></div>`; }).join('')}</div>
  <div class="card rec55">${s.kg ? fila('Kilos netos', kg3(s.kg)) : ''}${s.vales && s.vales.length ? fila('Vales', s.vales.map(esc).join(', ')) : ''}${fila('Billetes', billTxt(Object.assign({ mon: 0 }, s.bill)))}${fila('Armado', fec(s.fecha))}${fila('Estado', s.estado === 'listo' ? 'Listo para entregar' : s.estado === 'entregado' ? 'Entregado el ' + fec(s.entregado || s.fecha) : 'Desarmado el ' + fec(s.desarmado || s.fecha))}${s.motivo ? fila('Motivo', esc(s.motivo)) : ''}</div>
  ${(s.fotos || []).length ? `<div class="tira">${s.fotos.map(f => `<div class="ft" onclick="verFoto('${f.id}',true)"><img data-f="${f.id}" alt=""><span>${esc(f.tipo || '')}</span></div>`).join('')}</div>` : ''}
  ${s.estado === 'listo' ? `<button class="btn p" onclick="entregarSobre('${s.id}')">Entregar</button><button class="btn" onclick="deshacerSobre('${s.id}')">Desarmar</button>` : ''}
  <button class="btn" onclick="historialSobres()">Volver</button>`);
  document.querySelectorAll('#sheetIn img[data-f]').forEach(im => fotoLeer(im.dataset.f).then(v => { if (v) im.src = v; }));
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
  const b = lab.nextElementSibling; if (b) b.outerHTML = `<div class="aviso ok">Entrégale el sobre de ${s.kg ? kg3(s.kg) + ', ' : ''}${clp(s.monto)}: ${billTxt(Object.assign({ mon: 0 }, s.bill))}.</div>`;
  [...document.querySelectorAll('#sheetIn .sub, #sheetIn .aviso:not(.ok)')].filter(e => /Según tus billetes|faltan|no se completa|No te alcanza/.test(e.textContent)).forEach(e => e.remove());
};
