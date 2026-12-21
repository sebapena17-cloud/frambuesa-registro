'use strict';
// v70: "Pagos hechos": registro de todos los pagos a productores (efectivo y transferencia), por persona y día,
// con kilos, vales, billetes que salieron, sobre (si hubo) y fotos.
function gruposPagos() {
  const G = {};
  S.compras.forEach(c => (c.pagos || []).forEach(p => {
    if (!num(p.monto)) return;
    const k = c.prodId + '|' + p.fecha, g = G[k] ||= { k, pid: c.prodId, fecha: p.fecha, efe: 0, tra: 0, cs: new Set() };
    if (p.medio === 'efectivo') g.efe += num(p.monto); else g.tra += num(p.monto);
    g.cs.add(c);
  }));
  return Object.values(G).sort((a, b) => b.fecha.localeCompare(a.fecha));
}
function hojaPagosHechos(q) {
  const G = gruposPagos().filter(g => !q || prod(g.pid).nombre.toLowerCase().includes(q.toLowerCase()));
  hoja(`<h3>Pagos hechos</h3><p class="sub">Todo lo que les has pagado a los productores. Toca uno para ver kilos, vales, billetes y fotos.</p>
  <input placeholder="Buscar productor" value="${esc(q || '')}" oninput="clearTimeout(window._t70);window._t70=setTimeout(()=>{hojaPagosHechos(this.value);const i=document.querySelector('#sheetIn input');i.focus();i.setSelectionRange(99,99)},300)">
  ${G.length ? G.map(g => { const fotos = [...g.cs].reduce((t, c) => t + (c.fotos || []).filter(f => f.tipo === 'Pago').length, 0);
    return `<div class="item" onclick="verPagoHecho('${g.k}')"><div><div class="t">${esc(prod(g.pid).nombre)}</div><div class="d">${fec(g.fecha)} · ${kg3(suma([...g.cs], kgNeto))} · ${g.efe && g.tra ? 'efectivo y transferencia' : g.efe ? 'efectivo' : 'transferencia'}${fotos ? ' · con foto' : ''}</div></div><div class="m">${clp(g.efe + g.tra)}</div></div>`; }).join('') : '<p class="empty">No hay pagos.</p>'}
  <button class="btn" onclick="hojaSobres()">Volver</button>`);
}
function verPagoHecho(k) {
  const g = gruposPagos().find(x => x.k === k); if (!g) return;
  const C = [...g.cs], nombre = prod(g.pid).nombre;
  const sob = S.cfg.sobres.find(s => s.pid === g.pid && s.estado === 'entregado' && s.entregado === g.fecha);
  const log = S.cfg.billLog.find(l => /Pago en efectivo|Sobre entregado/.test(l.nota || '') && l.fecha === g.fecha && Math.abs(DEN65.reduce((t, d) => t + num(l.bill[d]) * d, 0) + Math.max(0, num(l.bill.monedas) - coinVal(l.bill)) - g.efe) < 1);
  const bill = sob ? sob.bill : log ? log.bill : null;
  const fotos = C.flatMap(c => (c.fotos || []).filter(f => f.tipo === 'Pago'));
  const otras = C.flatMap(c => (c.fotos || []).filter(f => f.tipo !== 'Pago'));
  const fila = (t, v) => `<div class="fila55"><span>${t}</span><b>${v}</b></div>`;
  const tira = L => `<div class="tira">${L.map(f => `<div class="ft" onclick="verFoto('${f.id}',true)"><img data-f="${f.id}" alt=""><span>${esc(f.tipo || '')}</span></div>`).join('')}</div>`;
  hoja(`<h3>Pago a ${esc(nombre)}</h3><p class="sub">${fec(g.fecha)}</p>
  <div class="card" style="text-align:center"><b style="font-size:36px">${clp(g.efe + g.tra)}</b><div class="sub">${kg3(suma(C, kgNeto))} netos</div></div>
  <div class="card rec55">
   ${g.efe ? fila('En efectivo', clp(g.efe)) : ''}${g.tra ? fila('Por transferencia', clp(g.tra)) : ''}
   ${fila('Vales', C.map(c => esc(c.folio || 's/n')).join(', '))}
   ${C.map(c => fila(`${fec(c.fecha).slice(0, 5)} · vale ${esc(c.folio || 's/n')}`, `${kg3(kgNeto(c))} × ${clp(num(c.precio))}`)).join('')}
   ${bill ? fila('Billetes', billTxt(Object.assign({ mon: 0 }, bill))) : ''}
   ${sob ? fila('Sobre', 'armado el ' + fec(sob.fecha) + (sob.deshizoPago ? ', volvió a sobre' : '')) : ''}
  </div>
  <label>Fotos del pago</label>${fotos.length ? tira(fotos) : '<p class="sub">Este pago no tiene foto.</p>'}
  ${otras.length ? `<label>Fotos de la compra</label>${tira(otras)}` : ''}
  ${C.map(c => `<button class="btn" onclick="boletaCompra(S.compras.find(x=>x.id==='${c.id}'))">Ver vale ${esc(c.folio || 's/n')}</button>`).join('')}
  ${g.efe ? `<button class="btn" onclick="volverASobre('${g.k}')">Aún no lo entrego: volver a sobre</button>` : ''}
  <button class="btn" onclick="hojaPagosHechos()">Volver</button>`);
  document.querySelectorAll('#sheetIn img[data-f]').forEach(im => fotoLeer(im.dataset.f).then(v => { if (v) im.src = v; }));
}
// Acceso desde Sobres y desde el historial de sobres
const _hs70 = hojaSobres;
hojaSobres = function () {
  _hs70.apply(this, arguments);
  document.querySelector('#sheetIn h3')?.insertAdjacentHTML('afterend', '<button class="btn p" style="margin:6px 0 10px" onclick="hojaPagosHechos()">Pagos hechos: registro y fotos</button>');
};
const _hist70 = historialSobres;
historialSobres = function () { _hist70.apply(this, arguments); document.querySelector('#sheetIn h3')?.insertAdjacentHTML('afterend', '<button class="btn" onclick="hojaPagosHechos()">Ver todos los pagos hechos</button>'); };
