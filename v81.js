'use strict';
// v81: (1) "Este vale es de otra persona": pasa una compra al productor correcto, con o sin su pago.
// (2) Al guardar un vale nuevo, si hay otro productor con nombre parecido (hermanos, mismo apellido), pregunta primero.

function pasarVale(cid) {
  const c = S.compras.find(x => x.id === cid); if (!c) return;
  const pag = Math.round(pagadoCompra(c)), de = prod(c.prodId);
  window._pv81 = { cid, pid: '', plata: pag ? 'ya' : 'nada' };
  const otros = [...S.productores].filter(p => p.id !== c.prodId).sort((a, b) => (parecido81(b.nombre, de.nombre) - parecido81(a.nombre, de.nombre)) || a.nombre.localeCompare(b.nombre));
  hoja(`<h3>Vale N° ${esc(c.folio || 's/n')}: cambiar de persona</h3>
  <p class="sub">Ahora está a nombre de <b>${esc(de.nombre)}</b> · ${kg(kgNeto(c))} · ${clp(totalCompra(c))}${pag ? ` · pagado ${clp(pag)}` : ''}.</p>
  <label>¿De quién es este vale?</label>
  <input id="q81" placeholder="Escribe el nombre" oninput="filtra81(this.value)" autocomplete="off">
  <div id="l81">${otros.map(p => `<button class="btn p81" data-n="${esc(p.nombre.toLowerCase())}" onclick="elige81('${p.id}',this)">${esc(p.nombre)}</button>`).join('')}</div>
  ${pag ? `<label>La plata que ya pagaste (${clp(pag)})</label>
  <div class="seg" id="seg81">
   <button class="on" onclick="_pv81.plata='ya';marca81(this)">Ya se la pasé al correcto</button>
   <button onclick="_pv81.plata='debe';marca81(this)">La tiene el equivocado</button></div>
  <p class="sub" id="ex81">El pago se va con el vale: ${esc(de.nombre)} queda sin deuda y el correcto queda pagado.</p>` : ''}
  <button class="btn p" onclick="guardarPaso81()">Pasar el vale</button><button class="btn" onclick="cerrar()">Cancelar</button>`);
}
function filtra81(q) { q = q.toLowerCase().trim(); document.querySelectorAll('#l81 .p81').forEach(b => b.style.display = !q || b.dataset.n.includes(q) ? '' : 'none'); }
function elige81(pid, b) { _pv81.pid = pid; document.querySelectorAll('#l81 .p81').forEach(x => x.classList.toggle('on81', x === b)); }
function marca81(b) {
  [...b.parentNode.children].forEach(x => x.classList.toggle('on', x === b));
  const c = S.compras.find(x => x.id === _pv81.cid), de = prod(c.prodId).nombre;
  $('#ex81').innerHTML = _pv81.plata === 'ya' ? `El pago se va con el vale: ${esc(de)} queda sin deuda y el correcto queda pagado.`
    : `El vale pasa sin pago: al correcto le debes ${clp(totalCompra(c))}, y ${esc(de)} queda debiéndote ${clp(pagadoCompra(c))} en "Me deben".`;
}
function guardarPaso81() {
  const q = _pv81, c = S.compras.find(x => x.id === q.cid); if (!c) return cerrar();
  if (!q.pid) return toast('Elige de quién es el vale');
  const de = prod(c.prodId), a = prod(q.pid), pag = Math.round(pagadoCompra(c));
  if (!confirm(`¿Pasar el vale N° ${c.folio || 's/n'} de ${de.nombre} a ${a.nombre}?`)) return;
  c.prodAntes = c.prodId; c.prodId = q.pid; c._mod = new Date().toISOString();
  if (q.plata === 'debe' && pag) {
    c.pagosAntes = c.pagos; c.pagos = [];
    S.deudasMan.push({ id: id(), fecha: HOY(), quien: 'otro', nombre: de.nombre, a: 'frambuesa', monto: pag, motivo: `Le pagué el vale N° ${c.folio || 's/n'} que era de ${a.nombre}`, salio: 'no', fotos: [] });
  }
  // sobres listos del equivocado que incluían este vale: avisar
  const sob = S.cfg.sobres.find(s => s.estado === 'listo' && s.pid === de.id);
  anotar('Vale cambiado de persona', `N° ${c.folio || 's/n'}: de ${de.nombre} a ${a.nombre}${pag ? (q.plata === 'ya' ? ', con su pago' : `, ${de.nombre} debe ${clp(pag)}`) : ''}`);
  guardar(); cerrar(); render(); toast(`Vale pasado a ${a.nombre.split(' ')[0]}`);
  if (sob) setTimeout(() => alert(`Ojo: ${de.nombre} tiene un sobre listo de ${clp(sob.monto)}. Revisa si incluía este vale y desármalo si hace falta.`), 300);
}
// Botón en la boleta de la compra
const _vr81 = verRegistro;
verRegistro = function (tipo, rid) {
  _vr81.apply(this, arguments);
  if (tipo !== 'compra') return;
  document.querySelector('#sheetIn .bol-sep')?.insertAdjacentHTML('beforebegin', `<button class="btn" onclick="pasarVale('${rid}')">Este vale es de otra persona</button>`);
};

// (2) Nombres parecidos: misma palabra de 4 letras o más (apellido)
const palabras81 = n => String(n || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/).filter(w => w.length >= 4);
function parecido81(a, b) { const B = new Set(palabras81(b)); return palabras81(a).filter(w => B.has(w)).length; }
const _gc81 = guardarCompra;
guardarCompra = function () {
  if (F && F.prodId && !S.compras.some(c => c.id === F.id) && !F._nomOk) {
    const p = prod(F.prodId), par = S.productores.filter(x => x.id !== p.id && parecido81(x.nombre, p.nombre));
    if (par.length && !confirm(`¿Seguro que este vale es de ${p.nombre.toUpperCase()}?\n\nOjo, también tienes a: ${par.map(x => x.nombre).join(', ')}.`)) return;
    F._nomOk = true;
  }
  return _gc81.apply(this, arguments);
};
document.head.insertAdjacentHTML('beforeend', `<style>
#l81{display:flex;flex-direction:column;gap:6px;max-height:40vh;overflow:auto;margin:6px 0 4px}
#l81 .p81{margin:0;text-align:left}#l81 .p81.on81{background:var(--acc,#c2185b);color:#fff;border-color:transparent}
#seg81{display:flex;gap:8px}#seg81 button{flex:1;padding:12px 6px;border-radius:12px;border:1.5px solid var(--line,#ddd);background:var(--card,#fff);font-weight:600}
#seg81 button.on{background:var(--acc,#c2185b);color:#fff;border-color:transparent}
</style>`);

// (3) No existen monedas de $1 ni de $5: lo que hay que pagar se muestra redondeado hacia abajo a $10.
// Al pagar, los pesos sueltos que quedan (menos de $10) se cierran solos a tu favor (v76).
const _fin81 = finanzas;
finanzas = function () {
  const r = _fin81.apply(this, arguments);
  if (r && Array.isArray(r.pagar)) {
    r.pagar = r.pagar.map(x => ({ ...x, monto: Math.floor(num(x.monto) / 10) * 10 })).filter(x => x.monto >= 10);
    const d = r.totPagar - suma(r.pagar, x => x.monto); r.totPagar -= d; r.alcanza += d; r.conCobros += d;
  }
  return r;
};
setTimeout(() => { try { if (autoRedondeo76()) render(); } catch (e) {} }, 1200);
