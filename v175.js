'use strict';
// v175: al abrir una compra ya hecha, primero el comprobante; al deslizar, el análisis de la fruta con su foto y cada foto de respaldo en grande.
// La pantalla de Recibir (v108) se había tragado el comprobante dentro de "Otros datos". El formulario queda guardado detrás de Editar.
// Cada hoja va dentro de un marco quieto: gira la hoja y no el marco. Si gira el marco, el iPhone no sabe dónde parar y queda a medias o se salta hojas.
const ancho175 = P => P.clientWidth + 14;
const paso175 = P => {
  [...P.children].forEach(q => { if (q.matches('.hj175') && !q.firstElementChild) q.remove(); });
  const w = P.clientWidth, H = [...P.children]; if (!w) return; const x = Math.max(0, Math.min((H.length - 1) * (w + 14), P.scrollLeft)), k = Math.max(0, Math.min(H.length - 1, Math.round(x / (w + 14)))); P._k = k;
  H.forEach((q, i) => { const p = q.firstElementChild, a = Math.max(-1, Math.min(1, (i * (w + 14) - x) / w)), g = Math.abs(a) > .01 && Math.abs(a) < 1; p.style.transformOrigin = a < 0 ? 'right center' : 'left center'; p.style.transform = g ? `perspective(1100px) rotateY(${a * -52}deg) scale(${1 - Math.abs(a) * .05})` : ''; p.style.opacity = g ? String(1 - Math.abs(a) * .3) : ''; });
  P._al?.(k, H.length);
};
function libro175(P, al) {
  if (!P) return; [...P.children].forEach(p => { if (p.matches('.hj175')) return; const q = document.createElement('div'); q.className = 'hj175'; q.dataset.t = p.dataset.t || ''; p.removeAttribute('style'); p.replaceWith(q); q.append(p); });
  if (al) P._al = al; if (P._lb) return paso175(P); P._lb = 1; P.classList.add('lb175'); let toca = 0, fin = 0;
  const asienta = () => { if (!P.isConnected || !P.clientWidth) return; paso175(P); const x = P._k * ancho175(P); if (!toca && Math.abs(P.scrollLeft - x) > 1) P.scrollTo({ left: x, behavior: 'smooth' }); }, luego = () => { clearTimeout(fin); fin = setTimeout(asienta, 140); };
  P.addEventListener('scroll', () => { requestAnimationFrame(() => paso175(P)); luego(); }, { passive: true }); P.addEventListener('touchstart', () => { toca = 1; }, { passive: true }); ['touchend', 'touchcancel'].forEach(t => P.addEventListener(t, () => { toca = 0; luego(); }, { passive: true }));
  P.scrollLeft = 0; paso175(P);
}
const hoja175 = () => { const P = $('#bolPags'); return P?.clientWidth ? Math.round(P.scrollLeft / ancho175(P)) : 0; };
const ir175 = i => { const P = $('#bolPags'); P?.scrollTo({ left: i * ancho175(P), behavior: 'smooth' }); };
const queda175 = i => { const P = $('#bolPags'); if (P && i) { P.scrollLeft = i * ancho175(P); paso175(P); } };   // vuelve a la hoja que se estaba mirando, sin moverse
const pagFoto175 = (id, t, h) => `<article class="pag fo175" data-t="${esc(t)}"><h4>${esc(h || t)}</h4><img data-f175="${esc(id)}" alt="${esc(h || t)}" onclick="verFoto('${esc(id)}')"></article>`;
const enc175 = (c, t) => `<header class="en175"><small>${t}</small><b>${esc(prod(c.prodId).nombre.trim())}</b><small>${fec(c.fecha)}, vale N° ${esc(c.nVale || c.folio || 's/n')}</small></header>`;
function paginas175(c) {
  const R = [], ya = new Set(), pon = (id, t, h) => { if (id && !ya.has(id)) { ya.add(id); R.push(pagFoto175(id, t, h)); } }, r = c.revIA, fr = (c.fotos || []).filter(f => f.tipo === 'Fruta');
  if (r) { if (r.fotoId) ya.add(r.fotoId); R.push(`<article class="pag an175" data-t="Análisis">${enc175(c, 'Análisis de la fruta')}${revHTML(r)}</article>`); }
  else if (fr.length) { const f = fr[fr.length - 1]; ya.add(f.id); R.push(`<article class="pag fo175" data-t="Análisis">${enc175(c, 'Análisis de la fruta')}<img data-f175="${esc(f.id)}" alt="Foto de la fruta" onclick="verFoto('${esc(f.id)}')"><p>Esta foto todavía no tiene análisis.</p>${esSec() ? '' : `<button type="button" class="btn p" onclick="analiza175('${esc(c.id)}','${esc(f.id)}',this)">Analizar la foto</button>`}</article>`); }
  pon(c.fotoVale, 'Vale', 'Foto del vale'); (c.fotos || []).forEach(f => pon(f.id, f.tipo || 'Foto', f.tipo === 'Pesa' ? 'Foto de la pesa' : f.tipo === 'Fruta' ? 'Otra foto de la fruta' : f.tipo || 'Foto'));
  return R;
}
async function analiza175(cid, fid, b) {
  const c = S.compras.find(x => x.id === cid); if (!c) return; if (!navigator.onLine) return toast('Sin internet. Prueba cuando tengas señal'); b.disabled = true; b.textContent = 'Mirando la fruta';
  c.revPend ||= { id: fid }; await repasa172(c, true); if (!F || F.id !== cid || !b.isConnected) return;
  if (c.revIA) { const k = hoja175(); editCompra(cid); queda175(k); toast('Análisis listo'); } else { b.disabled = false; b.textContent = 'Analizar la foto'; toast('La IA no pudo ahora. Se intenta sola más tarde'); }
}
function editar175(b) { const r = $('#rec108'); if (!r) return; r.hidden = false; b.hidden = true; r.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function comprobante175(cid) {
  const c = S.compras.find(x => x.id === cid), v = $('#bolPags'), s = $('#sheetIn'); if (!c || !v) return; const viejo = v.querySelector('.bol'), rec = $('#rec108'); if (!viejo) return; const bol = viejo.cloneNode(true);   // copia: el deslizar antiguo (v51) seguía torciendo la hoja original después de cambiarla de lugar
  const P = document.createElement('div'), d = document.createElement('div'); d.id = 'ver175'; P.className = 'pags'; bol.dataset.t = 'Comprobante'; bol.removeAttribute('style');
  const pasar = s.querySelector('[onclick^="pasarVale("]'), sep = s.querySelector('.bol-sep'), top = s.querySelector('.bol-top'); $('#bolDots')?.remove(); top?.remove(); v.remove(); P.id = 'bolPags'; P.append(bol); P.insertAdjacentHTML('beforeend', paginas175(c).join(''));
  d.innerHTML = `<h3>${esc(prod(c.prodId).nombre.trim())}</h3><div id="pie175"><span>Desliza para pasar la hoja</span><div id="tab175"></div></div>`; d.append(P);
  if (rec) { sep?.remove(); rec.hidden = true; if (!esSec()) { d.insertAdjacentHTML('beforeend', '<button type="button" class="btn p" onclick="editar175(this)">Editar esta compra</button>'); if (pasar) d.append(pasar); } else pasar?.remove(); rec.before(d); } else (s.querySelector('.xCerrar')?.after(d), s.contains(d) || s.prepend(d));
  libro175(P, k => document.querySelectorAll('#tab175 button').forEach((b, i) => { const on = i === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }));
  const tabs = () => { paso175(P); const H = [...P.children]; $('#tab175').innerHTML = H.length > 1 ? H.map((p, i) => `<button type="button" aria-label="${esc(p.dataset.t)}" onclick="ir175(${i})"></button>`).join('') : ''; $('#pie175').hidden = H.length < 2; H.forEach((q, i) => { const p = q.firstElementChild; let n = p.querySelector('.nh175'); if (!n) { n = document.createElement('div'); n.className = 'nh175'; p.append(n); } n.textContent = H.length > 1 ? `Hoja ${i + 1} de ${H.length}` : ''; }); paso175(P); };
  tabs(); cargarFotosRV(P);
  // la misma foto guardada dos veces sale una sola vez
  (async () => {
    const H = new Set(); if (c.revIA?.fotoId) { const x = await fotoLeer(c.revIA.fotoId).catch(() => 0); if (x) H.add(huella78(x)); }
    for (const i of P.querySelectorAll('img[data-f175]')) { const x = await fotoLeer(i.dataset.f175).catch(() => 0); if (!x) { i.outerHTML = '<p>Esta foto no está en este teléfono.</p>'; continue; } const h = huella78(x); if (H.has(h)) { i.closest('.hj175').remove(); if (P.isConnected) tabs(); continue; } H.add(h); i.src = x; }
  })();
  s.scrollTop = 0; $('#sheet').scrollTop = 0;
}
editCompra = (_e => function (cid) {
  const r = _e.apply(this, arguments); if (cid && $('#bolPags') && !$('#ver175')) { try { comprobante175(cid); } catch (e) { console.error('v175', e); const k = $('#rec108'); if (k) k.hidden = false; } } return r;
})(editCompra);

// ---------- Guardas al tiro y el porcentaje aparece solo ----------
const VIVA175 = new Set();   // compras con la foto mirándose ahora
const rango175 = r => { const b0 = n56(r?.buena_pct); if (b0 == null || r.es_frambuesa === false) return ''; const b = Math.max(0, Math.min(100, b0 + (r.v === 131 ? aj131() : 0))), a = r.an || 0; return a ? `${Math.round(Math.max(0, b - a))} a ${Math.round(Math.min(100, b + a))}%` : `${Math.round(b)}%`; };
const fruta175 = c => c.revIA ? (rango175(c.revIA) ? c.revIA.rap ? { t: `Primer vistazo ${rango175(c.revIA)}`, c: '' } : { t: `Fruta buena ${rango175(c.revIA)}`, c: clsFruta(n56(c.revIA.buena_pct)) } : { t: 'No parece frambuesa', c: 'mal' }) : VIVA175.has(c.id) ? { t: 'Mirando la fruta', c: 'va' } : c.revPend ? { t: typeof cola183 === 'function' && cola183()[c.revPend.id] ? 'Se mira en la nube' : 'Análisis pendiente', c: '' } : null;
const chapa175 = c => { const x = fruta175(c); return x ? `<div class="ch175 ${x.c}">${x.c === 'va' ? '<i></i>' : ''}${x.t}</div>` : ''; };
function llega175(yo) {   // la compra guardada puede ser otra copia: el resultado se pasa por su número, no por el objeto
  const c = S.compras.find(x => x.id === yo.id); if (!c) return; let n = 0;
  [c, F && F.id === yo.id ? F : null].forEach(q => { if (!q || q === yo) return; if (yo.revIA) q.revIA = yo.revIA; if (yo.revPend) q.revPend = yo.revPend; else delete q.revPend; q.fotos ||= []; (yo.fotos || []).forEach(f => { if (f.tipo === 'Fruta' && !q.fotos.some(x => x.id === f.id)) q.fotos.push(f); }); n++; });
  c._mod = new Date().toISOString(); guardar();
}
function pinta175(id) {   // refresca lo que se está mirando, sin tocar un formulario a medio llenar
  const v = $('#ver175'), rec = $('#rec108'); if (!F) { if (!$('#sheet').classList.contains('on') && ['inicio', 'comprar'].includes(vista)) { const y = scrollY; render(); scrollTo(0, y); } return; }
  if (F.id === id && v && (!rec || rec.hidden)) { const k = hoja175(); editCompra(id); queda175(k); }
}
revisarFruta = (_r => async function (file) {
  const yo = F; if (!yo || !file) return _r.apply(this, arguments); const antes = yo.revIA; VIVA175.add(yo.id); let r;
  try { r = await _r.apply(this, arguments); } finally { VIVA175.delete(yo.id); }
  if (CALLA172) return r; const lista = yo.revIA !== antes; if (S.compras.some(c => c.id === yo.id)) llega175(yo);
  if (lista && F !== yo && !$('#sheet.on #lis175') && S.compras.some(c => c.id === yo.id)) { toast(`${prod(yo.prodId).nombre.trim()}: ${(fruta175(yo)?.t || 'análisis listo').toLowerCase()}`); clearTimeout(toast.t); toast.t = setTimeout(() => $('#toast').style.display = 'none', 6000); }
  aviso175(); if (F !== yo) pinta175(yo.id); return r;
})(revisarFruta);
repasa172 = (_r => async function (c) {
  if (!c || VIVA175.has(c.id)) return; VIVA175.add(c.id); try { return await _r.apply(this, arguments); } finally { VIVA175.delete(c.id); llega175(c); aviso175(); if (!CALLA172 && c.revIA && !(F && F.id === c.id)) pinta175(c.id); }
})(repasa172);
// En "Recepción guardada" también sale el porcentaje, y se cambia solo cuando llega
let ULT175 = '';
function aviso175() {
  const h = $('#lis175'), c = h && S.compras.find(x => x.id === ULT175); if (!c) return; const x = fruta175(c); h.hidden = !x; if (!x) return; const g = rango175(c.revIA);
  h.className = x.c; h.innerHTML = g ? `<small>${c.revIA.rap ? 'Primer vistazo. El análisis bueno sale solo' : 'Fruta buena'}</small><b>${g}</b>` : `<small>Análisis de la fruta</small><b class="t">${x.c === 'va' ? '<i></i>' : ''}${x.t}</b>`;
}
listo = (_l => function (c) {
  const r = _l.apply(this, arguments), q = $('#sheetIn .calc'); if (!c || !q) return r; ULT175 = c.id; q.insertAdjacentHTML('beforebegin', '<div id="lis175" hidden></div>'); aviso175();
  setTimeout(() => { aviso175(); const z = S.compras.find(x => x.id === c.id), n = z ? (z.fotos || []).length + (z.fotoVale ? 1 : 0) : 0; if (z && q.isConnected) q.innerHTML = q.innerHTML.replace(/<br>Fotos guardadas: <b>\d+<\/b>/, n ? `<br>Fotos guardadas: <b>${n}</b>` : ''); }, 60); return r;
})(listo);
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(pendientes172, 3000); });
guardarCompra = (_g => function () { const yo = F, r = _g.apply(this, arguments); if (yo && VIVA175.has(yo.id) && S.compras.some(c => c.id === yo.id)) aviso175(); return r; })(guardarCompra);
listaCompras = (_l => function () {
  const M = new Map(S.compras.map(c => [c.id, c])); return _l.apply(this, arguments).replace(/onclick="editCompra\('([^']+)'\)">([\s\S]*?<div class="d">[\s\S]*?<\/div>)/g, (m, i) => M.has(i) ? m + chapa175(M.get(i)) : m);
})(listaCompras);
render = (_r => function () {   // en Inicio, la fruta que recibiste hoy
  const r = _r.apply(this, arguments); try {
    if (vista !== 'inicio' || esSec()) return r; const m = document.querySelector('#app main'), L = S.compras.filter(c => c.fecha === HOY() && fruta175(c)).sort((a, b) => num(b.folio) - num(a.folio)); if (!m || !L.length || m.querySelector('.fh175')) return r;
    const fm = m.querySelector('.fm132'), g0 = [...m.querySelectorAll('.cg174')].pop(); if (fm && g0 && !(g0.compareDocumentPosition(fm) & 4)) g0.after(fm); const h = `<section class="card fh175"><h2>Fruta de hoy</h2>${L.map(c => { const x = fruta175(c); return `<button type="button" onclick="editCompra('${c.id}')"><span><b>${esc(prod(c.prodId).nombre.trim())}</b><small>${kg98(kgNeto(c))}</small></span><strong class="${x.c}">${x.c === 'va' ? '<i></i>' : ''}${rango175(c.revIA) || x.t}${c.revIA?.rap ? '<small>vistazo</small>' : ''}</strong></button>`; }).join('')}</section>`, g = fm || g0; g ? g.insertAdjacentHTML('afterend', h) : m.insertAdjacentHTML('afterbegin', h);
  } catch (e) { console.error('v175', e); } return r;
})(render);

document.head.insertAdjacentHTML('beforeend', `<style id="css175">
.ch175{display:flex;align-items:center;gap:7px;margin-top:4px;font-size:15px;font-weight:600;color:var(--tx2)}.ch175.bien,.fh175 .bien{color:var(--ok)}.ch175.reg,.fh175 .reg{color:var(--warn,#d99a1e)}.ch175.mal,.fh175 .mal{color:var(--bad)}.ch175 i,.fh175 strong i{flex:none;width:14px;height:14px;border-radius:50%;border:2.5px solid color-mix(in srgb,var(--tx) 25%,transparent);border-top-color:var(--tx);animation:g175 .9s linear infinite}@keyframes g175{to{transform:rotate(1turn)}}@media(prefers-reduced-motion:reduce){.ch175 i,.fh175 strong i{animation-duration:4s}}
#app main .fh175{padding:16px;cursor:default}#app main .fh175 h2{margin:0 0 4px;padding:0;font-size:20px}.fh175 button{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;min-height:58px;padding:8px 0;border:0;border-top:1px solid color-mix(in srgb,var(--tx) 13%,transparent);background:none;color:var(--tx);font:inherit;text-align:left;cursor:pointer}.fh175 h2+button{border-top:0}.fh175 button b{display:block;font-size:17px}.fh175 small{font-size:14px;color:var(--tx2)}.fh175 strong{display:flex;align-items:center;gap:8px;font-size:20px;text-align:right}.fh175 strong.va,.fh175 strong:not([class]),.fh175 strong[class=""]{font-size:16px;color:var(--tx2)}
#lis175{margin:0 0 12px;padding:14px 16px;border-radius:20px;background:color-mix(in srgb,var(--tx) 9%,transparent)}#lis175 small{display:block;font-size:15px;color:var(--tx2)}#lis175 b{display:flex;align-items:center;gap:10px;font-size:34px;line-height:1.15;letter-spacing:-.02em}#lis175 b.t{font-size:20px}#lis175.bien b{color:var(--ok)}#lis175.reg b{color:var(--warn)}#lis175.mal b{color:var(--bad)}#lis175 i{width:18px;height:18px;border-radius:50%;border:3px solid color-mix(in srgb,var(--tx) 25%,transparent);border-top-color:var(--tx);animation:g175 .9s linear infinite}
#sheet.con108 #rec108.ed #quien108{margin:-54px 14px 14px}
#rec108[hidden]{display:none!important}#sheet.rec108 #ver175{padding:20px 14px 24px}#ver175>h3{margin:0 60px 14px 2px;font-size:26px;line-height:1.2;overflow-wrap:anywhere}
#tab175{display:flex}#tab175 button{width:30px;height:32px;padding:0;border:0;background:none;cursor:pointer}#tab175 button:before{content:'';display:block;width:9px;height:9px;margin:auto;border-radius:50%;background:var(--tx);opacity:.3;transition:opacity .2s,transform .2s}#tab175 button.on:before{opacity:1;transform:scale(1.25)}
.lb175{padding-left:0!important;padding-right:0!important;overscroll-behavior-x:contain}.hj175{flex:0 0 100%;min-width:0;display:flex;scroll-snap-align:start;scroll-snap-stop:always}.hj175>.pag{flex:1 1 100%;width:100%;scroll-snap-align:none;transition:none}#ver175 .pags{align-items:stretch;padding:4px 0 14px}#ver175 .pag{position:relative;display:flex;flex-direction:column}#ver175 .pag:after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(90deg,rgba(60,40,10,.22),transparent 20px)}.nh175{margin-top:auto;padding-top:16px;text-align:center;font-size:14px;color:#8a7f6a}.nh175:empty{display:none}
.en175{display:block!important;margin:0 0 12px!important;padding:0 0 12px!important;border-bottom:1px dashed #d9d1bf}.en175 small{display:block;font-size:14px;color:#7a705c}.en175 b{display:block;font-size:20px;line-height:1.25;color:#1d1b16}
#pie175{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:32px;margin:0 2px 8px;font-size:15px;color:var(--tx2)}#pie175[hidden]{display:none}.fh175 strong{flex-wrap:wrap;justify-content:flex-end}.fh175 strong small{width:100%;font-weight:500}#ver175 .pag{--tx:#1d1b16;--tx2:#5f5646;--line:#e2d9c6;--card:#f6f1e4;--card2:#f6f1e4;color:#1d1b16}#ver175 .pag>h4{margin:0 0 12px;font-size:20px;color:#1d1b16}
.fo175 img{display:block;width:100%;min-height:200px;max-height:66vh;object-fit:contain;border-radius:10px;background:#eee7d8;cursor:zoom-in}.fo175 p{margin:14px 0 4px;font-size:16px;color:#5f5646}#ver175 .an175 .rv-ver img{display:block;width:100%}
#ver175 .pag,#ver175 .pag *{font-family:-apple-system,system-ui,'Segoe UI',sans-serif}#ver175 .bol>header{padding:0;margin:0 0 6px}
#ver175>.btn{margin-top:10px}
</style>`);
