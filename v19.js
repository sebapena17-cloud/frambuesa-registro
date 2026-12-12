'use strict';
// v19: vehículos (camioneta, auto…) y precio del combustible.

function vehBase() {
  if (!(S.cfg.vehiculos || []).length) S.cfg.vehiculos = [{ id: 'v1', nombre: 'Mi camioneta', patente: (S.cfg.chofer || {}).patente || '', tipo: 'Diésel', rend: num(S.cfg.rend) || 10 }];
  S.cfg.precioDiesel ??= num(S.cfg.combustible) || 1480;
  S.cfg.precioBencina ??= '';
  if (!S.cfg.vehiculos.some(v => v.id === S.cfg.vehActivo)) S.cfg.vehActivo = S.cfg.vehiculos[0].id;
}
vehBase();
const vehAct = () => { vehBase(); return S.cfg.vehiculos.find(v => v.id === S.cfg.vehActivo); };
const precioDe = v => num(v.tipo === 'Bencina' ? S.cfg.precioBencina : S.cfg.precioDiesel);
function aplicarVeh() {
  const v = vehAct(); if (!v) return;
  S.cfg.rend = num(v.rend) || S.cfg.rend;
  if (precioDe(v)) S.cfg.combustible = precioDe(v);
  S.cfg.chofer ||= {}; if (v.patente) S.cfg.chofer.patente = v.patente;
}
aplicarVeh();

function hojaVeh() {
  const L = S.cfg.vehiculos, a = vehAct();
  hoja(`<h3>Vehículo y combustible</h3>
  <p class="sub">Elige con qué vas hoy. Los fletes nuevos se calculan con ese vehículo y su combustible.</p>
  ${L.map(v => `<div class="item" onclick="elegirVeh('${v.id}')"><div><div class="t">${esc(v.nombre)}${v.id === a.id ? ' <span class="tag ok">Usando</span>' : ''}</div><div class="d">${esc(v.patente || 'Sin patente')} · ${v.tipo} · ${String(num(v.rend)).replace('.', ',')} km por litro</div></div><div class="m"><button class="btn s" style="width:auto;padding:0 12px" onclick="event.stopPropagation();editVeh('${v.id}')">Editar</button></div></div>`).join('')}
  <button class="btn" style="margin-top:8px" onclick="editVeh()">Agregar vehículo</button>
  <h3 style="margin-top:18px">Precio del litro</h3>
  <div class="row"><div><label>Diésel</label><input inputmode="decimal" value="${esc(S.cfg.precioDiesel)}" onchange="S.cfg.precioDiesel=num(this.value);aplicarVeh();guardar();toast('Precio guardado')"></div>
  <div><label>Bencina</label><input inputmode="decimal" placeholder="$ por litro" value="${esc(S.cfg.precioBencina)}" onchange="S.cfg.precioBencina=num(this.value);aplicarVeh();guardar();toast('Precio guardado')"></div></div>
  <div class="calc" id="vehCalc"></div>
  <button class="btn p" onclick="cerrar();render()">Listo</button>`);
  pintarVehCalc();
}
function pintarVehCalc() {
  const v = vehAct(), p = precioDe(v), b = $('#vehCalc'); if (!b) return;
  b.innerHTML = p ? `Con <b>${esc(v.nombre)}</b>: ${clp(p)} ÷ ${String(num(v.rend)).replace('.', ',')} km/l + ${clp(S.cfg.desgaste)} de desgaste = <b>${clp(costoKm())} por km</b>`
    : `<span style="color:var(--bad)">Falta el precio de la ${v.tipo.toLowerCase()}.</span>`;
}
function elegirVeh(id) { S.cfg.vehActivo = id; aplicarVeh(); guardar(); hojaVeh(); toast('Usando ' + vehAct().nombre); }
function editVeh(id) {
  const v = S.cfg.vehiculos.find(x => x.id === id) || { id: 'v' + Date.now().toString(36), nombre: '', patente: '', tipo: 'Diésel', rend: '' };
  window._VE = { ...v };
  hoja(`<h3>${id ? 'Editar vehículo' : 'Nuevo vehículo'}</h3>
  <label>Nombre</label><input value="${esc(v.nombre)}" placeholder="Ej: Camioneta del tata" oninput="_VE.nombre=this.value">
  <label>Patente</label><input value="${esc(v.patente)}" placeholder="ABCD/12" oninput="_VE.patente=this.value.toUpperCase()">
  <label>Combustible</label><div class="seg">${['Diésel', 'Bencina'].map(t => `<button type="button" class="${v.tipo === t ? 'on' : ''}" onclick="_VE.tipo='${t}';this.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===this))">${t}</button>`).join('')}</div>
  <label>Km por litro</label><input inputmode="decimal" value="${esc(v.rend)}" placeholder="Ej: 10" oninput="_VE.rend=num(this.value)">
  <button class="btn p" onclick="guardarVeh()">Guardar</button>
  ${id && S.cfg.vehiculos.length > 1 ? `<button class="btn" style="color:var(--bad)" onclick="borrarVeh('${id}')">Quitar vehículo</button>` : ''}
  <button class="btn" onclick="hojaVeh()">Volver</button>`);
}
function guardarVeh() {
  const v = window._VE; if (!v.nombre.trim()) return toast('Ponle un nombre');
  if (!num(v.rend)) return toast('Faltan los km por litro');
  const i = S.cfg.vehiculos.findIndex(x => x.id === v.id);
  if (i >= 0) S.cfg.vehiculos[i] = v; else { S.cfg.vehiculos.push(v); S.cfg.vehActivo = v.id; }
  aplicarVeh(); guardar(); hojaVeh(); toast('Vehículo guardado');
}
function borrarVeh(id) {
  if (!confirm('¿Quitar este vehículo? Los viajes ya anotados no cambian.')) return;
  S.cfg.vehiculos = S.cfg.vehiculos.filter(v => v.id !== id);
  if (S.cfg.vehActivo === id) S.cfg.vehActivo = S.cfg.vehiculos[0].id;
  aplicarVeh(); guardar(); hojaVeh();
}

// Inicio: con qué vas hoy, debajo del botón del GPS
const _ini19 = V.inicio;
V.inicio = a => {
  const h = _ini19(a), v = vehAct(), p = precioDe(v);
  const fila = `<div class="item" style="margin:0 0 12px" onclick="hojaVeh()"><div><div class="t">${esc(v.nombre)}${v.patente ? ' · ' + esc(v.patente) : ''}</div><div class="d">${p ? `${v.tipo} a ${clp(p)} el litro · ${clp(costoKm())} por km` : `<span style="color:var(--bad)">Falta el precio de la ${v.tipo.toLowerCase()}</span>`}</div></div><div class="m">Cambiar</div></div>`;
  return h.replace(/(<button class="btn btnIco"[^>]*onclick="iniciarViaje\(\)">[\s\S]*?<\/button>)/, m => m + fila);
};
// Más: acceso directo
const _vmas19 = V.mas;
V.mas = a => a ? _vmas19(a) : _vmas19(a).replace('<main>', () => `<main><div class="item" onclick="hojaVeh()"><div><div class="t">Vehículo y combustible</div><div class="d">Con qué vas y cuánto vale el litro</div></div><div class="m">›</div></div>`);

// Cada compra, venta y carga nueva guarda con qué vehículo se hizo
['guardarCompra', 'guardarVenta', 'guardarCarga'].forEach(n => {
  const o = window[n]; if (typeof o !== 'function') return;
  window[n] = function () { if (F && !F.veh) F.veh = vehAct().nombre; return o.apply(this, arguments); };
});

render();
