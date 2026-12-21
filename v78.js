'use strict';
// v78: nunca mostrar la misma foto dos veces (mismo id o misma imagen guardada de nuevo), en "Pagos hechos",
// la boleta de una compra y la entrega del sobre. "Ver vale" abre el cuaderno de vales.

// Limpieza: la misma foto repetida dentro de una compra se deja una sola vez
(() => { let n = 0;
  S.compras.forEach(c => { if (!c.fotos || !c.fotos.length) return; const v = new Set(); const L = c.fotos.filter(f => f && f.id && f.id !== c.fotoVale && !v.has(f.id) && v.add(f.id)); if (L.length !== c.fotos.length) { c.fotos = L; c._mod = new Date().toISOString(); n++; } });
  if (n) guardar(); })();

const huella78 = v => v ? v.length + ':' + v.slice(-600) : '';
// Revisa todas las fotos de una pantalla y saca las repetidas. Cada contenedor de foto se borra entero.
function sinRepetidas(root) {
  root = root || document.getElementById('sheetIn'); if (!root) return;
  const caja = el => el.closest('.ft, figure, .ft77, .bol-foto') || el;
  const ids = new Set();
  const els = [...root.querySelectorAll('img[data-f], [data-foto]')];
  els.forEach(el => { const id = el.dataset.f || el.dataset.foto; if (ids.has(id)) caja(el).remove(); else ids.add(id); });
  const vistas = new Set();
  // en orden: se queda la primera
  (async () => { for (const el of root.querySelectorAll('img[data-f], [data-foto]')) {
    const id = el.dataset.f || el.dataset.foto; let v; try { v = await fotoLeer(id); } catch (e) {}
    if (!v) continue; const h = huella78(v);
    if (vistas.has(h)) { const c = caja(el); c.remove(); } else vistas.add(h);
  }
  root.querySelectorAll('.tira').forEach(t => { if (!t.children.length) { const l = t.previousElementSibling; if (l && l.tagName === 'LABEL') l.remove(); t.remove(); } });
  root.querySelectorAll('.pag-dots').forEach(d => { const n = root.querySelectorAll('#bolPags > *').length; [...d.children].slice(n).forEach(i => i.remove()); });
  })();
}
const _vph78 = verPagoHecho;
verPagoHecho = function (k) {
  _vph78.apply(this, arguments);
  const g = gruposPagos().find(x => x.k === k);
  if (g) document.querySelectorAll('#sheetIn button').forEach(b => { const m = b.textContent.match(/^Ver vale (.+)$/); if (!m) return;
    const c = [...g.cs].find(x => String(x.folio || 's/n') === m[1]); if (c) b.setAttribute('onclick', `abrirCuaderno(${JSON.stringify([...g.cs].sort((a, b) => num(a.folio) - num(b.folio)).map(x => x.id)).replace(/"/g, "'")}, ${[...g.cs].sort((a, b) => num(a.folio) - num(b.folio)).indexOf(c)})`); });
  sinRepetidas();
};
const _vr78 = verRegistro;
verRegistro = function () { _vr78.apply(this, arguments); sinRepetidas(); };
const _he78 = hojaEntrega;
hojaEntrega = function () { _he78.apply(this, arguments); sinRepetidas(); };
document.head.insertAdjacentHTML('beforeend', '<style>#sheetIn .fila55 b,#sheetIn .bf b{text-align:right;overflow-wrap:anywhere}#sheetIn .fila55 span{flex:0 0 auto}</style>');
