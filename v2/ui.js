// Mi Frambuesa v2 · ui.js
// Pantallas. Solo muestran: todas las cuentas vienen de calculos.js, todos los datos de datos.js.
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clp = n => (n < 0 ? '−' : '') + '$' + Math.round(Math.abs(n)).toLocaleString('es-CL');
const kg = n => (Math.round(n * 100) / 100).toLocaleString('es-CL') + ' kg';
const fec = f => f ? f.slice(8, 10) + '-' + f.slice(5, 7) + '-' + f.slice(0, 4) : '';
const avisar = t => { const e = $('#aviso'); e.textContent = t; e.hidden = false; clearTimeout(avisar.t); avisar.t = setTimeout(() => e.hidden = true, 2200); };
let C = null, D = null;
const nombreProd = id => ((D.productores || []).find(p => p.id === id) || {}).nombre || 'Sin nombre';
const nombreComp = id => ((D.compradores || []).find(p => p.id === id) || {}).nombre || 'Planta';
const hace = iso => { const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 1 ? 'recién' : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} días`; };

// ---------- Hoja (ventana desde abajo) ----------
function abrirHoja(titulo, html) {
  $('#hoja-in').innerHTML = `<div class="cab-hoja"><h3>${esc(titulo)}</h3><button class="cerrar" aria-label="Cerrar" onclick="cerrarHoja()">×</button></div>${html}`;
  $('#hoja').hidden = false; $('#hoja-in').scrollTop = 0; cargarFotos($('#hoja-in'));
}
function cerrarHoja() { $('#hoja').hidden = true; }
$('#hoja-fondo').onclick = cerrarHoja;
async function cargarFotos(root) {
  for (const img of root.querySelectorAll('img[data-foto]')) { const u = await Datos.foto(img.dataset.foto); if (u) img.src = u; else img.remove(); }
}

// ---------- Inicio ----------
function vInicio() {
  const temporada = D.cfg.temporadaDesde || '2000-01-01', V = D.ventas.filter(v => v.fecha >= temporada), K = D.compras.filter(c => c.fecha >= temporada);
  const R = V.map(C.quedo), T = k => R.reduce((a, r) => a + r[k], 0), f = C.finanzas();
  return `<h1>Mi Frambuesa</h1><p class="sub">Datos de tu app ${hace(Datos.actualizado)}</p>
  <div class="saldo"><div>Te quedó esta temporada</div><div class="monto">${clp(T('gan'))}</div>
   <div class="chips"><span>${V.length} entregas</span><span>${kg(T('kg'))} vendidos</span></div></div>
  <div class="dos">
   <div class="tarjeta"><div class="sub">Te deben las plantas</div><div class="cifra ok">${clp(f.totCobrar)}</div></div>
   <div class="tarjeta"><div class="sub">Debes a productores</div><div class="cifra ${f.totPagar ? 'bad' : ''}">${clp(f.totPagar)}</div></div></div>
  <h2>Temporada</h2><div class="tarjeta">
   <div class="linea"><span>Fruta comprada</span><b>${kg(K.reduce((a, c) => a + C.kgNeto(c), 0))}</b></div>
   <div class="linea"><span>Pagaste a productores</span><b>${clp(K.reduce((a, c) => a + C.pagadoCompra(c), 0))}</b></div>
   <div class="linea"><span>La planta te paga (sin IVA)</span><b>${clp(T('neto'))}</b></div>
   <div class="linea"><span>Lo que costó esa fruta</span><b>− ${clp(T('fruta'))}</b></div>
   <div class="linea"><span>Combustible que pusiste tú</span><b>− ${clp(T('flB') + T('flE'))}</b></div>
   <div class="linea total"><span>Te quedó</span><b class="${T('gan') >= 0 ? 'ok' : 'bad'}">${clp(T('gan'))}</b></div></div>
  <h2>Cada entrega</h2><div class="lista">${V.slice().sort((a, b) => b.fecha.localeCompare(a.fecha)).map(v => { const r = C.quedo(v);
    return `<button class="fila" onclick="hEntrega('${v.id}')"><div><div class="t">${esc(nombreComp(v.compId))}</div><div class="d">${fec(v.fecha)} · ${kg(r.kg)}${v.guia ? ' · guía ' + esc(v.guia) : ''}</div></div><div class="m ${r.gan >= 0 ? 'ok' : 'bad'}">${clp(r.gan)}<span class="flecha">›</span></div></button>`; }).join('') || '<div class="vacio">Todavía no hay entregas.</div>'}</div>`;
}
function hEntrega(id) {
  const v = D.ventas.find(x => x.id === id), r = C.quedo(v);
  abrirHoja(nombreComp(v.compId), `<p class="sub">${fec(v.fecha)}${v.guia ? ' · guía ' + esc(v.guia) : ''} · ${kg(r.kg)}${r.kg ? ' · ' + clp(r.neto / r.kg) + '/kg' : ''}</p>
  <div class="tarjeta"><div class="linea"><span>Te pagan (sin IVA)</span><b>${clp(r.neto)}</b></div>
   <div class="linea"><span>Pagaste por la fruta</span><b>− ${clp(r.fruta)}</b></div>
   <div class="linea"><span>Combustible para buscarla</span><b>− ${clp(r.flB)}</b></div>
   <div class="linea"><span>Combustible para entregarla</span><b>− ${clp(r.flE)}</b></div>
   <div class="linea total"><span>Te quedó</span><b class="${r.gan >= 0 ? 'ok' : 'bad'}">${clp(r.gan)}</b></div></div>
  <div class="tarjeta"><div class="linea"><span>IVA (5 % es tuyo de pagar al SII)</span><b>${clp(r.iva)}</b></div>
   <div class="linea"><span>Ya te pagaron</span><b>${clp(r.cob)}</b></div>
   <div class="linea total"><span>Te deben</span><b class="${r.debe > 1 ? 'warn' : 'ok'}">${clp(Math.max(0, r.debe))}</b></div>
   ${r.debe > 1 ? `<p class="sub">Vence el ${fec(C.venceVenta(v))}.</p>` : ''}</div>
  <div class="fotos">${(v.fotos || []).map(f => `<img data-foto="${esc(f.id || f)}" alt="Foto de la guía">`).join('')}</div>`);
}

// ---------- Pagar ----------
function billetesLibres() {   // lo contado, menos lo que ya está en sobres armados
  const st = C.billetes(); if (!st) return null;
  (D.cfg.sobres || []).filter(s => s.estado === 'listo' && s.bill).forEach(s => C.DEN.forEach(d => st[d] = (st[d] || 0) - (Number(s.bill[d]) || 0)));
  return st;
}
const billetesHTML = out => `<div class="billetes">${out.map(([d, n]) => `<span><b>${n}</b> × ${clp(d)}${d < 1000 ? ' <small>moneda</small>' : ''}</span>`).join('')}</div>`;
function vPagar() {
  const f = C.finanzas(), st = billetesLibres();
  const grupos = {}; D.compras.forEach(c => (c.pagos || []).forEach(p => { const k = c.prodId + '|' + p.fecha; (grupos[k] ||= { pid: c.prodId, fecha: p.fecha, monto: 0, medio: new Set(), cs: [] }).monto += Number(p.monto) || 0; grupos[k].medio.add(p.medio); if (!grupos[k].cs.includes(c.id)) grupos[k].cs.push(c.id); }));
  const hechos = Object.values(grupos).sort((a, b) => b.fecha.localeCompare(a.fecha));
  return `<h1>Pagar</h1><p class="sub">A quién le debes y con qué billetes pagarle.</p>
  <div class="saldo"><div>Debes a productores</div><div class="monto">${clp(f.totPagar)}</div><div class="chips"><span>${f.pagar.length} persona${f.pagar.length === 1 ? '' : 's'}</span><span>te alcanza: ${f.alcanza >= 0 ? 'sí' : 'no'}</span></div></div>
  <h2>Por pagar</h2><div class="lista">${f.pagar.map(x => `<button class="fila" onclick="hPagar('${x.pid}')"><div><div class="t">${esc(nombreProd(x.pid))}</div><div class="d">${D.compras.filter(c => c.prodId === x.pid && C.debeCompra(c) > 1).length} vale(s)</div></div><div class="m">${clp(x.monto)}<span class="flecha">›</span></div></button>`).join('') || '<div class="vacio">No le debes a nadie.</div>'}</div>
  ${st ? '' : '<div class="aviso-caja">Cuenta tu efectivo en tu app para que la v2 te diga qué billetes usar.</div>'}
  <h2>Pagos hechos</h2><div class="lista">${hechos.slice(0, 40).map(g => `<button class="fila" onclick="hPago('${g.pid}','${g.fecha}')"><div><div class="t">${esc(nombreProd(g.pid))}</div><div class="d">${fec(g.fecha)} · ${[...g.medio].join(' y ')} · ${g.cs.length} vale(s)</div></div><div class="m">${clp(g.monto)}<span class="flecha">›</span></div></button>`).join('') || '<div class="vacio">Todavía no hay pagos.</div>'}</div>`;
}
const detalleVale = c => `<div class="tarjeta"><div class="linea"><span><b>Vale ${esc(c.folio || c.n || '')}</b></span><span class="sub">${fec(c.fecha)}</span></div>
  <div class="linea"><span>Kilos brutos</span><b>${kg(parseFloat(String(c.bruto).replace(',', '.')) || 0)}</b></div>
  <div class="linea"><span>${c.bandejas || 0} cajas × ${c.tara ?? D.cfg.taraBandeja} kg</span><b>− ${kg((Number(c.bandejas) || 0) * Number(c.tara ?? D.cfg.taraBandeja))}</b></div>
  <div class="linea"><span>Kilos netos × ${clp(c.precio)}</span><b>${kg(C.kgNeto(c))}</b></div>
  <div class="linea total"><span>Total del vale</span><b>${clp(C.totalCompra(c))}</b></div>
  ${C.descPlantaC(c) ? `<div class="linea"><span>Descuento o cierre</span><b>− ${clp(C.descPlantaC(c))}</b></div>` : ''}
  <div class="linea"><span>Pagado</span><b>${clp(C.pagadoCompra(c))}</b></div>
  ${c.fotoVale ? `<div class="fotos"><img data-foto="${esc(c.fotoVale)}" alt="Foto del vale"></div>` : ''}</div>`;
function hPagar(pid) {
  const cs = D.compras.filter(c => c.prodId === pid && C.debeCompra(c) > 1).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const monto = Math.floor(cs.reduce((a, c) => a + C.debeCompra(c), 0) / 10) * 10, st = billetesLibres(), r = C.desglose(monto, st ? { ...st } : null);
  abrirHoja(nombreProd(pid), `<div class="saldo" style="margin-top:0"><div>Le pagas</div><div class="monto">${clp(monto)}</div></div>
  <div class="tarjeta"><b>Billetes para el sobre</b>${billetesHTML(r.out)}
   ${r.resto ? `<div class="aviso-caja">Con los billetes que tienes faltan ${clp(r.resto)}: gira del banco o transfiere esa parte.</div>` : '<p class="sub">Calza exacto con los billetes que tienes contados.</p>'}</div>
  <h2>El detalle para mostrarle</h2>${cs.map(detalleVale).join('')}`);
}
function hPago(pid, fecha) {
  const cs = D.compras.filter(c => c.prodId === pid && (c.pagos || []).some(p => p.fecha === fecha));
  const fotos = [...new Set(cs.flatMap(c => (c.fotos || []).map(f => f.id || f)).concat(((D.cfg.sobres || []).filter(s => s.pid === pid && s.fecha === fecha).flatMap(s => (s.fotosEntrega || s.fotos || []).map(f => f.id || f)))))];
  const total = cs.reduce((a, c) => a + (c.pagos || []).filter(p => p.fecha === fecha).reduce((b, p) => b + Number(p.monto || 0), 0), 0);
  abrirHoja(nombreProd(pid), `<p class="sub">Pago del ${fec(fecha)}</p><div class="saldo" style="margin-top:0"><div>Le pagaste</div><div class="monto">${clp(total)}</div></div>
  ${cs.map(detalleVale).join('')}<h2>Fotos</h2><div class="fotos">${fotos.map(id => `<img data-foto="${esc(id)}" alt="Foto del pago">`).join('') || '<div class="vacio">Sin fotos.</div>'}</div>`);
}

// ---------- Plata ----------
const NOMBRE_PARTE = { yo: 'Tú', frambuesa: 'La frambuesa', agricola: 'La Agrícola de tu tata', brasco: 'BRASCO' };
const parte = p => NOMBRE_PARTE[p] || String(p).replace(/^otro:/, '');
function vPlata() {
  const s = C.saldos(), f = C.finanzas(), st = C.billetes(), cu = C.cuentas().filter(x => Math.abs(x.saldo) > 0.5);
  return `<h1>Plata</h1><p class="sub">Tu plata, lo que te deben y lo que debes.</p>
  <div class="saldo"><div>Tu plata</div><div class="monto">${clp(s.banco + s.efectivo)}</div><div class="chips"><span>Banco ${clp(s.banco)}</span><span>Efectivo ${clp(s.efectivo)}</span></div></div>
  <div class="dos"><div class="tarjeta"><div class="sub">Si pagas todo hoy</div><div class="cifra ${f.alcanza >= 0 ? 'ok' : 'bad'}">${clp(f.alcanza)}</div></div>
   <div class="tarjeta"><div class="sub">Ya vencido por cobrar</div><div class="cifra ${f.vencido ? 'warn' : ''}">${clp(f.vencido)}</div></div></div>
  <h2>Billetes en tu efectivo</h2><div class="tarjeta">${st ? `<p class="sub">Contados el ${fec(st.fecha)}${st.cambio ? ', con lo que entró y salió después' : ''}.</p>${billetesHTML(C.DEN.filter(d => st[d] > 0).map(d => [d, st[d]]))}` : '<p class="sub">Todavía no cuentas tu efectivo.</p>'}</div>
  <h2>Te deben las plantas</h2><div class="lista">${f.cobrar.map(x => `<button class="fila" onclick="hEntrega('${x.v.id}')"><div><div class="t">${esc(nombreComp(x.v.compId))}</div><div class="d">Entrega del ${fec(x.v.fecha)} · vence ${fec(x.vence)}</div></div><div class="m">${clp(x.monto)}<span class="flecha">›</span></div></button>`).join('') || '<div class="vacio">Las plantas te pagaron todo.</div>'}</div>
  <h2>Cuentas entre ustedes</h2><div class="lista">${cu.map(x => `<div class="fila"><div><div class="t">${esc(x.saldo > 0 ? parte(x.de) + ' le debe a ' + parte(x.a).toLowerCase() : parte(x.a) + ' le debe a ' + parte(x.de).toLowerCase())}</div><div class="d">${x.L.length} movimiento(s)</div></div><div class="m">${clp(Math.abs(x.saldo))}</div></div>`).join('') || '<div class="vacio">Nadie le debe a nadie.</div>'}</div>`;
}

// ---------- Entrar ----------
function vEntrar(msg) {
  return `<h1>Mi Frambuesa v2</h1><p class="sub">${msg || 'Entra con el mismo correo de tu app. Te llega un código de 6 números.'}</p>
  <input class="campo" id="correo" type="email" inputmode="email" autocomplete="email" placeholder="tu@correo.cl">
  <button class="btn" onclick="pedirCodigo()">Mandar código</button>
  <div id="paso2" hidden><input class="campo" id="codigo" inputmode="numeric" autocomplete="one-time-code" placeholder="123456"><button class="btn" onclick="entrar()">Entrar</button></div>`;
}
async function pedirCodigo() { try { await Datos.mandarCodigo($('#correo').value.trim().toLowerCase()); $('#paso2').hidden = false; avisar('Revisa tu correo'); } catch (e) { avisar('No se pudo mandar el código'); } }
async function entrar() { try { await Datos.verificar($('#codigo').value.trim()); arrancar(); } catch (e) { avisar('Código incorrecto o vencido'); } }

// ---------- Navegación ----------
const VISTAS = { inicio: vInicio, pagar: vPagar, plata: vPlata };
function ir(v) {
  if (!VISTAS[v]) v = 'inicio'; location.hash = v;
  $('#vista').innerHTML = VISTAS[v](); scrollTo(0, 0);
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.ir === v));
}
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => ir(b.dataset.ir));
async function arrancar() {
  let estado; try { estado = await Datos.iniciar(); } catch (e) { estado = 'error'; }
  if (estado !== 'listo') { $('#tabs').hidden = true; $('#vista').innerHTML = vEntrar(estado === 'sin-acceso' ? 'Este correo no tiene acceso a Mi Frambuesa.' : estado === 'error' ? 'Sin conexión. Prueba de nuevo.' : ''); return; }
  D = Datos.D; C = crear(D); $('#tabs').hidden = false; ir(location.hash.slice(1));
}
document.addEventListener('visibilitychange', async () => { if (document.visibilityState === 'visible' && D && !Datos.esLocal) { await Datos.traer(); D = Datos.D; C = crear(D); ir(location.hash.slice(1)); } });
arrancar();
