'use strict';
// v69: "Lo anoté pagado pero aún no lo entrego": deshace un pago en efectivo (la plata vuelve a la caja)
// y lo deja como sobre listo, con sus kilos. Al entregarlo se vuelve a registrar como pagado.
function gruposPagoEfe() {
  const G = {};
  S.compras.forEach(c => (c.pagos || []).forEach(p => {
    if (p.medio !== 'efectivo' || !num(p.monto)) return;
    const k = c.prodId + '|' + p.fecha, g = G[k] ||= { k, pid: c.prodId, fecha: p.fecha, monto: 0, items: [], cs: new Set() };
    g.monto += num(p.monto); g.items.push([c, p]); g.cs.add(c);
  }));
  return Object.values(G).filter(g => diasEntre(g.fecha, HOY()) <= 45).sort((a, b) => b.fecha.localeCompare(a.fecha));
}
function hojaVolverSobre() {
  const G = gruposPagoEfe();
  hoja(`<h3>Volver un pago a sobre</h3><p class="sub">Si anotaste un pago en efectivo pero todavía no le entregas la plata, aquí lo deshaces: la plata vuelve a la caja y queda como sobre listo. Cuando se lo entregues, tocas "Entregar" y queda pagado.</p>
  ${G.length ? G.map(g => `<div class="item" onclick="volverASobre('${g.k}')"><div><div class="t">${esc(prod(g.pid).nombre)}</div><div class="d">Pagado el ${fec(g.fecha)} · ${kg3(suma([...g.cs], kgNeto))} · vale${g.cs.size > 1 ? 's' : ''} ${[...g.cs].map(c => esc(c.folio || 's/n')).join(', ')}</div></div><div class="m">${clp(g.monto)}</div></div>`).join('') : '<p class="empty">No hay pagos en efectivo de los últimos 45 días.</p>'}
  <button class="btn" onclick="hojaSobres()">Volver</button>`);
}
function volverASobre(k) {
  const g = gruposPagoEfe().find(x => x.k === k); if (!g) return;
  const nombre = prod(g.pid).nombre, m = Math.round(g.monto);
  if (!confirm(`¿Deshacer el pago de ${clp(m)} a ${nombre} del ${fec(g.fecha)}? La plata vuelve a la caja y queda como sobre listo. Queda registrado.`)) return;
  // Billetes: si la app anotó cuáles salieron en ese pago, son los del sobre
  const i = S.cfg.billLog.findIndex(l => l.nota === 'Pago en efectivo' && l.fecha === g.fecha && Math.abs(DEN65.reduce((t, d) => t + num(l.bill[d]) * d, 0) + Math.max(0, num(l.bill.monedas) - coinVal(l.bill)) - m) < 1);
  let bill;
  if (i >= 0) { bill = { ...S.cfg.billLog[i].bill }; S.cfg.billLog.splice(i, 1); }
  g.items.forEach(([c, p]) => { c.pagos = c.pagos.filter(x => x !== p); c._mod = new Date().toISOString(); });
  if (!bill) {
    const st = stockPago(), { out } = desglose(m, st || {}); bill = {}; let mon = 0;
    out.forEach(([d, n]) => { bill[d] = n; if (d < 1000) mon += n * d; }); bill.monedas = mon;
  }
  S.cfg.sobres.push({ id: id(), pid: g.pid, nombre, monto: m, kg: suma([...g.cs], kgNeto), vales: [...g.cs].map(c => c.folio || 's/n'), bill, fecha: HOY(), ts: ahora65(), estado: 'listo', fotos: [], deshizoPago: g.fecha });
  anotar('Pago vuelto a sobre', `${nombre}: ${clp(m)} del ${fec(g.fecha)}`);
  guardar(); render(); try { sonar('ok'); } catch (e) {} toast('Listo: quedó como sobre por entregar'); hojaSobres();
}
// Caja: botón Sobres siempre visible
const _caja69 = V.caja;
V.caja = (...a) => { const h = _caja69(...a); return sobresListos().length ? h : h.replace('<div class="row"><div><button class="btn" onclick="cambiarBill()">', '<button class="btn" onclick="hojaSobres()">Sobres</button><div class="row"><div><button class="btn" onclick="cambiarBill()">'); };
