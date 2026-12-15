'use strict';
// v48: el cambio de caja se aplica solo. Si pasaste fruta de verdes a azules, al cerrar la carga,
// en el aviso a la planta y en la venta ya salen las cajas con el color nuevo. Lo que te entregó el productor no cambia.
function cxtEnt(c) {
  const o = { ...cxtDe(c) };
  cambiosDe(c.id).forEach(x => { const n = Math.min(num(x.n), num(o[x.de])); if (!n) return; o[x.de] = num(o[x.de]) - n; o[x.a] = num(o[x.a]) + n; });
  Object.keys(o).forEach(t => { if (!num(o[t])) delete o[t]; });
  return o;
}
const sumarCxt = C => { const o = {}; C.forEach(c => Object.entries(cxtEnt(c)).forEach(([t, n]) => o[t] = (o[t] || 0) + num(n))); return o; };

// Aviso de entrega a la planta: colores ya cambiados
const _ae48 = avisoEntrega;
avisoEntrega = function (kid) {
  _ae48(kid); const k = cargas().find(x => x.id === kid); if (!F || !k) return;
  const o = sumarCxt(comprasDe(k)); F.colores = colorTxt(o); F.cajas = suma(Object.values(o), num);
  const i = $('#f_cajas'); if (i) i.value = F.cajas; typeof pintarAviso === 'function' && pintarAviso();
};

// Venta: al marcar los lotes, las cajas salen con el color que entregas
const _ml48 = marcarLote;
marcarLote = function (cid, on) {
  const r = _ml48.apply(this, arguments); if (!F || F._carga) return r;
  const C = Object.keys(F.lotes || {}).map(k => S.compras.find(x => x.id === k)).filter(Boolean);
  const o = sumarCxt(C); if (suma(Object.values(o), num)) { F.cxt = o; F.cajas = suma(Object.values(o), num); const i = $('#f_cajas'); if (i) i.value = F.cajas; typeof repintarCxt === 'function' && repintarCxt('cajas'); calcV(); }
  return r;
};

// Cerrar carga: muestra las cajas ya cambiadas por color
const _cc48 = cerrarCarga;
cerrarCarga = function (kid) {
  _cc48(kid); const k = cargas().find(x => x.id === kid); if (!F || !k || !$('#sheetIn')) return;
  const C = comprasDe(k), hay = C.some(c => cambiosDe(c.id).length); if (!hay) return;
  const o = sumarCxt(C), t = $('#sheetIn table.res');
  t && t.closest('.card').insertAdjacentHTML('afterend', `<div class="aviso">Con los cambios de caja, entregas: <b>${Object.entries(o).map(([c, n]) => num(n) + ' ' + pl(c)).join(' y ')}</b></div>`);
};

// Al anotar un cambio desde una compra: parte con el color y la cantidad de esa compra
const _ecc48 = editCambioCaja;
editCambioCaja = function (cid, compraId) {
  _ecc48(cid, compraId); if (cid || !F) return;
  const c = S.compras.find(x => x.id === F.compraId); if (!c) return;
  const o = cxtEnt(c), T = S.cfg.tiposCaja, ts = Object.keys(o).filter(t => num(o[t]));
  if (ts.length < 2) return; // ya está todo de un color
  const menor = ts.sort((a, b) => num(o[a]) - num(o[b]))[0], mayor = ts[ts.length - 1];
  if (!T.includes(menor) || !T.includes(mayor)) return;
  F.de = menor; F.a = mayor; F.n = String(num(o[menor]));
  const n = $('#f_n'); if (n) n.value = F.n;
  document.querySelectorAll('#sheetIn .seg').forEach((s, i) => s.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.textContent.trim() === (i === 0 ? F.de : F.a))));
};
