'use strict';
// v5: cajas que debo devolver, empresas con las que vendo (orgánico / convencional), facturas con foto e IA, ganancia clara con IVA.

// ---------- Empresas con las que vendo ----------
// Se anotan desde la app (Más Mi empresa). No van datos personales en el código publicado.
S.cfg.emisores ||= [];
const LINEAS = ['Convencional', 'Orgánico'];
const emisor = eid => S.cfg.emisores.find(e => e.id === eid) || { nombre: 'Sin empresa', rut: '', linea: '' };
const rutL = r => String(r || '').replace(/[^0-9kK]/g, '').toUpperCase();

const _emp5 = V.m_empresa;
V.m_empresa = () => _emp5().replace(/<\/main>\s*$/, `<h2 style="margin-left:4px">Empresas con las que vendo</h2>
  <p class="sub">A nombre de quién sale la guía o la factura. Cada venta y cada factura de gasto dice de qué empresa es.</p>
  ${S.cfg.emisores.map(e => `<div class="item" onclick="editEmisor('${e.id}')"><div><div class="t">${esc(e.nombre)}</div><div class="d">RUT ${esc(e.rut || '—')} · ${esc(e.linea)}</div></div></div>`).join('')}
  <button class="btn" onclick="editEmisor()">Agregar empresa</button></main>`);
function editEmisor(eid) {
  const e = eid ? S.cfg.emisores.find(x => x.id === eid) : null;
  F = e ? structuredClone(e) : { id: 'em' + id(), nombre: '', rut: '', linea: LINEAS[0], giro: '' };
  hoja(`<h3>${e ? 'Editar empresa' : 'Nueva empresa'}</h3><p class="sub">Empresa a nombre de la que vendes o compras con factura.</p>
  ${inp('nombre', 'Nombre o razón social', { t: 'txt' })}${inp('rut', 'RUT', { t: 'txt' })}${inp('giro', 'Giro', { t: 'txt' })}${seg('linea', 'Qué fruta vende', LINEAS)}
  <button class="btn p" onclick="if(!F.nombre.trim())return toast('Falta el nombre');const L=S.cfg.emisores,i=L.findIndex(x=>x.id===F.id);i<0?L.push(F):L[i]=F;anotar('editó','Empresa '+F.nombre);guardar();cerrar();render();toast('Guardado')">Guardar</button>
  ${e ? `<button class="btn" style="color:var(--bad)" onclick="if(S.ventas.some(v=>v.emisorId==='${e.id}')||S.gastos.some(g=>g.emisorId==='${e.id}'))return toast('Tiene ventas o gastos: no se puede borrar');if(!confirm('¿Borrar esta empresa?'))return;S.cfg.emisores=S.cfg.emisores.filter(x=>x.id!=='${e.id}');guardar();cerrar();render()">Borrar</button>` : ''}
  <button class="btn" onclick="cerrar()">Cancelar</button>`);
}

// Compra: convencional u orgánica
const _ec5 = editCompra;
editCompra = function (cid, pidPre, pre) {
  _ec5(cid, pidPre, pre); if (!F || !$('#f_bruto')) return;
  F.linea ||= prod(F.prodId).linea || LINEAS[0];
  const b = $('#cxtBox'); if (b) b.insertAdjacentHTML('beforebegin', seg('linea', 'Fruta', LINEAS));
  avisoCajasDebo();
};
// Venta: a nombre de qué empresa y qué línea
const _ev5 = editVenta;
editVenta = function (vid) {
  _ev5(vid); if (!F || !$('#f_kgEnv')) return;
  if (!F.linea) { const l = Object.keys(F.lotes || {}).map(k => (S.compras.find(c => c.id === k) || {}).linea).find(Boolean); F.linea = l || LINEAS[0]; }
  F.emisorId ||= (S.cfg.emisores.find(e => e.linea === F.linea) || S.cfg.emisores[0] || {}).id || '';
  const b = $('#cxtBox'); if (b) b.insertAdjacentHTML('beforebegin', `${seg('linea', 'Fruta', LINEAS, 'elegirEmisor()')}<div id="emBox">${S.cfg.emisores.length ? sel('emisorId', 'Vendo a nombre de', S.cfg.emisores.map(e => [e.id, e.nombre + ' · ' + e.linea])) : `<p class="sub">Para elegir a nombre de qué empresa vendes, agrégala en Más Mi empresa.</p>`}</div>`);
};
function elegirEmisor() { const e = S.cfg.emisores.find(x => x.linea === F.linea); if (e) { F.emisorId = e.id; $('#emBox').innerHTML = sel('emisorId', 'Vendo a nombre de', S.cfg.emisores.map(e => [e.id, e.nombre + ' · ' + e.linea])); } }

// ---------- Cajas que le debo al productor ----------
function avisoCajasDebo() {
  const q = 'p:' + F.prodId, o0 = S.compras.find(c => c.id === F.id);
  const debo = ['Cajas'].map(t => [t, -(saldoTipo(q, t) - efC(o0 && o0.prodId === F.prodId ? o0 : null, t))]).filter(x => x[1] > 0);
  const box = $('#deboBox'); if (box) box.remove();
  if (!debo.length) return;
  $('#cxtBox').insertAdjacentHTML('beforebegin', `<div class="aviso bad" id="deboBox">Le debes cajas a <b>${esc(prod(F.prodId).nombre)}</b>: ${debo.map(([t, n]) => dot(t) + `<b>${n}</b> ${pl(t)}`).join(' · ')}<br>Devuélvelas hoy o déjale más para la próxima.
  <div class="row" style="margin-top:8px">${debo.map(([t, n]) => `<button type="button" class="btn s" onclick="devolverCajas('${F.tipoDej || S.cfg.tiposCaja[S.cfg.tiposCaja.length - 1]}',${n})">Le dejo ${n} cajas</button>`).join('')}</div></div>`);
}
function devolverCajas(t, n) {
  F.tipoDej = t; F.bDejadas = num(F.bDejadas) + n; $('#f_bDejadas').value = F.bDejadas;
  document.querySelectorAll('#sheetIn .seg button').forEach(b => { if (b.parentNode.previousElementSibling?.textContent.startsWith('Color de las que le dejé')) b.classList.toggle('on', b.textContent === t); });
  calcC(); toast('Anotado: le dejas ' + n + ' ' + pl(t));
}
const _cp5 = cambioProd;
cambioProd = function () { _cp5(); if (F) avisoCajasDebo(); };

// Alertas de Inicio: cajas por devolver a cada productor
const _al5 = alertas;
alertas = function () {
  const a = _al5().filter(x => !/cajas de .* por devolver/.test(x[1]));
  [...S.productores.map(p => 'p:' + p.id), ...S.compradores.map(e => 'e:' + e.id)].forEach(q => {
    const d = coloresDe(q).map(t => [t, -saldoTipo(q, t)]).filter(x => x[1] > 0);
    if (d.length) a.push(['', `Le debes a <b>${esc(nomQ(q))}</b>: ${d.map(([t, n]) => n + ' ' + pl(t)).join(' y ')}.`]);
  });
  return a;
};
// Liquidación semanal: cajas al día
const _tl5 = textoLiquidacion;
textoLiquidacion = function (pid, ini) {
  const q = 'p:' + pid, s = ['Cajas'].map(t => [t, saldoTipo(q, t)]).filter(x => x[1]);
  return _tl5(pid, ini) + '\n\nCajas: ' + (s.length ? s.map(([t, n]) => n > 0 ? `tienes ${n} ${pl(t)} mías` : `te debo ${-n} ${pl(t)}`).join(' · ') : 'al día');
};

// ---------- Gastos con factura (combustible y otros) ----------
const _eg5 = editGasto;
editGasto = function (gid) {
  _eg5(gid); if (!F) return;
  F.conFactura ??= false; F.emisorId ||= (S.cfg.emisores[0] || {}).id || '';
  const m = $('#f_monto'); if (m) m.previousElementSibling.textContent = 'Monto total con IVA';
  const d = $('#f_nota');
  d.insertAdjacentHTML('afterend', `<label>Documento</label><div class="seg"><button type="button" class="${F.conFactura ? '' : 'on'}" onclick="F.conFactura=false;editGastoRepintar()">Boleta / sin documento</button><button type="button" class="${F.conFactura ? 'on' : ''}" onclick="F.conFactura=true;editGastoRepintar()">Factura</button></div>
  <div id="facBox">${facHTML()}</div>
  <label class="btn" style="margin-top:12px">Foto de la boleta o factura<input type="file" accept="image/*" capture="environment" hidden onchange="leerFactura(this.files[0])"></label>
  <div id="fotosBox" data-t="gasto"></div>`);
  repintarFotos();
};
const TIPOS_GASTO = [['Factura', ''], ['Boleta', ''], ['Otra', '']];
const _rf5 = repintarFotos;
repintarFotos = function () { const b = $('#fotosBox'); if (!b || b.dataset.t !== 'gasto') return _rf5(); b.innerHTML = tiraFotos(TIPOS_GASTO); b.querySelectorAll('img[data-f]').forEach(i => fotoLeer(i.dataset.f).then(v => { if (v) i.src = v; })); };
function facHTML() {
  return F.conFactura ? `${sel('emisorId', 'Factura a nombre de', S.cfg.emisores.map(e => [e.id, e.nombre + ' · RUT ' + e.rut]))}
  <div class="row"><div>${inp('nFactura', 'N° factura', { t: 'txt' })}</div><div>${inp('iva', 'IVA de la factura', { ph: '19% del neto' })}</div></div>
  ${inp('proveedor', 'Proveedor', { t: 'txt' })}${F.cat === 'Combustible' ? inp('litros', 'Litros cargados') : ''}
  <small>El IVA de esta factura se descuenta del IVA que cobras al vender (crédito fiscal).</small>` : (F.cat === 'Combustible' ? inp('litros', 'Litros cargados') : '');
}
function editGastoRepintar() { $('#facBox').innerHTML = facHTML(); document.querySelectorAll('#sheetIn .seg').forEach(s => { if (s.previousElementSibling?.textContent === 'Documento') s.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', !!i === !!F.conFactura)); }); }
async function leerFactura(file) {
  if (!file || !F) return;
  const d = await comprimir(file, 1600), k = 'f' + id(); await fotoGuardar(k, d); (F.fotos ||= []).push({ id: k, tipo: 'Factura', ts: new Date().toISOString() }); repintarFotos();
  toast('Leyendo el documento...');
  try {
    const t = await llamarGemini([{ text: `La foto es una boleta o factura chilena (SII). Lee SOLO lo que se ve. Devuelve JSON: tipo ("factura"|"boleta"), n_documento, fecha (YYYY-MM-DD), proveedor (razón social del emisor), rut_proveedor, rut_receptor (RUT del cliente, solo en factura), neto, iva, total (números en pesos chilenos sin puntos), litros (número, si es combustible), es_combustible (true/false), detalle (máx 8 palabras). null si no aparece.` }, { inline_data: { mime_type: 'image/jpeg', data: d.split(',')[1] } }]);
    const r = JSON.parse(t.replace(/^```json\s*|```$/g, '') || '{}'), set = (k, v) => { if (v != null && v !== '') { F[k] = v; const i = $('#f_' + k); if (i) i.value = v; } };
    if (r.fecha) set('fecha', r.fecha); if (num(r.total)) set('monto', num(r.total)); if (r.detalle && !F.nota) set('nota', r.detalle);
    if (r.es_combustible) F.cat = 'Combustible';
    if (r.tipo === 'factura') { F.conFactura = true; F.nFactura = r.n_documento || ''; F.iva = num(r.iva) || Math.round(num(r.total) - num(r.total) / 1.19); F.proveedor = r.proveedor || ''; const e = S.cfg.emisores.find(x => rutL(x.rut) === rutL(r.rut_receptor)); if (e) F.emisorId = e.id; }
    if (num(r.litros)) F.litros = num(r.litros);
    document.querySelectorAll('#sheetIn .seg').forEach(s => { if (s.previousElementSibling?.textContent === 'Tipo de gasto') s.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.textContent === F.cat)); });
    editGastoRepintar(); toast('Listo. Revisa los datos y guarda.');
  } catch (e) { toast(e.message === 'sin_clave' ? 'Foto guardada. Escribe los datos.' : msgError(e)); }
}
const esComb = g => /combust|bencin|petr|diésel|diesel/i.test(g.cat || '');

// La ganancia usa el flete por km (combustible + desgaste). El combustible cargado no se resta dos veces.
resumen = (function (orig) {
  return function (f) {
    const r = orig(f), G = S.gastos.filter(f);
    const comb = suma(G.filter(esComb), g => num(g.monto));
    r.gas -= comb; r.gan += comb; r.combReal = comb; return r;
  };
})(resumen);

// ---------- ¿Cuánto gané? ----------
function periodoF(p) {
  const h = HOY();
  if (p === 'semana') { const i = lunes(h), fin = masDias(i, 6); return [x => x.fecha >= i && x.fecha <= fin, `Semana del ${fec(i)} al ${fec(fin)}`]; }
  if (p === 'pasada') { const i = masDias(lunes(h), -7), fin = masDias(i, 6); return [x => x.fecha >= i && x.fecha <= fin, `Semana del ${fec(i)} al ${fec(fin)}`]; }
  if (p === 'mes') { const m = sub.gmes || h.slice(0, 7); return [x => delMes(x, m), 'Mes ' + m.split('-').reverse().join('-')]; }
  return [enTemporada, 'Temporada desde el ' + fec(S.cfg.temporadaDesde)];
}
V.m_ganancia = () => {
  const p = sub.gan || 'semana', [f, titulo] = periodoF(p), r = resumen(f);
  // Ganancia real: lo vendido menos lo que costó ESA fruta (con su flete de compra), fletes de venta y gastos
  const costoKgC = c => kgNeto(c) ? (totalCompra(c) + fleteDe(c)) / kgNeto(c) : 0;
  const costoVend = suma(S.ventas.filter(f), v => suma(Object.entries(v.lotes || {}), ([cid, k]) => { const c = S.compras.find(x => x.id === cid); return c ? costoKgC(c) * num(k) : 0; }));
  const flV = suma(S.ventas.filter(f), fleteDe) + suma(S.viajes.filter(f), fleteDe);
  const sinV = S.compras.filter(c => kgQueda(c) > 0.05), kgSin = suma(sinV, kgQueda), $sin = suma(sinV, c => costoKgC(c) * kgQueda(c));
  r.gan = r.$V - costoVend - flV - r.gas;
  const Vv = S.ventas.filter(f), G = S.gastos.filter(f), C = S.compras.filter(f);
  const ivaD = suma(Vv, ivaVenta), ivaC = suma(G.filter(g => g.conFactura), g => num(g.iva));
  const porLinea = LINEAS.map(l => { const vs = Vv.filter(v => (v.linea || LINEAS[0]) === l); return [l, suma(vs, totalVenta), suma(vs, kgRecibidos)]; }).filter(x => x[1]);
  const debo = suma(S.compras, c => Math.max(0, debeCompra(c))), meDeben = suma(S.ventas, v => Math.max(0, debeVenta(v)));
  const fila = (t, v, neg, b) => `<tr><td>${b ? '<b>' + t + '</b>' : t}</td><td style="text-align:right${b ? ';font-size:20px' : ''}">${b ? '<b>' : ''}${neg ? '−' : ''}${clp(Math.abs(v))}${b ? '</b>' : ''}</td></tr>`;
  return head('¿Cuánto gané?', 'Todo lo que entró y salió, en simple.') + `<main>${volver}
  ${tabs('gan', [['semana', 'Semana'], ['mes', 'Mes'], ['temp', 'Temporada']])}
  ${p === 'mes' ? `<input type="month" value="${sub.gmes || HOY().slice(0, 7)}" onchange="sub.gmes=this.value;render()">` : ''}
  <p class="sub">${titulo}</p>
  <div class="card" style="text-align:center"><span class="sub">Ganancia</span><br><b style="font-size:38px;color:${r.gan >= 0 ? 'var(--ok)' : 'var(--bad)'}">${clp(r.gan)}</b><br><span class="sub">${r.kgV ? clp(r.gan / r.kgV) + ' por kilo vendido' : 'Sin ventas en este período'}</span></div>
  <div class="card"><table class="res">
  ${fila('Vendido a las plantas, sin IVA', r.$V)}
  ${porLinea.map(([l, $, k]) => `<tr><td class="sub">&nbsp;&nbsp;${l}: ${kg(k)}</td><td class="sub" style="text-align:right">${clp($)}</td></tr>`).join('')}
  ${fila('Lo que te costó esa fruta', costoVend, 1)}${fila('Fletes de entrega y otros viajes', flV, 1)}${fila('Otros gastos', r.gas, 1)}
  ${fila('Ganancia', r.gan, 0, 1)}</table>
  ${r.combReal ? `<p class="sub" style="margin:8px 0 0">Combustible que cargaste: ${clp(r.combReal)}. No se resta otra vez: ya está dentro de los fletes (km × costo por km).</p>${r.fl < r.combReal * 0.7 ? `<div class="aviso bad">Cargaste ${clp(r.combReal)} de combustible, pero tus viajes anotados suman solo ${clp(r.fl)} de flete. Anota los km de tus viajes o la ganancia sale más alta de lo real.</div>` : ''}` : ''}</div>
  <div class="card"><b>Kilos</b><table class="res"><tr><td>Kilos netos comprados</td><td style="text-align:right">${kg(r.kgC)}</td></tr><tr><td>Pesados por la planta</td><td style="text-align:right">${kg(r.kgV)}</td></tr><tr><td>Perdidos en la entrega</td><td style="text-align:right">${kg(r.merma)}</td></tr>
  <tr><td>Compraste a</td><td style="text-align:right">${clp(r.pCompra)}/kg</td></tr><tr><td>Vendiste a</td><td style="text-align:right">${clp(r.pVenta)}/kg</td></tr></table></div>
  <div class="card"><b>IVA</b> <small>aproximado, confírmalo con tu contador</small><table class="res">
  <tr><td>IVA que cobraste en facturas de venta</td><td style="text-align:right">${clp(ivaD)}</td></tr><tr><td>IVA de tus facturas</td><td style="text-align:right">−${clp(ivaC)}</td></tr>
  <tr><td><b>IVA a pagar al SII</b></td><td style="text-align:right"><b>${clp(Math.max(0, ivaD - ivaC))}</b></td></tr></table>
  ${S.cfg.emisores.map(e => { const d = suma(Vv.filter(v => v.emisorId === e.id), ivaVenta), c = suma(G.filter(g => g.conFactura && g.emisorId === e.id), g => num(g.iva)); return d || c ? `<p class="sub" style="margin:6px 0 0">${esc(e.nombre)}: cobrado ${clp(d)} · facturas ${clp(c)} · a pagar ${clp(Math.max(0, d - c))}</p>` : ''; }).join('')}</div>
  ${kgSin ? `<div class="card"><b>Fruta sin vender</b><br>${kg(kgSin)} que te costaron ${clp($sin)}. Se cuenta como ganancia cuando la vendas.</div>` : ''}
  <div class="card"><b>Plata pendiente</b><table class="res"><tr><td>Te deben las empresas</td><td style="text-align:right;color:var(--ok)">${clp(meDeben)}</td></tr><tr><td>Debes a productores</td><td style="text-align:right;color:var(--warn)">${clp(debo)}</td></tr></table></div>
  <p class="sub">${C.length} compras · ${Vv.length} ventas · ${G.length} gastos en este período.</p></main>`;
};
const _vmas5 = V.mas;
V.mas = a => a ? _vmas5(a) : _vmas5(a).replace('<main>', `<main><div class="item" onclick="ir('mas/ganancia')"><div><div class="t">¿Cuánto gané?</div><div class="d">Semana, mes y temporada, con IVA</div></div></div>`);
const _ini5 = V.inicio;
V.inicio = a => { const h = _ini5(a); return a ? h : h.replace(/(<button[^>]*onclick="editGasto\(\)"[^>]*>)[^<]*(<\/button>)/, '$1Anotar gasto o factura$2').replace('</main>', `<button class="btn" onclick="ir('mas/ganancia')">¿Cuánto gané esta semana?</button></main>`); };

render();
