'use strict';
// v47: la guía de la planta se lee mejor. Acepta las 3 hojas juntas (guía de pesaje, anexo y guía de despacho),
// lee cada foto, junta los datos y muestra un resumen ordenado con lo que pesó la planta vs lo que decía tu guía.

const PROMPT_GUIA = `Eres asistente de un comprador de frambuesas en Chile que vende a plantas (ej. Vitafoods). La foto es UNA hoja de la entrega. Puede ser:
- "pesaje": GUIA PESAJE / COPIA GUIA DE PESAJE Y MOVIMIENTO DE ENVASES de la planta. Trae número de guía de pesaje arriba (ej. 5000651458), N° guía productor, lote logístico, materia prima con kilos recibidos y movimiento de envases (bandejas).
- "anexo": ANEXO RECEPCIÓN DE MATERIA PRIMA de la planta. Trae N° guía despacho, kilos netos, lote y bandejas.
- "despacho": GUIA DE DESPACHO ELECTRONICA (SII) emitida por el productor a la planta. Trae N° de guía, descripción con variedad, bandejas y K BRUTOS, cantidad en kilos, precio, monto neto, IVA y total.
- "analisis": informe de calidad de la fruta.
Lee SOLO lo que se ve, no inventes. En las hojas de la planta "61,560" en kilos es 61.56 kg (una entrega pesa entre 5 y 3000 kg). En la guía SII "55,8" es 55.8 y "$161.820" es 161820.
Devuelve JSON: tipo_doc, n_guia_pesaje, n_guia_despacho (el N° de guía del productor, ej. 107), n_factura, fecha (YYYY-MM-DD),
kilos_planta (kilos netos que recibió la planta, SOLO de pesaje o anexo), kilos_guia (kilos de la guía de despacho SII), kilos_brutos (K BRUTOS),
bandejas (número), color_bandeja ("azul"|"verde"|""), variedad (ej. "Heritage"), tipo_fruta ("convencional"|"orgánica"|""),
lote, precio_kg, neto, iva, total, descuento_pct, analisis_pct, kilos_block, precio_block, pallets, planta (nombre de la empresa que recibe).
Usa null si no aparece.`;

const kg2 = n => (Math.round(n * 100) / 100).toLocaleString('es-CL', { maximumFractionDigits: 2 }) + ' kg';
const nv = v => (v == null || v === '' ? null : v);
async function leerUnaHoja(d) {
  const t = await llamarGemini([{ text: PROMPT_GUIA }, { inline_data: { mime_type: 'image/jpeg', data: d.split(',')[1] } }]);
  return JSON.parse(String(t).replace(/^```json\s*|```$/g, '') || '{}');
}
function juntarHojas(rs) {
  const o = { tipos: [] };
  rs.forEach(r => {
    if (r.tipo_doc) o.tipos.push(r.tipo_doc);
    for (const [k, v] of Object.entries(r)) { if (k === 'tipo_doc' || nv(v) == null) continue; if (o[k] == null) o[k] = v; }
    // los kilos de la planta mandan desde la guía de pesaje
    if (r.tipo_doc === 'pesaje' && nv(r.kilos_planta) != null) o.kilos_planta = r.kilos_planta;
    if (r.tipo_doc === 'despacho') ['kilos_guia', 'kilos_brutos', 'precio_kg', 'neto', 'iva', 'total'].forEach(k => { if (nv(r[k]) != null) o[k] = r[k]; });
  });
  // variedad: la más completa (Heritage y no HERI); lote sin ceros adelante; fecha: la de este año si una hoja se leyó mal
  const vs = rs.map(r => r.variedad).filter(Boolean).sort((x, y) => String(y).length - String(x).length); if (vs[0]) o.variedad = String(vs[0]).replace(/^\w/, c => c.toUpperCase());
  if (o.lote != null) o.lote = String(o.lote).replace(/^0+(?=\d)/, '');
  const año = new Date().getFullYear(), fs = rs.map(r => r.fecha).filter(f => /^\d{4}-\d\d-\d\d$/.test(f || ''));
  const buena = fs.find(f => Math.abs(+f.slice(0, 4) - año) <= 1); o.fecha = buena || (fs[0] ? año + fs[0].slice(4) : null);
  return o;
}
function ponerGuia(r) {
  const set = (k, v, pisar) => { if (nv(v) == null) return; if (!pisar && (num(F[k]) || (F[k] && typeof F[k] === 'string'))) return; F[k] = v; const i = $('#f_' + k); if (i) i.value = v; };
  set('guiaPesaje', r.n_guia_pesaje, true); set('guia', r.n_guia_despacho, true); set('lotePlanta', r.lote, true); set('nFactura', r.n_factura);
  set('kgRec', r.kilos_planta, true); set('kgEnv', r.kilos_guia); set('kBrutos', r.kilos_brutos, true); set('precio', r.precio_kg);
  set('desc', r.descuento_pct); set('analisis', r.analisis_pct); set('kgJugo', r.kilos_block); set('precioJugo', r.precio_block); set('pallets', r.pallets);
  if (r.fecha) { F.fecha = r.fecha; const f = $('#f_fecha'); if (f) f.value = r.fecha; }
  if (num(r.iva)) F.iva = true;
  // lo que se cobra sale de tu guía de despacho (la factura), no del peso de la planta
  if (num(r.neto)) { F.netoFact = num(r.neto); F.ivaFact = num(r.iva) || ''; F.kgFact = num(r.kilos_guia) || ''; const i = $('#f_netoFact'); if (i) i.value = F.netoFact; }
  if (r.variedad) F.variedad = r.variedad;
  if (num(r.bandejas) && !num(F.cajas)) {
    const t2 = S.cfg.tiposCaja.find(x => x.toLowerCase() === String(r.color_bandeja || '').toLowerCase()) || S.cfg.tiposCaja[0];
    F.cxt = { [t2]: num(r.bandejas) }; F.cajas = num(r.bandejas); const c = $('#f_cajas'); if (c) c.value = F.cajas; typeof repintarCxt === 'function' && repintarCxt('cajas');
  }
  F.leidoGuia = { ...r, ts: new Date().toISOString() };
  F.guiaPend = false; typeof abrirGuia === 'function' && abrirGuia(true);
  calcV(); pintarResumenGuia();
}
function pintarResumenGuia() {
  const r = F && F.leidoGuia; let box = $('#resGuia'); if (!r) { box && box.remove(); return; }
  if (!box) { const ref = $('#calcV'); if (!ref) return; ref.insertAdjacentHTML('beforebegin', '<div id="resGuia" class="calc" style="margin-top:12px"></div>'); box = $('#resGuia'); }
  const L = [], fila = (a, b) => b != null && b !== '' && L.push(`<div style="display:flex;justify-content:space-between;gap:10px;padding:3px 0"><span class="sub" style="margin:0">${a}</span><b>${b}</b></div>`);
  fila('Fecha', r.fecha ? r.fecha.split('-').reverse().join('-') : null);
  fila('Planta', r.planta);
  fila('Guía de despacho N°', r.n_guia_despacho); fila('Guía de pesaje N°', r.n_guia_pesaje); fila('Lote de la planta', r.lote);
  fila('Fruta', [r.tipo_fruta, r.variedad].filter(Boolean).join(' · ') || null);
  fila('Bandejas', num(r.bandejas) ? `${num(r.bandejas)}${r.color_bandeja ? ' ' + String(r.color_bandeja).toLowerCase().replace(/l$/, 'le') + 's' : ''}` : null);
  fila('Kilos brutos (tu guía)', num(r.kilos_brutos) ? kg2(num(r.kilos_brutos)) : null);
  fila('Kilos netos (tu guía)', num(r.kilos_guia) ? kg2(num(r.kilos_guia)) : null);
  fila('Kilos que pesó la planta', num(r.kilos_planta) ? kg2(num(r.kilos_planta)) : null);
  let dif = '';
  if (num(r.kilos_planta) && num(r.kilos_guia)) { const d = num(r.kilos_planta) - num(r.kilos_guia); dif = `<div style="margin-top:6px">${d >= 0 ? 'La planta pesó' : 'Ojo: la planta pesó'} <b>${kg2(Math.abs(d))} ${d >= 0 ? 'más' : 'menos'}</b> que tu guía.</div>`; }
  fila('Precio por kilo', num(r.precio_kg) ? clp(num(r.precio_kg)) : null);
  fila('Neto', num(r.neto) ? clp(num(r.neto)) : null); fila('IVA', num(r.iva) ? clp(num(r.iva)) : null); fila('Total', num(r.total) ? clp(num(r.total)) : null);
  box.innerHTML = `<b>Lo que leyó la IA</b>${r.tipos && r.tipos.length ? `<div class="sub" style="margin:2px 0 6px">De ${r.tipos.length} hoja${r.tipos.length > 1 ? 's' : ''}: ${[...new Set(r.tipos)].join(', ')}</div>` : ''}${L.join('')}${dif}<div class="sub" style="margin-top:6px">Revisa que coincida con el papel antes de guardar.</div>`;
}

async function leerHojas(datos) {
  const rs = [];
  for (let i = 0; i < datos.length; i++) {
    toast(datos.length > 1 ? `Leyendo hoja ${i + 1} de ${datos.length}...` : 'Leyendo la guía...');
    try { rs.push(await leerUnaHoja(datos[i])); } catch (e) { if (e.message === 'sin_clave') return toast('Fotos guardadas. Falta la IA para leerlas.'); toast(msgError(e)); }
  }
  if (!rs.length) return;
  ponerGuia(juntarHojas(rs)); toast('Guía leída. Revisa el resumen.');
}
leerGuiaDe = d => leerHojas([d]);
leerGuia = async function (file, mas) {
  const files = [file, ...(mas || [])].filter(Boolean); if (!files.length || !F) return;
  const ds = [];
  for (const f of files) { const d = await comprimir(f, 1800), k = 'f' + id(); await fotoGuardar(k, d); (F.fotos ||= []).push({ id: k, tipo: 'Guía', ts: new Date().toISOString() }); ds.push(d); }
  repintarFotos(); return leerHojas(ds);
};

// el botón "Leer guía con IA" acepta varias fotos a la vez y lo dice
const _ev47 = editVenta;
editVenta = function () {
  const r = _ev47.apply(this, arguments);
  document.querySelectorAll('#sheetIn input[type=file][onchange^="leerGuia"]').forEach(i => {
    i.multiple = true; i.setAttribute('onchange', 'leerGuia(this.files[0],[...this.files].slice(1))');
    const l = i.closest('label'); if (l && l.firstChild && l.firstChild.nodeType === 3) l.firstChild.textContent = 'Leer guía con IA (puedes elegir las 3 hojas)';
  });
  // Neto de la guía de despacho: si está, es lo que se cobra
  if (F && $('#calcV') && !$('#f_netoFact')) {
    const ref = $('#f_guia'), html = `<label>Neto de tu guía de despacho <small>lo que cobras, sin IVA</small></label><input id="f_netoFact" inputmode="numeric" placeholder="Se llena con la foto de la guía" value="${esc(F.netoFact ?? '')}" oninput="F.netoFact=this.value.replace(/\\D/g,'');F.ivaFact='';calcV()">`;
    if (ref) ref.insertAdjacentHTML('afterend', html); else $('#calcV').insertAdjacentHTML('beforebegin', html);
  }
  if (F && F.leidoGuia) pintarResumenGuia();
  return r;
};
