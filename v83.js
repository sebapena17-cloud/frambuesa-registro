'use strict';
// v83: en Caja, a la vista: "Te deben" con cada persona, cuánto debe y el botón "Me pagó". Y "Anotar que me deben".
const _caja83 = V.caja;
V.caja = (...a) => {
  const h = _caja83(...a);
  const L = cuentas().filter(x => (x.a === 'frambuesa' || x.a === 'yo') && x.saldo > 0.5).sort((p, q) => q.saldo - p.saldo);
  const sec = `<h2 class="sec75">Te deben${L.length ? ' · ' + clp(suma(L, x => x.saldo)) : ''}</h2>
  <div class="card c75 l75">
   ${L.map(x => `<div class="row83"><div><div class="t">${esc(NomParte(x.de))}</div><div class="d sub">Debe ${clp(x.saldo)}${x.a === 'yo' ? ' (a ti)' : ''}</div></div>
     <button class="btn p s83" onclick="editPagoCuenta(null,'${String(x.de).replace(/'/g, "\\'")}','${x.a}')">Me pagó</button></div>`).join('') || '<p class="sub" style="padding:10px 2px">Nadie te debe plata.</p>'}
   <button class="btn" onclick="editDeuda()">Anotar que me deben</button>
  </div>`;
  return h.replace('<h2 class="sec75">Pagar a productores</h2>', sec + '<h2 class="sec75">Pagar a productores</h2>');
};
const _gpc83 = guardarPagoCuenta;
guardarPagoCuenta = function () { _gpc83.apply(this, arguments); if (location.hash.includes('caja')) { cerrar(); render(); } };
document.head.insertAdjacentHTML('beforeend', `<style>
.row83{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 2px;border-bottom:1px solid var(--line,rgba(0,0,0,.08))}
.row83 .t{font-weight:600;font-size:17px}.s83{width:auto!important;margin:0!important;padding:10px 18px!important}
</style>`);
const _epc83 = editPagoCuenta;
editPagoCuenta = function () { _epc83.apply(this, arguments); document.querySelectorAll('#sheetIn .seg button').forEach(b => { if (b.textContent.trim() === 'transferencia') b.textContent = 'Banco'; if (b.textContent.trim() === 'efectivo') b.textContent = 'Efectivo'; }); };
