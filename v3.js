'use strict';
// Versión 3: carga del día (varios productores en un viaje) y fotos de respaldo (pesa, fruta, carga).

document.head.insertAdjacentHTML('beforeend', `<style>
.tira{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:8px;margin:8px 0}
.ft{position:relative;aspect-ratio:3/4;border-radius:10px;overflow:hidden;background:var(--card2);cursor:zoom-in}
.ft img{width:100%;height:100%;object-fit:cover}
.ft span{position:absolute;left:0;right:0;bottom:0;background:#000a;color:#fff;font:700 11px system-ui;padding:3px 4px;text-align:center}
.cargaCard{border:2px solid var(--ac)}
.cargaCard .n{font-size:15px;margin:6px 0 4px}
table.res{width:100%;border-collapse:collapse;font-size:14px}
table.res td{padding:7px 4px;border-bottom:1px solid var(--line);vertical-align:top}
table.res td:last-child{text-align:right;white-space:nowrap}
</style>`);

// ---------- Fotos de respaldo (varias por registro) ----------
const TIPOS_COMPRA = [['Pesa', ''], ['Fruta', ''], ['Otra', '']];
const TIPOS_CARGA = [['Carga completa', ''], ['Pesa', ''], ['Otra', '']];
function tiraFotos(tipos) {
  const L = F.fotos || [];
  return `<label>Fotos de respaldo <small>${L.length ? L.length + (L.length === 1 ? ' foto' : ' fotos') : 'la pesa, la fruta, lo que quieras'}</small></label>
  ${L.length ? `<div class="tira">${L.map(f => `<div class="ft" onclick="verFoto('${f.id}',true)"><img data-f="${f.id}" alt="${esc(f.tipo)}"><span>${esc(f.tipo)}</span></div>`).join('')}</div>` : ''}
  <div class="row">${tipos.map(([t, ic]) => `<label class="btn s">${ic} ${t}<input type="file" accept="image/*" capture="environment" hidden onchange="agregarFotos(this.files,'${t}')"></label>`).join('')}</div>
  <label class="btn s" style="margin-top:6px">Elegir de la galería<input type="file" accept="image/*" multiple hidden onchange="agregarFotos(this.files,'Galería')"></label>`;
}
async function agregarFotos(files, tipo) {
  if (!files || !files.length || !F) return;
  for (const f of files) { const d = await comprimir(f, 1400), k = 'f' + id(); await fotoGuardar(k, d); (F.fotos ||= []).push({ id: k, tipo, ts: new Date().toISOString() }); }
  repintarFotos(); toast(files.length > 1 ? files.length + ' fotos guardadas' : 'Foto guardada');
}
function repintarFotos() {
  const b = $('#fotosBox'); if (!b) return;
  b.innerHTML = tiraFotos(b.dataset.t === 'carga' ? TIPOS_CARGA : TIPOS_COMPRA);
  b.querySelectorAll('img[data-f]').forEach(i => fotoLeer(i.dataset.f).then(v => { if (v) i.src = v; }));
}
const _verFoto = verFoto;
verFoto = async function (k, borrable) {
  await _verFoto(k);
  const o = $('#verFoto'); if (!o || !borrable || !F) return;
  o.insertAdjacentHTML('beforeend', `<button class="btn" style="left:12px;right:auto;color:var(--bad)" onclick="if(!confirm('¿Quitar esta foto?'))return;F.fotos=(F.fotos||[]).filter(f=>f.id!=='${k}');this.parentNode.remove();repintarFotos()">Quitar foto</button>`);
};

// ---------- Cargas ----------
const cargas = () => (S.cargas ||= []);
const cargaAbierta = () => cargas().find(k => k.estado === 'abierta');
const comprasDe = k => S.compras.filter(c => c.cargaId === k.id);
const resumenCarga = k => { const C = comprasDe(k); return { C, prods: new Set(C.map(c => c.prodId)).size, cajas: suma(C, c => num(c.bandejas)), bruto: suma(C, c => num(c.bruto)), neto: suma(C, kgNeto), total: suma(C, totalCompra), pagado: suma(C, pagadoCompra) }; };
const txtCarga = r => `${r.prods} ${r.prods === 1 ? 'productor' : 'productores'} · ${r.cajas} cajas · ${kg(r.neto)} netos · ${clp(r.total)}`;

// La compra nueva se suma sola a la carga abierta (o abre una)
const _ec3 = editCompra;
editCompra = function (cid, pidPre, pre) {
  _ec3(cid, pidPre, pre);
  if (!F || !$('#calcC')) return;
  if (F._nuevo || F.cargaId) {
    const k = F.cargaId ? cargas().find(x => x.id === F.cargaId) : cargaAbierta();
    const km = $('#f_km'); if (km) { km.style.display = 'none'; km.previousElementSibling.style.display = 'none'; }
    $('#valeBox').insertAdjacentHTML('beforebegin', `<div class="aviso ok">${k ? `Se suma a la carga del ${fec(k.fecha).slice(0, 5)}: ${txtCarga(resumenCarga(k))}.` : 'Abre la carga de hoy. Sigue con los otros productores y al final la cierras.'} El flete se anota una sola vez en la carga.</div>`);
  }
  $('#valeBox').insertAdjacentHTML('afterend', `<div id="fotosBox" data-t="compra"></div>`);
  repintarFotos();
};
const _gc3 = guardarCompra;
guardarCompra = function () {
  if (!F) return;
  let k = null, nueva = false;
  if (F._nuevo && !F.cargaId) { k = cargaAbierta(); if (!k) { k = { id: 'k' + id(), fecha: F.fecha, estado: 'abierta', km: '', fotos: [], kgEntregar: '', compId: '', nota: '' }; nueva = true; } F.cargaId = k.id; }
  if (F.cargaId) F.km = '';
  const cid = F.id;
  if (nueva) { cargas().push(k); }
  _gc3();
  if (nueva && !S.compras.some(c => c.id === cid)) { S.cargas = cargas().filter(x => x !== k); }
  guardar();
};
listo = function (c) {
  const p = prod(c.prodId), debe = debeCompra(c), k = cargas().find(x => x.id === c.cargaId);
  hoja(`<h3>Recepción N° ${c.folio} guardada</h3><p class="sub">${esc(p.nombre)}${c.nVale ? ' · vale N° ' + esc(c.nVale) : ''}</p>
  <div class="calc">${num(c.bandejas)} cajas · bruto ${kg(num(c.bruto))}<br>Netos: <b>${kg(kgNeto(c))}</b><br>Total: <b>${clp(totalCompra(c))}</b><br>${debe > 1 ? `Queda para el pago de la semana: <b>${clp(debe)}</b>` : 'Pagado completo'}${(c.fotos || []).length || c.fotoVale ? `<br>Fotos guardadas: <b>${(c.fotos || []).length + (c.fotoVale ? 1 : 0)}</b>` : ''}</div>
  ${k ? `<div class="aviso ok">Carga del ${fec(k.fecha).slice(0, 5)}: ${txtCarga(resumenCarga(k))}</div>` : ''}
  ${p.tel ? `<a class="btn wa" href="${wa(p.tel, comprobanteCompra(c))}" target="_blank">Enviar comprobante por WhatsApp</a>` : ''}
  <button class="btn p" onclick="nuevaRecepcion()">Siguiente productor</button>
  ${k && k.estado === 'abierta' ? `<button class="btn" onclick="cerrarCarga('${k.id}')">Terminé: cerrar la carga</button>` : ''}
  <button class="btn" onclick="cerrar()">Listo por ahora</button>`);
};

// Cerrar carga: totales, km, foto de la carga y cuánto se entrega
function cerrarCarga(kid) {
  const k0 = cargas().find(x => x.id === kid); if (!k0) return;
  F = structuredClone(k0); F._carga = true;
  const r = resumenCarga(k0), cerrada = k0.estado === 'cerrada';
  if (F.kgEntregar === '' || F.kgEntregar == null) F.kgEntregar = Math.round(r.neto * 10) / 10;
  const empresas = [['', 'Todavía no sé'], ...S.compradores.map(e => [e.id, e.nombre])];
  hoja(`<h3>${cerrada ? 'Carga del ' + fec(k0.fecha) : 'Cerrar la carga'}</h3><p class="sub">${cerrada ? 'Carga cerrada. Puedes corregir los datos o reabrirla.' : 'Revisa el total del día, anota los km y sácale una foto a la carga completa.'}</p>
  <div class="card" style="padding:6px 12px"><table class="res">
  ${r.C.map(c => `<tr onclick="editCompra('${c.id}')"><td><b>${esc(prod(c.prodId).nombre)}</b><br><span class="sub">N° ${c.folio}${c.nVale ? ' · vale ' + esc(c.nVale) : ''} · ${num(c.bandejas)} cj · bruto ${kg(num(c.bruto))}</span></td><td>${kg(kgNeto(c))}<br><span class="sub">${clp(totalCompra(c))}</span></td></tr>`).join('') || '<tr><td>Sin recepciones todavía.</td><td></td></tr>'}
  <tr><td><b>Total (${r.prods} ${r.prods === 1 ? 'productor' : 'productores'})</b><br><span class="sub">${r.cajas} cajas · bruto ${kg(r.bruto)}</span></td><td><b>${kg(r.neto)}</b><br><b>${clp(r.total)}</b></td></tr>
  <tr><td>Ya pagado a productores</td><td>${clp(r.pagado)}</td></tr>
  </table></div>
  ${inp('km', 'Km del viaje completo, ida y vuelta', { re: 'calcK()', ex: 'incluye ir a dejar a la empresa si vas directo' })}
  ${inp('kgEntregar', 'Kilos que entrego hoy', { re: 'calcK()' })}
  ${sel('compId', 'A qué empresa', empresas)}
  <div class="calc" id="calcK"></div>
  <div id="fotosBox" data-t="carga"></div>
  ${inp('nota', 'Notas del día', { t: 'txt', ph: 'Lluvia, fruta blanda, atrasos...' })}
  <button class="btn p" style="margin-top:18px" onclick="guardarCarga(${cerrada ? 'false' : 'true'})">${cerrada ? 'Guardar cambios' : 'Cerrar la carga'}</button>
  ${cerrada ? `<button class="btn" onclick="guardarCarga(false,true)">Reabrir la carga</button>` : `<button class="btn" onclick="guardarCarga(false)">Guardar sin cerrar</button><button class="btn" onclick="cerrar();nuevaRecepcion()">Me falta otro productor</button>`}
  <button class="btn" onclick="cerrar()">Cancelar</button>`);
  repintarFotos(); calcK();
}
function calcK() {
  const k = cargas().find(x => x.id === F.id), r = resumenCarga(k), fl = flete(F.km), ent = num(F.kgEntregar), dif = r.neto - ent;
  $('#calcK').innerHTML = `Flete del viaje: <b>${clp(fl)}</b>${r.neto ? ` (${clp(fl / r.neto)}/kg)` : ''}<br>Costo de la fruta con flete: <b>${clp(r.total + fl)}</b>${r.neto ? ` (${clp((r.total + fl) / r.neto)}/kg)` : ''}<br>Kilos recibidos: <b>${kg(r.neto)}</b> · entregas: <b>${kg(ent)}</b>${ent ? (Math.abs(dif) < 0.15 ? '<br><span style="color:var(--ok)">✓ Entregas todo lo recibido</span>' : dif > 0 ? `<br>Te quedan <b>${kg(dif)}</b> en bodega` : `<br><span style="color:var(--bad)">Entregas ${kg(-dif)} más de lo que recibiste. Revisa.</span>`) : ''}`;
}
function guardarCarga(cerrarla, reabrir) {
  const k = cargas().find(x => x.id === F.id); if (!k) return;
  const r = resumenCarga(k);
  if (cerrarla && !r.C.length) return toast('La carga no tiene recepciones');
  Object.assign(k, { km: F.km, kgEntregar: F.kgEntregar, compId: F.compId, nota: F.nota, fotos: F.fotos || [], _mod: new Date().toISOString() });
  if (cerrarla) { k.estado = 'cerrada'; k.cerrada = new Date().toISOString(); }
  if (reabrir) { const otra = cargaAbierta(); if (otra && otra.id !== k.id) return toast('Primero cierra la otra carga abierta'); k.estado = 'abierta'; }
  // El flete del viaje se reparte entre las compras según sus kilos netos
  k.fleteMonto = flete(k.km);
  r.C.forEach(c => { c.km = ''; c.fleteMonto = r.neto ? Math.round(k.fleteMonto * kgNeto(c) / r.neto) : 0; });
  anotar(cerrarla ? 'Cerró carga' : reabrir ? 'Reabrió carga' : 'Editó carga', `del ${fec(k.fecha)}: ${txtCarga(r)}${num(k.km) ? ', ' + num(k.km) + ' km' : ''}`);
  guardar();
  if (cerrarla) return cargaLista(k);
  cerrar(); toast(reabrir ? 'Carga reabierta' : 'Carga guardada');
}
function textoCarga(k) {
  const r = resumenCarga(k), e = S.cfg.empresa;
  return [`*Carga del ${fec(k.fecha)}*${e.fantasia || e.razon ? ' · ' + (e.fantasia || e.razon) : ''}`, '', ...r.C.map(c => `• ${prod(c.prodId).nombre}: ${num(c.bandejas)} cajas · ${kg(kgNeto(c))} netos · ${clp(totalCompra(c))}`), '',
    `Total: ${r.prods} productores · ${r.cajas} cajas`, `Kilos brutos: ${kg(r.bruto)}`, `Kilos netos: ${kg(r.neto)}`, `Pagar a productores: ${clp(r.total)}`, `Flete: ${clp(num(k.fleteMonto))}${num(k.km) ? ' (' + num(k.km) + ' km)' : ''}`,
    num(k.kgEntregar) ? `Entrego hoy: ${kg(num(k.kgEntregar))}${k.compId ? ' a ' + comp(k.compId).nombre : ''}` : ''].filter(x => x !== null).join('\n');
}
function cargaLista(k) {
  const r = resumenCarga(k);
  hoja(`<h3>Carga cerrada</h3><p class="sub">${fec(k.fecha)} · ${txtCarga(r)}</p>
  <div class="calc">Kilos netos: <b>${kg(r.neto)}</b><br>Pagar a productores: <b>${clp(r.total)}</b><br>Flete: <b>${clp(num(k.fleteMonto))}</b><br>Entregas hoy: <b>${kg(num(k.kgEntregar))}</b>${k.compId ? ' a ' + esc(comp(k.compId).nombre) : ''}<br>Fotos de la carga: <b>${(k.fotos || []).length}</b></div>
  ${S.compradores.length ? `<button class="btn p" onclick="ventaDeCarga('${k.id}')">Registrar la venta de esta carga</button>` : ''}
  <a class="btn wa" href="https://wa.me/?text=${encodeURIComponent(textoCarga(k))}" target="_blank">Compartir resumen por WhatsApp</a>
  <button class="btn" onclick="cerrar()">Listo</button>`);
}
function ventaDeCarga(kid) {
  const k = cargas().find(x => x.id === kid);
  editVenta(); if (!$('#calcV')) return;
  if (k.compId && S.compradores.some(e => e.id === k.compId)) { const s = $('#sheetIn select'); s.value = k.compId; F.compId = k.compId; cambioEmp(); }
  comprasDe(k).forEach(c => { const cb = [...document.querySelectorAll('#sheetIn .chk input')].find(i => (i.getAttribute('onchange') || '').includes(c.id)); if (cb && !cb.checked) { cb.checked = true; marcarLote(c.id, true); } });
  const ent = num(k.kgEntregar), tot = suma(Object.values(F.lotes || {}), num);
  if (ent && tot && Math.abs(ent - tot) > 0.05) { const f = Math.min(1, ent / tot); Object.keys(F.lotes).forEach(cid => F.lotes[cid] = Math.round(num(F.lotes[cid]) * f * 10) / 10); F.kgEnv = Math.round(suma(Object.values(F.lotes), num) * 10) / 10; $('#f_kgEnv').value = F.kgEnv; }
  F.km = ''; $('#f_km').value = ''; F.cargaId = k.id; calcV();
  $('#calcV').insertAdjacentHTML('beforebegin', `<div class="aviso ok">Fruta de la carga del ${fec(k.fecha).slice(0, 5)}. El flete ya está en la carga; anota km aquí solo si hiciste otro viaje.</div>`);
}

// ---------- Inicio: tarjeta de la carga abierta ----------
const _ini3 = V.inicio;
V.inicio = a => {
  const h = _ini3(a), k = cargaAbierta();
  const btn = '<button class="btn p" onclick="nuevaRecepcion()">Recibir frambuesa</button>';
  if (!k) return h.replace(btn, btn.replace('Recibir frambuesa', 'Nueva recepción') + '<p class="sub" style="margin:-2px 0 6px">Si vas donde varios productores, cada recepción se suma sola a la carga del día.</p>');
  const r = resumenCarga(k), vieja = k.fecha < HOY();
  return h.replace(btn, `<div class="card cargaCard"><b>Carga ${vieja ? 'del ' + fec(k.fecha) + ' sin cerrar' : 'de hoy'}</b><div class="n">${txtCarga(r)}</div>${vieja ? '<div class="sub" style="color:var(--bad)">Ciérrala antes de empezar la de hoy.</div>' : ''}
  <button class="btn p" onclick="nuevaRecepcion()">Siguiente productor</button><button class="btn" onclick="cerrarCarga('${k.id}')">Cerrar la carga</button></div>`);
};

// ---------- Más Cargas ----------
const _mas3 = V.mas;
V.mas = a => { const h = _mas3(a); return a ? h : h.replace('<main>', `<main><div class="item" onclick="ir('mas/cargas')"><div><div class="t">Cargas del día</div><div class="d">Cada viaje con sus productores, kilos, flete y fotos.</div></div><div class="m">›</div></div>`); };
V.m_cargas = () => head('Cargas del día', 'Cada viaje a buscar fruta, con todo lo que recibiste y entregaste.') + `<main>${volver}
  ${[...cargas()].sort((a, b) => b.fecha.localeCompare(a.fecha)).map(k => { const r = resumenCarga(k); return `<div class="item" onclick="cerrarCarga('${k.id}')"><div><div class="t">${fec(k.fecha)} ${k.estado === 'abierta' ? '<span class="tag bad">Abierta</span>' : ''}</div><div class="d">${txtCarga(r)}${(k.fotos || []).length ? ' · ' + k.fotos.length : ''}</div></div><div class="m">${kg(r.neto)}<br><span class="sub">flete ${clp(num(k.fleteMonto))}</span></div></div>`; }).join('') || '<p class="empty">Todavía no hay cargas. Se crean solas al registrar una recepción.</p>'}</main>`;

// Fletes: mostrar también los de las cargas
const _fl3 = V.m_flete;
V.m_flete = () => { const k = cargas().filter(x => num(x.km)); return k.length ? _fl3().replace('</main>', `<h3 style="margin:18px 0 6px">Cargas</h3>${k.sort((a, b) => b.fecha.localeCompare(a.fecha)).map(x => `<div class="item" onclick="cerrarCarga('${x.id}')"><div><div class="t">Carga del ${fec(x.fecha)}</div><div class="d">${num(x.km)} km</div></div><div class="m">${clp(num(x.fleteMonto))}</div></div>`).join('')}</main>`) : _fl3(); };
