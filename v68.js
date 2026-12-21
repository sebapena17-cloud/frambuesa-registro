'use strict';
// v68: corregir un solo billete o moneda. Eliges cuál, escribes cuántos tienes de verdad, el motivo y una foto.
// La app ajusta tu cuenta de billetes y, si cambia la plata, deja un ajuste en la caja con ese respaldo.
function corregirBill(d) {
  const st = stockBill(); if (!st) return toast('Primero cuenta tu efectivo en Caja');
  d = d || F && F.den || 1000;
  F = { den: d, real: '', nota: '', fotos: (F && F.den && F.fotos) || [] };
  hoja(`<h3>Corregir un billete o moneda</h3><p class="sub">Para arreglar solo uno sin contar todo de nuevo.</p>
  <label>¿Cuál?</label><div class="seg seg53">${DEN65.map(v => `<button type="button" class="${v === d ? 'on' : ''}" onclick="F.den=${v};corregirBill(${v})">${clp(v)}</button>`).join('')}</div>
  <div class="calc">La app dice que tienes <b>${Math.max(0, st[d] || 0)}</b> ${d < 1000 ? 'monedas' : 'billetes'} de ${clp(d)}</div>
  ${inp('real', '¿Cuántos tienes de verdad?', { re: 'pintarCorr68()' })}
  <div class="calc" id="res68"></div>
  ${inp('nota', '¿Qué pasó?', { t: 'txt', ph: 'Ej: me equivoqué al contar, di vuelto, encontré una' })}
  <div id="fotosBox" data-t="cuadre"></div>
  <button class="btn p" style="margin-top:14px" onclick="guardarCorr68()">Guardar corrección</button><button class="btn" onclick="cerrar()">Cancelar</button>`);
  repintarFotos();
}
function pintarCorr68() {
  const el = document.getElementById('res68'); if (!el) return;
  if (F.real === '') { el.innerHTML = ''; return; }
  const st = stockBill(), a = Math.max(0, st[F.den] || 0), r = num(F.real), dif = (r - a) * F.den;
  el.innerHTML = !dif ? '<b style="color:var(--ok)">Es lo mismo que dice la app</b>' : `Tu efectivo ${dif > 0 ? 'sube' : 'baja'} <b style="color:var(--${dif > 0 ? 'ok' : 'bad'})">${clp(Math.abs(dif))}</b>. Queda como ajuste en la caja con tu motivo y foto.`;
}
function guardarCorr68() {
  if (F.real === '') return toast('Escribe cuántos tienes');
  const st = stockBill(), d = F.den, a = Math.max(0, st[d] || 0), r = num(F.real), dif = (r - a) * d;
  if (!dif) { cerrar(); return toast('No había nada que corregir'); }
  if (!String(F.nota || '').trim()) return toast('Escribe qué pasó');
  const bill = { [d]: a - r }; bill.monedas = coinVal(bill);
  const nota = `Corrección de ${clp(d)}: de ${a} a ${r}. ${F.nota.trim()}`;
  S.cfg.billLog.push({ ts: ahora65(), fecha: HOY(), bill, nota, fotos: F.fotos || [] });
  S.movs.push({ id: id(), fecha: HOY(), ts: ahora65(), tipo: 'ajuste', monto: dif, medio: 'efectivo', motivo: 'Corrección de billetes', nota, fotos: F.fotos || [] });
  anotar('Corrigió billetes', nota);
  guardar(); cerrar(); render(); try { sonar('ok'); } catch (e) {} toast('Corregido');
}
const _caja68 = V.caja;
V.caja = (...a) => _caja68(...a).replace('<button class="btn" onclick="cambiarBill()">', '<div class="row"><div><button class="btn" onclick="cambiarBill()">Cambiar billetes</button></div><div><button class="btn" onclick="corregirBill()">Corregir uno</button></div></div><button class="btn" style="display:none" onclick="cambiarBill()">');
