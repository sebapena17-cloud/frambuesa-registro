'use strict';
// v71: el sobre se arma escribiendo cuántos billetes y monedas metes (viene propuesto, tú corriges).
// En Día de pago, cada productor tiene su botón: "Armar sobre" / "Entregar sobre" si es efectivo, "Transferir" si tiene cuenta.
armarSobre = function (pid) {
  const x = aPagarEfe().find(y => y.pid === pid) || pagosTocan().map(y => ({ ...y, p: prod(y.pid) })).find(y => y.pid === pid);
  if (!x) return toast('No le debes nada');
  const m = Math.round(x.monto), st = stockPago();
  let { out, resto } = desglose(m, st);
  const LC = S.compras.filter(c => c.prodId === pid && debeCompra(c) > 1 && tocaPagar(c)), kgS = suma(LC, kgNeto);
  F = { pid, monto: m, fotos: [], kg: kgS, vales: LC.map(c => c.folio || 's/n'), bill: {} };
  out.forEach(([d, n]) => F.bill[d] = n); F.monto = m - resto; F.falta = resto;
  hoja(`<h3>Sobre para ${esc(x.p.nombre)}</h3>
  <div class="card" style="text-align:center"><b style="font-size:38px">${clp(m)}</b><div class="sub">Escribe en el sobre: <b>${esc(x.p.nombre)} · ${kg3(kgS)} · ${clp(m)}</b><br>Vale${LC.length > 1 ? 's' : ''} N° ${LC.map(c => esc(c.folio || 's/n')).join(', ')}</div></div>
  ${!st ? '<div class="aviso bad">Primero cuenta tu efectivo en Caja ("Contar efectivo") para que la app sepa qué billetes tienes.</div>' : `
  ${resto ? (() => { const tot = stockBill(), SL = sobresListos(), mon = resto < 1000 && [...BILL, ...MON].reduce((t, d) => t + Math.max(0, st[d] || 0) * d, 0) + Math.max(0, st.mon || 0) >= m;
    return `<div class="aviso bad">${mon ? `Los billetes sí alcanzan. Para el monto exacto faltan <b>${clp(resto)} en monedas</b>: consigue monedas o págale esa parte por transferencia.` : `Con lo que tienes libre alcanzas <b>${clp(m - resto)}</b>. Faltan <b>${clp(resto)}</b>: cambia billetes, gira del banco o págale esa parte por transferencia.`}
    <div style="margin-top:8px;font-size:14px">En tu caja: ${billTxt(tot)}.${SL.length ? `<br>Apartados en ${SL.length} sobre${SL.length > 1 ? 's' : ''} listo${SL.length > 1 ? 's' : ''} (${SL.map(x => esc(x.nombre.split(' ')[0]) + ' ' + clp(x.monto)).join(', ')}): ${billTxt(SL.reduce((a, x) => (aplicarBill(a, x.bill, 1), a), { mon: 0 }))}.<br>Libres para este sobre: ${billTxt(st)}.` : ''}</div></div>`; })() : ''}
  <label>Mete en el sobre</label><div class="g64">${out.map(([d, n]) => `<div class="b64"><b>${n}</b><span>${d < 1000 ? (n > 1 ? 'monedas' : 'moneda') : (n > 1 ? 'billetes' : 'billete')} de ${clp(d)}</span><em>${clp(n * d)}</em></div>`).join('')}</div>
  <div class="tot64"><span>Total del sobre</span><b>${clp(m - resto)}</b>${resto ? `<small style="color:var(--bad)">de ${clp(m)}</small>` : ''}</div>`}
  <div id="fotosBox" data-t="mov"></div>
  ${st && out.length ? `<button class="btn p" style="margin-top:14px" onclick="guardarSobre71()">Sobre listo${resto ? ' con ' + clp(m - resto) : ''}</button>` : ''}
  <button class="btn" onclick="hojaDiaPago()">Volver</button>`);
  repintarFotos();
};
const sumaBill71 = b => DEN65.reduce((t, d) => t + num(b[d]) * d, 0);
function pintarSobre71() {
  const el = document.getElementById('res71'); if (!el) return;
  const t = sumaBill71(F.bill), d = F.monto - t;
  el.innerHTML = `En el sobre: <b>${clp(t)}</b><br>` + (Math.abs(d) < 1 ? '<b style="color:var(--ok)">Exacto</b>' : `<b style="color:var(--bad)">${d > 0 ? 'Faltan' : 'Sobran'} ${clp(Math.abs(d))}</b>`);
}
function guardarSobre71() {
  const t = sumaBill71(F.bill);
  if (Math.abs(t - F.monto) >= 1) return toast(`El sobre tiene ${clp(t)} y debe tener ${clp(F.monto)}`);
  const p = prod(F.pid), bill = {}; DEN65.forEach(d => { if (num(F.bill[d])) bill[d] = num(F.bill[d]); }); bill.monedas = coinVal(bill);
  S.cfg.sobres.push({ id: id(), pid: F.pid, nombre: p.nombre, monto: F.monto, falta: F.falta || 0, kg: F.kg, vales: F.vales, bill, fecha: HOY(), ts: ahora65(), estado: 'listo', fotos: F.fotos || [] });
  anotar('Sobre armado', `${p.nombre}: ${clp(F.monto)}`);
  guardar(); try { sonar('ok'); } catch (e) {} toast('Sobre listo'); hojaDiaPago();
}

// Transferir: abre el pago con todo por transferencia
let TRA_PEND = false;
function transferirA(pid) { TRA_PEND = true; DIA = null; pagarProductor(pid); }
const _hp71 = hojaPago;
hojaPago = function (o) {
  const tra = TRA_PEND; TRA_PEND = false;
  _hp71.apply(this, arguments);
  if (tra) { F.efe = ''; F.tra = String(o.total); const a = document.getElementById('f_efe'), b = document.getElementById('f_tra'); if (a) a.value = ''; if (b) b.value = F.tra; calcPago(); }
};

// Día de pago: botones por productor
const _hdp71 = hojaDiaPago;
hojaDiaPago = function () {
  _hdp71.apply(this, arguments);
  document.querySelectorAll('#sheetIn .item[onclick^="DIA=null;pagarProductor"]').forEach(it => {
    const pid = (it.getAttribute('onclick').match(/pagarProductor\('([^']*)'\)/) || [])[1]; if (!pid) return;
    const p = prod(pid), banco = !!(p.banco || p.nCta), s = sobreDe(pid);
    it.removeAttribute('onclick'); it.classList.add('dp71');
    it.insertAdjacentHTML('beforeend', `<div class="dp71b">${banco
      ? `<button class="btn p" onclick="transferirA('${pid}')">Transferir</button>`
      : s ? `<button class="btn p" onclick="entregarSobre('${s.id}')">Entregar sobre</button><button class="btn" onclick="verSobre('${s.id}')">Ver sobre</button>`
      : `<button class="btn p" onclick="armarSobre('${pid}')">Armar sobre</button>`}
      <button class="btn" onclick="DIA=null;pagarProductor('${pid}')">Otro pago</button></div>`);
    if (s) it.querySelector('.d')?.insertAdjacentHTML('beforeend', ' · <b style="color:var(--ok)">sobre listo</b>');
  });
  // Abajo: billetes solo para el efectivo que falta poner en sobres, con tus billetes libres
  const lab = [...document.querySelectorAll('#sheetIn label')].find(l => l.textContent === 'Billetes para todo el efectivo');
  if (lab) {
    while (lab.nextElementSibling && !lab.nextElementSibling.matches('button')) lab.nextElementSibling.remove();
    const pend = aPagarEfe().filter(x => !sobreDe(x.pid)), tot = Math.round(suma(pend, x => x.monto));
    lab.textContent = 'Efectivo que falta poner en sobres';
    lab.insertAdjacentHTML('afterend', tot ? `<div class="sub">${pend.length} productor${pend.length > 1 ? 'es' : ''} · ${clp(tot)}. Con tus billetes libres:</div>${desgloseHTML(tot, stockPago())}`
      : '<p class="sub">Todos los pagos en efectivo ya tienen su sobre listo.</p>');
  }
};
if (!document.getElementById('css71')) document.head.insertAdjacentHTML('beforeend', `<style id="css71">
.dp71{flex-wrap:wrap}.dp71b{display:flex;gap:8px;width:100%;margin-top:8px}.dp71b .btn{margin:0;flex:1;padding:10px}
</style>`);
// Caja: también muestra cuánto está apartado en sobres listos
const _caja71 = V.caja;
V.caja = (...a) => { const h = _caja71(...a), SL = sobresListos(), lib = stockPago(); if (!SL.length || !lib) return h;
  return h.replace(/(<div class="card bt65">[\s\S]*?<\/div>)(<\/div>)/, (_, a1, a2) => a1 + `<div class="sub" style="margin-top:6px">De esos, ${clp(suma(SL, s => s.monto))} están en ${SL.length} sobre${SL.length > 1 ? 's' : ''} listo${SL.length > 1 ? 's' : ''}. Libres: ${billTxt(lib)}</div>` + a2); };
