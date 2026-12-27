'use strict';
// v77: (1) Cuaderno de vales: cada vale con el mismo diseño de "Así llenas el vale" y su foto, pasando hojas de lado.
// (2) Toda la app quieta: sin zoom con los dedos ni pantalla que se corre para los lados (zoom solo en las fotos).
// (3) Libro de pagos: fotos en grande y sin repetidas.

// ---------- (2) App quieta ----------
(() => {
  const m = document.querySelector('meta[name=viewport]');
  if (m) m.content = 'width=device-width,initial-scale=1,viewport-fit=cover,maximum-scale=1,user-scalable=no';
  const enFoto = e => e.target && e.target.closest && e.target.closest('#zm59');
  ['gesturestart', 'gesturechange'].forEach(t => document.addEventListener(t, e => { if (!enFoto(e)) e.preventDefault(); }, { passive: false }));
  document.addEventListener('touchmove', e => { if (e.touches.length > 1 && !enFoto(e)) e.preventDefault(); }, { passive: false });
  document.head.insertAdjacentHTML('beforeend', `<style id="css77q">
html,body{overflow-x:hidden;max-width:100%;touch-action:manipulation;-webkit-text-size-adjust:100%}
input,select,textarea{font-size:16px}
.pags,.pags76,#cua77 .pgs{touch-action:pan-x pan-y;overscroll-behavior-x:contain}
img{-webkit-user-drag:none;-webkit-touch-callout:none}
</style>`);
})();

// ---------- (1) Cuaderno de vales ----------
function valeHTML77(c) {
  const old = F; F = c; let h = ''; try { h = valeGuiaHTML(); } finally { F = old; }
  return h.replace('<small>Así llenas el vale</small>', '');
}
let CUA = null;
function abrirCuaderno(ids, desde) {
  const C = ids.map(id => S.compras.find(c => c.id === id)).filter(Boolean);
  if (!C.length) return toast('No hay vales');
  CUA = C;
  document.getElementById('cua77')?.remove();
  const d = document.createElement('div'); d.id = 'cua77';
  d.innerHTML = `<div class="bar76"><span id="cuaPos">1 de ${C.length}</span><button onclick="cerrarCuaderno()" aria-label="Cerrar">✕</button></div>
   <div class="pgs" id="cuaPgs">${C.map((c, i) => {
     const deb = debeCompra(c);
     return `<section class="hj77"><div class="pap77">
      <div class="sub" style="margin-bottom:6px">Hoja ${i + 1} de ${C.length} · ${esc(prod(c.prodId).nombre)}</div>
      ${valeHTML77(c)}
      <div class="est77 ${deb > 1 ? 'mal' : 'bien'}">${deb > 1 ? 'Le debes ' + clp(deb) : 'Pagado'}</div>
      ${c.fotoVale && c.fotoVale !== '__pend' ? `<div class="ft77" data-f="${c.fotoVale}" onclick="verFoto('${c.fotoVale}')"><span class="sub">Cargando foto del vale...</span></div>` : `<p class="sub" style="text-align:center;margin-top:14px">Este vale no tiene foto.</p>${esSec() ? '' : `<label class="btn p">Sacarle la foto al vale<input type="file" accept="image/*" capture="environment" data-g59="1" hidden onchange="fotoCua77('${c.id}',this.files[0])"></label><label class="btn">Elegir de la galería<input type="file" accept="image/*" data-g59="1" hidden onchange="fotoCua77('${c.id}',this.files[0])"></label>`}`}
     </div></section>`; }).join('')}</div>`;
  document.body.appendChild(d);
  const P = d.querySelector('#cuaPgs'), ps = [...P.children];
  const ef = () => {
    const w = P.clientWidth || 1;
    ps.forEach(p => { const a = Math.max(-1, Math.min(1, (p.offsetLeft - P.scrollLeft) / w));
      p.style.transformOrigin = a < 0 ? 'left center' : 'right center';
      p.firstElementChild.style.transform = `perspective(1400px) rotateY(${a * 55}deg)`;
      p.firstElementChild.style.filter = `brightness(${1 - Math.abs(a) * .25})`; });
    const k = Math.round(P.scrollLeft / w); document.getElementById('cuaPos').textContent = `${k + 1} de ${C.length}`; cargaCua(k);
  };
  P.addEventListener('scroll', () => requestAnimationFrame(ef), { passive: true });
  if (desde) P.scrollLeft = desde * P.clientWidth;
  ef();
}
function cargaCua(k) {
  const ps = document.querySelectorAll('#cuaPgs .hj77');
  [k - 1, k, k + 1].forEach(i => { const el = ps[i] && ps[i].querySelector('.ft77[data-f]:not(.ok)'); if (!el) return; el.classList.add('ok');
    fotoLeer(el.dataset.f).then(v => { el.innerHTML = v ? `<img src="${v}" alt="Foto del vale">` : '<span class="sub">Foto no disponible en este teléfono</span>'; }); });
}
async function fotoCua77(cid, file) {
  const c = S.compras.find(x => x.id === cid); if (!c || !file) return; const ids = CUA.map(x => x.id);
  try { const k = 'f' + id(); await fotoGuardar(k, await comprimir(file, 1600)); c.fotoVale = k; delete c.faltaFoto; delete c.fotoPend; c._mod = new Date().toISOString(); guardar(); } catch (e) { console.error('v77', e); return toast('No se guardó la foto, sácala de nuevo'); }
  toast('Foto del vale guardada'); abrirCuaderno(ids, ids.indexOf(cid));
}
function cerrarCuaderno() { document.getElementById('cua77')?.remove(); CUA = null; }
const idsPeriodo77 = () => { const [f] = filtroLib(LIB.per); return S.compras.filter(c => f(c.fecha)).sort((a, b) => (num(a.folio) - num(b.folio)) || a.fecha.localeCompare(b.fecha)).map(c => c.id); };
function abrirValeLib(cid) { const ids = idsPeriodo77(); if (!ids.includes(cid)) ids.unshift(cid); abrirCuaderno(ids, ids.indexOf(cid)); }

// Vales del libro: tocarlos abre el cuaderno
const _pp77 = paginaPago76;
paginaPago76 = function (g, i, n, conFotos) {
  let h = _pp77.apply(this, arguments);
  if (!conFotos) [...g.cs].forEach(c => { h = h.replace(`<div class="vale75"><div class="vh75"><b>Vale N° ${esc(c.folio || 's/n')}</b>`, `<div class="vale75 tap77" onclick="abrirValeLib('${c.id}')"><div class="vh75"><b>Vale N° ${esc(c.folio || 's/n')} ›</b>`); });
  return h;
};
const _hl77 = hojaLibro;
hojaLibro = function () {
  _hl77.apply(this, arguments);
  const b = [...document.querySelectorAll('#sheetIn button')].find(x => x.textContent === 'Abrir libro');
  if (b && idsPeriodo77().length) b.insertAdjacentHTML('afterend', `<button class="btn" onclick="abrirCuaderno(idsPeriodo77())">Cuaderno de vales (${idsPeriodo77().length})</button>`);
};

// ---------- (3) Fotos grandes y sin repetidas ----------
const _fdg77 = fotosDeGrupo;
fotosDeGrupo = function (g) {
  const L = _fdg77.apply(this, arguments), vale = new Set([...g.cs].map(c => c.fotoVale));
  // primero la del vale, después el resto
  return L.sort((a, b) => (vale.has(b.id) - vale.has(a.id)));
};
const huella77 = v => v ? v.length + ':' + v.slice(-400) : '';
const _cfl77 = cargarFotosLib;
cargarFotosLib = function (i) {
  const ps = document.querySelectorAll('#pags76 .pg76');
  [i - 1, i, i + 1].forEach(k => { const p = ps[k]; if (!p || p._ok77) return; p._ok77 = 1;
    const vistas = new Set();
    p.querySelectorAll('img[data-f]').forEach(im => fotoLeer(im.dataset.f).then(v => {
      const fig = im.closest('figure'); if (!v) { fig?.remove(); return; }
      const h = huella77(v); if (vistas.has(h)) { fig?.remove(); return; } vistas.add(h); im.src = v;
      const n = p.querySelectorAll('.fot76 figure').length, t = p.querySelector('.h76s'); if (t) t.textContent = `Fotos (${n})`;
    }));
  });
};
const _cl77 = compartirLibro;
compartirLibro = async function () {
  const _fl = window.fotoChica; const vistas = new Set();
  window.fotoChica = async id => { const v = await _fl(id); const h = huella77(v); if (!v || vistas.has(h)) return ''; vistas.add(h); return v; };
  try { await _cl77.apply(this, arguments); } finally { window.fotoChica = _fl; }
};

document.head.insertAdjacentHTML('beforeend', `<style id="css77">
#cua77{position:fixed;inset:0;z-index:16;background:#d9d4c7;display:flex;flex-direction:column}
#cua77 .pgs{flex:1;display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none}
#cua77 .pgs::-webkit-scrollbar{display:none}
.hj77{flex:0 0 100%;scroll-snap-align:center;scroll-snap-stop:always;overflow-y:auto;overscroll-behavior:contain;padding:6px 14px calc(30px + env(safe-area-inset-bottom))}
.pap77{max-width:520px;margin:0 auto;background:#fffdf7;border-radius:4px 14px 14px 4px;box-shadow:0 8px 24px rgba(0,0,0,.18),inset 6px 0 0 #e7e1d2;min-height:78vh;background-image:repeating-linear-gradient(transparent 0 31px,#e4e9f3 31px 32px);padding:16px 16px 18px 22px;backface-visibility:hidden;will-change:transform}
.pap77 .vguia{margin:6px 0 0;font-size:18px}.pap77 .vguia .h b{font-size:24px}.pap77 .vguia .l{font-size:20px;padding:8px 2px}
.est77{text-align:center;font-weight:700;margin:12px 0 4px;font-size:17px}.est77.bien{color:var(--ok,#1a7f45)}.est77.mal{color:var(--bad,#c33)}
.ft77{margin-top:12px;min-height:120px;display:flex;align-items:center;justify-content:center;background:#f1eee6;border-radius:10px;overflow:hidden}
.ft77 img{width:100%;height:auto;display:block}
.tap77{cursor:pointer;outline:1.5px solid transparent}.tap77:active{outline-color:#3b5bab}
.fot76{grid-template-columns:1fr!important;gap:14px!important}
.fot76 img{aspect-ratio:auto!important;height:auto!important;max-height:none;object-fit:contain!important;background:#eee}
.fot76 figcaption{font-size:15px!important;padding:6px 2px!important}
.pags76{scrollbar-width:none;overflow-y:hidden}.pags76::-webkit-scrollbar{display:none}
.pg76{scroll-snap-stop:always;overscroll-behavior:contain}
</style>`);
