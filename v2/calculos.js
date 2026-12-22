// Mi Frambuesa v2 · calculos.js
// Todas las cuentas del negocio en un solo lugar, sin pantallas. Cada función recibe los datos (D)
// y devuelve un número u objeto. No cambia nada. Probado contra la v1 con datos reales (pruebas/).
'use strict';
const num = x => { const n = parseFloat(String(x ?? '').replace(',', '.')); return isFinite(n) ? n : 0; };
const suma = (L, f) => (L || []).reduce((a, x) => a + f(x), 0);
const IVA = 0.19;
const MEDIO_BR = 'plata de BRASCO';

function crear(D, hoy) {
  const cfg = D.cfg || {};
  const HOY = () => hoy || new Date().toISOString().slice(0, 10);
  const masDias = (f, n) => { const d = new Date(f + 'T12:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const comprador = id => (D.compradores || []).find(p => p.id === id) || {};

  // ---------- Compras ----------
  const kgNeto = c => Math.max(0, num(c.bruto) - num(c.bandejas) * num(c.tara ?? cfg.taraBandeja));
  const kgPagar = c => kgNeto(c) * (1 - num(c.desc) / 100);
  const totalCompra = c => Math.round(kgPagar(c) * num(c.precio));
  const pagadoCompra = c => suma(c.pagos, p => num(p.monto));
  const descPlantaC = c => suma(c.descPlanta, d => num(d.monto));
  const debeCompra = c => totalCompra(c) - pagadoCompra(c) - descPlantaC(c);

  // ---------- Ventas ----------
  const kgRecibidos = v => num(v.kgRec) || num(v.kgEnv);
  const kgCobrar = v => kgRecibidos(v) * (1 - num(v.desc) / 100);
  const kgJugo = v => Math.min(num(v.kgJugo), kgCobrar(v));
  const totalVenta = v => num(v.netoFact) ? Math.round(num(v.netoFact))
    : Math.round(((num(v.kgFact) || kgCobrar(v)) - kgJugo(v)) * num(v.precio) + kgJugo(v) * num(v.precioJugo));
  const ivaVenta = v => v.iva ? (num(v.netoFact) && num(v.ivaFact) ? Math.round(num(v.ivaFact)) : Math.round(totalVenta(v) * IVA)) : 0;
  const cobradoVenta = v => suma(v.cobros, p => num(p.monto));
  const debeVenta = v => totalVenta(v) + ivaVenta(v) - cobradoVenta(v);
  const venceVenta = v => masDias(v.fecha, num(v.diasPago ?? comprador(v.compId).diasPago) || 0);

  // ---------- Combustible y "¿cuánto me quedó?" ----------
  // El flete es solo combustible. Si un viaje tiene fleteMonto (lo que pagaste tú), manda ese monto.
  const costoKm = () => num(cfg.combustible) / num(cfg.rend) + num(cfg.desgaste);
  const flete = km => Math.round(num(km) * costoKm());
  const fleteDe = x => x.fleteMonto != null ? num(x.fleteMonto) : flete(x.km);
  const kgFacturados = v => num(v.kgFact) || num(v.kgEnv) || kgRecibidos(v);
  // La fruta de una venta: lo que pagaste por esos kilos y su parte del combustible para buscarla.
  function compraDeVenta(v) {
    let kgs = 0, pagado = 0, fl = 0;
    Object.entries(v.lotes || {}).forEach(([cid, k]) => {
      const c = (D.compras || []).find(x => x.id === cid); if (!c || !kgNeto(c)) return;
      kgs += num(k); pagado += totalCompra(c) / kgNeto(c) * num(k); fl += fleteDe(c) / kgNeto(c) * num(k);
    });
    return { kgs, pagado, fl };
  }
  function quedo(v) {
    const m = compraDeVenta(v), neto = totalVenta(v), flE = fleteDe(v);
    return { neto, fruta: m.pagado, flB: m.fl, flE, gan: neto - m.pagado - m.fl - flE, kg: kgFacturados(v) || m.kgs, cob: cobradoVenta(v), debe: debeVenta(v), iva: ivaVenta(v) };
  }

  // ---------- Caja (banco y efectivo) ----------
  // Reglas: los gastos pagados con plata de BRASCO o por otro no salen de esta caja;
  // el IVA que retiene la planta (cobro "retencion") no es plata que entra.
  function saldos() {
    let b = num(cfg.saldoBanco), e = num(cfg.saldoEfectivo);
    const ap = (medio, m) => { if (medio === 'transferencia') b += m; else e += m; };
    (D.compras || []).forEach(c => (c.pagos || []).forEach(p => ap(p.medio, -num(p.monto))));
    (D.ventas || []).forEach(v => (v.cobros || []).filter(p => p.medio !== 'retencion').forEach(p => ap(p.medio, num(p.monto))));
    (D.gastos || []).filter(g => g.medio === 'efectivo' || g.medio === 'transferencia').forEach(g => ap(g.medio, -num(g.monto)));
    (D.movs || []).forEach(m => {
      if (m.tipo === 'deposito') { e -= num(m.monto); b += num(m.monto); }
      else if (m.tipo === 'giro') { b -= num(m.monto); e += num(m.monto); }
      else ap(m.medio, (m.tipo === 'retiro' ? -1 : 1) * num(m.monto));
    });
    return { banco: b, efectivo: e };
  }

  // ---------- Billetes ----------
  // Parte del último "Contar efectivo" y suma o resta los billetes de cada movimiento y pago anotado después.
  const BILL = [20000, 10000, 5000, 2000, 1000], MON = [500, 100, 50, 10], DEN = [...BILL, ...MON];
  const valorMonedas = b => MON.reduce((t, d) => t + num(b[d]) * d, 0);
  const signoBill = m => m.tipo === 'aporte' || m.tipo === 'giro' ? 1 : m.tipo === 'retiro' || m.tipo === 'deposito' ? -1 : 0;
  const movConBill = m => m.bill && (m.medio === 'efectivo' || m.tipo === 'deposito' || m.tipo === 'giro') && signoBill(m);
  const tsMov = m => m.ts || (m.fecha + 'T12:00:00');
  function aplicarBill(st, b, s) { DEN.forEach(d => st[d] = (st[d] || 0) + s * num(b[d])); st.mon = (st.mon || 0) + s * Math.max(0, num(b.monedas) - valorMonedas(b)); }
  function billetes() {
    const c = (cfg.cuadres || []).find(c => c.caja === 'efectivo' && c.bill); if (!c) return null;
    const st = { mon: 0, fecha: c.fecha }; aplicarBill(st, c.bill, 1);
    const t0 = c.ts || (c.fecha + 'T00:00:00.000Z');
    const movs = (D.movs || []).filter(m => movConBill(m) && tsMov(m) > t0), log = (cfg.billLog || []).filter(l => l.ts > t0);
    movs.forEach(m => aplicarBill(st, m.bill, signoBill(m)));
    log.forEach(l => aplicarBill(st, l.bill, -1));
    st.cambio = movs.length > 0 || log.length > 0;
    return st;
  }
  // Qué billetes usar para un monto, con los que tienes: primero de mayor a menor; si no calza exacto,
  // busca la combinación justa con la menor cantidad de piezas.
  function exacto(m, st) {
    const U = 10, T = Math.round(m / U); if (T <= 0 || T > 100000) return null;
    const items = [];
    DEN.forEach(d => { let n = Math.max(0, Math.floor(st[d] || 0)), k = 1; while (n > 0) { const t = Math.min(k, n); items.push([d, t]); n -= t; k *= 2; } });
    const best = new Int32Array(T + 1).fill(1e9), from = new Int32Array(T + 1).fill(-1), via = new Int32Array(T + 1).fill(-1), pre = [];
    best[0] = 0;
    items.forEach(([d, t], idx) => { const w = d * t / U, ch = [];
      for (let v = T; v >= w; v--) if (best[v - w] + t < best[v]) { ch.push(v, best[v], from[v], via[v]); best[v] = best[v - w] + t; from[v] = v - w; via[v] = idx; }
      pre.push(ch); });
    if (best[T] >= 1e9) return null;
    const cnt = {}; let v = T;
    const deshacer = c => { for (let i = 0; i < c.length; i += 4) { best[c[i]] = c[i + 1]; from[c[i]] = c[i + 2]; via[c[i]] = c[i + 3]; } };
    for (let idx = items.length - 1; idx >= 0 && v > 0; idx--) {
      if (via[v] === idx) { const [d, t] = items[idx]; cnt[d] = (cnt[d] || 0) + t; const nv = from[v]; deshacer(pre[idx]); v = nv; continue; }
      deshacer(pre[idx]);
    }
    return v === 0 ? DEN.filter(d => cnt[d]).map(d => [d, cnt[d]]) : null;
  }
  function desglose(monto, st) {
    let r = Math.round(num(monto)); const out = [];
    if (!st) { DEN.forEach(d => { const n = Math.floor(r / d); if (n) { out.push([d, n]); r -= n * d; } }); return { out, resto: r }; }
    const cnt = {};
    DEN.forEach(d => { const n = Math.min(Math.floor(r / d), Math.max(0, st[d] || 0)); if (n) { cnt[d] = n; r -= n * d; } });
    let pool = Math.max(0, st.mon || 0);
    MON.forEach(d => { const n = Math.min(Math.floor(r / d), Math.floor(pool / d)); if (n) { cnt[d] = (cnt[d] || 0) + n; r -= n * d; pool -= n * d; } });
    DEN.forEach(d => { if (cnt[d]) out.push([d, cnt[d]]); });
    if (!r) return { out, resto: 0 };
    const ex = exacto(Math.round(num(monto)), { ...st });
    return ex ? { out: ex, resto: 0 } : { out, resto: r };
  }

  // ---------- Deudas entre partes (tú, la frambuesa, la Agrícola de tu tata, BRASCO, otros) ----------
  // Nace cuando una plata paga lo de otro (un gasto) o cuando anotas a mano que alguien te debe.
  const MEDIO_YO = 'mi plata', MEDIO_BR_OT = 'BRASCO por otro';
  const deCaja = g => g.medio === 'efectivo' || g.medio === 'transferencia';
  const parteDe = g => { const p = g.para || 'frambuesa'; return p === 'otro' ? 'otro:' + (g.paraNom || 'Otro').trim() : p; };
  function deudaDe(g) {
    const de = parteDe(g), m = num(g.monto); if (!m) return null;
    if (de === 'frambuesa') return g.medio === MEDIO_YO && g.devolver !== false ? { de, a: 'yo', m } : null;
    if (deCaja(g)) return { de, a: 'frambuesa', m };
    if (g.medio === MEDIO_YO) return g.devolver !== false ? { de, a: 'yo', m } : null;
    if (g.medio === MEDIO_BR_OT) return { de, a: 'brasco', m };
    return null;
  }
  function cuentas() {
    const C = {}, c = (de, a) => C[de + '>' + a] ||= { de, a, debe: 0, pagado: 0, L: [] };
    (D.gastos || []).forEach(g => { const d = deudaDe(g); if (!d) return; const x = c(d.de, d.a); x.debe += d.m; x.L.push({ f: g.fecha, tipo: 'gasto', id: g.id, m: d.m }); });
    (D.pagosCuenta || []).forEach(p => { const x = c(p.de, p.a); x.pagado += num(p.monto); x.L.push({ f: p.fecha, tipo: 'pago', id: p.id, m: -num(p.monto) }); });
    (D.deudasMan || []).forEach(d => { const m = num(d.monto); if (!m) return; const de = d.quien === 'otro' ? 'otro:' + (d.nombre || 'Otro').trim() : d.quien;
      const x = c(de, d.a); x.debe += m; x.L.push({ f: d.fecha, tipo: 'meDebe', id: d.id, m }); });
    return Object.values(C).map(x => (x.saldo = x.debe - x.pagado, x.L.sort((a, b) => b.f.localeCompare(a.f)), x)).sort((a, b) => b.saldo - a.saldo);
  }

  // ---------- Finanzas: te deben, debes, te alcanza ----------
  function proximoPago() { const d = new Date(HOY() + 'T12:00'); while (d.getDay() !== num(cfg.diaPago)) d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); }
  function finanzas() {
    const s = saldos(), hoyF = HOY(), pp = proximoPago();
    const cobrar = (D.ventas || []).filter(v => debeVenta(v) > 1).map(v => ({ v, monto: debeVenta(v), vence: venceVenta(v) }));
    const porProd = {};
    (D.compras || []).filter(c => debeCompra(c) > 1).forEach(c => { const x = porProd[c.prodId] ||= { pid: c.prodId, monto: 0 }; x.monto += debeCompra(c); });
    (D.compras || []).filter(c => debeCompra(c) < -1 && porProd[c.prodId]).forEach(c => { porProd[c.prodId].monto += debeCompra(c); });
    // No hay monedas de $1 ni $5: se paga a la decena.
    const pagar = Object.values(porProd).map(x => ({ ...x, monto: Math.floor(x.monto / 10) * 10 })).filter(x => x.monto >= 10);
    const totCobrar = suma(cobrar, x => x.monto), totPagar = suma(pagar, x => x.monto), plata = s.banco + s.efectivo;
    return {
      s, cobrar, pagar, totCobrar, totPagar, plata,
      vencido: suma(cobrar.filter(x => x.vence < hoyF), x => x.monto),
      alcanza: plata - totPagar,
      conCobros: plata + suma(cobrar.filter(x => x.vence <= pp), x => x.monto) - totPagar,
    };
  }

  return { kgNeto, kgPagar, totalCompra, pagadoCompra, descPlantaC, debeCompra, totalVenta, ivaVenta, cobradoVenta, debeVenta, venceVenta, saldos, finanzas, proximoPago, costoKm, flete, fleteDe, kgFacturados, compraDeVenta, quedo, billetes, desglose, BILL, MON, DEN, cuentas, deudaDe };
}
if (typeof module !== 'undefined') module.exports = { crear, num, suma };
