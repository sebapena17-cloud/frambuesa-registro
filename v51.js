'use strict';
// v51: al tocar una compra o una venta se abre su boleta para mirar (no el formulario).
// Páginas que se pasan hacia el lado: la boleta con el resumen, las hojas escaneadas y cada foto. Botón Editar abajo.

let EDITAR51 = false;
const filaB = (a, b, cls = '') => b == null || b === '' ? '' : `<div class="bf ${cls}"><span>${a}</span><b>${b}</b></div>`;
const cajasTxt = (x, k) => { const o = cxtDe(x, k); const t = Object.entries(o).filter(e => num(e[1])); return t.length ? t.map(([c, n]) => num(n) + ' ' + (num(n) === 1 ? c.toLowerCase() : pl(c))).join(' y ') : ''; };
const pagosTxt = L => (L || []).map(p => `<div class="bf"><span>${fec(p.fecha)} · ${esc(p.medio || '')}</span><b>${clp(num(p.monto))}</b></div>`).join('');

const kx51 = x => (Math.round(num(x) * 100) / 100).toLocaleString('es-CL', { maximumFractionDigits: 2 }) + ' kg';   // los mismos decimales del vale
function boletaCompra(c) {
  const p = prod(c.prodId), k = c.cargaId && cargas().find(x => x.id === c.cargaId), deb = debeCompra(c), cam = typeof cambiosDe === 'function' ? cambiosDe(c.id) : [];
  return `<article class="pag bol">
    <header><div class="pag-tipo">Recepción de fruta</div><div class="pag-n">N° ${esc(c.folio || '—')}</div></header>
    <div class="bol-quien">${esc(p.nombre)}</div><div class="bol-sub">${fec(c.fecha)} · Lote ${loteCod(c)}${c.nVale ? ' · Vale N° ' + esc(c.nVale) : ''}</div>
    <div class="bol-gran"><span>Total</span><b>${clp(totalCompra(c))}</b></div>
    <div class="bol-sec">La fruta</div>
    ${filaB('Variedad', esc(c.variedad || ''))}${filaB('Cajas', cajasTxt(c))}${filaB('Kilos brutos', num(c.bruto) ? kx51(c.bruto) : '')}${(c.pesadas || []).length > 1 ? filaB('Pesadas', c.pesadas.map(x => `${kx51(x.kg)}, ${num(x.cajas)} ${num(x.cajas) === 1 ? 'caja' : 'cajas'}`).join('<br>')) : ''}
    ${filaB('Tara por caja', num(c.tara ?? S.cfg.taraBandeja) ? coma(num(c.tara ?? S.cfg.taraBandeja)) + ' kg' : '')}${filaB('Kilos netos', kx51(kgNeto(c)))}
    ${num(c.desc) ? filaB('Descuento', num(c.desc) + '%') : ''}${filaB('Precio por kilo', clp(num(c.precio)))}
    ${cam.length ? filaB('Cambio de caja', cam.map(x => esc(txtCambio(x))).join('<br>')) : ''}
    <div class="bol-sec">Pago</div>
    ${pagosTxt(c.pagos) || '<div class="bf"><span>Sin pagos todavía</span><b></b></div>'}
    ${descPlantaReal(c) ? filaB('Descuento de la planta', '−' + clp(descPlantaReal(c))) : ''}${redC(c) ? filaB('Cierre redondeado', '−' + clp(redC(c))) : ''}
    ${filaB(deb > 1 ? 'Le debes' : 'Estado', deb > 1 ? clp(deb) : 'Pagado', deb > 1 ? 'mal' : 'bien')}
    ${k ? `<div class="bol-sec">Carga</div>${filaB('Carga del', fec(k.fecha))}` : ''}
    ${c.dijo ? `<div class="bol-sec">Te contó</div><div class="bol-nota">${esc(c.dijo)}</div>` : ''}${c.nota ? `<div class="bol-nota">${esc(c.nota)}</div>` : ''}
  </article>`;
}
function boletaVenta(v) {
  const e = comp(v.compId), deb = debeVenta(v), kgG = num(v.kgFact) || num(v.kgEnv), kgP = num(v.kgRec);
  const m = typeof compraDeVenta === 'function' ? compraDeVenta(v) : { kgs: 0 }, pv = typeof precioVentaKg === 'function' ? precioVentaKg(v) : 0, d = pv - (m.pKg || 0);
  const L = Object.entries(v.lotes || {}).map(([cid, k]) => { const c = S.compras.find(x => x.id === cid); return c ? `<div class="bf"><span>${esc(prod(c.prodId).nombre)} · N° ${esc(c.folio || '—')}</span><b>${kg(num(k))}</b></div>` : ''; }).join('');
  return `<article class="pag bol">
    <header><div class="pag-tipo">Venta a empresa</div><div class="pag-n">N° ${esc(v.folio || '—')}</div></header>
    <div class="bol-quien">${esc(e.nombre)}</div><div class="bol-sub">${fec(v.fecha)}${v.guia ? ' · Guía N° ' + esc(v.guia) : ''}${v.guiaPesaje ? ' · Pesaje N° ' + esc(v.guiaPesaje) : ''}</div>
    <div class="bol-gran"><span>${v.iva ? 'Total factura' : 'Total'}</span><b>${clp(brutoVenta(v))}</b></div>
    <div class="bol-sec">La fruta</div>
    ${filaB('Cajas', cajasTxt(v, 'cajas'))}${filaB('Kilos de tu guía', kgG ? kg(kgG) : '')}${filaB('Kilos que pesó la planta', kgP ? kg(kgP) : '')}
    ${kgG && kgP ? `<div class="bol-sub" style="margin:2px 0 4px">La planta pesó ${kg(Math.abs(kgP - kgG))} ${kgP >= kgG ? 'más' : 'menos'} que tu guía</div>` : ''}
    ${num(v.analisis) ? filaB('Análisis de la fruta', num(v.analisis) + '%') : ''}${num(v.kgJugo) ? filaB('Kilos a block', kg(num(v.kgJugo))) : ''}
    ${filaB('Precio por kilo', num(v.precio) ? clp(num(v.precio)) : '')}${filaB('Neto', clp(totalVenta(v)))}${v.iva ? filaB('IVA 19%', clp(ivaVenta(v))) : ''}
    ${m.kgs && pv ? `<div class="bol-sec">Ganancia</div>${filaB('Pagaste a productores', clp(m.pKg) + '/kg')}${filaB('Te pagan', clp(pv) + '/kg')}${filaB(d >= 0 ? 'Ganas por kilo' : 'Pierdes por kilo', clp(Math.abs(d)), d >= 0 ? 'bien' : 'mal')}` : ''}
    ${L ? `<div class="bol-sec">De qué fruta es</div>${L}` : ''}
    <div class="bol-sec">Cobro</div>
    ${pagosTxt((v.cobros || []).filter(x => x.medio !== 'retencion')) || '<div class="bf"><span>Sin pagos todavía</span><b></b></div>'}
    ${(v.cobros || []).filter(x => x.medio === 'retencion').map(x => filaB('IVA que la planta le paga al SII', clp(num(x.monto)))).join('')}
    ${filaB(deb > 1 ? 'Te deben' : 'Estado', deb > 1 ? clp(deb) : 'Pagado', deb > 1 ? 'mal' : 'bien')}
    ${v.nota ? `<div class="bol-nota">${esc(v.nota)}</div>` : ''}
  </article>`;
}
function paginaFoto(f, i) { return `<article class="pag bol-foto"><header><div class="pag-tipo">${esc(f.tipo || 'Foto')}</div><div class="pag-n">Foto ${i + 1}</div></header><div class="bol-img" data-foto="${f.id}"><span class="sub">Cargando foto...</span></div></article>`; }

function verRegistro(tipo, rid) {
  const x = (tipo === 'venta' ? S.ventas : S.compras).find(o => o.id === rid); if (!x) return;
  const hojas = tipo === 'venta' ? (x.hojas || []) : [], conHoja = new Set(hojas.map(h => h._foto));
  const fotos = (x.fotos || []).filter(f => !conHoja.has(f.id));
  const pags = [tipo === 'venta' ? boletaVenta(x) : boletaCompra(x), ...hojas.map((h, i) => typeof hojaHTML === 'function' ? hojaHTML(h, i, hojas.length) : ''), ...fotos.map(paginaFoto)];
  // primero el formulario de siempre, y arriba de todo el comprobante
  EDITAR51 = true; try { (tipo === 'venta' ? _ev51 : _ec51)(rid); } finally { EDITAR51 = false; }
  $('#sheetIn').insertAdjacentHTML('afterbegin', `<div class="bol-top"><h3>${tipo === 'venta' ? 'Venta' : 'Compra'}</h3><span class="sub">${pags.length > 1 ? 'Desliza para pasar la hoja' : ''}</span></div>
    <div class="pags" id="bolPags">${pags.join('')}</div>
    ${pags.length > 1 ? `<div class="pag-dots" id="bolDots">${pags.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}
    <div class="bol-sep">Editar</div>`);
  $('#hojasBox')?.remove(); // las hojas ya están arriba, en el comprobante
  const P = $('#bolPags'), ps = [...P.children], dots = [...document.querySelectorAll('#bolDots i')];
  const efecto = () => { const w = P.clientWidth || 1; ps.forEach(p => { const a = Math.max(-1, Math.min(1, (p.offsetLeft - P.scrollLeft) / w)); p.style.transformOrigin = a < 0 ? 'right center' : 'left center'; p.style.transform = `perspective(1100px) rotateY(${a * -38}deg) scale(${1 - Math.abs(a) * .06})`; p.style.opacity = String(1 - Math.abs(a) * .35); }); const k = Math.round(P.scrollLeft / w); dots.forEach((d, i) => d.classList.toggle('on', i === k)); };
  P.addEventListener('scroll', () => requestAnimationFrame(efecto), { passive: true }); efecto();
  document.querySelectorAll('#sheetIn [data-foto]').forEach(async el => { try { const d = await fotoLeer(el.dataset.foto); el.innerHTML = d ? `<img src="${d}" alt="" onclick="verFoto('${el.dataset.foto}')">` : '<span class="sub">Foto no disponible en este teléfono</span>'; } catch { el.innerHTML = '<span class="sub">Foto no disponible</span>'; } });
}

// Tocar una compra o venta guardada: primero se ve. Para cambiar algo: Editar.
const _ec51 = editCompra;
editCompra = function (cid, pidPre, pre) {
  if (cid && !pre && !EDITAR51 && S.compras.some(c => c.id === cid)) return verRegistro('compra', cid);
  EDITAR51 = false; return _ec51.apply(this, arguments);
};
const _ev51 = editVenta;
editVenta = function (vid) {
  if (vid && !EDITAR51 && S.ventas.some(v => v.id === vid)) return verRegistro('venta', vid);
  EDITAR51 = false; return _ev51.apply(this, arguments);
};

if (!document.getElementById('css51')) document.head.insertAdjacentHTML('beforeend', `<style id="css51">
.bol-sep{margin:26px 0 4px;padding-top:14px;border-top:1px solid color-mix(in srgb,currentColor 15%,transparent);font:700 13px -apple-system,system-ui,sans-serif;opacity:.55;letter-spacing:.03em}
.bol-top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px}.bol-top h3{margin:0}
.bol{font-family:-apple-system,system-ui,sans-serif}
.bol-quien{font:800 20px/1.2 -apple-system,system-ui,sans-serif;color:#1d1b16}
.bol-sub{font-size:12.5px;color:#7a705c;margin-top:2px}
.bol-gran{display:flex;justify-content:space-between;align-items:baseline;margin:12px 0 6px;padding:10px 0;border-top:1px dashed #d9d1bf;border-bottom:1px dashed #d9d1bf}
.bol-gran span{color:#7a705c}.bol-gran b{font-size:26px;letter-spacing:-.01em}
.bol-sec{font:700 11.5px -apple-system,system-ui,sans-serif;color:#8a7f6a;letter-spacing:.03em;margin:12px 0 2px}
.bf{display:flex;justify-content:space-between;gap:12px;padding:5px 0;border-bottom:1px solid #eee7d8;font-size:14px}
.bf span{color:#5f5646}.bf b{text-align:right}
.bf.bien b{color:#2f8a4c}.bf.mal b{color:#c2412f}
.bol-nota{margin-top:10px;padding:8px 10px;background:#f6f1e4;border-radius:10px;font-size:13.5px}
.bol-img{display:grid;place-items:center;min-height:300px}
.bol-img img{width:100%;border-radius:10px;display:block}
</style>`);

// Al anotar un pago desde el formulario, sigue en el formulario
const _pc51 = pagarCompra; pagarCompra = function () { EDITAR51 = true; try { return _pc51.apply(this, arguments); } finally { EDITAR51 = false; } };
const _cv51 = cobrarVenta; cobrarVenta = function () { EDITAR51 = true; try { return _cv51.apply(this, arguments); } finally { EDITAR51 = false; } };
