'use strict';
// v56: Análisis de calidad. Se sube la foto, la IA la pasa a documento con la misma estructura del papel
// y queda un resumen: % IQF (bajo 70% no te pagan completo), block, descarte, kilos por categoría y causas.
// Se une sola a la venta por el N° de guía y muestra de qué productores era la fruta.

S.analisis ||= [];
const MIN_IQF = 70;
// Escaneo silencioso de guías guardadas: un intento por sesión, sin página de "escaneando"
const _eg56 = escanearGuardadas, intentados56 = new Set();
escanearGuardadas = function (vid) { if (intentados56.has(vid)) return; intentados56.add(vid); return _eg56.apply(this, arguments); };

const PROMPT_AN = PROMPT_DOC.replace('Copia los textos tal cual', `Esta hoja es un ANÁLISIS DE CONTROL DE CALIDAD de fruta (tipo_doc "analisis"). Además entrega
calidad: {guia, doc_material, lote, fecha_recepcion (AAAA-MM-DD), kgs_recepcion (número), analista, productor, producto, brix (número), temperatura,
 peso_muestra_grs (número),
 resultado_pct: {desecho_preliminar, iqf_berries, iqf2, block, descarte, exportacion} en números (74.70 = 74.7),
 kilos_pago: {iqf (producto sin daño IQF), block, descarte, exportacion, desecho_preliminar, otros} en kilos (números),
 rango ("A", "B" o "C", el que está marcado con X en Resumen Resultados),
 defectos: lista de {grupo ("descarte" o "block"), nombre, grs, pct} SOLO los que tienen valor mayor que 0,
 total_descarte_pct, total_block_pct,
 col_descarte_grs: la columna GRS de la tabla DEFECTOS (DESCARTE), de arriba hacia abajo, todos los números (también los 0) sin el total,
 col_block_grs: la columna GRS de la tabla CALIDAD PAIS (BLOCK), de arriba hacia abajo, todos los números (también los 0) sin el total,
 resumen_final: los números de la franja de cuadros de abajo {iqf1, iqf2, iqf3, block1, block2, block3, descarte, desecho_preliminar}}.
En "tablas" copia también el número de cada fila (porcentajes y kilos), no dejes celdas vacías si el papel tiene número.
La hoja puede venir inclinada: cada nombre va con el número de SU MISMA línea; no corras filas (ojo: IQF BERRIES y EXPORTACION son filas distintas).
Los números con coma o punto decimal van como número JSON (19.84). Copia los textos tal cual`);

async function leerAnalisis(d) {
  const t = await llamarGemini([{ text: PROMPT_AN }, { inline_data: { mime_type: 'image/jpeg', data: d.split(',')[1] } }]);
  const r = JSON.parse(String(t).replace(/^```json\s*|```$/g, '') || '{}');
  r.tipo_doc = 'analisis';
  return r;
}
const n56 = x => x == null || x === '' ? null : typeof x === 'number' ? x : num(String(x).replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'));
function resumenDe(r) {
  const c = r.calidad || {}, p = c.resultado_pct || {}, k = c.kilos_pago || {};
  const rf = c.resumen_final || {}, sm = (...ks) => ks.reduce((t, x) => t + (n56(rf[x]) || 0), 0);
  let iqf = n56(p.iqf_berries), block = n56(p.block), descarte = n56(p.descarte), expo = n56(p.exportacion);
  const iqfF = sm('iqf1', 'iqf2', 'iqf3'), blockF = sm('block1', 'block2', 'block3');
  if (iqfF > 0) { if (expo && Math.abs(expo - iqfF) < .05 && !(iqf > 0)) expo = 0; iqf = iqfF; }
  if (blockF > 0) block = blockF;
  if (n56(rf.descarte) != null && n56(rf.descarte) > 0) descarte = n56(rf.descarte);
  // Defectos: en la planilla de Vitafood las filas van siempre en el mismo orden; se nombran por posición
  const FD = ['Frutos con cáliz', 'Fruta con roya', 'Hongo y pudrición', 'Huevo e insecto', 'Huevo e insecto', 'Materia extraña'];
  const FB = ['Frutos con cáliz', 'Frutos inmaduros', 'Sobre madurez', 'Botrytis', 'Daño de ceniza', 'Daño de insectos', 'Drupéolos blancos', 'Frutos de menos de 10 mm', 'Presencia de larva', 'Rotos, partidos o molidos'];
  const cd = (c.col_descarte_grs || []).map(n56), cb = (c.col_block_grs || []).map(n56), muestra = n56(c.peso_muestra_grs) || 0;
  let defectos = null;
  if (cd.length === FD.length && cb.length === FB.length && muestra) {
    defectos = [...cd.map((g, i) => ({ g: 'descarte', n: FD[i], grs: g })), ...cb.map((g, i) => ({ g: 'block', n: FB[i], grs: g }))].filter(d => d.grs > 0).map(d => ({ ...d, pct: Math.round(d.grs / muestra * 10000) / 100 }));
  }
  // kilos: cada categoría toma el valor leído que calza con kilos recibidos × %
  const kgR = n56(c.kgs_recepcion), vals = Object.values(k).map(n56).filter(x => x > 0);
  const calza = (pc, dflt) => { if (!(kgR && pc)) return dflt; const obj = kgR * pc / 100; const m = vals.reduce((b, x) => Math.abs(x - obj) < Math.abs(b - obj) ? x : b, Infinity); return isFinite(m) && Math.abs(m - obj) <= Math.max(1, obj * .15) ? m : dflt; };
  return {
    guia: String(c.guia || '').replace(/\D/g, '').replace(/^0+/, ''), lote: c.lote || '', fecha: c.fecha_recepcion || '', kgRec: n56(c.kgs_recepcion),
    analista: c.analista || '', brix: n56(c.brix), rango: String(c.rango || '').trim().toUpperCase().slice(0, 1),
    iqf, iqf2: n56(p.iqf2), block, descarte, desecho: n56(p.desecho_preliminar), expo,
    kg: { iqf: calza(iqf, n56(k.iqf)), block: calza(block, n56(k.block)), descarte: calza(descarte, n56(k.descarte)), expo: expo ? calza(expo, n56(k.exportacion)) : null, desecho: n56(k.desecho_preliminar) },
    defectos: (defectos || (c.defectos || []).map(d => ({ g: d.grupo, n: d.nombre, grs: n56(d.grs), pct: n56(d.pct) }))).filter(d => d.pct > 0 || d.grs > 0).sort((a, b) => (b.pct || 0) - (a.pct || 0))
  };
}
const pagaCompleto = a => a.res && a.res.iqf != null ? a.res.iqf >= MIN_IQF : null;
const pct = x => x == null ? '—' : (Math.round(x * 100) / 100).toLocaleString('es-CL') + '%';
const kgs = x => x == null ? '—' : (Math.round(x * 100) / 100).toLocaleString('es-CL') + ' kg';
const ventaDe = a => a.ventaId && S.ventas.find(v => v.id === a.ventaId);
const productoresDe = v => v ? [...new Set(Object.keys(v.lotes || {}).map(cid => S.compras.find(c => c.id === cid)).filter(Boolean).map(c => prod(c.prodId).nombre))] : [];
const analisisDeVenta = v => S.analisis.find(a => a.ventaId === v.id);

// ---------- Resumen (tarjeta) ----------
function resumenAnHTML(a) {
  const r = a.res || {}, ok = pagaCompleto(a), v = ventaDe(a), P = productoresDe(v);
  const barra = (t, x, cls) => x ? `<div class="an-b"><span>${t}</span><div class="an-bar"><i class="${cls}" style="width:${Math.min(100, x)}%"></i></div><b>${pct(x)}</b></div>` : '';
  return `<article class="pag an-res">
    <div class="an-top"><div><div class="an-k">Análisis de calidad</div><div class="an-t">${esc(comp((v || {}).compId).nombre || 'Planta')}${r.guia ? ' · Guía N° ' + esc(r.guia) : ''}</div><div class="an-d">${r.fecha ? fec(r.fecha) : fec(a.fecha)}${r.kgRec ? ' · ' + kgs(r.kgRec) + ' recibidos' : ''}</div></div></div>
    <div class="an-big ${ok === false ? 'mal' : ok ? 'bien' : ''}"><b>${pct(r.iqf)}</b><span>IQF, la fruta que se paga completa</span></div>
    <div class="an-veredicto ${ok === false ? 'mal' : ok ? 'bien' : ''}">${ok == null ? 'No se leyó el % IQF. Revisa el documento.' : ok ? `Sobre ${MIN_IQF}%: se paga el total${r.rango ? ' · Rango ' + esc(r.rango) : ''}` : `Bajo ${MIN_IQF}%: no te pagan el 100%${r.rango ? ' · Rango ' + esc(r.rango) : ''}`}</div>
    <div class="an-sec">Cómo quedó la fruta</div>
    ${barra('IQF', r.iqf, 'b1')}${barra('Block', r.block, 'b2')}${barra('Descarte', r.descarte, 'b3')}${barra('Desecho', r.desecho, 'b3')}${barra('Exportación', r.expo, 'b1')}
    <div class="an-sec">Kilos a pago por categoría</div>
    <div class="an-kg">${[['IQF', r.kg?.iqf], ['Block', r.kg?.block], ['Descarte', r.kg?.descarte], ['Exportación', r.kg?.expo], ['Desecho', r.kg?.desecho]].filter(x => x[1]).map(([t, x]) => `<div><span>${t}</span><b>${kgs(x)}</b></div>`).join('') || '<div><span>Sin kilos leídos</span><b></b></div>'}</div>
    ${r.defectos?.length ? `<div class="an-sec">Por qué bajó</div>${r.defectos.slice(0, 5).map(d => `<div class="an-f"><span>${esc(String(d.n || '').toLowerCase().replace(/^./, c => c.toUpperCase()))}<small>${d.g === 'block' ? 'pasa a block' : 'descarte'}</small></span><b>${pct(d.pct)}</b></div>`).join('')}` : ''}
    ${P.length ? `<div class="an-sec">Fruta de</div><div class="an-p">${P.map(x => `<span>${esc(x)}</span>`).join('')}</div>${ok === false ? '<div class="an-nota">Habla con estos productores sobre la calidad.</div>' : ''}` : ''}
    ${r.brix ? `<div class="an-pie">Brix ${String(r.brix).replace('.', ',')}${r.analista ? ' · Analista: ' + esc(r.analista) : ''}${r.lote ? ' · Lote ' + esc(r.lote) : ''}</div>` : ''}
  </article>`;
}

// ---------- Ver un análisis: resumen, documento y foto ----------
function carrusel56() {
  const P = $('#anPags'); if (!P) return;
  const ds = () => [...document.querySelectorAll('#anDots i')];
  const ef = () => { const w = P.clientWidth || 1; [...P.children].forEach(p => { const a = Math.max(-1, Math.min(1, (p.offsetLeft - P.scrollLeft) / w)); p.style.transformOrigin = a < 0 ? 'right center' : 'left center'; p.style.transform = `perspective(1100px) rotateY(${a * -38}deg) scale(${1 - Math.abs(a) * .06})`; p.style.opacity = String(1 - Math.abs(a) * .35); }); const k = Math.round(P.scrollLeft / w); ds().forEach((d, i) => d.classList.toggle('on', i === k)); };
  P.addEventListener('scroll', () => requestAnimationFrame(ef), { passive: true }); ef();
  P.querySelectorAll('.resp [data-foto]').forEach(async el => { try { const d = await fotoLeer(el.dataset.foto); el.querySelector('.resp-i').innerHTML = d ? `<img src="${d}" alt="">` : ''; } catch {} });
  requestAnimationFrame(ajustarPapel); setTimeout(ajustarPapel, 300);
}
function verAnalisis(aid) {
  const a = S.analisis.find(x => x.id === aid); if (!a) return;
  const pags = [resumenAnHTML(a)];
  if (a.doc) pags.push(hojaHTML(a.doc, 1, 2));
  if ((a.fotos || []).length) pags.push(paginaRespaldo(a.fotos));
  const vs = S.ventas.slice().sort((x, y) => (y.fecha || '').localeCompare(x.fecha || ''));
  hoja(`<div class="bol-top"><h3>Análisis</h3><span class="sub">Desliza para pasar la hoja</span></div>
  <div class="pags" id="anPags">${pags.join('')}</div>
  <div class="pag-dots" id="anDots">${pags.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
  <label>Venta</label><select onchange="unirAnalisis('${a.id}',this.value)"><option value="">Sin venta</option>${vs.map(v => `<option value="${v.id}" ${v.id === a.ventaId ? 'selected' : ''}>${esc(fec(v.fecha))} · ${esc(comp(v.compId).nombre || '')}${v.guia ? ' · guía ' + esc(v.guia) : ''}</option>`).join('')}</select>
  <div class="row55" style="margin-top:14px"><button class="btn" onclick="hojaAnalisis()">Todos los análisis</button><button class="btn" style="color:var(--bad)" onclick="borrarAnalisis('${a.id}')">Eliminar</button></div>
  <button class="btn" onclick="cerrar()">Cerrar</button>`);
  carrusel56();
}
function unirAnalisis(aid, vid) {
  const a = S.analisis.find(x => x.id === aid); if (!a) return;
  a.ventaId = vid || ''; const v = vid && S.ventas.find(x => x.id === vid);
  if (v && a.res?.iqf != null) { v.analisis = a.res.iqf; }
  guardar(); render(); toast(vid ? 'Unido a la venta' : 'Quitado de la venta'); verAnalisis(aid);
}
function borrarAnalisis(aid) { if (!confirm('¿Borrar este análisis?')) return; S.analisis = S.analisis.filter(x => x.id !== aid); guardar(); render(); hojaAnalisis(); }

// ---------- Subir ----------
async function subirAnalisis(file) {
  if (!file) return;
  toast('Leyendo el análisis...');
  const d = await comprimir(file, 2000), k = 'f' + id(); await fotoGuardar(k, d);
  const a = { id: id(), fecha: HOY(), fotos: [{ id: k, tipo: 'Análisis', ts: new Date().toISOString() }], ventaId: '', doc: null, res: null };
  try { const r = await leerAnalisis(d); a.doc = r; a.res = resumenDe(r); }
  catch (e) { toast(msgError(e)); }
  if (a.res?.fecha) a.fecha = a.res.fecha;
  const v = a.res?.guia && S.ventas.find(x => String(x.guia || '').replace(/\D/g, '').replace(/^0+/, '') === a.res.guia);
  if (v) { a.ventaId = v.id; if (a.res.iqf != null) v.analisis = a.res.iqf; }
  S.analisis.push(a); guardar(); render();
  try { sonar(pagaCompleto(a) === false ? 'error' : 'ok'); } catch (e) {}
  toast(!a.res ? 'Foto guardada. No se pudo leer: revisa tu señal.' : v ? 'Análisis leído y unido a la venta' : 'Análisis leído. Elige su venta.');
  verAnalisis(a.id);
}
function hojaAnalisis() {
  const L = S.analisis.slice().sort((x, y) => (y.fecha || '').localeCompare(x.fecha || ''));
  const con = L.filter(a => a.res?.iqf != null && esFram131(a)), bajo = con.filter(a => !pagaCompleto(a));
  const prom = con.length ? con.reduce((s, a) => s + a.res.iqf * (a.res.kgRec || 1), 0) / con.reduce((s, a) => s + (a.res.kgRec || 1), 0) : null;
  hoja(`<h3>Análisis de calidad</h3><p class="sub">Sube la foto del análisis que te da la planta. Bajo ${MIN_IQF}% de IQF no te pagan el total.</p>
  <div class="row55"><label class="btn p an-sub">Sacar foto<input type="file" accept="image/*" capture="environment" hidden onchange="subirAnalisis(this.files[0])"></label><label class="btn an-sub">Elegir foto<input type="file" accept="image/*" hidden onchange="subirAnalisis(this.files[0])"></label></div>
  ${con.length ? `<div class="card an-tot"><div><span>IQF promedio</span><b class="${prom >= MIN_IQF ? 'bien' : 'mal'}">${pct(prom)}</b></div><div><span>Bajo ${MIN_IQF}%</span><b class="${bajo.length ? 'mal' : ''}">${bajo.length} de ${con.length}</b></div></div>` : ''}
  ${L.map(a => { const v = ventaDe(a), ok = pagaCompleto(a), P = productoresDe(v); return `<div class="item" onclick="verAnalisis('${a.id}')"><div><div class="t">${fec(a.fecha)}${a.res?.guia ? ' · Guía ' + esc(a.res.guia) : ''}</div><div class="d">${P.length ? esc(P.join(', ')) : v ? esc(comp(v.compId).nombre || '') : 'Sin venta'}${a.res?.kgRec ? ' · ' + kgs(a.res.kgRec) : ''}</div></div><div class="m an-chip ${ok === false ? 'mal' : ok ? 'bien' : ''}">${a.res?.iqf != null ? pct(a.res.iqf) : 'Sin leer'}</div></div>`; }).join('') || '<p class="empty">Todavía no subes análisis.</p>'}
  <button class="btn" onclick="cerrar()">Cerrar</button>`);
}

// Botón en Vender
const _lv56 = listaVentas;
listaVentas = function () {
  const h = _lv56.apply(this, arguments), n = S.analisis.length, b = S.analisis.filter(a => pagaCompleto(a) === false).length;
  return h.replace('<button class="btn p" onclick="editVenta()">Registrar venta</button>', m => m + `<button class="btn" onclick="hojaAnalisis()">Análisis de calidad${n ? ` · ${n}${b ? `, ${b} bajo ${MIN_IQF}%` : ''}` : ''}</button>`);
};
// En el comprobante de la venta: página del análisis
const _vr56 = verRegistro;
verRegistro = function (tipo, rid) {
  const r = _vr56.apply(this, arguments);
  if (tipo !== 'venta') return r;
  const v = S.ventas.find(x => x.id === rid), a = v && analisisDeVenta(v), P = $('#bolPags'); if (!P) return r;
  if (a) { P.querySelector('.bol')?.insertAdjacentHTML('afterend', resumenAnHTML(a).replace('<article class="pag an-res">', `<article class="pag an-res" onclick="verAnalisis('${a.id}')">`)); }
  const dots = $('#bolDots'); if (dots) dots.innerHTML = [...P.children].map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('');
  const s = document.querySelector('.bol-sep');
  if (s && !a) s.insertAdjacentHTML('beforebegin', `<label class="btn an-sub" style="margin-top:10px">Subir análisis de esta venta<input type="file" accept="image/*" hidden onchange="subirAnalisisVenta('${rid}',this.files[0])"></label>`);
  return r;
};
async function subirAnalisisVenta(vid, file) { const n0 = S.analisis.length; await subirAnalisis(file); const a = S.analisis[n0]; if (a && !a.ventaId) unirAnalisis(a.id, vid); }

if (!document.getElementById('css56')) document.head.insertAdjacentHTML('beforeend', `<style id="css56">
.an-res{font-family:-apple-system,system-ui,"Segoe UI",sans-serif;color:var(--tx,#111);background:var(--card,#fff);border-radius:18px;padding:18px 16px;box-shadow:0 1px 2px rgba(0,0,0,.08),0 10px 26px rgba(0,0,0,.1);cursor:default}
.an-k{font-size:12.5px;color:var(--tx2,#888);font-weight:600}.an-t{font-size:19px;font-weight:700;margin-top:2px}.an-d{font-size:13px;color:var(--tx2,#888)}
.an-big{margin:16px 0 6px;display:flex;flex-direction:column}.an-big b{font-size:48px;line-height:1;letter-spacing:-.02em}.an-big span{font-size:13px;color:var(--tx2,#888);margin-top:4px}
.an-big.bien b,.bien{color:var(--ok,#1f8a4c)}.an-big.mal b,.mal{color:var(--bad,#c62828)}
.an-veredicto{padding:10px 12px;border-radius:12px;font-weight:600;font-size:14.5px;background:var(--card2,#f2f2f5)}
.an-veredicto.bien{background:color-mix(in srgb,var(--ok,#1f8a4c) 12%,transparent)}.an-veredicto.mal{background:color-mix(in srgb,var(--bad,#c62828) 12%,transparent)}
.an-sec{font-size:12.5px;font-weight:700;color:var(--tx2,#888);margin:16px 0 6px}
.an-b{display:grid;grid-template-columns:86px 1fr 62px;align-items:center;gap:8px;padding:3px 0;font-size:14px}.an-b b{text-align:right}
.an-bar{height:8px;border-radius:5px;background:var(--card2,#eee);overflow:hidden}.an-bar i{display:block;height:100%;border-radius:5px}
.an-bar .b1{background:var(--ok,#1f8a4c)}.an-bar .b2{background:#d99a1e}.an-bar .b3{background:var(--bad,#c62828)}
.an-kg{display:grid;grid-template-columns:1fr 1fr;gap:6px}.an-kg div{background:var(--card2,#f2f2f5);border-radius:10px;padding:8px 10px;display:flex;flex-direction:column}.an-kg span{font-size:12.5px;color:var(--tx2,#888)}.an-kg b{font-size:16px}
.an-f{display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-bottom:1px solid color-mix(in srgb,currentColor 8%,transparent);font-size:14px}.an-f small{display:block;font-size:11.5px;color:var(--tx2,#888)}
.an-p{display:flex;flex-wrap:wrap;gap:6px}.an-p span{background:var(--card2,#f2f2f5);border-radius:20px;padding:5px 11px;font-size:13.5px}
.an-nota{font-size:13px;color:var(--bad,#c62828);margin-top:6px}.an-pie{font-size:12px;color:var(--tx2,#888);margin-top:14px}
.an-sub{display:flex;align-items:center;justify-content:center;cursor:pointer}
.an-tot{display:flex;gap:10px;padding:12px 14px;margin:12px 0}.an-tot div{flex:1;display:flex;flex-direction:column}.an-tot span{font-size:12.5px;color:var(--tx2,#888)}.an-tot b{font-size:22px}
.an-chip{font-weight:700}
</style>`);
