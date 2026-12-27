'use strict';
// v82: sobres armados antes del redondeo: el monto baja a la decena (no hay monedas de $1 ni $5).
// Los pesos sueltos se cierran a tu favor al entregar.
(() => { let n = 0;
  (S.cfg.sobres || []).forEach(s => { if (s.estado !== 'listo') return; const m = Math.floor(num(s.monto) / 10) * 10, d = num(s.monto) - m; if (d <= 0) return;
    s.monto = m; if (s.bill && num(s.bill.monedas) >= d && sumaBill71(s.bill) > m) s.bill.monedas = num(s.bill.monedas) - d; n++; });
  if (n) guardar(); })();
const _he82 = hojaEntrega;
hojaEntrega = function (sid) {
  _he82.apply(this, arguments);
  const s = S.cfg.sobres.find(x => x.id === sid); if (!s) return;
  const L = S.compras.filter(c => c.prodId === s.pid && debeCompra(c) > 1 && tocaPagar(c)), debe = suma(L, debeCompra) - Math.max(0, Math.min(-suma(creditosDe(s.pid), debeCompra), suma(L, debeCompra)));
  const d = debe - s.monto, av = document.querySelector('#sheetIn .card .aviso.bad');
  if (av && d >= 0 && d < paso76(s.pid)) av.outerHTML = `<div style="color:var(--ok);font-weight:700;margin-top:6px">Cuadra con lo que le debes</div>${d >= 1 ? `<div class="sub">Sus vales suman ${clp(debe)}. Redondeado a ${clp(s.monto)}, sin monedas chicas.</div>` : ''}`;
};
