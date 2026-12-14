'use strict';
// v44: más tipos de gasto (vales, papelería) y las opciones largas se ordenan en 2 columnas, sin salirse de la pantalla.
['Vales / talonarios', 'Papelería y útiles'].forEach(c => { if (!CATS.includes(c)) CATS.splice(CATS.indexOf('Otro'), 0, c); });
document.head.insertAdjacentHTML('beforeend', `<style>
.seg:has(> button:nth-child(4)){display:grid;grid-template-columns:1fr 1fr;flex-wrap:wrap}
.seg:has(> button:nth-child(4)) button{min-width:0;white-space:normal}
#sheet,#sheetIn{overflow-x:hidden;max-width:100vw}
</style>`);
