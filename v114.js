'use strict';
// v114: los pallets son de la planta. Entregar fruta en un pallet no hace que la planta le deba uno: solo descuenta los que ella le prestó antes.
const _mc114 = movsCajas;
movsCajas = function () {
  const L = _mc114.apply(this, arguments), debe = {}, fuera = new Set();
  L.filter(m => m.tipo === 'Pallet' && m.q.startsWith('e:')).sort((a, b) => a.f.localeCompare(b.f) || a.n - b.n).forEach(m => {
    const d = debe[m.q] || 0; if (m.n < 0) { debe[m.q] = d - m.n; return; }
    const k = Math.min(m.n, d); debe[m.q] = d - k; if (k) m.n = k; else fuera.add(m);
  });
  return fuera.size ? L.filter(m => !fuera.has(m)) : L;
};
render();
