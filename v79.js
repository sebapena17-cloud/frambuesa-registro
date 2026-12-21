'use strict';
// v79: los vales se tocan en todas partes: en "Pagos hechos" (filas "vale 2"), en la entrega del sobre y en el libro.
// Al tocar uno se abre el cuaderno de vales en ese vale.
function valesTocables(C) {
  C = [...C].sort((a, b) => (num(a.folio) - num(b.folio)) || a.fecha.localeCompare(b.fecha));
  const ids = C.map(c => c.id);
  const abrir = c => `abrirCuaderno(${JSON.stringify(ids).replace(/"/g, "'")},${ids.indexOf(c.id)})`;
  document.querySelectorAll('#sheetIn .fila55, #sheetIn .vale75').forEach(el => {
    const t = (el.querySelector('span, .vh75 b') || el).textContent, c = C.find(x => new RegExp('vale (N° )?' + String(x.folio || 's/n').replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '(\\D|$)', 'i').test(t));
    if (!c || el.dataset.v79) return; el.dataset.v79 = 1;
    el.setAttribute('onclick', abrir(c)); el.classList.add('tap79');
    const s = el.querySelector('span, .vh75 b'); if (s && !/›/.test(s.textContent)) s.insertAdjacentHTML('beforeend', ' <i class="fl79">›</i>');
  });
}
const _vph79 = verPagoHecho;
verPagoHecho = function (k) { _vph79.apply(this, arguments); const g = gruposPagos().find(x => x.k === k); if (g) valesTocables(g.cs); };
const _he79 = hojaEntrega;
hojaEntrega = function (sid) { _he79.apply(this, arguments); const s = S.cfg.sobres.find(x => x.id === sid); if (s) valesTocables(S.compras.filter(c => c.prodId === s.pid && (debeCompra(c) > 1 || c.fecha >= s.fecha))); };
document.head.insertAdjacentHTML('beforeend', `<style>
.tap79{cursor:pointer;border-radius:10px;-webkit-tap-highlight-color:rgba(59,91,171,.15)}
.tap79:active{background:rgba(59,91,171,.10)}
.fl79{font-style:normal;color:#3b5bab;font-weight:700;margin-left:4px}
#cua77{z-index:30}
</style>`);
