'use strict';
// v52: las hojas quedan como documento escrito con la MISMA estructura del papel (recuadros, tablas y totales donde van),
// las fotos de guías ya guardadas se escanean solas, y las fotos quedan solo de respaldo al final.

const PROMPT_DOC = PROMPT_HOJA.replace('Usa null si no aparece.', `Además, para dibujar la hoja igual que el papel:
encabezado: {izq: lista de líneas de texto arriba a la izquierda (empresa, giro, dirección), der: lista de líneas del recuadro de arriba a la derecha (RUT, nombre del documento, N°)},
secciones: los recuadros o bloques de la hoja en el orden en que aparecen, cada uno {titulo (texto del título del recuadro o ""), lado ("izq"|"der"|"completo", según dónde está en la hoja), campos: [[etiqueta, valor], ...] copiados tal cual},
tablas: las tablas de la hoja en orden, cada una {titulo (ej. "Materia Prima", "Detalle", "Movimiento Envases" o ""), columnas: [nombres de columnas tal cual], filas: [[celdas tal cual], ...]},
pie: lista de líneas sueltas al final (ej. "Timbre Electrónico SII", "CEDIBLE CON SU FACTURA", conductor, firma).
Copia los textos tal cual, sin inventar. Usa null si no aparece.`);

leerUnaHoja = async function (d) {
  const t = await llamarGemini([{ text: PROMPT_DOC }, { inline_data: { mime_type: 'image/jpeg', data: d.split(',')[1] } }]);
  const r = JSON.parse(String(t).replace(/^```json\s*|```$/g, '') || '{}');
  ['neto', 'iva', 'total', 'precio_kg', 'precio_block'].forEach(k => { if (r[k] != null) r[k] = plata(r[k]); });
  ['kilos_planta', 'kilos_guia', 'kilos_brutos', 'kilos_block'].forEach(k => { if (r[k] != null) r[k] = kilos(r[k]); });
  return r;
};

// El precio de tu guía de despacho manda
const _pg52 = ponerGuia;
ponerGuia = function (r) {
  if (num(r.precio_kg) && F) { F.precio = num(r.precio_kg); const i = $('#f_precio'); if (i) i.value = F.precio; }
  _pg52(r);
};

// ---------- Documento con la estructura del papel ----------
const cel52 = v => esc(v == null ? '' : typeof v === 'number' ? v.toLocaleString('es-CL') : String(v));
const lleno = c => Array.isArray(c) && c[1] != null && String(c[1]).trim() !== '';
function cajaSec(s) {
  const cs = (s.campos || []).filter(lleno); if (!cs.length && !s.titulo) return '';
  return `<div class="dk ${s.lado === 'completo' ? 'full' : ''}">${s.titulo ? `<div class="dk-t">${cel52(s.titulo)}</div>` : ''}${cs.map(([a, b]) => `<div class="dk-f"><span>${cel52(a)}</span><b>${cel52(b)}</b></div>`).join('')}</div>`;
}
function tablaDoc(t) {
  const col = (t.columnas || []).filter(x => x != null), F2 = (t.filas || []).filter(f => Array.isArray(f) && f.some(c => c != null && String(c).trim() !== ''));
  if (!F2.length) return '';
  // columnas vacías fuera (ej. %Desc. sin datos)
  const nc0 = Math.max(col.length, ...F2.map(f => f.length)), vac = i => F2.every(f => f[i] == null || String(f[i]).trim() === '');
  const keep = [...Array(nc0).keys()].filter(i => !vac(i));
  if (keep.length < nc0) { const c2 = keep.map(i => col[i]); col.length = 0; col.push(...c2); F2.forEach((f, j) => F2[j] = keep.map(i => f[i])); }
  const der = i => i > 0 && F2.every(f => f[i] == null || /^[\d.,\s$%-]*$/.test(String(f[i])) || /^\d+[.,]?\d*\s*(kg|un|kilo)/i.test(String(f[i])));
  const nc = Math.max(col.length, ...F2.map(f => f.length));
  const peso = [...Array(nc)].map((_, i) => Math.max(7, Math.min(40, Math.max(String(col[i] ?? '').length, ...F2.map(f => Math.max(...String(f[i] ?? '').split('\n').map(l => l.length)))))));
  const tot = peso.reduce((a, b) => a + b, 0) || 1;
  return `<div class="dt">${t.titulo ? `<div class="dk-t">${cel52(t.titulo)}</div>` : ''}<table><colgroup>${peso.map(w => `<col style="width:${(w / tot * 100).toFixed(1)}%">`).join('')}</colgroup>${col.length ? `<thead><tr>${col.map((c, i) => `<th class="${der(i) ? 'n' : ''}">${cel52(c)}</th>`).join('')}</tr></thead>` : ''}
    <tbody>${F2.map(f => `<tr>${f.map((c, i) => `<td class="${der(i) ? 'n' : ''}">${cel52(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
hojaHTML = function (h, i, n) {
  const enc = h.encabezado || {}, izq = (enc.izq || []).filter(Boolean), der = (enc.der || []).filter(Boolean);
  const secs = (h.secciones || []).filter(s => s && ((s.campos || []).some(lleno)));
  const tabs = (h.tablas || []).filter(Boolean);
  const tot = (h.totales || []).filter(lleno), pie = (h.pie || []).filter(Boolean);
  // hojas leídas antes (sin estructura): se usa la lista simple
  const viejo = !secs.length && !tabs.length;
  const cuerpo = viejo ? `${(h.campos || []).filter(lleno).length ? `<div class="dk full">${h.campos.filter(lleno).map(([a, b]) => `<div class="dk-f"><span>${cel52(a)}</span><b>${cel52(b)}</b></div>`).join('')}</div>` : ''}
      ${(h.detalle || []).length ? tablaDoc({ titulo: 'Detalle', columnas: ['Descripción', 'Cantidad', 'Precio', 'Valor'], filas: h.detalle.map(d => [d.descripcion, [d.cantidad, d.unidad].filter(x => x != null).join(' '), d.precio, d.valor]) }) : ''}`
    : `<div class="dgrid">${secs.map(cajaSec).join('')}</div>${tabs.map(tablaDoc).join('')}`;
  return `<article class="pag doc" data-i="${i}">
    <div class="doc-marca"><span>${NOMBRE_HOJA[h.tipo_doc] || 'Documento'}</span><span>Hoja ${i + 1} de ${n}</span></div>
    <div class="papel-w" onclick="verPapel(this)"><div class="papel">
    ${izq.length || der.length ? `<div class="doc-enc"><div class="doc-izq">${izq.map((l, k) => k ? `<div>${cel52(l)}</div>` : `<b>${cel52(l)}</b>`).join('')}</div>${der.length ? `<div class="doc-der">${der.map(l => `<div>${cel52(l)}</div>`).join('')}</div>` : ''}</div>`
      : `<div class="doc-enc"><div class="doc-izq"><b>${cel52(h.emisor || '')}</b></div></div>`}
    ${h.titulo && !der.some(l => String(l).toUpperCase().includes(String(h.titulo).toUpperCase().slice(0, 12))) ? `<div class="doc-tit">${cel52(h.titulo)}</div>` : ''}
    ${cuerpo}
    ${tot.length ? `<div class="doc-tot">${tot.map(([a, b]) => `<div><span>${cel52(a)}</span><b>${cel52(b)}</b></div>`).join('')}</div>` : ''}
    ${pie.length ? `<div class="doc-pie">${pie.map(l => `<div>${cel52(l)}</div>`).join('')}</div>` : ''}
    </div></div>
    <div class="doc-nota">Toca la hoja para verla en grande · la foto original está al final, de respaldo</div>
  </article>`;
};

// Fotos: una sola página de respaldo al final, con miniaturas
function paginaRespaldo(fotos) {
  return `<article class="pag doc"><div class="doc-marca"><span>Fotos de respaldo</span><span>${fotos.length}</span></div>
    <div class="resp">${fotos.map(f => `<figure data-foto="${f.id}" onclick="verFoto('${f.id}')"><div class="resp-i"></div><figcaption>${esc(f.tipo || 'Foto')}</figcaption></figure>`).join('')}</div>
    <div class="doc-nota">Toca una foto para verla grande</div></article>`;
}

// Venta guardada con fotos de guías sin escanear: se escanean solas y quedan guardadas
const esGuia = f => /gu[ií]a|pesaje|anexo|an[aá]lisis|despacho/i.test(f.tipo || '');
async function escanearGuardadas(vid) {
  const v = S.ventas.find(x => x.id === vid); if (!v) return;
  const hechas = new Set((v.hojas || []).map(h => h._foto));
  const fs = (v.fotos || []).filter(f => esGuia(f) && !hechas.has(f.id)); if (!fs.length) return;
  toast(`Escaneando ${fs.length} hoja${fs.length > 1 ? 's' : ''}...`);
  const rs = [];
  for (const f of fs) { try { const d = await fotoLeer(f.id); if (!d) continue; const r = await leerUnaHoja(d); r._foto = f.id; rs.push(r); } catch (e) { if (e.message === 'sin_clave') return; } }
  if (!rs.length) return toast('No se pudieron escanear las hojas. Revisa tu señal.');
  const orden = { despacho: 0, pesaje: 1, anexo: 2, analisis: 3 };
  const abierto = F && F.id === vid;
  const base = abierto ? F : structuredClone(v);
  base.hojas = [...(base.hojas || []), ...rs].sort((a, b) => (orden[a.tipo_doc] ?? 9) - (orden[b.tipo_doc] ?? 9));
  const F0 = F; F = base; try { ponerGuia(juntarHojas(rs)); } catch (e) {} 
  const g = structuredClone(F); ['_nuevo', '_carga', 'leidoGuia'].forEach(k => k !== 'leidoGuia' && delete g[k]);
  upsert(S.ventas, g); F = abierto ? F : F0;
  toast('Hojas escaneadas');
  if (abierto) verRegistro('venta', vid);
}

const _vr52 = verRegistro;
verRegistro = function (tipo, rid) {
  _vr52(tipo, rid);
  const x = (tipo === 'venta' ? S.ventas : S.compras).find(o => o.id === rid); if (!x) return;
  // las fotos sueltas pasan a una sola página de respaldo al final
  const P = $('#bolPags'); if (!P) return;
  P.querySelectorAll('.bol-foto').forEach(p => p.remove());
  const fotos = x.fotos || [];
  if (fotos.length) P.insertAdjacentHTML('beforeend', paginaRespaldo(fotos));
  const ps = [...P.children], dots = $('#bolDots');
  if (dots) dots.innerHTML = ps.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('');
  else if (ps.length > 1) P.insertAdjacentHTML('afterend', `<div class="pag-dots" id="bolDots">${ps.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>`);
  const ds = () => [...document.querySelectorAll('#bolDots i')];
  const efecto = () => { const w = P.clientWidth || 1; [...P.children].forEach(p => { const a = Math.max(-1, Math.min(1, (p.offsetLeft - P.scrollLeft) / w)); p.style.transformOrigin = a < 0 ? 'right center' : 'left center'; p.style.transform = `perspective(1100px) rotateY(${a * -38}deg) scale(${1 - Math.abs(a) * .06})`; p.style.opacity = String(1 - Math.abs(a) * .35); }); const k = Math.round(P.scrollLeft / w); ds().forEach((d, i) => d.classList.toggle('on', i === k)); };
  P.addEventListener('scroll', () => requestAnimationFrame(efecto), { passive: true }); efecto();
  P.querySelectorAll('.resp [data-foto]').forEach(async el => { try { const d = await fotoLeer(el.dataset.foto); el.querySelector('.resp-i').innerHTML = d ? `<img src="${d}" alt="">` : ''; } catch {} });
  // si hay fotos de guías sin escanear, se escanean ahora
  if (tipo === 'venta' && (x.fotos || []).some(f => esGuia(f) && !(x.hojas || []).some(h => h._foto === f.id))) {
    const b = P.querySelector('.bol'); b && b.insertAdjacentHTML('afterend', `<article class="pag doc"><div class="doc-marca"><span>Escaneando</span><span></span></div><div class="sub" style="padding:40px 0;text-align:center">Pasando tus fotos de la guía a documento...</div></article>`);
    escanearGuardadas(rid);
  }
};

if (!document.getElementById('css52')) document.head.insertAdjacentHTML('beforeend', `<style id="css52">
.pag{min-width:0;overflow:hidden}
.papel-w{overflow:hidden;cursor:zoom-in}
.papel{width:640px;transform-origin:top left}
.papel-zoom{position:fixed;inset:0;z-index:999;background:rgba(20,20,20,.92);display:flex;flex-direction:column}
.papel-zoom .xCerrar{position:absolute;top:calc(env(safe-area-inset-top) + 10px);right:12px;z-index:2}
.papel-zoom-in{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:calc(env(safe-area-inset-top) + 56px) 12px 30px}
.papel-zoom-in .papel{background:#fff;color:#111;font:13px/1.35 "Courier New",ui-monospace,monospace;padding:18px;border-radius:4px;margin:0 auto}
.doc{background:#fff;color:#111;font:12.5px/1.3 "Courier New",ui-monospace,monospace;border-radius:4px;padding:14px 13px 12px;box-shadow:0 1px 2px rgba(0,0,0,.12),0 12px 28px rgba(0,0,0,.16)}
.doc-marca{display:flex;justify-content:space-between;font:600 10.5px -apple-system,system-ui,sans-serif;color:#9a9a9a;margin-bottom:8px}
.doc-enc{display:flex;gap:10px;justify-content:space-between;align-items:flex-start;margin-bottom:8px}
.doc-izq{font:11.5px/1.3 Arial,Helvetica,sans-serif}.doc-izq b{display:block;font-size:12.5px}
.doc-der{border:2px solid #111;padding:6px 8px;text-align:center;font:700 11.5px/1.3 Arial,Helvetica,sans-serif;min-width:42%}
.doc-tit{text-align:center;font:700 13.5px Arial,Helvetica,sans-serif;margin:6px 0 8px;letter-spacing:.02em}
.dgrid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px;margin-bottom:8px}
.dk{border:1px solid #111;padding:5px 7px;min-width:0}.dk.full{grid-column:1/-1}
.dk-t{font:700 11px Arial,Helvetica,sans-serif;margin-bottom:3px}
.dk-f{display:flex;justify-content:space-between;gap:8px;padding:1px 0}.dk-f span{color:#444}.dk-f b{font-weight:700;text-align:right;word-break:break-word}
.dt{margin:6px 0 8px}.dt table{width:100%;table-layout:fixed;border-collapse:collapse;border:1px solid #111}
.dt th{font:700 10.5px Arial,Helvetica,sans-serif;border:1px solid #111;padding:3px 4px;text-align:left;background:#f4f4f4}
.dt td{border:1px solid #111;padding:3px 4px;vertical-align:top;white-space:pre-line;overflow-wrap:anywhere}
.dt th{overflow-wrap:anywhere}
.pag .dt td,.pag .dt th{white-space:pre-line;text-align:left}
.pag .dt td.n,.pag .dt th.n{text-align:right}
.dt .n{text-align:right}
.doc-tot{margin:6px 0 6px auto;width:72%;border:2px solid #111;padding:5px 8px}
.doc-tot div{display:flex;justify-content:space-between;padding:1px 0}.doc-tot div:last-child{font-size:14px;border-top:1px solid #111;margin-top:2px;padding-top:3px}
.doc-pie{margin-top:8px;font:11px Arial,Helvetica,sans-serif;color:#333}
.doc-nota{margin-top:10px;font:10.5px -apple-system,system-ui,sans-serif;color:#9a9a9a;text-align:center}
.resp{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.resp figure{margin:0}.resp-i{aspect-ratio:3/4;background:#eee;border-radius:6px;overflow:hidden}.resp-i img{width:100%;height:100%;object-fit:cover}
.resp figcaption{font:11px -apple-system,system-ui,sans-serif;color:#777;margin-top:3px;text-align:center}
</style>`);

// Ajusta cada hoja (640 px, como el papel) al ancho de la pantalla
function ajustarPapel() {
  document.querySelectorAll('.papel-w').forEach(w => { const p = w.firstElementChild; if (!p) return; const k = Math.min(1, (w.clientWidth || 300) / 640); p.style.transform = `scale(${k})`; w.style.height = Math.ceil(p.offsetHeight * k) + 'px'; });
}
addEventListener('resize', () => requestAnimationFrame(ajustarPapel));
function verPapel(w) {
  const o = document.createElement('div'); o.className = 'papel-zoom';
  o.innerHTML = `<button class="xCerrar" aria-label="Cerrar">×</button><div class="papel-zoom-in"><div class="papel">${w.firstElementChild.innerHTML}</div></div>`;
  o.querySelector('button').onclick = () => o.remove(); document.body.appendChild(o);
}
const _vr52b = verRegistro;
verRegistro = function () { const r = _vr52b.apply(this, arguments); requestAnimationFrame(ajustarPapel); setTimeout(ajustarPapel, 300); return r; };
const _ph52 = pintarHojas;
pintarHojas = function () { const r = _ph52.apply(this, arguments); requestAnimationFrame(ajustarPapel); return r; };

// Fechas mal leídas (otro año): se dejan en el año de la temporada
const _lu52 = leerUnaHoja;
leerUnaHoja = async function (d) {
  const r = await _lu52(d), y = new Date().getFullYear();
  const fix = v => typeof v === 'string' ? v.replace(/\b(20\d\d)\b/g, m => Math.abs(+m - y) > 1 ? String(y) : m) : v;
  (r.secciones || []).forEach(sc => (sc.campos || []).forEach(c => { if (Array.isArray(c) && /fecha/i.test(c[0] || '')) c[1] = fix(c[1]); }));
  (r.campos || []).forEach(c => { if (Array.isArray(c) && /fecha/i.test(c[0] || '')) c[1] = fix(c[1]); });
  return r;
};
