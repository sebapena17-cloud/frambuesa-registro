'use strict';
// v40: "Dejar cajas" — anotar cajas vacías que le dejas a un productor sin comprarle ese día.
ICONO.caja = '<path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 7v10l9 4 9-4V7"/><path d="M12 11v10"/>';

function dejarCajas(pid) {
  const p = pid ? S.productores.find(x => x.id === pid) : null;
  F = { id: id(), fecha: HOY(), nombreP: p ? p.nombre : '', mov: 'entregue', n: '', tipo: S.cfg.tiposCaja[0], guia: '', nota: '' };
  const s = stockCajas();
  hoja(`<h3>Dejar cajas</h3><p class="sub">Cajas vacías que le dejas a un productor para que te entregue fruta después.</p>
   <label>Productor</label><input list="dcProd" value="${esc(F.nombreP)}" placeholder="Escribe el nombre" oninput="F.nombreP=this.value" autocomplete="off" enterkeyhint="done">
   <datalist id="dcProd">${S.productores.map(x => `<option value="${esc(x.nombre)}">`).join('')}</datalist>
   ${inp('fecha', 'Fecha', { t: 'date' })}${inp('n', 'Cantidad de cajas')}
   ${s.n !== null ? `<div class="calc">En la casa tienes ${s.n} cajas vacías</div>` : ''}
   ${inp('nota', 'Detalle', { t: 'txt', ph: 'Ej: para la cosecha de mañana' })}
   <label>Foto <small>opcional</small></label><div id="fotosBox" data-t="stock"></div>
   ${pie('guardarDejar()')}`);
  repintarFotos();
}
function guardarDejar() {
  const nom = String(F.nombreP || '').trim();
  if (!nom) return toast('Elige el productor');
  if (!num(F.n)) return toast('Falta la cantidad');
  const k = normP(nom);
  let p = S.productores.find(x => normP(x.nombre) === k);
  if (!p) {
    p = { id: id(), nombre: nom.replace(/\b\p{L}/gu, c => c.toUpperCase()), rut: '', precio: S.cfg.precioKg };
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
