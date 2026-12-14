'use strict';
// v42: en Gasto, la lectura con IA de la boleta va arriba y se ve clara.
const _eg42 = editGasto;
editGasto = function (...a) {
  _eg42.apply(this, a); if (!F) return;
  const viejo = [...document.querySelectorAll('#sheetIn label.btn')].find(l => /Foto de la boleta o factura/.test(l.textContent));
  if (viejo) viejo.remove();
  const h = $('#sheetIn h3'); if (!h) return;
  const ancla = h.nextElementSibling && h.nextElementSibling.classList.contains('sub') ? h.nextElementSibling : h;
  ancla.insertAdjacentHTML('afterend', `<div class="panel" style="margin:10px 0 14px">
    <b>Que la IA lea la boleta</b><p class="sub" style="margin:4px 0 10px">Saca la foto y se llenan solos el monto, la fecha y el comercio. Tú revisas y guardas.</p>
    <label class="btn p">Sacar foto a la boleta<input type="file" accept="image/*" capture="environment" hidden onchange="leerFactura(this.files[0])"></label>
    <label class="btn">Elegir de la galería<input type="file" accept="image/*" hidden onchange="leerFactura(this.files[0])"></label></div>`);
};
