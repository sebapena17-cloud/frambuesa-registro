'use strict';
// v72: la app elige los billetes exactos de los que TIENES (busca la combinación justa, no solo de mayor a menor),
// y los conteos antiguos sin hora cuentan desde el inicio de ese día, para que los sobres y pagos de hoy se descuenten.
const _tsc72 = c => c.ts || (c.fecha + 'T00:00:00.000Z');
stockBill = function () {
  const c = (S.cfg.cuadres || []).find(c => c.caja === 'efectivo' && c.bill); if (!c) return null;
  const st = { mon: 0, fecha: c.fecha }; aplicarBill(st, c.bill, 1);
  const t0 = _tsc72(c);
  S.movs.filter(m => movConBill(m) && tsMov(m) > t0).forEach(m => aplicarBill(st, m.bill, signoBill(m)));
  S.cfg.billLog.filter(l => l.ts > t0).forEach(l => aplicarBill(st, l.bill, -1));
  st.cambio = S.movs.some(m => movConBill(m) && tsMov(m) > t0) || S.cfg.billLog.some(l => l.ts > t0);
  return st;
};
// Combinación exacta con los billetes y monedas que tienes, usando la menor cantidad de piezas
function exacto72(m, st) {
  const U = 10, T = Math.round(m / U); if (T <= 0 || T > 100000) return null;
  const items = [];
  DEN65.forEach(d => { let n = Math.max(0, Math.floor(st[d] || 0)), k = 1; while (n > 0) { const t = Math.min(k, n); items.push([d, t]); n -= t; k *= 2; } });
  const best = new Int32Array(T + 1).fill(1e9), from = new Int32Array(T + 1).fill(-1), via = new Int32Array(T + 1).fill(-1);
  best[0] = 0;
  const pre = []; // guardamos por cada ítem qué estados cambió
  items.forEach(([d, t], idx) => {
    const w = d * t / U, cambios = [];
    for (let v = T; v >= w; v--) if (best[v - w] + t < best[v]) { cambios.push(v, best[v], from[v], via[v]); best[v] = best[v - w] + t; from[v] = v - w; via[v] = idx; }
    pre.push(cambios);
  });
  if (best[T] >= 1e9) return null;
  // reconstruir: recorrer ítems al revés
  const cnt = {}; let v = T;
  for (let idx = items.length - 1; idx >= 0 && v > 0; idx--) {
    if (via[v] === idx) { const [d, t] = items[idx]; cnt[d] = (cnt[d] || 0) + t; const nv = from[v];
      // deshacer los cambios de este ítem para leer el estado anterior
      const c = pre[idx]; for (let i = 0; i < c.length; i += 4) { best[c[i]] = c[i + 1]; from[c[i]] = c[i + 2]; via[c[i]] = c[i + 3]; }
      v = nv; continue; }
    const c = pre[idx]; for (let i = 0; i < c.length; i += 4) { best[c[i]] = c[i + 1]; from[c[i]] = c[i + 2]; via[c[i]] = c[i + 3]; }
  }
  if (v !== 0) return null;
  return DEN65.filter(d => cnt[d]).map(d => [d, cnt[d]]);
}
const _des72 = desglose;
desglose = function (m, st) {
  const r = _des72(m, st);
  if (!st || !r.resto) return r;
  const st2 = { ...st }; // monedas sin detalle no entran en la búsqueda exacta
  const ex = exacto72(Math.round(num(m)), st2);
  return ex ? { out: ex, resto: 0 } : r;
};
