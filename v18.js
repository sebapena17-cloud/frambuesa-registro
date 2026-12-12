'use strict';
// v18: compra sin talonario (foto del cuaderno) y venta con la guía pendiente.

// ---------- Compra: sin vale todavía, foto del cuaderno ----------
const _pv18 = pintarVale;
pintarVale = function () {
  _pv18.apply(this, arguments);
  const b = $('#valeBox'); if (!b || !F) return;
  b.insertAdjacentHTML('beforeend', `<label class="chk" style="margin-top:10px"><input type="checkbox" ${F.sinVale ? 'checked' : ''} onchange="F.sinVale=this.checked;pintarVale()"><span>Todavía no tengo talonario: le saco foto a lo que anoté en el cuaderno</span></label>`);
  if (F.sinVale) {
    b.querySelectorAll('label.btn').forEach(l => { if (/foto del vale/i.test(l.textContent)) l.childNodes[0].textContent = l.childNodes[0].textContent.replace(/vale/, 'cuaderno'); });
    const n = $('#f_nVale'); if (n) { n.style.display = 'none'; if (n.previousElementSibling?.tagName === 'LABEL') n.previousElementSibling.style.display = 'none'; }
  }
};
const _gc18 = guardarCompra;
guardarCompra = function () {
  if (F && F.sinVale && F._prodOk !== false && !F.fotoVale && !S.compras.some(c => c.id === F.id)) {
    toast('Falta la foto del cuaderno'); $('#valeBox')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
  }
  return _gc18.apply(this, arguments);
};

// ---------- Venta: la guía me la entregan después ----------
const tieneGuia = v => (v.fotos || []).some(f => /^Guía/.test(f.tipo));
const _rf18 = repintarFotos;
repintarFotos = function () {
  _rf18.apply(this, arguments);
  const b = $('#fotosBox'); if (!b || b.dataset.t !== 'venta' || !F || tieneGuia(F)) return;
  b.insertAdjacentHTML('beforeend', `<label class="chk" style="margin-top:10px"><input type="checkbox" ${F.guiaPend ? 'checked' : ''} onchange="F.guiaPend=this.checked"><span>La planta me entrega la guía después. Por ahora sácale foto a la fruta entregada</span></label>`);
};
const _gv18 = guardarVenta;
guardarVenta = function () {
  if (F && F.guiaPend && tieneGuia(F)) F.guiaPend = false;
  return _gv18.apply(this, arguments);
};
const _al18 = alertas;
alertas = function () {
  const a = _al18();
  S.ventas.filter(v => v.guiaPend && !tieneGuia(v)).forEach(v =>
    a.push(['bad', `Falta la guía de la venta N° ${v.folio || '—'} a <b>${esc(comp(v.compId).nombre || 'la planta')}</b> del ${fec(v.fecha)}. Cuando te la entreguen, abre la venta y sácale foto.`]));
  return a;
};

render();
