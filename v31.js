'use strict';
// v31: venta más simple: datos de la guía los llena la IA con la foto, análisis de la fruta, km desde la carga.

TIPOS_VENTA.forEach(t => { if (t[0] === 'Análisis') t[0] = 'Análisis de la fruta'; });
const CAMPOS_GUIA = ['Kilos que pesó la empresa', 'Descuento %', 'N° de tu guía de despacho', 'N° de factura', 'N° guía de pesaje', 'Lote de la planta', 'Kilos brutos de tu guía', 'Pallets entregados'];

async function leerGuiaDe(d) {
  toast('Leyendo la guía...');
  try {
    const t = await llamarGemini([{ text: `Eres asistente de un comprador de frambuesas en Chile. La foto es un documento de una planta de fruta: guía de pesaje, anexo o informe de recepción, análisis de calidad o guía de despacho electrónica (SII). Lee SOLO lo que se ve. En Chile la coma es decimal y el punto separa miles, pero en guías de pesaje "48,480 kg" suele ser 48.48 kg: decide por el contexto (una entrega chica pesa entre 10 y 3000 kg). Devuelve JSON con: tipo_doc ("pesaje"|"anexo"|"despacho"|"analisis"|"otro"), n_guia_despacho, n_guia_pesaje, n_factura, fecha (YYYY-MM-DD), kilos_netos (los que recibió o pagó la planta), kilos_brutos, descuento_pct (castigo o descuento en %), analisis_pct (nota o porcentaje de calidad de la fruta, ej. 82), kilos_block (kilos pagados como block o jugo), precio_block, bandejas, color_bandeja ("verde"|"azul"|""), pallets, lote, precio_kg, neto, iva, total. Usa null si no aparece.` }, { inline_data: { mime_type: 'image/jpeg', data: d.split(',')[1] } }]);
    const r = JSON.parse(t.replace(/^```json\s*|```$/g, '') || '{}'), set = (k, v) => { if (v != null && v !== '' && !num(F[k]) && !F[k]) { F[k] = v; const i = $('#f_' + k); if (i) i.value = v; } };
    if (r.tipo_doc === 'despacho') { set('guia', r.n_guia_despacho); set('kgEnv', r.kilos_netos); set('kBrutos', r.kilos_brutos); set('precio', r.precio_kg); if (r.iva) F.iva = true; }
    else { set('guiaPesaje', r.n_guia_pesaje); set('guia', r.n_guia_despacho); set('kgRec', r.kilos_netos); set('lotePlanta', r.lote); }
    set('nFactura', r.n_factura); set('desc', r.descuento_pct); set('analisis', r.analisis_pct); set('kgJugo', r.kilos_block); set('precioJugo', r.precio_block); set('pallets', r.pallets);
    F.guiaPend = false; abrirGuia(true); calcV(); toast('Guía leída. Revisa los datos.');
  } catch (e) { toast(e.message === 'sin_clave' ? 'Foto guardada. Agrega tu clave de Gemini para que la guía se lea sola.' : msgError(e)); }
}
leerGuia = async function (file) {
  if (!file || !F) return;
  const d = await comprimir(file, 1600), k = 'f' + id(); await fotoGuardar(k, d); (F.fotos ||= []).push({ id: k, tipo: 'Guía', ts: new Date().toISOString() }); repintarFotos();
  return leerGuiaDe(d);
};
// Foto de la guía o del análisis desde los botones: también se lee sola
const _af31 = agregarFotos;
agregarFotos = async function (files, tipo) {
  await _af31(files, tipo);
  if ($('#fotosBox')?.dataset.t === 'venta' && /^(Guía|Análisis)/.test(tipo) && files && files[0] && localStorage.getItem(IAKEY)) {
    const f = (F.fotos || []).slice(-1)[0]; const d = f && await fotoLeer(f.id); if (d) leerGuiaDe(d);
  }
};

function abrirGuia(abrir) { const d = $('#datosGuia'); if (d) d.open = abrir; }
const _ev31 = editVenta;
editVenta = function (vid) {
  _ev31(vid);
  if (!F || !$('#sheetIn')) return;
  const labs = () => [...document.querySelectorAll('#sheetIn label')];
  // Análisis: de la fruta, en %
  const la = labs().find(l => l.textContent === 'Análisis de la planta');
  if (la) {
    const i = la.nextElementSibling; la.remove(); i?.remove();
    const pr = labs().find(l => l.textContent === 'Precio por kilo');
    (pr?.closest('.row') || pr)?.insertAdjacentHTML('beforebegin', `<label>Análisis de la fruta <small>% que te dio la planta</small></label><input id="f_analisis" inputmode="decimal" placeholder="Ej: 82" value="${esc(F.analisis ?? '')}" oninput="F.analisis=this.value;avisoAnalisis()"><div id="avAn"></div>`);
    avisoAnalisis();
  }
  // Datos de la guía juntos
  const pares = labs().filter(l => CAMPOS_GUIA.includes(l.textContent.trim())).map(l => [l, l.nextElementSibling]);
  if (pares.length) {
    const lleno = pares.some(([, i]) => i && i.value);
    (pares[0][0].closest('.row') || pares[0][0]).insertAdjacentHTML('beforebegin', `<details id="datosGuia" ${lleno ? 'open' : ''} style="margin-top:12px"><summary class="btn">Datos de la guía${lleno ? '' : ' <small>se llenan solos con la foto</small>'}</summary><div class="sub" style="margin:6px 0">Sácale foto a la guía abajo, en Guía de pesaje o Guía de despacho, y la IA llena estos datos. Si no tienes la guía, déjalos en blanco.</div></details>`);
    const box = $('#datosGuia');
    pares.forEach(([l, i]) => { const row = l.closest('.row'); if (row && row.parentElement !== box) box.appendChild(row); else if (!row) { box.appendChild(l); if (i) box.appendChild(i); } });
    const lg = [...box.querySelectorAll('label')].find(l => l.textContent.trim() === 'N° de tu guía de despacho'), ig = $('#f_guia');
    if (lg && ig && !box.contains(ig)) { const vac = ig.previousElementSibling; if (vac && vac.tagName === 'LABEL' && !vac.textContent.trim()) vac.remove(); if (lg.nextElementSibling?.tagName === 'INPUT') lg.nextElementSibling.after(ig); else lg.after(ig); }
    const ld = [...box.querySelectorAll('label')].find(l => l.textContent === 'Días para pagarte');
    if (ld) { const i = ld.nextElementSibling, w = ld.parentElement !== box ? ld.parentElement : null; box.after(ld); ld.after(i); if (w && !w.querySelector('label')) w.remove(); }
  }
  kmDeCarga();
  // Si la guía viene después, los datos de la guía quedan cerrados
  $('#fotosBox')?.addEventListener('change', ev => { if (ev.target.type === 'checkbox' && F.guiaPend) abrirGuia(false); });
};
function kmDeCarga() {
  if (!F || !F.cargaId || $('#kmCarga')) return;
  const k = cargas().find(x => x.id === F.cargaId), lk = [...document.querySelectorAll('#sheetIn label')].find(l => /^Km ida y vuelta/.test(l.textContent));
  if (!k || !lk) return;
  const i = $('#f_km'); F.km = ''; if (i) i.value = '';
  const comb = [...document.querySelectorAll('#sheetIn label')].find(l => l.textContent === '¿Quién pone el combustible?');
  [comb, comb?.nextElementSibling, comb?.nextElementSibling?.nextElementSibling]
    .filter(e => e && e.id !== 'calcV' && e.id !== 'fotosBox').forEach(e => e.style.display = 'none');
  const col = lk.parentElement, row = col.closest('.row');
  if (row && col !== row) { col.style.display = 'none'; row.style.display = 'block'; } else [lk, i, i?.nextElementSibling].forEach(e => e && (e.style.display = 'none'));
  (row || lk).insertAdjacentHTML('afterend', `<div class="calc" id="kmCarga">El viaje ya está en la carga del ${fec(k.fecha).slice(0, 5)}: <b>${kmTxt(num(k.km))}</b> · <b>${clp(num(k.fleteMonto) || flete(k.km))}</b> de combustible. No se cobra dos veces.</div>`);
  calcV();
}
const _vdc31 = ventaDeCarga;
ventaDeCarga = function (kid) { const r = _vdc31.apply(this, arguments); kmDeCarga(); return r; };
function avisoAnalisis() {
  const b = $('#avAn'); if (!b) return; const a = num(F.analisis);
  b.innerHTML = a && a < 75 ? `<div class="al" style="margin-top:6px">Bajo 75%: la planta castiga el precio. Anota el descuento o los kilos en block que te aplicaron.</div>` : '';
}

render();
