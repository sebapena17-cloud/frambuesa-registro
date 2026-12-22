'use strict';
// v87: en un pago hecho, quitar una foto equivocada y poner la correcta (cámara o galería).
let K87 = null;
function quitarFotoPago87(fid) {
  event && event.stopPropagation();
  if (!confirm('¿Quitar esta foto de este pago?')) return;
  const g = gruposPagos().find(x => x.k === K87); if (!g) return;
  [...g.cs].forEach(c => { if ((c.fotos || []).some(f => f.id === fid)) { c.fotos = c.fotos.filter(f => f.id !== fid); c._mod = new Date().toISOString(); } });
  S.cfg.sobres.forEach(s => { if (s.pid === g.pid && (s.fotos || []).some(f => f.id === fid)) s.fotos = s.fotos.filter(f => f.id !== fid); });
  anotar('Quitó foto de pago', `${prod(g.pid).nombre} ${fec(g.fecha)}`); guardar(); toast('Foto quitada'); verPagoHecho(K87);
}
async function agregarFotoPago87(file) {
  if (!file) return; const g = gruposPagos().find(x => x.k === K87); if (!g) return;
  toast('Guardando foto...');
  const d = await comprimir(file), fid = 'p' + id(); await fotoGuardar(fid, d);
  // queda en el último vale de ese pago (una sola vez, así no se repite)
  const c = [...g.cs].sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
  (c.fotos ||= []).push({ id: fid, tipo: 'Pago', ts: new Date().toISOString() }); c._mod = new Date().toISOString();
  anotar('Agregó foto de pago', `${prod(g.pid).nombre} ${fec(g.fecha)}`); guardar(); toast('Foto agregada'); verPagoHecho(K87);
}
const _vph87 = verPagoHecho;
verPagoHecho = function (k) {
  K87 = k; _vph87.apply(this, arguments);
  const lab = [...document.querySelectorAll('#sheetIn label')].find(l => l.textContent === 'Fotos del pago');
  if (!lab) return;
  const t = lab.nextElementSibling;
  if (t && t.classList.contains('tira')) t.querySelectorAll('.ft').forEach(ft => { const im = ft.querySelector('img[data-f]'); if (im) ft.insertAdjacentHTML('beforeend', `<button class="x87" onclick="quitarFotoPago87('${im.dataset.f}')">Quitar</button>`); });
  (t && t.classList.contains('tira') ? t : lab).insertAdjacentHTML('afterend', `<label class="btn">Agregar la foto correcta<input type="file" accept="image/*" hidden onchange="agregarFotoPago87(this.files[0])"></label>`);
};
document.head.insertAdjacentHTML('beforeend', '<style>.ft{position:relative}.x87{position:absolute;top:6px;right:6px;border:0;border-radius:10px;background:rgba(0,0,0,.65);color:#fff;font-size:13px;font-weight:600;padding:6px 10px}</style>');
