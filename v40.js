'use strict';
// v40: "Dejar cajas" — anotar cajas vacías que le dejas a un productor sin comprarle ese día.
ICONO.caja = '<path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 7v10l9 4 9-4V7"/><path d="M12 11v10"/>';

function dejarCajas(pid) {
  const p = pid ? S.productores.find(x => x.id === pid) : null;
  F = { id: id(), fecha: HOY(), nombreP: p ? p.nombre : '', mov: 'entregue', n: '', tipo: S.cfg.tiposCaja[0], guia: '', nota: '' };
  const s = stockCajas();
  hoja(`<h3>Dejar cajas</h3><p class="sub">Cajas vacías que le dejas a un productor para que te entregue fruta después.</p>
   <label>Productor</label><input id="dcQ" value="${esc(F.nombreP)}" placeholder="Escribe y toca Listo" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="words" enterkeyhint="done"><div class="sug" id="dcSug"></div>
   ${inp('fecha', 'Fecha', { t: 'date' })}${inp('n', 'Cantidad de cajas')}
   ${s.n !== null ? `<div class="calc">En la casa tienes ${s.n} cajas vacías</div>` : ''}
   ${inp('nota', 'Detalle', { t: 'txt', ph: 'Ej: para la cosecha de mañana' })}
   <label>Foto <small>opcional</small></label><div id="fotosBox" data-t="stock"></div>
   ${pie('guardarDejar()')}`);
  repintarFotos(); autoDejar();
}
function dcSug() {
  const box = $('#dcSug'); if (!box) return;
  const q = F.nombreP || '', L = buscarProd(q).filter(p => normP(p.nombre) !== normP(q));
  box.innerHTML = L.map(p => `<button type="button" onclick="dcTomar('${p.id}')">${esc(p.nombre)}<small>${p.sector ? esc(p.sector) : ''}</small></button>`).join('');
}
function dcTomar(pid) { const p = S.productores.find(x => x.id === pid); if (!p) return; F.nombreP = p.nombre; const i = $('#dcQ'); if (i) { i.value = p.nombre; i.blur(); } dcSug(); }
function autoDejar() {
  const i = $('#dcQ'); if (!i) return;
  i.oninput = e => {
    const borrando = /delete/.test(e.inputType || ''), escrito = i.value.slice(0, i.selectionStart);
    F.nombreP = i.value;
    const p = buscarProd(escrito)[0];
    if (!borrando && p && normP(p.nombre).startsWith(normP(escrito)) && escrito.length >= 2 && p.nombre.length > escrito.length) { i.value = p.nombre; i.setSelectionRange(escrito.length, i.value.length); F.nombreP = p.nombre; }
    F._esc = escrito; dcSug();
  };
  i.onkeydown = e => {
    if (e.key !== 'Enter') return; e.preventDefault();
    const p = buscarProd(i.value)[0];
    if (p) dcTomar(p.id); else { F.nombreP = titulo(i.value); i.value = F.nombreP; i.blur(); dcSug(); }
  };
  dcSug();
}
function guardarDejar() {
  const nom = String(F.nombreP || '').trim();
  if (!nom) return toast('Elige el productor');
  if (!num(F.n)) return toast('Falta la cantidad');
  const k = normP(nom);
  let p = S.productores.find(x => normP(x.nombre) === k);
  if (!p) {
    p = { id: id(), nombre: titulo(nom), rut: '', sag: '', comuna: 'Coihueco', precio: S.cfg.precioKg, pago: 'Efectivo' };
    upsert(S.productores, p);
  }
  const s = stockCajas();
  const o = { ...F, quien: 'p:' + p.id }; delete o.nombreP;
  upsert(S.cajas, o); guardar(); cerrar();
  toast(`Le dejaste ${num(o.n)} cajas a ${p.nombre}`);
  if (s.n !== null && s.n - num(o.n) < 0) setTimeout(() => toast('Revisa el conteo: te quedarían menos de 0 cajas en la casa'), 2200);
  render();
}

// Botón en Inicio (diseño nuevo: 5 acciones; diseño anterior: botón bajo Vender/Gasto)
const _arm40 = armarInicio;
armarInicio = function () {
  _arm40.apply(this, arguments);
  const a = document.querySelector('#app .hero .acciones');
  if (a) document.querySelector('#app main > button[onclick="dejarCajas()"]')?.remove();
  if (a && !a.querySelector('[onclick="dejarCajas()"]')) {
    const b = document.createElement('button'); b.className = 'accion'; b.setAttribute('onclick', 'dejarCajas()');
    b.innerHTML = `<span class="c">${svgI('caja')}</span>Cajas`;
    const v = a.querySelector('.accion:nth-child(2)'); if (v) v.after(b); else a.append(b);
    a.style.gridTemplateColumns = 'repeat(5,1fr)';
  }
};
const _vi40 = V.inicio;
V.inicio = function () {
  const h = _vi40.apply(this, arguments);
  return h.replace(/(<div class="dos">\s*<button class="btn" onclick="editVenta\(\)">[\s\S]*?<\/div>)/, m => m + `<button class="btn" style="margin-top:10px" onclick="dejarCajas()">${svgI('caja')}Dejar cajas a un productor</button>`);
};
// También en la ficha de cajas de la casa y en Compras
const _hs40 = hojaStock;
hojaStock = function () {
  _hs40.apply(this, arguments);
  const sh = $('#sheetIn'); if (!sh || sh.querySelector('[data-dc]')) return;
  const b = document.createElement('button'); b.className = 'btn p'; b.dataset.dc = 1; b.textContent = 'Le dejé cajas a un productor';
  b.onclick = () => { cerrar(); setTimeout(() => dejarCajas(), 50); };
  const big = sh.querySelector('h3'); (sh.querySelector('.row') || big)?.before(b);
};
render();
