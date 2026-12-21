'use strict';
// v74: (1) Contar efectivo con sobres armados: cuentas solo lo que está fuera de los sobres; la app suma los sobres sola.
// (2) Los billetes de un sobre se pueden corregir (al armarlo o después), para que la caja cuadre con lo que metiste.
const totSobres = () => Math.round(suma(sobresListos(), s => s.monto));
const billSobres = () => sobresListos().reduce((a, s) => { DEN65.forEach(d => a[d] = (a[d] || 0) + num(s.bill[d])); return a; }, {});

let CONTAR_SIN_SOBRES = false;
const _cq74 = cuadrar;
cuadrar = function (caja) {
  _cq74.apply(this, arguments);
  CONTAR_SIN_SOBRES = false;
  const ts = totSobres(); if (caja !== 'efectivo' || !ts) return;
  CONTAR_SIN_SOBRES = true;
  // la comparación es contra lo que debería haber FUERA de los sobres
  document.querySelectorAll('#sheetIn [oninput*="sumaBill("], #sheetIn [onclick*="guardarCuadre("]').forEach(el => {
    ['oninput', 'onclick'].forEach(at => { const v = el.getAttribute(at); if (v) el.setAttribute(at, v.replace(/(sumaBill\(|guardarCuadre\('efectivo',)(-?[\d.]+)\)/, (_, a, n) => a + (num(n) - ts) + ')')); });
  });
  const calc = document.querySelector('#sheetIn .calc'); if (calc) calc.innerHTML = `Según la app, fuera de los sobres: <b>${clp(saldos().efectivo - ts)}</b>`;
  document.querySelector('#sheetIn h3')?.insertAdjacentHTML('afterend', `<div class="aviso ok">Tienes <b>${clp(ts)}</b> en ${sobresListos().length} sobre${sobresListos().length > 1 ? 's' : ''} listo${sobresListos().length > 1 ? 's' : ''}. <b>Cuenta solo lo que está fuera de los sobres</b> (lo de la mesa). La app suma los sobres sola.</div>`);
  // la propuesta "deberías tener" también sin sobres
  document.querySelectorAll('#sheetIn .aviso').forEach(a => { if (/Según la app deberías tener/.test(a.textContent)) { const st = stockPago(); a.innerHTML = `Fuera de los sobres deberías tener: <b>${billTxt(st)}</b>.<button class="btn s" style="margin-top:6px" onclick="usarStock74()">Poner estos y yo corrijo</button>`; } });
};
function usarStock74() {
  const st = stockPago(); if (!st) return;
  const ins = [...document.querySelectorAll('#sheetIn .bill input')];
  BILL.forEach((v, i) => { if (ins[i]) { ins[i].value = Math.max(0, st[v]) || ''; ins[i].dispatchEvent(new Event('input')); } });
  ins.filter(i => i.dataset.c).forEach(i => { i.value = Math.max(0, st[i.dataset.c]) || ''; i.dispatchEvent(new Event('input')); });
}
const _gc74 = guardarCuadre;
guardarCuadre = function () {
  const sin = CONTAR_SIN_SOBRES, ts = totSobres(), bs = billSobres(), n = S.cfg.cuadres.length;
  _gc74.apply(this, arguments);
  if (!sin || S.cfg.cuadres.length === n) return;
  const c = S.cfg.cuadres[0];
  DEN65.forEach(d => { if (bs[d]) c.bill[d] = num(c.bill[d]) + bs[d]; });
  c.bill.monedas = num(c.bill.monedas) + coinVal(bs);
  c.real += ts; c.app += ts; c.enSobres = ts;
  CONTAR_SIN_SOBRES = false; guardar(); render();
};

// ---- Corregir billetes de un sobre ----
function editarBillSobre(sid) {
  const s = sid ? S.cfg.sobres.find(x => x.id === sid) : null;
  const base = s ? s.bill : F.bill, monto = s ? s.monto : F.monto + (F.falta || 0);
  const prev = s ? null : { ...F };
  window._eb74 = { sid, prev };
  F = { ...(prev || {}), bill: { ...base }, monto, falta: 0 };
  hoja(`<h3>Billetes del sobre</h3><p class="sub">Escribe lo que de verdad metiste. Tiene que sumar ${clp(monto)}.</p>
  <div class="bm65">${DEN65.map(d => `<div class="bill"><span>${clp(d)}${d < 1000 ? ' <small>moneda</small>' : ''}</span><input inputmode="numeric" placeholder="0" value="${num(F.bill[d]) || ''}" oninput="F.bill[${d}]=num(this.value);pintarSobre71()"><span></span></div>`).join('')}</div>
  <div class="calc" id="res71"></div>
  <button class="btn p" style="margin-top:14px" onclick="guardarBillSobre74()">Guardar</button><button class="btn" onclick="${s ? `verSobre('${s.id}')` : `armarSobre('${F.pid}')`}">Cancelar</button>`);
  pintarSobre71();
}
function guardarBillSobre74() {
  const t = sumaBill71(F.bill); if (Math.abs(t - F.monto) >= 1) return toast(`Suma ${clp(t)} y debe ser ${clp(F.monto)}`);
  const { sid } = window._eb74 || {};
  const bill = {}; DEN65.forEach(d => { if (num(F.bill[d])) bill[d] = num(F.bill[d]); }); bill.monedas = coinVal(bill);
  if (sid) { const s = S.cfg.sobres.find(x => x.id === sid); s.bill = bill; anotar('Sobre corregido', `${s.nombre}: ${billTxt(Object.assign({ mon: 0 }, bill))}`); guardar(); toast('Sobre corregido'); return verSobre(sid); }
  F.bill = bill; guardarSobre71();
}
// Botones
const _as74 = armarSobre;
armarSobre = function (pid) {
  _as74.apply(this, arguments);
  if (F && F.pid === pid && document.querySelector('#sheetIn .g64')) document.querySelector('#sheetIn .tot64')?.insertAdjacentHTML('afterend', '<button class="btn" onclick="editarBillSobre()">Metí otros billetes</button>');
};
const _vs74 = verSobre;
verSobre = function (sid) {
  _vs74.apply(this, arguments);
  const s = S.cfg.sobres.find(x => x.id === sid);
  if (s && s.estado === 'listo') document.querySelector('#sheetIn .g64')?.insertAdjacentHTML('afterend', `<button class="btn" onclick="editarBillSobre('${sid}')">Corregir billetes del sobre</button>`);
};
