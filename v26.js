'use strict';
// v26: historial del precio que paga cada empresa, con gráfico de la temporada.

const histPrecios = e => {
  const L = [...(e.precios || [])];
  S.ventas.filter(v => v.compId === e.id && num(v.precio)).forEach(v => L.push({ fecha: v.fecha, precio: num(v.precio), venta: v.folio }));
  return L.sort((a, b) => a.fecha.localeCompare(b.fecha));
};
function anotarPrecio(e, precio, fecha) {
  precio = num(precio); if (!e || !precio) return;
  e.precios ||= [];
  const ult = histPrecios(e).slice(-1)[0];
  if (ult && ult.precio === precio) return;
  const hoy = e.precios.find(x => x.fecha === fecha);
  if (hoy) hoy.precio = precio; else e.precios.push({ fecha, precio });
}
// Al guardar la empresa con otro precio, queda en el historial
const _gco26 = guardarComp;
guardarComp = function (luego) {
  const antes = S.compradores.find(x => x.id === F.id), pa = antes ? num(antes.precio) : 0;
  if (num(F.precio) && num(F.precio) !== pa) { F.precios = [...(F.precios || [])]; const tmp = { ...F, id: F.id }; anotarPrecio(tmp, F.precio, HOY()); F.precios = tmp.precios; }
  return _gco26(luego);
};
// Una venta con otro precio actualiza el precio de la empresa
const _gv26 = guardarVenta;
guardarVenta = function () {
  const cid = F && F.compId, pr = F && num(F.precio), fe = F && F.fecha;
  const r = _gv26.apply(this, arguments);
  const e = S.compradores.find(x => x.id === cid);
  if (e && pr && pr !== num(e.precio) && fe >= (histPrecios(e).slice(-1)[0] || { fecha: '' }).fecha) { e.precio = pr; guardar(); }
  return r;
};

function graficoPrecios(L) {
  if (L.length < 2) return '';
  const W = 320, H = 120, p = 8, xs = L.map(x => new Date(x.fecha).getTime()), ys = L.map(x => x.precio);
  const x0 = Math.min(...xs), x1 = Math.max(...xs) || x0 + 1, y0 = Math.min(...ys), y1 = Math.max(...ys);
  const X = t => p + (x1 === x0 ? (W - 2 * p) / 2 : (t - x0) / (x1 - x0) * (W - 2 * p)), Y = v => H - p - (y1 === y0 ? (H - 2 * p) / 2 : (v - y0) / (y1 - y0) * (H - 2 * p));
  const pts = L.map((x, i) => `${X(xs[i]).toFixed(1)},${Y(x.precio).toFixed(1)}`);
  // línea escalonada: el precio rige hasta que cambia
  const esc2 = pts.map((q, i) => i ? `H${q.split(',')[0]}V${q.split(',')[1]}` : `M${q}`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;margin:6px 0"><path d="${esc2}" fill="none" stroke="var(--ac)" stroke-width="2.5"/>${pts.map(q => `<circle cx="${q.split(',')[0]}" cy="${q.split(',')[1]}" r="3.5" fill="var(--ac)"/>`).join('')}</svg>
  <div class="sub" style="display:flex;justify-content:space-between"><span>${fec(L[0].fecha).slice(0, 5)}</span><span>Mín ${clp(y0)} · Máx ${clp(y1)}</span><span>${fec(L[L.length - 1].fecha).slice(0, 5)}</span></div>`;
}
function bloquePrecios(e) {
  const L = histPrecios(e);
  const ini = L[0], fin = L[L.length - 1], dif = L.length > 1 ? fin.precio - ini.precio : 0;
  return `<h3 style="margin-top:16px">Precio en la temporada</h3>
  ${L.length ? `<div class="calc">Hoy paga <b>${clp(fin.precio)}</b> el kilo${L.length > 1 ? `<br>Desde el ${fec(ini.fecha).slice(0, 5)}: <b style="color:${dif >= 0 ? 'var(--ok)' : 'var(--bad)'}">${dif >= 0 ? '+' : ''}${clp(dif)}</b> (${dif >= 0 ? '+' : ''}${Math.round(dif / ini.precio * 100)}%)` : ''}</div>${graficoPrecios(L)}
  <div class="card" style="padding:4px 12px;margin-top:8px">${L.slice().reverse().slice(0, 15).map((x, i, A) => { const ant = A[i + 1]; const d = ant ? x.precio - ant.precio : 0;
    return `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)"><span>${fec(x.fecha)}${x.venta ? ` <small class="sub">venta N° ${x.venta}</small>` : ''}</span><span><b>${clp(x.precio)}</b>${d ? ` <small style="color:${d > 0 ? 'var(--ok)' : 'var(--bad)'}">${d > 0 ? '▲' : '▼'} ${clp(Math.abs(d))}</small>` : ''}</span></div>`; }).join('')}</div>`
    : '<p class="sub">Todavía no hay precios anotados.</p>'}
  <button class="btn" style="margin-top:8px" onclick="nuevoPrecio('${e.id}')">Anotar cambio de precio</button>`;
}
function nuevoPrecio(eid) {
  const e = S.compradores.find(x => x.id === eid); if (!e) return;
  hoja(`<h3>Cambio de precio</h3><p class="sub">${esc(e.nombre)}</p>
  <label>Precio por kilo</label><input id="npP" inputmode="decimal" value="${esc(e.precio || '')}">
  <label>Desde qué día</label><input id="npF" type="date" value="${HOY()}">
  <button class="btn p" onclick="guardarNuevoPrecio('${eid}')">Guardar</button><button class="btn" onclick="editComp('${eid}')">Volver</button>`);
}
function guardarNuevoPrecio(eid) {
  const e = S.compradores.find(x => x.id === eid), p = num($('#npP').value), f = $('#npF').value || HOY(); if (!p) return toast('Falta el precio');
  e.precios ||= []; const ya = e.precios.find(x => x.fecha === f); if (ya) ya.precio = p; else e.precios.push({ fecha: f, precio: p });
  if (f >= (histPrecios(e).slice(-1)[0] || { fecha: '' }).fecha) e.precio = p;
  guardar(); toast('Precio anotado'); editComp(eid);
}
const _ec26 = editComp;
editComp = function (cid, luego, pre) {
  _ec26(cid, luego, pre);
  const e = cid && S.compradores.find(x => x.id === cid); if (!e) return;
  $('#sheetIn details')?.insertAdjacentHTML('beforebegin', bloquePrecios(e));
};

render();
