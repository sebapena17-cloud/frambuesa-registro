'use strict';
// v185: los billetes siempre calzan con la caja. Antes, sacar plata para ti, un retiro, un traspaso o un gasto en efectivo bajaba la caja y no los billetes,
// y los sobres se armaban con billetes que ya no estaban. También: "volver a sobre" recupera los billetes de verdad.
const suma185 = b => DEN65.reduce((t, d) => t + num(b[d]) * d, 0), vale185 = l => suma185(l.bill || {}) + Math.max(0, num(l.bill?.monedas) - coinVal(l.bill || {}));
const tot185 = st => suma185(st) + num(st.mon), neg185 = b => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, -num(v)]));
const bill185 = out => { const b = {}; let m = 0; out.forEach(([d, n]) => { b[d] = n; if (d < 1000) m += n * d; }); if (m) b.monedas = m; return b; };
function foto185() {   // cómo está la caja: diferencia con los billetes, y todo lo que ha salido en efectivo
  const st = stockBill(); if (!st) return null; const c = S.cfg.cuadres.find(x => x.caja === 'efectivo' && x.bill); let out = 0;
  S.compras.forEach(x => (x.pagos || []).forEach(p => { if (p.medio !== 'transferencia') out += num(p.monto); })); S.gastos.forEach(g => { if (g.medio === 'efectivo') out += num(g.monto); });
  S.movs.forEach(m => { if (m.tipo === 'deposito' || m.tipo === 'retiro' && m.medio !== 'transferencia') out += num(m.monto); else if (m.tipo === 'ajuste' && m.medio !== 'transferencia' && num(m.monto) < 0) out -= num(m.monto); });
  return { k: (c.ts || c.fecha) + '|' + c.real, d: Math.round(saldos().efectivo - tot185(st)), out: Math.round(out) };
}
let B185 = null, T185 = 0; const parte185 = () => { try { B185 = esSec() ? null : foto185(); } catch (e) { console.error('v185', e); } };
function calza185() {
  if (esSec()) return; const n = foto185(), a = B185; B185 = n; if (!n || !a || n.k !== a.k) return; const x = n.d - a.d, o = n.out - a.out; if (Math.abs(x) < 10 || Math.abs(x + o) > 1) return;   // solo si lo que cambió es una salida
  if (x < 0) {   // salió plata y nadie dijo con qué billetes: se usan los que hay
    const r = desglose(-x, stockPago()); if (r.resto) return; S.cfg.billLog.push({ ts: ahora65(), fecha: HOY(), bill: bill185(r.out), nota: 'Salió de la caja', auto: 1 });
  } else {   // se borró o se bajó una salida: vuelven sus billetes
    const t0 = tsCuadre(S.cfg.cuadres.find(c => c.caja === 'efectivo' && c.bill)), i = S.cfg.billLog.map((l, i) => [l, i]).filter(([l]) => l.ts > t0 && !l.cambio && /^(Pago en efectivo|Salió de la caja|Sobre entregado)/.test(l.nota || '') && Math.abs(vale185(l) - x) < 1).map(q => q[1]).pop();
    if (i !== undefined) S.cfg.billLog.splice(i, 1); else if (x <= 5000) S.cfg.billLog.push({ ts: ahora65(), fecha: HOY(), bill: neg185(bill185(desglose(x, null).out)), nota: 'Volvió a la caja', auto: 1 }); else return;
  }
  B185 = foto185(); guardar(); if (vista === 'caja' && !F) render();
}
guardar = (_g => function () { const r = _g.apply(this, arguments); clearTimeout(T185); T185 = setTimeout(() => { try { calza185(); } catch (e) { console.error('v185', e); } }, 350); return r; })(guardar);
parte185();

// Pagado que todavía no se entrega: vuelve el mismo sobre, con los mismos billetes
volverASobre = function (k) {
  const g = gruposPagoEfe().find(x => x.k === k); if (!g) return; const nombre = prod(g.pid).nombre, m = Math.round(g.monto), L = S.cfg.billLog;
  if (!confirm(`¿Deshacer el pago de ${clp(m)} a ${nombre} del ${fec(g.fecha)}? La plata vuelve a la caja y queda como sobre listo. Queda registrado.`)) return;
  const c0 = S.cfg.cuadres.find(c => c.caja === 'efectivo' && c.bill), t0 = c0 ? tsCuadre(c0) : '', del = l => l.fecha === g.fecha && !l.cambio && num(suma185(l.bill)) > 0 && (l.nota === 'Sobre entregado a ' + nombre || l.nota === 'Pago en efectivo');
  let us = L.filter(l => del(l) && Math.abs(vale185(l) - m) < 1).slice(-1); if (!us.length) { const q = L.filter(l => del(l) && l.nota === 'Sobre entregado a ' + nombre); if (Math.abs(suma(q, vale185) - m) < 1) us = q; }
  const bill = {}; us.forEach(l => Object.entries(l.bill).forEach(([d, n]) => bill[d] = num(bill[d]) + num(n))); if (!us.length) Object.assign(bill, bill185(desglose(m, null).out));
  if (us.length && us.every(l => l.ts > t0)) us.forEach(l => L.splice(L.indexOf(l), 1)); else L.push({ ts: ahora65(), fecha: HOY(), bill: neg185(bill), nota: 'Vuelve al sobre de ' + nombre });   // se pagó antes del último conteo: esos billetes no estaban contados
  const ya = new Date().toISOString(); g.items.forEach(([c, p]) => { c.pagos = c.pagos.filter(x => x !== p); c.descPlanta = (c.descPlanta || []).filter(d => !(d.fecha === g.fecha && d.redondeo && /^Redondeo del pago/.test(d.nota || ''))); c._mod = ya; });
  const s = S.cfg.sobres.find(s => s.pid === g.pid && s.estado === 'entregado' && s.entregado === g.fecha && Math.abs(num(s.monto) - m) < 1);
  if (s) { s.estado = 'listo'; delete s.entregado; s.bill = bill; s.deshizoPago = g.fecha; } else S.cfg.sobres.push({ id: id(), pid: g.pid, nombre, monto: m, kg: suma([...g.cs], kgNeto), vales: [...g.cs].map(c => c.folio || 's/n'), bill, fecha: HOY(), ts: ahora65(), estado: 'listo', fotos: [], deshizoPago: g.fecha });
  anotar('Pago vuelto a sobre', `${nombre}: ${clp(m)} del ${fec(g.fecha)}`); guardar(); render(); try { sonar('ok'); } catch { } toast('Listo: quedó como sobre por entregar'); hojaSobres();
};

// Si igual no calzan, se dice en Caja, al lado de los billetes
V.caja = (_c => function () {
  const h = _c.apply(this, arguments); if (esSec()) return h; const f = foto185(); if (!f || Math.abs(f.d) < 10) return h; const t = document.createElement('template'); t.innerHTML = h;
  let b = t.content.querySelector('[onclick="cambiarBill()"]'); if (!b) return h; while (b.parentElement && !b.parentElement.matches('.c75,main')) b = b.parentElement;
  b.insertAdjacentHTML('beforebegin', `<div class="aviso">La caja dice ${clp(saldos().efectivo)} y tus billetes suman ${clp(tot185(stockBill()))}. Cuéntalos y quedan iguales.</div>`); return t.innerHTML;
})(V.caja);
