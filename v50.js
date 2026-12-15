'use strict';
// v50: (1) los montos de la guía se leen siempre bien ("$161.820" = 161820) y, si falta el neto, se calcula con los kilos de tu guía.
// (2) cada hoja queda escaneada como documento limpio, en páginas que se pasan hacia el lado, con la foto original de respaldo.

const plata = x => { if (x == null || x === '') return 0; if (typeof x === 'number') return Math.round(x); const d = String(x).replace(/[^\d]/g, ''); return d ? +d : 0; };
const kilos = x => { if (x == null || x === '') return 0; if (typeof x === 'number') return x; const s = String(x).replace(/[^\d.,]/g, ''); return num(/\.\d{3}$/.test(s) && !s.includes(',') ? s.replace('.', '') : s); };

const PROMPT_HOJA = PROMPT_GUIA.replace('Usa null si no aparece.', `Además: titulo (el título de la hoja tal cual), emisor (empresa o persona que la emite),
campos: lista de pares [etiqueta, valor] con TODOS los datos sueltos de la hoja en el orden en que aparecen, copiados tal cual (ej. ["Productor","LEONIDAS ..."], ["N° Guía productor","107"]),
detalle: lista de líneas de la tabla de productos, cada una {codigo, descripcion, cantidad, unidad, precio, valor}, copiadas tal cual,
totales: lista de pares [etiqueta, valor] del cuadro de totales (neto, IVA, total), tal cual.
Los montos en pesos devuélvelos como número entero sin puntos (161820). Usa null si no aparece.`);

leerUnaHoja = async function (d) {
  const t = await llamarGemini([{ text: PROMPT_HOJA }, { inline_data: { mime_type: 'image/jpeg', data: d.split(',')[1] } }]);
  const r = JSON.parse(String(t).replace(/^```json\s*|```$/g, '') || '{}');
  ['neto', 'iva', 'total', 'precio_kg', 'precio_block'].forEach(k => { if (r[k] != null) r[k] = plata(r[k]); });
  ['kilos_planta', 'kilos_guia', 'kilos_brutos', 'kilos_block'].forEach(k => { if (r[k] != null) r[k] = kilos(r[k]); });
  return r;
};

// Si no hay neto de la factura pero sí los kilos de tu guía, se cobra kilos de tu guía × precio
const _pg50 = ponerGuia;
ponerGuia = function (r) {
  _pg50(r);
  if (!num(F.netoFact) && num(r.kilos_guia) && num(F.precio)) { F.kgFact = num(r.kilos_guia); F.netoFact = Math.round(F.kgFact * num(F.precio)); F.ivaFact = ''; const i = $('#f_netoFact'); if (i) i.value = F.netoFact; calcV(); }
};

// Leer: guarda la foto de cada hoja junto con lo escaneado
leerGuia = async function (file, mas) {
  const files = [file, ...(mas || [])].filter(Boolean); if (!files.length || !F) return;
  const ds = [], ids = [];
  for (const f of files) { const d = await comprimir(f, 1800), k = 'f' + id(); await fotoGuardar(k, d); (F.fotos ||= []).push({ id: k, tipo: 'Guía', ts: new Date().toISOString() }); ds.push(d); ids.push(k); }
  repintarFotos();
  const rs = [];
  for (let i = 0; i < ds.length; i++) {
    toast(ds.length > 1 ? `Escaneando hoja ${i + 1} de ${ds.length}...` : 'Escaneando la guía...');
    try { const r = await leerUnaHoja(ds[i]); r._foto = ids[i]; rs.push(r); } catch (e) { if (e.message === 'sin_clave') return toast('Fotos guardadas. Falta la IA para leerlas.'); toast(msgError(e)); }
  }
  if (!rs.length) return;
  const orden = { despacho: 0, pesaje: 1, anexo: 2, analisis: 3 };
  F.hojas = [...(F.hojas || []).filter(h => !rs.some(r => r.tipo_doc === h.tipo_doc && r.tipo_doc !== 'otro')), ...rs].sort((a, b) => (orden[a.tipo_doc] ?? 9) - (orden[b.tipo_doc] ?? 9));
  ponerGuia(juntarHojas(rs)); pintarHojas(); toast('Guía escaneada. Revisa el resumen.');
};

// ---------- Hojas escaneadas: páginas que se pasan ----------
const NOMBRE_HOJA = { despacho: 'Guía de despacho', pesaje: 'Guía de pesaje', anexo: 'Anexo de recepción', analisis: 'Análisis de la fruta', otro: 'Documento' };
function hojaHTML(h, i, n) {
  const cel = v => esc(v == null ? '' : typeof v === 'number' ? v.toLocaleString('es-CL') : String(v));
  const campos = (h.campos || []).filter(c => Array.isArray(c) && c[1] != null && c[1] !== '');
  const det = (h.detalle || []).filter(Boolean);
  const tot = (h.totales || []).filter(c => Array.isArray(c) && c[1] != null && c[1] !== '');
  return `<article class="pag" data-i="${i}">
    <header><div class="pag-tipo">${NOMBRE_HOJA[h.tipo_doc] || 'Documento'}</div><div class="pag-n">${i + 1} / ${n}</div></header>
    ${h.emisor ? `<div class="pag-em">${cel(h.emisor)}</div>` : ''}
    <h4>${cel(h.titulo || NOMBRE_HOJA[h.tipo_doc] || '')}${h.n_guia_despacho && h.tipo_doc === 'despacho' ? ` N° ${cel(h.n_guia_despacho)}` : h.n_guia_pesaje ? ` N° ${cel(h.n_guia_pesaje)}` : ''}</h4>
    ${campos.length ? `<dl>${campos.map(([a, b]) => `<dt>${cel(a)}</dt><dd>${cel(b)}</dd>`).join('')}</dl>` : ''}
    ${det.length ? `<table><thead><tr><th>Descripción</th><th>Cant.</th><th>Valor</th></tr></thead><tbody>${det.map(d => `<tr><td>${cel(d.descripcion)}${d.codigo ? `<small>${cel(d.codigo)}</small>` : ''}${d.precio ? `<small>Precio ${cel(d.precio)}</small>` : ''}</td><td>${cel(d.cantidad)} ${cel(d.unidad || '')}</td><td>${cel(d.valor || '')}</td></tr>`).join('')}</tbody></table>` : ''}
    ${tot.length ? `<div class="pag-tot">${tot.map(([a, b]) => `<div><span>${cel(a)}</span><b>${cel(b)}</b></div>`).join('')}</div>` : ''}
    ${h._foto ? `<button type="button" class="btn s pag-foto" onclick="verFoto('${h._foto}')">Ver foto original</button>` : ''}
  </article>`;
}
function pintarHojas() {
  if (!F) return; let box = $('#hojasBox');
  const H = F.hojas || [];
  if (!H.length) { box && box.remove(); return; }
  if (!box) { const ref = $('#resGuia'); if (!ref) return; ref.insertAdjacentHTML('beforebegin', '<div id="hojasBox"></div>'); box = $('#hojasBox'); }
  box.innerHTML = `<div class="pags">${H.map((h, i) => hojaHTML(h, i, H.length)).join('')}</div>
    ${H.length > 1 ? `<div class="pag-dots">${H.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div><div class="sub" style="text-align:center;margin:2px 0 0">Desliza para pasar la hoja</div>` : ''}`;
  const P = box.querySelector('.pags'), pags = [...P.children], dots = [...box.querySelectorAll('.pag-dots i')];
  const efecto = () => {
    const w = P.clientWidth || 1;
    pags.forEach((p, i) => {
      const x = (p.offsetLeft - P.scrollLeft) / w; // 0 = al frente, -1 = ya pasada, 1 = la que viene
      const a = Math.max(-1, Math.min(1, x));
      p.style.transformOrigin = a < 0 ? 'right center' : 'left center';
      p.style.transform = `perspective(1100px) rotateY(${a * -38}deg) scale(${1 - Math.abs(a) * 0.06})`;
      p.style.opacity = String(1 - Math.abs(a) * 0.35);
    });
    const k = Math.round(P.scrollLeft / w); dots.forEach((d, i) => d.classList.toggle('on', i === k));
  };
  P.addEventListener('scroll', () => requestAnimationFrame(efecto), { passive: true }); efecto();
}

if (!document.getElementById('css50')) document.head.insertAdjacentHTML('beforeend', `<style id="css50">
#hojasBox{margin-top:12px}
.pags{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;padding:4px 2px 10px;scrollbar-width:none}
.pags::-webkit-scrollbar{display:none}
.pag{flex:0 0 100%;scroll-snap-align:center;box-sizing:border-box;background:#fffdf8;color:#1d1b16;border-radius:6px 16px 16px 6px;padding:16px 16px 14px;box-shadow:0 1px 0 #e7e1d3,0 10px 24px rgba(40,30,10,.14),inset 6px 0 10px -8px rgba(0,0,0,.25);font:14px/1.35 ui-serif,Georgia,serif;transition:opacity .15s;will-change:transform}
.pag header{display:flex;justify-content:space-between;align-items:center;font:600 11px/1 -apple-system,system-ui,sans-serif;letter-spacing:.04em;color:#8a7f6a;margin-bottom:8px}
.pag-em{font:700 13px/1.25 -apple-system,system-ui,sans-serif;color:#3b3628}
.pag h4{margin:4px 0 10px;font:800 17px/1.2 -apple-system,system-ui,sans-serif;color:#1d1b16}
.pag dl{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin:0 0 10px}
.pag dt{color:#7a705c;font-size:12.5px}.pag dd{margin:0;font-weight:600;text-align:right;word-break:break-word}
.pag table{width:100%;border-collapse:collapse;font-size:13px;margin:6px 0 10px}
.pag th{font:600 11px -apple-system,system-ui,sans-serif;color:#7a705c;text-align:left;border-bottom:1px solid #d9d1bf;padding:4px 2px}
.pag th:not(:first-child),.pag td:not(:first-child){text-align:right;white-space:nowrap}
.pag td{border-bottom:1px dashed #e3dccb;padding:6px 2px;vertical-align:top}
.pag td:first-child{white-space:pre-line}
.pag td small{display:block;color:#8a7f6a;font-size:11px}
.pag-tot{border-top:2px solid #1d1b16;padding-top:6px}
.pag-tot div{display:flex;justify-content:space-between;padding:2px 0}.pag-tot div:last-child b{font-size:17px}
.pag-foto{margin-top:10px;width:100%}
.pag-dots{display:flex;justify-content:center;gap:6px;margin-top:2px}
.pag-dots i{width:7px;height:7px;border-radius:50%;background:currentColor;opacity:.25;transition:opacity .2s,transform .2s}
.pag-dots i.on{opacity:.8;transform:scale(1.25)}
@media (prefers-reduced-motion:reduce){.pag{transform:none!important;opacity:1!important}}
</style>`);

const _ev50 = editVenta;
editVenta = function () { const r = _ev50.apply(this, arguments); pintarHojas(); return r; };

// Ventas ya guardadas que leyeron la guía antes: toma el neto que leyó la IA
const _ev50b = editVenta;
editVenta = function () {
  const r = _ev50b.apply(this, arguments);
  if (F && !num(F.netoFact) && F.leidoGuia && plata(F.leidoGuia.neto) > 1000) { F.netoFact = plata(F.leidoGuia.neto); F.ivaFact = plata(F.leidoGuia.iva) || ''; const i = $('#f_netoFact'); if (i) i.value = F.netoFact; calcV(); }
  return r;
};
