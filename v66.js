'use strict';
// v66: "Cambiar billetes": entregas billetes grandes y recibes más chicos (o al revés). La plata total no cambia;
// solo se actualiza cuántos billetes y monedas de cada uno tienes.
function cambiarBill() {
  const st = stockBill();
  if (!st) return toast('Primero cuenta tu efectivo en Caja');
  F = { dio: {}, rec: {}, fecha: HOY() };
  const col = k => DEN65.map(d => `<div class="bill"><span>${clp(d)}${d < 1000 ? ' <small>moneda</small>' : ''}</span><input inputmode="numeric" placeholder="0" oninput="F.${k}[${d}]=num(this.value);pintarCambio66()">${k === 'dio' ? `<span class="sub">tienes ${Math.max(0, st[d] || 0)}</span>` : '<span></span>'}</div>`).join('');
  hoja(`<h3>Cambiar billetes</h3><p class="sub">Para cuando tienes mucho billete grande y necesitas sencillo, o al revés. La plata total no cambia.</p>
  <label>Lo que entregaste</label><div class="bm65">${col('dio')}</div>
  <label>Lo que te dieron</label><div class="bm65">${col('rec')}</div>
  <div class="calc" id="res66"></div>
  <button class="btn p" style="margin-top:14px" onclick="guardarCambio66()">Guardar cambio</button><button class="btn" onclick="cerrar()">Cancelar</button>`);
  pintarCambio66();
}
const tot66 = o => DEN65.reduce((t, d) => t + num(o[d]) * d, 0);
function pintarCambio66() {
  const a = tot66(F.dio), b = tot66(F.rec), el = document.getElementById('res66'); if (!el) return;
  el.innerHTML = !a && !b ? 'Escribe qué billetes entregaste y cuáles te dieron.'
    : `Entregaste ${clp(a)} · Te dieron ${clp(b)}<br>` + (Math.abs(a - b) < 1 ? '<b style="color:var(--ok)">Cuadra</b>' : `<b style="color:var(--bad)">${a > b ? 'Te faltan' : 'Te sobran'} ${clp(Math.abs(a - b))}</b>`);
}
function guardarCambio66() {
  const a = tot66(F.dio), b = tot66(F.rec);
  if (!a || !b) return toast('Falta lo que entregaste o lo que te dieron');
  if (Math.abs(a - b) >= 1) return toast('No cuadra: entregaste ' + clp(a) + ' y te dieron ' + clp(b));
  const st = stockBill(), falta = DEN65.filter(d => num(F.dio[d]) > Math.max(0, st[d] || 0));
  if (falta.length && !confirm(`Según la app no tienes tantos de ${falta.map(clp).join(', ')}. ¿Guardar igual?`)) return;
  const net = {}; DEN65.forEach(d => { const n = num(F.dio[d]) - num(F.rec[d]); if (n) net[d] = n; });
  net.monedas = coinVal(net);
  S.cfg.billLog.push({ ts: ahora65(), fecha: F.fecha, bill: net, nota: 'Cambio de billetes', cambio: { dio: { ...F.dio }, rec: { ...F.rec } } });
  anotar('Cambio de billetes', clp(a));
  guardar(); cerrar(); render(); try { sonar('ok'); } catch (e) {} toast('Cambio guardado');
}
const _caja66 = V.caja;
V.caja = (...a) => _caja66(...a).replace('<button class="btn" onclick="hojaCuadres()">', '<button class="btn" onclick="cambiarBill()">Cambiar billetes</button><button class="btn" onclick="hojaCuadres()">');
