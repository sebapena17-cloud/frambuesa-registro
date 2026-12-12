'use strict';
// v7: aviso de entrega para la planta (sin productores), listo para mandar por WhatsApp a la secretaria.

S.cfg.chofer ||= { nombre: '', rut: '', patente: '' };
S.cfg.secretariaTel ??= '';

function lineaDe(C) { const n = {}; C.forEach(c => { const l = c.linea || LINEAS[0]; n[l] = (n[l] || 0) + kgNeto(c); }); return Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] || LINEAS[0]; }
function colorTxt(o) {
  const L = Object.entries(o).filter(x => num(x[1]));
  if (!L.length) return '';
  if (L.length === 1) return 'Bandejas ' + pl(L[0][0]);
  return 'Bandejas: ' + L.map(([t, n]) => num(n) + ' ' + pl(t)).join(' y ');
}
const n1 = x => String(Math.round(num(x) * 10) / 10).replace('.', ',');

function avisoEntrega(kid) {
  const k = cargas().find(x => x.id === kid); if (!k) return;
  const C = comprasDe(k), o = {};
  C.forEach(c => Object.entries(cxtDe(c)).forEach(([t, n]) => o[t] = (o[t] || 0) + num(n)));
  const e = k.compId ? comp(k.compId) : S.compradores[0], ch = S.cfg.chofer;
  F = {
    _aviso: kid, linea: lineaDe(C), destino: (e && (e.destino || e.nombre)) || '', cajas: suma(Object.values(o), num), pallets: '',
    bruto: n1(suma(C, c => num(c.bruto))), neto: n1(suma(C, kgNeto)), chofer: ch.nombre, rut: ch.rut, patente: ch.patente,
    colores: colorTxt(o), compId: e ? e.id : '', tel: S.cfg.secretariaTel
  };
  hoja(`<h3>Aviso de entrega</h3><p class="sub">Para que la planta te haga la guía. No sale ningún productor: solo el total de tu carga. Revisa y manda.</p>
  ${seg('linea', 'Fruta', LINEAS, 'pintarAviso()')}
  ${inp('destino', 'Planta de destino', { t: 'txt', re: 'pintarAviso()', ph: 'Ej: Vitafood Chillán' })}
  <div class="row"><div>${inp('cajas', 'Cantidad de bandejas', { re: 'pintarAviso()' })}</div><div>${inp('pallets', 'Pallets', { re: 'pintarAviso()', ph: '—' })}</div></div>
  <div class="row"><div>${inp('bruto', 'Kilos brutos', { re: 'pintarAviso()' })}</div><div>${inp('neto', 'Kilos netos', { re: 'pintarAviso()' })}</div></div>
  ${inp('colores', 'Bandejas', { t: 'txt', re: 'pintarAviso()', ph: 'Bandejas verdes' })}
  <h3 style="margin:18px 0 0;font-size:18px">Quién lo lleva</h3><p class="sub">Si lo lleva otra persona u otro vehículo, cámbialo aquí.</p>
  ${inp('chofer', 'Chofer', { t: 'txt', re: 'pintarAviso()' })}
  <div class="row"><div>${inp('rut', 'RUT del chofer', { t: 'txt', re: 'pintarAviso()' })}</div><div>${inp('patente', 'Patente', { t: 'txt', re: 'pintarAviso()', ph: 'ABCD/12' })}</div></div>
  <label class="chk"><input type="checkbox" id="avGuardar" checked><span>Recordar chofer y patente para la próxima</span></label>
  ${inp('tel', 'WhatsApp de la secretaria', { re: 'pintarAviso()', ph: '+56 9 ...' })}
  <label>Mensaje</label><pre id="avTxt" style="white-space:pre-wrap;background:var(--card2,rgba(127,127,127,.08));border-radius:12px;padding:12px;font:inherit;margin:0"></pre>
  <a class="btn wa" id="avWa" target="_blank" onclick="guardarAviso()">Mandar por WhatsApp</a>
  <button class="btn" onclick="navigator.clipboard.writeText(textoAviso()).then(()=>toast('Copiado'));guardarAviso()">Copiar el mensaje</button>
  <button class="btn" onclick="cerrar()">Cerrar</button>`);
  pintarAviso();
}
function textoAviso() {
  const d = F.destino || '—', L = [
    `Se realiza entrega de Frambuesa ${String(F.linea || '').toLowerCase()}`,
    `Destino: ${d}`, `Cantidad bjas: ${num(F.cajas) || '—'}`, `Cantidad pallet: ${num(F.pallets) || '—'}`,
    `Kilos brutos: ${F.bruto || '—'}`, `Kilos netos: ${F.neto || '—'}`,
    `Chofer: ${F.chofer || '—'}`, `Rut: ${F.rut || '—'}`, `Patente: ${(F.patente || '—').toUpperCase()}`, `Destino planta: ${d}`];
  if (F.colores) L.push(F.colores);
  return L.join('\n');
}
function pintarAviso() {
  if (!F || !F._aviso) return; const t = textoAviso(); $('#avTxt').textContent = t;
  const tel = String(F.tel || '').replace(/\D/g, '');
  $('#avWa').href = `https://wa.me/${tel}?text=${encodeURIComponent(t)}`;
}
function guardarAviso() {
  if (!F || !F._aviso) return;
  if ($('#avGuardar') && $('#avGuardar').checked) S.cfg.chofer = { nombre: F.chofer || '', rut: F.rut || '', patente: F.patente || '' };
  S.cfg.secretariaTel = F.tel || '';
  const e = S.compradores.find(x => x.id === F.compId); if (e && F.destino) e.destino = F.destino;
  const k = cargas().find(x => x.id === F._aviso); if (k) { k.aviso = { ts: new Date().toISOString(), texto: textoAviso() }; anotar('Mandó aviso de entrega', 'carga del ' + fec(k.fecha)); }
  guardar();
}

// Botón en la carga (abierta o cerrada) y al cerrarla
const _cK7 = cerrarCarga;
cerrarCarga = function (kid) { _cK7(kid); const b = [...document.querySelectorAll('#sheetIn button.btn.p')].pop(); if (b && F) b.insertAdjacentHTML('beforebegin', `<button class="btn" onclick="const id=F.id;guardarCarga(false);avisoEntrega(id)">Aviso de entrega a la planta</button>`); };
const _cl7 = cargaLista;
cargaLista = function (k) { _cl7(k); const b = $('#sheetIn .btn.wa'); if (b) b.insertAdjacentHTML('beforebegin', `<button class="btn p" onclick="avisoEntrega('${k.id}')">Aviso de entrega a la planta</button>`); };
// En Inicio, junto a la carga abierta
const _ini7 = V.inicio;
V.inicio = a => { const h = _ini7(a), k = cargaAbierta(); return a || !k ? h : h.replace(/(<\/main>)\s*$/, `<button class="btn" onclick="avisoEntrega('${k.id}')">Aviso de entrega a la planta</button>$1`); };

render();
