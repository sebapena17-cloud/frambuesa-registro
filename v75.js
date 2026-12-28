'use strict';
// v75: (1) Entregar sobre en una sola pantalla: el detalle de cada vale (kilos, cajas, descuento, precio) para
// mostrárselo al productor, los billetes del sobre, foto opcional y "Entregado". Sin hoja de pago ni cierres.
// (2) Caja ordenada por secciones.

// ---------- Entrega rápida ----------
function detalleVale75(c) {
  const tara = num(c.tara ?? S.cfg.taraBandeja), caj = num(c.bandejas), kn = kgNeto(c), kp = kgPagar(c), pag = pagadoCompra(c) + descPlantaC(c);
  return `<div class="vale75">
   <div class="vh75"><b>Vale N° ${esc(c.folio || 's/n')}</b><span>${fec(c.fecha)}</span></div>
   <div class="fila55"><span>Kilos brutos</span><b>${kg3(num(c.bruto))}</b></div>
   <div class="fila55"><span>${caj} caja${caj === 1 ? '' : 's'} × ${String(tara).replace('.', ',')} kg</span><b>− ${kg3(caj * tara)}</b></div>
   <div class="fila55"><span>Kilos netos</span><b>${kg3(kn)}</b></div>
   ${Math.abs(kp - kn) > 0.001 ? `<div class="fila55"><span>Descuento ${num(c.desc)} %</span><b>${kg3(kp)}</b></div>` : ''}
   <div class="fila55"><span>${kg3(kp)} × ${clp(num(c.precio))}</span><b>${clp(totalCompra(c))}</b></div>
   ${pag > 1 ? `<div class="fila55"><span>Ya pagado o descontado</span><b>− ${clp(pag)}</b></div>` : ''}
   <div class="fila55 tot75"><span>Por este vale</span><b>${clp(debeCompra(c))}</b></div></div>`;
}
let ENT = null;
function hojaEntrega(sid) {
  const s = S.cfg.sobres.find(x => x.id === sid); if (!s) return;
  const L = S.compras.filter(c => c.prodId === s.pid && debeCompra(c) > 1 && tocaPagar(c)).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const cred = Math.max(0, Math.min(-suma(creditosDe(s.pid), debeCompra), suma(L, debeCompra)));
  const debe = Math.round(suma(L, debeCompra) - cred);
  const previas = L.flatMap(c => (c.fotos || []).filter(f => f.tipo === 'Pago'));
  ENT = { sid }; F = { fotos: [] };
  hoja(`<h3>Entregar a ${esc(s.nombre)}</h3>
  <div class="card" style="text-align:center"><span class="sub">Sobre</span><br><b style="font-size:40px">${clp(s.monto)}</b><div class="sub">${kg3(suma(L, kgPagar))} · ${L.length} vale${L.length === 1 ? '' : 's'}</div>
   ${Math.abs(debe - s.monto) < 1 ? '<div style="color:var(--ok);font-weight:700;margin-top:6px">Cuadra con lo que le debes</div>' : `<div class="aviso bad" style="margin-top:8px">Le debes ${clp(debe)} y el sobre tiene ${clp(s.monto)}. ${debe > s.monto ? `Quedan ${clp(debe - s.monto)} pendientes.` : 'El sobre tiene de más: revisa antes de entregar.'}</div>`}</div>
  <label>El detalle para mostrarle</label>
  ${L.map(detalleVale75).join('')}
  ${cred > 1 ? `<div class="fila55"><span>Descuento de la planta</span><b>− ${clp(cred)}</b></div>` : ''}
  <label>Billetes del sobre</label><div class="sub" style="font-size:16px">${billTxt(Object.assign({ mon: 0 }, s.bill))}</div>
  ${previas.length ? `<label>Fotos ya guardadas</label><div class="tira">${previas.map(f => `<div class="ft" onclick="verFoto('${f.id}',true)"><img data-f="${f.id}" alt=""><span>Pago</span></div>`).join('')}</div>` : ''}
  <div id="fotosBox" data-t="mov"></div>
  <button class="btn p" style="margin-top:14px;font-size:18px" onclick="entregado75()">Entregado</button>
  <button class="btn" onclick="ENT=null;${typeof DIA !== 'undefined' && DIA ? 'siguientePago()' : 'hojaDiaPago()'}">Volver</button>`);
  repintarFotos();
  document.querySelectorAll('#sheetIn .tira img[data-f]').forEach(im => fotoLeer(im.dataset.f).then(v => { if (v) im.src = v; }));
}
function entregado75() {
  const s = ENT && S.cfg.sobres.find(x => x.id === ENT.sid); if (!s) return;
  const T = S.compras.filter(c => c.prodId === s.pid && debeCompra(c) > 1).sort((a, b) => a.fecha.localeCompare(b.fecha)), Lt = T.filter(tocaPagar);
  const L = s.monto - suma(Lt, debeCompra) > 1 ? T : Lt; // si el sobre trae más que la semana, el resto abona lo siguiente
  const fecha = HOY();
  aplicarCredito(s.pid, L);
  repartirPago(L.filter(c => debeCompra(c) > 1), s.monto, 0, fecha, {});
  (F.fotos || []).forEach(f => L.forEach(c => { (c.fotos ||= []).push({ id: f.id, tipo: 'Pago', ts: ahora65() }); c._mod = new Date().toISOString(); }));
  S.cfg.billLog.push({ ts: ahora65(), fecha, bill: { ...s.bill }, nota: 'Sobre entregado a ' + s.nombre });
  s.estado = 'entregado'; s.entregado = fecha; s.fotosEntrega = (F.fotos || []).map(f => f.id);
  anotar('Pagó', `${clp(s.monto)} a ${s.nombre} (sobre en efectivo)`);
  if (typeof DIA !== 'undefined' && DIA) DIA.hechos.push({ nombre: s.nombre, monto: s.monto });
  ENT = null; guardar(); autoRedondeo76(); render(); try { sonar('ok'); } catch (e) {} toast('Entregado: ' + clp(s.monto) + ' a ' + s.nombre.split(' ')[0]);
  if (typeof DIA !== 'undefined' && DIA) { DIA.stock = stockPago(); DIA.i++; siguientePago(); } else hojaDiaPago();
}
entregarSobre = sid => hojaEntrega(sid);
const _pp75 = pagarProductor;
pagarProductor = function (pid) { const s = sobreDe(pid); if (s) return hojaEntrega(s.id); return _pp75.apply(this, arguments); };

// ---------- Caja ordenada ----------
const _caja75 = V.caja;
V.caja = (...a) => {
  const t = document.createElement('template'); t.innerHTML = _caja75(...a);
  const main = t.content.querySelector('main'); if (!main) return t.innerHTML;
  const txt = sel => (main.querySelector(sel) || {}).textContent || '';
  const sueldo = main.querySelector('.item[onclick="hojaSueldo()"] .d')?.textContent || '';
  const brasco = txt('[onclick="hojaBrasco()"]'), capital = txt('[onclick="hojaCapital()"]'), cuentas = txt('[onclick="hojaCuentas()"]');
  const billCard = main.querySelector('.bt65');
  const billHTML = billCard ? billCard.innerHTML : '';
  const keep = el => el.matches('.cta, .acc3, .chips, .aviso.ok') || (el.matches('.card') && !el.matches('.bt65') && /Tu plata/.test(el.textContent));
  let pasado = false;
  [...main.children].forEach(el => { if (el.matches('.chips')) pasado = true; if (!pasado && !keep(el)) el.remove(); });
  const SL = sobresListos(), raros = sobresRaros().length, pend = pagosTocan();
  const it = (on, t1, d) => `<div class="item" onclick="${on}"><div><div class="t">${t1}</div>${d ? `<div class="d">${d}</div>` : ''}</div><div class="m">›</div></div>`;
  const pagos = `<h2 class="sec75">Pagar a productores</h2>
   <div class="card c75">
    <div class="row"><div><button class="btn p" onclick="hojaDiaPago()">Día de pago${pend.length ? ` · ${pend.length}` : ''}</button></div><div><button class="btn" onclick="hojaSobres()">Sobres${SL.length ? ` · ${SL.length} listo${SL.length > 1 ? 's' : ''}` : ''}</button></div></div>
    ${raros ? `<div class="aviso bad" style="margin-top:8px">${raros} sobre${raros > 1 ? 's' : ''} por revisar. <button class="btn s" onclick="hojaSobres()">Revisar</button></div>` : ''}
    <button class="btn" onclick="hojaPagosHechos()">Pagos hechos</button></div>`;
  const efe = billHTML ? `<h2 class="sec75">Billetes</h2>
   <div class="card c75 bt65">${billHTML}
    <div class="g75"><button class="btn" onclick="cuadrar('efectivo')">Contar</button><button class="btn" onclick="cambiarBill()">Cambiar</button><button class="btn" onclick="corregirBill()">Corregir uno</button><button class="btn" onclick="hojaCuadres()">Conteos</button></div></div>` : '';
  const ctas = `<h2 class="sec75">Cuentas</h2>
   <div class="card c75 l75">
    ${it('hojaSueldo()', 'Mi sueldo', esc(sueldo))}
    ${it('hojaCuentas()', 'Deudas: me deben y debo', esc(cuentas.replace(/^Cuentas pendientes:?\s*/, '')) || 'Nadie le debe a nadie')}
    ${brasco ? it('hojaBrasco()', 'Cuenta con BRASCO', esc(brasco.replace(/^Cuenta con BRASCO:?\s*/, ''))) : ''}
    ${capital ? it('hojaCapital()', 'Capital de inversión', esc(capital.replace(/^Capital de inversión:?\s*/, ''))) : ''}
    ${it("ir('mas/cuadra')", 'Cuadratura', 'Kilos, IVA y documento para la secretaria')}
    ${it("ir('mas/finanzas')", 'Finanzas', '¿Te alcanza? Lo que entra y sale')}
   </div>`;
  const acc = main.querySelector('.acc3');
  (acc || main.querySelector('.cta'))?.insertAdjacentHTML('afterend', pagos + efe + ctas + '<h2 class="sec75">Movimientos</h2>');
  return t.innerHTML;
};
if (!document.getElementById('css75')) document.head.insertAdjacentHTML('beforeend', `<style id="css75">
.sec75{font-size:15px;font-weight:700;margin:22px 4px 8px;letter-spacing:0;opacity:.75}
.c75{padding:12px}.c75 .btn:not(.p){background:var(--card2,#f1f1f4)}.c75 .btn{margin-top:8px}.c75 .row .btn{margin-top:0}
.g75{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.g75 .btn{margin:0;padding:10px}
.l75{padding:4px 12px}.l75 .item{border-radius:0;background:none;box-shadow:none;padding:12px 2px;border-bottom:1px solid var(--line,rgba(0,0,0,.08))}.l75 .item:last-child{border-bottom:0}
.vale75{background:var(--card2,#f1f1f4);border-radius:14px;padding:12px;margin:8px 0}.vh75{display:flex;justify-content:space-between;margin-bottom:6px}.vh75 span{opacity:.7}
.tot75{border-top:1px solid var(--line,rgba(0,0,0,.1));margin-top:4px;padding-top:6px;font-size:17px}
</style>`);
