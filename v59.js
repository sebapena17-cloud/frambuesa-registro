'use strict';
// v59: fotos más flexibles.
// - Toda foto se puede sacar con la cámara o elegir de la galería.
// - Se puede guardar o cerrar la carga sin foto: queda "foto pendiente" y la app la recuerda hasta que la pongas,
//   o hasta que anotes por qué no hay foto.
// - Zoom (pellizcar, doble toque, arrastrar) en cualquier imagen.
// - La revisión de fruta con IA muestra la foto con las frutas malas marcadas.

// ---------- Falta la foto: ponerla ahora, después, o explicar por qué no hay ----------
function faltaFoto(que, seguir) {
  document.getElementById('ff59')?.remove();
  const d = document.createElement('div'); d.id = 'ff59';
  d.innerHTML = `<div class="ff-box" role="dialog" aria-label="Falta la foto">
    <b class="ff-t">Falta la foto ${que}</b>
    <p class="ff-s">Es tu respaldo. Si ahora no alcanzas, guárdalo igual y la pones después desde la galería.</p>
    <button class="btn p" id="ffAhora">Ponerla ahora</button>
    <button class="btn" id="ffDesp">Guardar y ponerla después</button>
    <button class="btn" id="ffNo">No tengo foto</button>
    <div id="ffMot" hidden><label class="ff-l" for="ffTxt">¿Por qué no hay foto?</label>
      <input id="ffTxt" placeholder="Ej: se me olvidó, el productor no tenía vale">
      <button class="btn p" id="ffOk">Guardar sin foto</button></div>
  </div>`;
  document.body.appendChild(d);
  const cerrarFF = () => d.remove();
  d.addEventListener('click', e => { if (e.target === d) cerrarFF(); });
  d.querySelector('#ffAhora').onclick = () => { cerrarFF(); const b = $('#valeBox') && /vale|cuaderno/.test(que) ? $('#valeBox') : ($('#fotosBox') || $('#valeBox')); b?.scrollIntoView({ behavior: 'smooth', block: 'center' }); b?.classList.add('ff-luz'); setTimeout(() => b?.classList.remove('ff-luz'), 1600); };
  d.querySelector('#ffDesp').onclick = () => { cerrarFF(); if (!F) return; F.sinFotoOk = true; F.fotoPend = que; delete F.sinFotoMotivo; seguir(); toast('Guardado. Te voy a recordar la foto'); };
  d.querySelector('#ffNo').onclick = () => { d.querySelector('#ffMot').hidden = false; d.querySelector('#ffTxt').focus(); };
  d.querySelector('#ffOk').onclick = () => {
    const m = d.querySelector('#ffTxt').value.trim(); if (!m) return toast('Escribe por qué no hay foto');
    cerrarFF(); if (!F) return; F.sinFotoOk = true; F.fotoPend = que; F.sinFotoMotivo = m; seguir();
  };
}

// La carga copia sus datos a mano: que también guarde lo de la foto pendiente
const _gk59 = guardarCarga;
guardarCarga = function (...a) {
  const fl = F && F._carga ? { sinFotoOk: F.sinFotoOk, fotoPend: F.fotoPend, sinFotoMotivo: F.sinFotoMotivo, kid: F.id } : null;
  const r = _gk59.apply(this, a);
  if (fl && fl.sinFotoOk) { const k = cargas().find(x => x.id === fl.kid); if (k) { Object.assign(k, { sinFotoOk: true, fotoPend: fl.fotoPend }); if (fl.sinFotoMotivo) k.sinFotoMotivo = fl.sinFotoMotivo; guardar(); } }
  return r;
};
// ---------- Fotos pendientes ----------
const tieneGuia59 = v => (v.fotos || []).some(f => /^Guía/.test(f.tipo));
function fotosPendientes() {
  const L = [], pend = o => o.sinFotoOk && !o.sinFotoMotivo;
  S.compras.forEach(c => { if ((pend(c) || (c.faltaFoto && !c.sinFotoMotivo)) && !c.fotoVale) L.push({ q: 'Vale de ' + (prod(c.prodId)?.nombre || 'productor'), f: c.fecha, ab: `editCompra('${c.id}')`, l: 'compras', id: c.id }); });
  cargas().forEach(k => { if (pend(k) && !(k.fotos || []).length) L.push({ q: 'Foto de la carga', f: k.fecha, ab: `cerrarCarga('${k.id}')`, l: 'cargas', id: k.id }); });
  S.ventas.forEach(v => { if (pend(v) && !tieneGuia59(v) && !(v.fotos || []).length) L.push({ q: 'Guía de la venta', f: v.fecha, ab: `editVenta('${v.id}')`, l: 'ventas', id: v.id }); });
  (S.gastos || []).forEach(g => { if (pend(g) && !g.fotoVale && !(g.fotos || []).length) L.push({ q: 'Boleta: ' + (g.desc || g.cat || 'gasto'), f: g.fecha, ab: `editGasto('${g.id}')`, l: 'gastos', id: g.id }); });
  (S.stockCajas || []).forEach(s => { if (pend(s) && !(s.fotos || []).length) L.push({ q: 'Foto del conteo de cajas', f: s.fecha, ab: `editStock('${s.id}')`, l: 'stockCajas', id: s.id }); });
  return L.sort((a, b) => (a.f || '').localeCompare(b.f || ''));
}
// Cuando la foto llega, el pendiente se borra solo
function limpiarPendientes() {
  let cambio = false;
  const ok = (o, tiene) => { if (o.sinFotoOk && tiene) { delete o.sinFotoOk; delete o.fotoPend; delete o.sinFotoMotivo; cambio = true; } };
  S.compras.forEach(c => { ok(c, !!c.fotoVale); if (c.fotoVale && c.faltaFoto) { delete c.faltaFoto; cambio = true; } });
  cargas().forEach(k => ok(k, (k.fotos || []).length));
  S.ventas.forEach(v => ok(v, (v.fotos || []).length));
  (S.gastos || []).forEach(g => ok(g, g.fotoVale || (g.fotos || []).length));
  (S.stockCajas || []).forEach(s => ok(s, (s.fotos || []).length));
  if (cambio) guardar();
}
function hojaPendientes() {
  const L = fotosPendientes();
  hoja(`<h3>Fotos que faltan</h3><p class="sub">Toca cada una y pon la foto desde la galería o la cámara. Si de verdad no tienes, anota por qué.</p>
    ${L.length ? L.map(p => `<div class="fp-i"><div class="fp-t" onclick="${p.ab}"><b>${esc(p.q)}</b><small>${fec(p.f)}</small></div>
      <button class="btn s" onclick="${p.ab}">Poner foto</button><button class="btn s fp-no" onclick="excusaPend('${p.l}','${p.id}')">No tengo</button></div>`).join('')
      : '<p class="sub">No falta ninguna foto. Todo con respaldo.</p>'}
    <button class="btn" onclick="cerrar()">Listo</button>`);
}
function excusaPend(lista, oid) {
  const arr = lista === 'cargas' ? cargas() : (S[lista] || []), o = arr.find(x => x.id === oid); if (!o) return;
  const m = prompt('¿Por qué no hay foto? Ej: se me olvidó, se borró del teléfono'); if (!m || !m.trim()) return;
  o.sinFotoMotivo = m.trim(); o.sinFotoOk = true; delete o.faltaFoto; guardar(); toast('Anotado'); hojaPendientes(); render();
}
const _ini59 = V.inicio;
V.inicio = function (...a) {
  const h = _ini59.apply(this, a); if (a[0]) return h;
  limpiarPendientes();
  const n = fotosPendientes().length, h2 = h.replace(/<div class="aviso[^"]*"[^>]*onclick="hojaFaltaFoto\(\)"[^>]*>[\s\S]*?<\/div>/, '');
  if (!n) return h2;
  return h2.replace('<main>', `<main><div class="aviso fp-av" onclick="hojaPendientes()"><b>${n === 1 ? 'Falta 1 foto' : 'Faltan ' + n + ' fotos'} de respaldo</b> · toca para ponerlas</div>`);
};
// Insistir: al abrir la app y al volver a ella (máximo cada 40 minutos)
function recordarFotos() {
  limpiarPendientes();
  const L = fotosPendientes(); if (!L.length || document.getElementById('ff59') || $('#sheet')?.classList.contains('on')) return;
  const ult = +localStorage.getItem('fp59-ult') || 0; if (Date.now() - ult < 40 * 60 * 1000) return;
  localStorage.setItem('fp59-ult', Date.now());
  const d = document.createElement('div'); d.id = 'ff59';
  d.innerHTML = `<div class="ff-box"><b class="ff-t">${L.length === 1 ? 'Te falta 1 foto' : 'Te faltan ' + L.length + ' fotos'}</b>
    <p class="ff-s">${L.slice(0, 3).map(p => esc(p.q) + ' del ' + fec(p.f).slice(0, 5)).join('<br>')}${L.length > 3 ? '<br>y ' + (L.length - 3) + ' más' : ''}</p>
    <button class="btn p" id="ffIr">Ponerlas ahora</button><button class="btn" id="ffLuego">Después</button></div>`;
  document.body.appendChild(d);
  d.querySelector('#ffIr').onclick = () => { d.remove(); hojaPendientes(); };
  d.querySelector('#ffLuego').onclick = () => d.remove();
}
setTimeout(recordarFotos, 1800);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(recordarFotos, 800); });

// ---------- Cámara o galería en todas las fotos ----------
function botonesGaleria(root) {
  root.querySelectorAll('input[type=file][capture]:not([data-g59])').forEach(inp => {
    inp.dataset.g59 = '1';
    const lab = inp.closest('label'); if (!lab || !lab.parentNode) return;
    const fn = (inp.getAttribute('onchange') || '').split('(')[0];
    const ya = [...lab.parentNode.querySelectorAll('input[type=file]:not([capture])')].some(i => (i.getAttribute('onchange') || '').split('(')[0] === fn);
    if (ya) return;
    if (lab.parentNode.classList.contains('row')) { inp.removeAttribute('capture'); return; } // botones chicos: el teléfono ofrece cámara o fototeca
    const g = document.createElement('label');
    g.className = 'btn g59' + (lab.classList.contains('s') ? ' s' : '');
    g.textContent = 'Galería';
    const i2 = document.createElement('input'); i2.type = 'file'; i2.accept = inp.accept || 'image/*'; i2.hidden = true; i2.dataset.g59 = '1';
    if (inp.multiple) i2.multiple = true;
    i2.setAttribute('onchange', inp.getAttribute('onchange') || '');
    g.appendChild(i2);
    const w = document.createElement('div'); w.className = 'g59w';
    lab.parentNode.insertBefore(w, lab); w.appendChild(lab); w.appendChild(g);
  });
}

// ---------- Zoom en cualquier imagen ----------
function abrirZoom(contenido) {
  document.getElementById('zm59')?.remove();
  const z = document.createElement('div'); z.id = 'zm59';
  z.innerHTML = `<div class="zm-in"></div><button class="zm-x" aria-label="Cerrar">✕</button><div class="zm-h">Pellizca o toca dos veces para acercar</div>`;
  const inn = z.querySelector('.zm-in');
  if (typeof contenido === 'string') { const im = new Image(); im.src = contenido; im.className = 'zm-img'; inn.appendChild(im); }
  else { const c = contenido.cloneNode(true); c.classList.add('zm-img'); inn.appendChild(c); }
  document.body.appendChild(z);
  z.querySelector('.zm-x').onclick = () => z.remove();
  hacerZoomable(z, inn);
}
function hacerZoomable(z, inn) {
  z.style.touchAction = 'none';
  let s = 1, x = 0, y = 0, P = new Map(), d0 = 0, s0 = 1, m0 = null, ultTap = 0;
  const pon = () => { inn.style.transform = `translate(${x}px,${y}px) scale(${s})`; inn.style.transformOrigin = 'center center'; };
  const dist = () => { const [a, b] = [...P.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  const libre = e => e.target.closest('button,.btn,a,input');
  z.addEventListener('pointerdown', e => {
    if (libre(e)) return;
    P.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (P.size === 2) { d0 = dist() || 1; s0 = s; } else { m0 = { x: e.clientX - x, y: e.clientY - y }; }
    const t = Date.now(); if (P.size === 1 && t - ultTap < 300) { if (s > 1) { s = 1; x = 0; y = 0; } else s = 2.6; pon(); } ultTap = t;
  });
  z.addEventListener('pointermove', e => {
    if (!P.has(e.pointerId)) return; e.preventDefault(); P.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (P.size === 2) { s = Math.min(6, Math.max(1, s0 * dist() / d0)); pon(); }
    else if (P.size === 1 && s > 1 && m0) { x = e.clientX - m0.x; y = e.clientY - m0.y; pon(); }
  });
  const fin = e => { P.delete(e.pointerId); if (s <= 1.02) { s = 1; x = 0; y = 0; pon(); } if (P.size === 1) { const [p] = [...P.values()]; m0 = { x: p.x - x, y: p.y - y }; } };
  z.addEventListener('pointerup', fin); z.addEventListener('pointercancel', fin);
  z.addEventListener('wheel', e => { e.preventDefault(); s = Math.min(6, Math.max(1, s * (e.deltaY < 0 ? 1.15 : 0.87))); if (s === 1) { x = 0; y = 0; } pon(); }, { passive: false });
}
// La vista de foto de siempre (verFoto) también hace zoom, sin pasos extra
function zoomEnVerFoto(o) {
  if (o.dataset.z59) return; o.dataset.z59 = '1';
  const im = o.querySelector('img'); if (!im) return;
  hacerZoomable(o, im);
  o.insertAdjacentHTML('beforeend', '<div class="zm-h zm-h2">Pellizca o toca dos veces para acercar</div>');
}
document.addEventListener('click', e => {
  const rv = e.target.closest('.rv-ver'); if (rv) { e.preventDefault(); e.stopPropagation(); return abrirZoom(rv); }
  const im = e.target.closest('img'); if (!im || im.closest('#zm59,#verFoto,button,label,a,.no-zoom')) return;
  if (im.closest('[onclick]')) return; // ya abre su vista (con Quitar foto), que también tiene zoom
  if ((im.naturalWidth || 0) < 120 || !im.src) return;
  e.preventDefault(); e.stopPropagation(); abrirZoom(im.src);
}, true);

// ---------- La IA muestra dónde ve la fruta mala ----------
function rvFoto(r) {
  if (!r?.fotoId) return '';
  const M = (r.marcas || []).filter(m => Array.isArray(m.b) && m.b.length === 4);
  const caja = m => { const [y1, x1, y2, x2] = m.b.map(Number); return `<i class="rv-m ${m.t === 'descarte' ? 'des' : 'blk'}" style="left:${x1 / 10}%;top:${y1 / 10}%;width:${Math.max(1.5, (x2 - x1) / 10)}%;height:${Math.max(1.5, (y2 - y1) / 10)}%" title="${esc(m.d || '')}"></i>`; };
  return `<div class="rv-ver"><img data-rf="${esc(r.fotoId)}"${r.solo ? ' data-solo' : ''} alt="Foto de la fruta revisada">${M.map(caja).join('')}</div>
    ${M.length ? `<div class="rv-ley"><span><i class="blk"></i>va a block</span><span><i class="des"></i>descarte</span><span>sin marca: buena</span></div>` : r.marcas ? '<div class="rv-ley"><span>La IA no marcó fruta mala en la foto</span></div>' : ''}`;
}
function cargarFotosRV(root) {
  root.querySelectorAll('img[data-rf]:not([src])').forEach(i => fotoLeer(i.dataset.rf).then(v => { if (v) { if (i.hasAttribute('data-solo')) i.onload = () => { i.onload = null; tapa176(i); }; i.src = v; } else i.closest('.rv-ver')?.remove(); }));
}

// ---------- Observador: aplica todo lo de arriba a lo que se va dibujando ----------
new MutationObserver(ms => {
  for (const m of ms) for (const n of m.addedNodes) {
    if (n.nodeType !== 1) continue;
    if (n.id === 'verFoto') zoomEnVerFoto(n);
    botonesGaleria(n.parentNode || n); cargarFotosRV(n.parentNode || n);
  }
}).observe(document.body, { childList: true, subtree: true });
botonesGaleria(document.body); cargarFotosRV(document.body);

if (!document.getElementById('css59')) document.head.insertAdjacentHTML('beforeend', `<style id="css59">
#ff59{position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;padding:12px 12px calc(12px + env(safe-area-inset-bottom))}
.ff-box{width:100%;max-width:460px;background:var(--card,#fff);color:var(--tx,#111);border-radius:22px;padding:20px 18px 14px;box-shadow:0 10px 40px rgba(0,0,0,.3);animation:ff59in .22s ease-out}
@keyframes ff59in{from{transform:translateY(30px);opacity:0}}
.ff-t{font-size:19px;display:block}.ff-s{font-size:14px;color:var(--tx2,#666);margin:6px 0 14px;line-height:1.4}
.ff-box .btn{margin-top:8px}.ff-l{display:block;font-size:13px;margin:12px 0 6px;color:var(--tx2,#666)}.ff-box input{width:100%}
.ff-luz{outline:3px solid var(--acc,#c2185b);outline-offset:4px;border-radius:14px;transition:outline .3s}
.fp-av{border-left:4px solid #c27c0e;cursor:pointer}
.fp-i{display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--line,#eee)}
.fp-t{flex:1;min-width:0;cursor:pointer}.fp-t b{display:block;font-size:15px}.fp-t small{color:var(--tx2,#888)}
.fp-i .btn{width:auto;margin:0;padding:0 12px;min-height:40px}.fp-no{color:var(--tx2,#666)}
.g59w{display:flex;gap:8px;align-items:stretch}.g59w>label:first-child{flex:1}.g59w>.g59{flex:0 0 auto;width:auto;padding:0 16px}
#zm59{position:fixed;inset:0;z-index:60;background:#000;overflow:hidden;touch-action:none;display:flex;align-items:center;justify-content:center}
#zm59 .zm-in{transform-origin:center center;will-change:transform;max-width:100%;max-height:100%;display:flex}
#zm59 .zm-img{max-width:100vw;max-height:100vh;object-fit:contain;display:block}
#zm59 .rv-ver.zm-img{width:100vw;max-height:none;margin:0}
.zm-x{position:absolute;top:calc(12px + env(safe-area-inset-top));right:12px;width:46px;height:46px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;font-size:20px}
.zm-h{position:absolute;bottom:calc(16px + env(safe-area-inset-bottom));left:0;right:0;text-align:center;color:rgba(255,255,255,.7);font-size:13px;pointer-events:none}
.zm-h2{bottom:calc(76px + env(safe-area-inset-bottom))}
.rv-ver{position:relative;margin:10px 0 6px;border-radius:14px;overflow:hidden;cursor:zoom-in;background:#111}
.rv-ver img{display:block;width:100%;height:auto}
.rv-m{position:absolute;border:2px solid;border-radius:6px;box-shadow:0 0 0 1px rgba(0,0,0,.35)}
.rv-m.blk{border-color:#f2b705;background:rgba(242,183,5,.12)}.rv-m.des{border-color:#e53935;background:rgba(229,57,53,.15)}
.rv-ley{display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:var(--tx2,#888);margin-bottom:6px}
.rv-ley i{display:inline-block;width:11px;height:11px;border-radius:3px;border:2px solid;margin-right:5px;vertical-align:-1px}
.rv-ley i.blk{border-color:#f2b705}.rv-ley i.des{border-color:#e53935}
</style>`);
render();

// ---------- Revisión de fruta: más liviana, con contador y sin quedarse pegada ----------
revisarFruta = async function (file) {
  if (!file || !F) return;
  const yo = F, t0 = Date.now();
  const caja = () => $('#revRes');
  const tic = () => { const c = caja(); if (c && F === yo) c.innerHTML = `<div class="rv-esp"><span class="rv-sp"></span><div><b>Mirando la fruta... ${Math.round((Date.now() - t0) / 1000)} s</b><small>Puede tardar hasta un minuto. No cierres esta ventana.</small></div></div>`; };
  tic(); const iv = setInterval(tic, 1000);
  try {
    const d = await comprimir(file, 1280), k = 'f' + id(); await fotoGuardar(k, d);
    (yo.fotos ||= []).push({ id: k, tipo: 'Fruta', ts: new Date().toISOString() }); if (F === yo) repintarFotos();
    const t = await Promise.race([
      llamarGemini([{ text: PROMPT_FRUTA }, { inline_data: { mime_type: 'image/jpeg', data: d.split(',')[1] } }]),
      new Promise((_, no) => setTimeout(() => no(new Error('lenta')), 150000))
    ]);
    const r = JSON.parse(String(t).replace(/^```json\s*|```$/g, '') || '{}'); r.fotoId = k; r.ts = new Date().toISOString();
    yo.revIA = r;
    try { sonar(n56(r.buena_pct) >= 60 ? 'ok' : 'error'); } catch (e) {}
    if (F !== yo) toast('La revisión de la fruta quedó lista');
  } catch (e) {
    toast(e.message === 'lenta' ? 'La IA se demoró mucho. La foto quedó guardada: prueba "Revisar otra vez" en un rato.' : msgError(e));
  } finally { clearInterval(iv); }
  if (F === yo) pintarRev();
};
document.head.insertAdjacentHTML('beforeend', `<style>
.rv-esp{display:flex;gap:12px;align-items:center;padding:10px 0}.rv-esp b{display:block;font-size:15px}.rv-esp small{color:var(--tx2,#888);font-size:12.5px}
.rv-sp{width:22px;height:22px;flex:0 0 22px;border-radius:50%;border:3px solid var(--line,#ddd);border-top-color:var(--acc,#c2185b);animation:rvsp .8s linear infinite}
@keyframes rvsp{to{transform:rotate(360deg)}}
</style>`);
