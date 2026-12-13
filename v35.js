'use strict';
// v35: no tomar como ubicación del productor el GPS de la casa (si anotaste la compra en tu casa).
function cercaCasa(u) { const c = S.cfg.casa; return !!(u && c && distKm({ la: u[0], lo: u[1] }, { la: c[0], lo: c[1] }) < 0.2); }
(function limpiar() {
  let n = 0;
  S.compras.forEach(c => { if (cercaCasa(c.ubic)) { delete c.ubic; n++; } });
  S.productores.forEach(p => { if (!p.ubicManual && cercaCasa(p.ubic)) { delete p.ubic; n++; } });
  if (n) guardar();
})();
const _upg35 = ubicProdGuardar;
ubicProdGuardar = function () { const r = _upg35.apply(this, arguments); const e = F && S.productores.find(x => x.id === F.id); if (e) { e.ubicManual = true; guardar(); } return r; };
render();
