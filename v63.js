'use strict';
// v63: botón "Me deben": anotar a mano que alguien te debe plata (a ti o a la frambuesa), aunque no venga de un gasto.
// Queda en Cuentas pendientes junto con las demás deudas, con abonos, "cerrar sin cobrar" y fotos.
S.deudasMan ||= [];

const _cu63 = cuentas;
cuentas = function () {
  const L = _cu63.apply(this, arguments);
  S.deudasMan.forEach(d => {
    const de = d.quien === 'otro' ? 'otro:' + (d.nombre || 'Otro').trim() : d.quien, m = num(d.monto); if (!m) return;
    let x = L.find(c => c.de === de && c.a === d.a);
    if (!x) { x = { de, a: d.a, debe: 0, pagado: 0, L: [], saldo: 0 }; L.push(x); }
    x.debe += m; x.saldo += m;
    x.L.push({ f: d.fecha, t: 'Me debe: ' + (d.motivo || 'sin detalle'), m, ed: `editDeuda('${d.id}')`, foto: (d.fotos || []).length });
    x.L.sort((a, b) => b.f.localeCompare(a.f));
  });
  return L.sort((a, b) => b.saldo - a.saldo);
};

function editDeuda(did) {
  const d = did ? S.deudasMan.find(x => x.id === did) : null;
  F = d ? structuredClone(d) : { id: id(), fecha: HOY(), quien: 'otro', nombre: '', a: 'yo', monto: '', motivo: '', salio: 'no', fotos: [] };
  hoja(`<h3>${d ? 'Deuda anotada' : 'Me deben'}</h3>
  <p class="sub">Anota la plata que alguien te debe. Queda en Cuentas pendientes hasta que te la devuelvan.</p>
  <div id="deuBox63"></div>
  ${inp('fecha', 'Fecha', { t: 'date' })}${inp('monto', 'Monto')}${inp('motivo', '¿Por qué te debe?', { t: 'txt', ph: 'Ej: le presté para petróleo, le vendí cajas' })}
  <div id="fotosBox" data-t="mov"></div>
  ${pie('guardarDeuda()', d ? `borrarDeuda('${d.id}')` : '')}`);
  pintarDeuda(); repintarFotos();
}
function pintarDeuda() {
  const b = document.getElementById('deuBox63'); if (!b || !F) return;
  const op = (k, v, t) => `<button type="button" class="${F[k] === v ? 'on' : ''}" onclick="F.${k}='${v}';pintarDeuda()">${t}</button>`;
  b.innerHTML = `<label>¿Quién te debe?</label><div class="seg seg53">${op('quien', 'agricola', 'Agrícola de mi tata')}${op('quien', 'brasco', 'BRASCO')}${op('quien', 'otro', 'Otra persona')}</div>
  ${F.quien === 'otro' ? `<input id="f_nom63" placeholder="Nombre" value="${esc(F.nombre || '')}" oninput="F.nombre=this.value">` : ''}
  <label>¿A quién le debe?</label><div class="seg">${op('a', 'yo', 'A mí, Sebastián')}${op('a', 'frambuesa', 'A mi frambuesa')}</div>
  ${F.a === 'frambuesa' ? `<label>¿Salió plata de la caja de la frambuesa?</label><div class="seg seg53">${op('salio', 'no', 'No, solo anotar')}${op('salio', 'efectivo', 'Sí, del efectivo')}${op('salio', 'transferencia', 'Sí, del banco')}</div>
  <p class="aviso53">${F.salio === 'no' ? 'Solo queda anotada la deuda. La caja no cambia.' : 'Es un préstamo: la plata sale de la caja ahora y vuelve cuando te paguen.'}</p>` : ''}`;
}
function guardarDeuda() {
  const m = num(F.monto); if (!m) return toast('Falta el monto');
  if (F.quien === 'otro' && !(F.nombre || '').trim()) return toast('Escribe quién te debe');
  if (F.a !== 'frambuesa') F.salio = 'no';
  const o = structuredClone(F); upsert(S.deudasMan, o);
  S.movs = S.movs.filter(mv => mv.deudaRef !== o.id);
  const quien = o.quien === 'otro' ? o.nombre.trim() : NomParte(o.quien);
  if (o.salio !== 'no') S.movs.push({ id: id(), fecha: o.fecha, tipo: 'retiro', medio: o.salio, monto: m, nota: 'Préstamo a ' + quien + (o.motivo ? ': ' + o.motivo : ''), deudaRef: o.id });
  guardar(); render(); try { sonar('ok'); } catch (e) {} toast('Anotado: ' + quien + ' te debe ' + clp(m)); hojaCuentas();
}
function borrarDeuda(did) {
  if (!confirm('¿Borrar esta deuda?')) return;
  S.deudasMan = S.deudasMan.filter(x => x.id !== did); S.movs = S.movs.filter(mv => mv.deudaRef !== did);
  guardar(); render(); hojaCuentas();
}
const _em63 = editMov;
editMov = function (mid) { const m = mid && S.movs.find(x => x.id === mid); if (m && m.deudaRef) return editDeuda(m.deudaRef); return _em63.apply(this, arguments); };

// Botón en Cuentas pendientes y en Caja
const _hc63 = hojaCuentas;
hojaCuentas = function () {
  _hc63.apply(this, arguments);
  const h = document.querySelector('#sheetIn h3'); if (h) h.insertAdjacentHTML('afterend', '<button class="btn p" style="margin:6px 0 10px" onclick="editDeuda()">Me deben: anotar</button>');
};
const _caja63 = V.caja;
V.caja = (...a) => { const h = _caja63(...a); return h.replace('<button class="btn', '<button class="btn" onclick="editDeuda()">Me deben</button><button class="btn'); };
