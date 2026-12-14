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
  if (S.compras.some(c => c.id === F.id) && (F.sinVale || !F.fotoVale) && !$('#btnValeReal'))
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
