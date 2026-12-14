'use strict';
// v45: el N° de la recepción es el N° impreso en el vale del talonario. Viene con el siguiente número y se puede cambiar.
const _ec45 = editCompra;
editCompra = function (...a) {
  _ec45.apply(this, a); if (!F) return;
  if (F._nuevo && !num(F.folio)) F.folio = sigFolio(S.compras);
  const f = document.getElementById('f_fecha');
  if (f && !document.getElementById('f_folio')) f.insertAdjacentHTML('afterend', inp('folio', 'N° del vale', { ex: 'el número impreso en el talonario' }));
};
