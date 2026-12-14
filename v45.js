'use strict';
// v45: el N° de la recepción es el N° impreso en el vale del talonario. Viene con el siguiente número y se puede cambiar.
const _ec45 = editCompra;
editCompra = function (...a) {
  _ec45.apply(this, a); if (!F) return;
  if (F._nuevo && !num(F.folio)) F.folio = sigFolio(S.compras);
  const f = document.getElementById('f_fecha');
  if (f && !document.getElementById('f_folio')) f.insertAdjacentHTML('afterend', inp('folio', 'N° del vale', { ex: 'el número impreso en el talonario' }));
};

// Un solo N° de vale: el de arriba. El campo antiguo se esconde; si la IA lee el número del vale, se copia arriba.
const _pv45 = pintarVale;
pintarVale = function () {
  _pv45.apply(this, arguments);
  const b = $('#valeBox'); if (!b || !F) return;
  const n = $('#f_nVale'); if (n) { n.style.display = 'none'; if (n.previousElementSibling?.tagName === 'LABEL') n.previousElementSibling.style.display = 'none'; }
  if (num(F.nVale) && num(F.nVale) !== num(F.folio)) { F.folio = Math.round(num(F.nVale)); const f = $('#f_folio'); if (f) f.value = F.folio; }
  // Compra ya guardada sin foto del vale (o con la del cuaderno): botón claro para sacarle foto al vale.
  if (S.compras.some(c => c.id === F.id) && (F.sinVale || !F.fotoVale) && !$('#btnValeReal') && ![...b.querySelectorAll('label.btn')].some(l => /(Sacar|Agregar) foto del vale/.test(l.textContent)))
    b.insertAdjacentHTML('afterbegin', `<label class="btn p" id="btnValeReal">Sacar foto del vale<input type="file" accept="image/*" capture="environment" hidden onchange="fotoValeReal(this.files[0])"></label>`);
  // Siempre se puede elegir la foto del vale desde la galería
  if (!$('#btnValeGal')) {
    const ref = $('#btnValeReal') || [...b.querySelectorAll('label.btn')].find(l => /foto/i.test(l.textContent));
    const h = `<label class="btn" id="btnValeGal">Elegir foto del vale de la galería<input type="file" accept="image/*" hidden onchange="fotoValeGal(this.files[0])"></label>`;
    ref ? ref.insertAdjacentHTML('afterend', h) : b.insertAdjacentHTML('afterbegin', h);
  }
};
function fotoValeGal(file) { if (S.compras.some(c => c.id === F.id) && (F.sinVale || !F.fotoVale)) return fotoValeReal(file); return fotoEnCompra(file); }
async function fotoValeReal(file) {
  if (!file || !F) return;
  if (F.fotoVale) (F.fotos ||= []).push({ id: F.fotoVale, tipo: F.sinVale ? 'Cuaderno' : 'Otra', ts: new Date().toISOString() });
  F.fotoVale = null; F.sinVale = false;
  await fotoEnCompra(file);
  if (typeof repintarFotos === 'function') repintarFotos();
}
const _gc45 = guardarCompra;
guardarCompra = function () { if (F && num(F.folio)) { F.folio = Math.round(num(F.folio)); F.nVale = String(F.folio); } return _gc45.apply(this, arguments); };

// Guía del vale: muestra cómo llenar el vale de papel con los números de esta compra, y se actualiza mientras escribes.
document.head.insertAdjacentHTML('beforeend', `<style>
.vguia{background:#eef2fb;border:1.5px solid #3b5bab;border-radius:12px;padding:12px 14px;margin:14px 0 6px;color:#1d3270;font-family:-apple-system,system-ui,sans-serif}
.vguia .h{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1.5px solid #3b5bab;padding-bottom:6px;margin-bottom:6px}
.vguia .h b{font-size:20px;letter-spacing:.02em}.vguia .h span{font-size:15px;font-weight:600}
.vguia .l{border-bottom:1px solid #b7c4e6;padding:5px 2px;font-size:17px;font-weight:600;color:#111}
.vguia .p{display:flex;justify-content:space-between;font-size:13px;margin-top:8px;color:#3b5bab}
.vguia small{display:block;font-size:12px;color:#5a6b99;margin-bottom:6px}
</style>`);
function valeGuiaHTML() {
  if (!F) return '';
  const n = prod(F.prodId)?.nombre || '—', d = String(F.fecha || '').split('-'), des = num(F.desc);
  return `<div class="vguia"><small>Así llenas el vale</small>
  <div class="h"><b>VALE POR ${clp(totalCompra(F))}</b><span>N° ${String(Math.round(num(F.folio)) || '').padStart(2, '0')}</span></div>
  <div class="l">${esc(n)}</div>
  <div class="l">${num(F.bandejas) || 0} cj · B ${kg(num(F.bruto))}</div>
  <div class="l">N ${kg(kgNeto(F))}${des ? ' −' + des + '%' : ''} × ${clp(num(F.precio))}</div>
  <div class="p"><span>DÍA ${d[2] || ''} · MES ${d[1] || ''} · AÑO ${(d[0] || '').slice(2)}</span><span>FIRMA</span></div></div>`;
}
function pintarGuia() { const g = $('#valeGuia'); if (g) g.innerHTML = valeGuiaHTML(); }
const _ec45b = editCompra;
editCompra = function (...a) {
  _ec45b.apply(this, a); if (!F) return;
  const vb = $('#valeBox'); if (vb && !$('#valeGuia')) vb.insertAdjacentHTML('beforebegin', '<div id="valeGuia"></div>');
  pintarGuia();
  const s = $('#sheetIn'); if (s && !s._guia) { s._guia = 1; ['input', 'click', 'change'].forEach(e => s.addEventListener(e, () => setTimeout(pintarGuia, 0))); }
};

// La foto del vale ya no es obligatoria al momento: se guarda la compra y queda "falta foto del vale" hasta que la subas.
const FOTO_PEND = '__pend';
const faltaFotoVale = () => S.compras.filter(c => c.faltaFoto && !c.fotoVale);
const _gc45b = guardarCompra;
guardarCompra = function () {
  if (!F) return _gc45b.apply(this, arguments);
  const nueva = !S.compras.some(c => c.id === F.id), sin = !F.fotoVale;
  if (F.fotoVale && F.fotoVale !== FOTO_PEND) delete F.faltaFoto;
  if (nueva && sin) F.fotoVale = FOTO_PEND;
  const idc = F.id, r = _gc45b.apply(this, arguments);
  const c = S.compras.find(x => x.id === idc);
  if (c && c.fotoVale === FOTO_PEND) { c.fotoVale = null; c.faltaFoto = true; guardar(); toast('Guardada. Falta la foto del vale: súbela después'); }
  else if (F && F.id === idc && F.fotoVale === FOTO_PEND) F.fotoVale = null;
  return r;
};
const _pv45b = pintarVale;
pintarVale = function () {
  _pv45b.apply(this, arguments);
  const p = [...document.querySelectorAll('#sheetIn .paso')].find(x => /sácale foto/.test(x.textContent));
  if (p) p.textContent = 'Al final: escribe el vale y sácale foto (o súbela después desde la galería)';
  if (F && F.faltaFoto && !F.fotoVale && !$('#avFalta')) $('#valeBox')?.insertAdjacentHTML('afterbegin', '<div class="aviso bad" id="avFalta">Falta la foto del vale de esta compra.</div>');
};
function hojaFaltaFoto() {
  const L = faltaFotoVale();
  hoja(`<h3>Vales sin foto</h3><p class="sub">Toca una compra y sube la foto del vale desde la galería.</p>
  ${L.map(c => `<div class="item" onclick="cerrar();editCompra('${c.id}')"><div><div class="t">${esc(prod(c.prodId).nombre)}</div><div class="d">Vale N° ${c.folio || '—'} · ${fec(c.fecha)}</div></div><div class="m">${clp(totalCompra(c))}</div></div>`).join('') || '<p class="empty">Todos los vales tienen foto.</p>'}
  <button class="btn" onclick="cerrar()">Cerrar</button>`);
}
const _ini45 = V.inicio;
V.inicio = function (...a) {
  const h = _ini45.apply(this, a), n = faltaFotoVale().length;
  return a[0] || !n ? h : h.replace('<main>', `<main><div class="aviso bad" onclick="hojaFaltaFoto()" style="cursor:pointer"><b>${n === 1 ? '1 vale' : n + ' vales'} sin foto</b> · toca para subir${n === 1 ? 'la' : 'las'} desde la galería</div>`);
};

// Precio por definir: la compra se guarda sin precio (esperando el análisis) y queda el aviso hasta ponerlo.
const sinPrecio = () => S.compras.filter(c => !num(c.precio));
const _ec45c = editCompra;
editCompra = function (...a) {
  _ec45c.apply(this, a); if (!F) return;
  const p = $('#f_precio'); if (!p || $('#chkPrecio')) return;
  p.insertAdjacentHTML('afterend', `<label class="chk" id="chkPrecio" style="margin-top:8px"><input type="checkbox" ${!num(F.precio) ? 'checked' : ''} onchange="if(this.checked){F.precio='';$('#f_precio').value=''}else{$('#f_precio').focus()};calcC&&calcC();pintarGuia()"><span>Precio por definir (espero el análisis)</span></label>`);
  p.addEventListener('input', () => { const c = $('#chkPrecio input'); if (c) c.checked = !num(p.value); });
};
const _vg45 = valeGuiaHTML;
valeGuiaHTML = function () {
  const h = _vg45(); if (!F || num(F.precio)) return h;
  return h.replace(/VALE POR [^<]*/, 'VALE POR $ ________').replace(/× \$0/, '× $ ____ (por definir)');
};
function hojaSinPrecio() {
  const L = sinPrecio();
  hoja(`<h3>Compras sin precio</h3><p class="sub">Cuando tengas el análisis, abre la compra y pon el precio por kilo.</p>
  ${L.map(c => `<div class="item" onclick="cerrar();editCompra('${c.id}')"><div><div class="t">${esc(prod(c.prodId).nombre)}</div><div class="d">Vale N° ${c.folio || '—'} · ${fec(c.fecha)} · ${kg(kgNeto(c))}</div></div><div class="m">›</div></div>`).join('') || '<p class="empty">Todas las compras tienen precio.</p>'}
  <button class="btn" onclick="cerrar()">Cerrar</button>`);
}
const _ini45b = V.inicio;
V.inicio = function (...a) {
  const h = _ini45b.apply(this, a), n = sinPrecio().length;
  return a[0] || !n ? h : h.replace('<main>', `<main><div class="aviso" onclick="hojaSinPrecio()" style="cursor:pointer"><b>${n === 1 ? '1 compra' : n + ' compras'} sin precio</b> · toca para ponerlo cuando tengas el análisis</div>`);
};
