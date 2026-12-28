'use strict';
// v46: cambio de caja. Pasas la fruta de una caja de un color a otra de otro color (para entregar todo igual a la planta).
// No cambia lo que el productor te entregó ni el total de cajas vacías en la casa: queda anotado el cambio para el orden.
const CC = () => (S.cambiosCaja ||= []);
function editCambioCaja(cid, compraId) {
  const m = cid ? CC().find(x => x.id === cid) : null, T = S.cfg.tiposCaja;
  const C = S.compras.slice().sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 15);
  F = m ? structuredClone(m) : { id: id(), fecha: HOY(), n: '1', de: T[0], a: T[1] || T[0], compraId: compraId || (C[0] && C[0].id) || '', nota: '' };
  hoja(`<h3>Cambié fruta de caja</h3><p class="sub">Pasaste la fruta de cajas de un color a otras de otro color, para entregarle todo igual a la planta. Lo que te entregó el productor no cambia.</p>
  ${inp('fecha', 'Fecha', { t: 'date' })}${inp('n', 'Cuántas cajas')}
  ${seg('de', 'Saqué la fruta de cajas', T)}${seg('a', 'Y la puse en cajas', T)}
  ${sel('compraId', 'De qué compra', [['', 'Ninguna en especial'], ...C.map(c => [c.id, `N° ${c.folio || '—'} · ${prod(c.prodId).nombre} · ${fec(c.fecha)}`])])}
  ${inp('nota', 'Detalle', { t: 'txt', ph: 'Opcional' })}
  <div class="aviso" id="avCambio"></div>
  ${pie(`if(!num(F.n))return toast('Falta la cantidad');if(F.de===F.a)return toast('Elige colores distintos');upsert(CC(),F);cerrar();toast('Cambio de caja anotado')`, m ? `quitar(CC(),'${m.id}','este cambio de caja')` : '')}`);
  const av = $('#avCambio');
  const pintar = () => { if (av?.isConnected && F && F.de && F.a) av.textContent = `Quedan ${num(F.n) || 0} ${F.de.toLowerCase()} vacías en la casa y usaste ${num(F.n) || 0} ${F.a.toLowerCase()} de las tuyas. Al despachar, anota en la venta las cajas con el color que entregas.`; };
  pintar(); $('#sheetIn').addEventListener('click', () => setTimeout(pintar, 0)); $('#sheetIn').addEventListener('input', () => setTimeout(pintar, 0));
}
const cambiosDe = cid => CC().filter(x => x.compraId === cid);
const txtCambio = x => `Cambié ${num(x.n)} ${x.de.toLowerCase()} → ${x.a.toLowerCase()}`;

// En Cajas vacías en la casa: botón y lista de cambios
const _hs46 = hojaStock;
hojaStock = function () {
  _hs46.apply(this, arguments);
  const ref = [...document.querySelectorAll('#sheetIn .row')].find(r => /Salieron cajas/.test(r.textContent));
  const L = CC().slice().sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 10);
  ref?.insertAdjacentHTML('afterend', `<button class="btn" onclick="editCambioCaja()">Cambié fruta de caja (de un color a otro)</button>
  ${L.length ? `<h2 style="margin-left:4px">Cambios de caja</h2>` + L.map(x => `<div class="item" onclick="editCambioCaja('${x.id}')"><div><div class="t">${esc(txtCambio(x))}</div><div class="d">${fec(x.fecha)}${x.compraId ? ' · vale N° ' + (S.compras.find(c => c.id === x.compraId)?.folio || '—') : ''}${x.nota ? ' · ' + esc(x.nota) : ''}</div></div><div class="m">›</div></div>`).join('') : ''}`);
};

// En la compra: se ve el cambio y hay un botón para anotarlo
const _ec46 = editCompra;
editCompra = function (...a) {
  _ec46.apply(this, a); if (!F || !S.compras.some(c => c.id === F.id)) return;
  const vb = $('#valeGuia') || $('#valeBox'); if (!vb) return;
  const L = cambiosDe(F.id), cid = F.id;
  vb.insertAdjacentHTML('beforebegin', `<div class="aviso">${L.length ? L.map(x => `<div>${esc(txtCambio(x))} · ${fec(x.fecha)}</div>`).join('') : 'Si pasaste fruta de esta compra a cajas de otro color, anótalo aquí.'}
  <button type="button" class="btn s" style="margin-top:8px" onclick="editCambioCaja(null,'${cid}')">Cambié fruta de caja</button></div>`);
};
