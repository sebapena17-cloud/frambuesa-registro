// Mi Frambuesa: compra a productores, entrega a plantas, caja, fletes y envases.
'use strict';
const KEY = 'frambuesa-v1';
const HOY = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }; // día de Chile, no el de Londres
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : 0; };
const clp = n => (n < 0 ? '-$' : '$') + Math.round(Math.abs(n)).toLocaleString('es-CL');
const kg = n => (Math.round(n * 10) / 10).toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' kg';
const fec = f => f ? f.slice(8, 10) + '-' + f.slice(5, 7) + '-' + f.slice(0, 4) : '';
const suma = (a, f) => a.reduce((s, x) => s + (f(x) || 0), 0);

const BASE = {
  cfg: {
    nombre: 'Sebastián', precioKg: 1500, taraBandeja: 0.35, bandejasPropias: 0,
    combustible: 1480, rend: 15.4, desgaste: 50, cargaMax: 800,
    temporadaDesde: '2026-11-01', saldoBanco: 0, saldoEfectivo: 0, meta: 5000,
    variedades: ['Heritage', 'Meeker', 'Chilliwack', 'Otra'],
    destinos: ['Fresco', 'IQF / congelado', 'Jugo / pulpa'],
    tiposCaja: ['Verde', 'Azul'], pesoCaja: {}, taraPlanta: 0.35,
    empresa: { razon: '', fantasia: '', rut: '', giro: 'Compra y venta de fruta', dir: '', comuna: '', region: 'Ñuble', tel: '', correo: '', rep: '', rutRep: '', sag: '', banco: '', tipoCta: '', nCta: '', correoPago: '' },
    claro: false
  },
  productores: [], compradores: [], compras: [], ventas: [], gastos: [], movs: [], viajes: [], cajas: [], log: []
};
let S = cargar();
function cargar() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) return { ...structuredClone(BASE), ...d, cfg: { ...BASE.cfg, ...d.cfg, empresa: { ...BASE.cfg.empresa, ...(d.cfg || {}).empresa } } }; } catch (e) { } return structuredClone(BASE); }
function guardar() { localStorage.setItem(KEY, JSON.stringify(S)); }
const toast = t => { const e = $('#toast'); e.textContent = t; e.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => e.style.display = 'none', 2200); };

// ---------- Cálculos ----------
const prod = i => S.productores.find(p => p.id === i) || { nombre: '(borrado)' };
const comp = i => S.compradores.find(p => p.id === i) || { nombre: '(borrado)' };
const costoKm = () => S.cfg.combustible / S.cfg.rend + S.cfg.desgaste;
const flete = km => Math.round(num(km) * costoKm());
const kgNeto = c => Math.max(0, num(c.bruto) - num(c.bandejas) * num(c.tara ?? S.cfg.taraBandeja));
const kgPagar = c => kgNeto(c) * (1 - num(c.desc) / 100);
const totalCompra = c => { const t = Math.round(kgPagar(c) * num(c.precio)); return c.r10 ? Math.floor(t / 10) * 10 : t; }; // r10: compras desde el 23-12, el vale sale en decenas
const pagadoCompra = c => suma(c.pagos || [], p => num(p.monto));
// Lo que debes a productores, ya restado el descuento de la planta que tienen pendiente
function porPagarNeto() { const m = {}; S.compras.forEach(c => { m[c.prodId] = (m[c.prodId] || 0) + debeCompra(c); }); return suma(Object.values(m), x => Math.max(0, x)); }
const descPlantaC = c => suma(c.descPlanta || [], d => num(d.monto));
const debeCompra = c => totalCompra(c) - pagadoCompra(c) - descPlantaC(c);
const kgRecibidos = v => num(v.kgRec) || num(v.kgEnv);
const kgCobrar = v => kgRecibidos(v) * (1 - num(v.desc) / 100);
const kgJugoV = v => Math.min(num(v.kgJugo), kgCobrar(v));
const totalVenta = v => num(v.netoFact) ? Math.round(num(v.netoFact)) : Math.round(((num(v.kgFact) || kgCobrar(v)) - kgJugoV(v)) * num(v.precio) + kgJugoV(v) * num(v.precioJugo));
const cobradoVenta = v => suma(v.cobros || [], p => num(p.monto));
const IVA = 0.19;
const ivaVenta = v => v.iva ? (num(v.netoFact) && num(v.ivaFact) ? Math.round(num(v.ivaFact)) : Math.round(totalVenta(v) * IVA)) : 0;
const brutoVenta = v => totalVenta(v) + ivaVenta(v);
const debeVenta = v => brutoVenta(v) - cobradoVenta(v);
// La planta paga los kilos que pesa ella. Mientras no pague, si son menos que los de la guía, la ganancia se cuenta con los de ella
const kgBajaVenta = v => { const kf = num(v.kgFact) || (num(v.netoFact) ? num(v.kgEnv) : 0), kp = num(v.kgRec); return kf && kp && kf - kp > .3 && debeVenta(v) > 1 ? kf - kp : 0; };
const kgSubeVenta = v => { const kf = num(v.kgFact), kp = num(v.kgRec); return kf && kp - kf > .3 && debeVenta(v) > 1 ? kp - kf : 0; };   // y si pesó más, eso se espera, pero no se cuenta
const netoReal = v => totalVenta(v) - kgBajaVenta(v) * num(v.precio);
const fleteDe = x => x.fleteMonto != null ? num(x.fleteMonto) : flete(x.km);
// kg de cada lote ya enviados
function kgEnviadoLote(cid) { return suma(S.ventas, v => num((v.lotes || {})[cid])); }
const kgQueda = c => { const v = kgEnviadoLote(c.id), q = kgNeto(c) - v; return q <= 0 || (v > 0 && q < 0.3) ? 0 : q; }; // menos de 300 g de un lote ya vendido es decimal o balanza, no fruta
const loteCod = c => 'L' + c.fecha.slice(2).replace(/-/g, '') + '-' + (c.n || 1);
const enTemporada = x => x.fecha >= S.cfg.temporadaDesde;
const delMes = (x, m) => x.fecha.slice(0, 7) === m;
// Cajas: cuenta corriente. n > 0 = cajas que salieron de mi poder hacia "q" (p:productor, e:empresa).
const tipoC = x => x || S.cfg.tiposCaja[0];
// Cajas por color de una compra (bandejas) o venta (cajas)
function cxtDe(x, k = 'bandejas') { const o = x.cxt || {}, t = suma(Object.values(o), num); return t ? o : { [tipoC(x.tipoCaja)]: num(x[k]) }; }
function movsCajas() {
  const L = [];
  S.compras.forEach(c => {
    const q = 'p:' + c.prodId, tp = tipoC(c.tipoCaja), ref = `editCompra('${c.id}')`;
    Object.entries(cxtDe(c)).forEach(([t, n]) => { if (num(n)) L.push({ f: c.fecha, q, tipo: t, n: -num(n), t: `Me entregó ${num(n)} con fruta (recepción N° ${c.folio || loteCod(c)})`, ref }); });
    if (num(c.bDejadas)) L.push({ f: c.fecha, q, tipo: tipoC(c.tipoDej || tp), n: num(c.bDejadas), t: `Le dejé ${num(c.bDejadas)} vacías`, ref });
    if (num(c.bDevueltas)) L.push({ f: c.fecha, q, tipo: tipoC(c.tipoDev || tp), n: -num(c.bDevueltas), t: `Me devolvió ${num(c.bDevueltas)} vacías`, ref });
  });
  S.ventas.forEach(v => { const ref = `editVenta('${v.id}')`, q = 'e:' + v.compId;
    Object.entries(cxtDe(v, 'cajas')).forEach(([t, n]) => { if (num(n)) L.push({ f: v.fecha, q, tipo: t, n: num(n), t: `Le entregué ${num(n)} con fruta (despacho N° ${v.folio || ''})`, ref }); });
    if (num(v.pallets)) L.push({ f: v.fecha, q, tipo: 'Pallet', n: num(v.pallets), t: `Le entregué ${num(v.pallets)} pallets con fruta`, ref }); });
  S.cajas.forEach(m => L.push({ f: m.fecha, q: m.quien, tipo: tipoC(m.tipo), n: (m.mov === 'recibi' ? -1 : 1) * num(m.n), t: (m.mov === 'inicial' ? 'Tenía ' + num(m.n) + ' tuyas al empezar' : (m.mov === 'entregue' ? 'Le entregué ' : 'Me entregó ') + num(m.n) + (m.tipo === 'Pallet' ? ' pallets' : ' vacías')) + (m.guia ? ' · guía ' + m.guia : '') + (m.nota ? ' · ' + m.nota : ''), ref: `editCajaMov('${m.id}')` }));
  return L.sort((a, b) => b.f.localeCompare(a.f));
}
const saldoCajas = q => suma(movsCajas().filter(m => !q || m.q === q), m => m.n);
const cajasEnMano = () => num(S.cfg.bandejasPropias) - suma(movsCajas().filter(m => m.tipo !== 'Pallet'), m => m.n); // los pallets no son cajas
const bandejasPrestadas = pid => Math.max(0, saldoCajas(pid ? 'p:' + pid : null));
const nomQ = q => q.startsWith('p:') ? prod(q.slice(2)).nombre : comp(q.slice(2)).nombre;
const txtSaldoCajas = (q, n = saldoCajas(q)) => n > 0 ? `${esc(nomQ(q))} tiene <b>${n}</b> cajas tuyas` : n < 0 ? `Tienes <b>${-n}</b> cajas de ${esc(nomQ(q))}` : 'Cajas al día';
const sigFolio = lista => 1 + Math.max(0, ...lista.map(x => num(x.folio)));
function anotar(acc, que) { S.log.unshift({ ts: new Date().toISOString(), acc, que }); if (S.log.length > 500) S.log.length = 500; }

function saldos() {
  let b = num(S.cfg.saldoBanco), e = num(S.cfg.saldoEfectivo);
  const ap = (medio, m) => { if (medio === 'transferencia') b += m; else e += m; };
  S.compras.forEach(c => (c.pagos || []).forEach(p => ap(p.medio, -num(p.monto))));
  S.ventas.forEach(v => (v.cobros || []).forEach(p => ap(p.medio, num(p.monto))));
  S.gastos.forEach(g => ap(g.medio, -num(g.monto)));
  S.movs.forEach(m => {
    if (m.tipo === 'deposito') { e -= num(m.monto); b += num(m.monto); }
    else if (m.tipo === 'giro') { b -= num(m.monto); e += num(m.monto); }
    else ap(m.medio, (m.tipo === 'retiro' ? -1 : 1) * num(m.monto));
  });
  return { banco: b, efectivo: e };
}
function resumen(f) {
  const C = S.compras.filter(f), V = S.ventas.filter(f), G = S.gastos.filter(f);
  const kgC = suma(C, kgNeto), kgV = suma(V, kgRecibidos), kgE = suma(V, v => num(v.kgEnv));
  const $C = suma(C, totalCompra), $V = suma(V, totalVenta);
  const fl = suma(C, fleteDe) + suma(V, fleteDe) + suma(S.viajes.filter(f), fleteDe);
  const gas = suma(G, g => num(g.monto));
  return { kgC, kgV, kgE, $C, $V, fl, gas, gan: $V - $C - fl - gas, merma: kgE - kgV,
    pCompra: kgC ? $C / suma(C, kgPagar) : 0, pVenta: kgV ? $V / suma(V, kgCobrar) : 0 };
}

// ---------- Navegación ----------
const ICON = {
  inicio: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  comprar: '<path d="M4 7h16l-1.5 12a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
  vender: '<path d="M3 7h11v10H3z"/><path d="M14 10h4l3 3v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  caja: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 15h2"/>',
  mas: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'
};
const NAV = [['inicio', 'Inicio'], ['comprar', 'Comprar'], ['vender', 'Vender'], ['caja', 'Caja'], ['mas', 'Más']];
let vista = location.hash.slice(1) || 'inicio', sub = {};
function ir(v) { vista = v; location.hash = v; render(); scrollTo(0, 0); }
function render() {
  document.documentElement.classList.toggle('claro', !!S.cfg.claro);
  const top = vista.split('/')[0];
  $('#nav').innerHTML = NAV.map(([k, t]) => `<button class="${top === k ? 'on' : ''}" onclick="ir('${k}')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>${t}</button>`).join('');
  const [v, a] = vista.split('/');
  $('#app').innerHTML = (V[v] || V.inicio)(a);
}
let head = (t, s) => `<header><h1>${t}</h1><p class="sub">${s}</p></header>`;
const tabs = (clave, ops) => { const cur = sub[clave] || ops[0][0]; return `<div class="tabs">${ops.map(([k, t]) => `<button class="${cur === k ? 'on' : ''}" onclick="sub['${clave}']='${k}';render()">${t}</button>`).join('')}</div>`; };
const estado = (total, pag) => total <= 0 ? '<span class="tag warn">Sin precio</span>' : pag >= total - 1 ? '<span class="tag ok">Pagado</span>' : pag > 0 ? '<span class="tag warn">Abonado</span>' : '<span class="tag bad">Debe</span>';

const V = {};
V.inicio = () => {
  const s = saldos(), mes = HOY().slice(0, 7), r = resumen(x => delMes(x, mes)), t = resumen(enTemporada);
  const hoy = S.compras.filter(c => c.fecha === HOY());
  const porPagar = porPagarNeto(), porCobrar = suma(S.ventas, v => Math.max(0, debeVenta(v)));
  const espera = suma(S.compras, kgQueda);
  const al = alertas();
  const pct = Math.min(100, t.kgC / (S.cfg.meta || 1) * 100);
  return head('Hola, ' + esc(S.cfg.nombre), 'Tu fruta de hoy y de la temporada.') + `<main>
  <div class="card"><span class="sub">Tu plata</span><div class="big">${clp(s.banco + s.efectivo)}</div>
  <div class="row sub"><span>Banco ${clp(s.banco)}</span><span>Efectivo ${clp(s.efectivo)}</span></div></div>
  <div class="grid2">
   <div class="k"><span>Comprado hoy</span><b>${kg(suma(hoy, kgNeto))}</b></div>
   <div class="k"><span>Fruta sin vender</span><b>${kg(espera)}</b></div>
   <div class="k"><span>Ganancia del mes</span><b style="color:${r.gan >= 0 ? 'var(--ok)' : 'var(--bad)'}">${clp(r.gan)}</b></div>
   <div class="k"><span>Debo a productores</span><b>${clp(porPagar)}</b></div>
   <div class="k"><span>Me deben las empresas</span><b>${clp(porCobrar)}</b></div>
   <div class="k"><span>Cajas en tu poder</span><b>${cajasEnMano()}</b></div>
  </div>
  <button class="btn p" onclick="nuevaRecepcion()">Recibir frambuesa</button>
  <button class="btn" onclick="editVenta()">Registrar venta a empresa</button>
  <div class="row"><button class="btn" onclick="editGasto()">Anotar gasto</button><button class="btn" onclick="ir('mas/flete')">¿Cuánto cuesta el viaje?</button></div>
  ${al.length ? '<h2 style="margin-left:4px">Avisos</h2>' + al.map(a => `<div class="al ${a[0]}">${a[1]}</div>`).join('') : ''}
  <div class="card"><div class="row"><b>Meta de la temporada</b><span style="text-align:right">${kg(t.kgC)} de ${kg(S.cfg.meta)}</span></div><div class="bar" style="margin-top:8px"><i style="width:${pct}%"></i></div></div>
  </main>`;
};
function alertas() {
  const a = [];
  S.productores.forEach(p => {
    if (p.sag && p.sagVence && p.sagVence < HOY()) a.push(['bad', `El código SAG de <b>${esc(p.nombre)}</b> venció el ${fec(p.sagVence)}.`]);
  });
  S.compras.filter(c => debeCompra(c) > 1 && c.fecha < HOY()).slice(0, 5).forEach(c => a.push(['', `Le debes <b>${clp(debeCompra(c))}</b> a ${esc(prod(c.prodId).nombre)} (compra del ${fec(c.fecha)}).`]));
  S.ventas.filter(v => debeVenta(v) > 1).slice(0, 5).forEach(v => a.push(['', `${esc(comp(v.compId).nombre)} te debe <b>${clp(debeVenta(v))}</b> (venta del ${fec(v.fecha)}).`]));
  const viejos = S.compras.filter(c => kgQueda(c) > 0.5 && (Date.now() - new Date(c.fecha)) / 864e5 > 2);
  if (viejos.length) a.push(['bad', `Hay ${kg(suma(viejos, kgQueda))} de fruta comprada hace más de 2 días sin vender. La frambuesa se echa a perder rápido.`]);
  if (cajasEnMano() < 0) a.push(["bad", `Según los registros tienes ${cajasEnMano()} cajas en tu poder. Revisa las cajas propias en Configuración o algún movimiento mal anotado.`]);
  S.compradores.forEach(e => { const n = saldoCajas("e:" + e.id); if (n < 0) a.push(["", `Tienes ${-n} cajas de ${esc(e.nombre)} por devolver.`]); });
  return a;
}

// ---------- Comprar ----------
V.comprar = () => head('Comprar', 'Productores a los que vas a buscar y lo que les compras.') + `<main>
  ${tabs('comprar', [['compras', 'Compras'], ['semana', 'Pago semanal'], ['productores', 'Productores'], ['lotes', 'Lotes en espera']])}
  ${({ compras: listaCompras, semana: listaSemana, productores: listaProductores, lotes: listaLotes })[sub.comprar || 'compras']()}</main>`;
function listaCompras() {
  const L = [...S.compras].sort((a, b) => b.fecha.localeCompare(a.fecha));
  return `<button class="btn p" onclick="nuevaRecepcion()">Nueva recepción</button>` + (L.length ? L.map(c => `<div class="item" onclick="editCompra('${c.id}')"><div><div class="t">${esc(prod(c.prodId).nombre)}</div><div class="d">N° ${c.folio || "—"} · ${fec(c.fecha)} · ${loteCod(c)} · ${num(c.bandejas)} cajas · ${kg(kgNeto(c))}${num(c.desc) ? ' · −' + num(c.desc) + '%' : ''}</div></div><div class="m">${clp(totalCompra(c))}<br>${estado(totalCompra(c), pagadoCompra(c))}</div></div>`).join('') : '<p class="empty">Todavía no hay compras. Toca "Registrar compra".</p>');
}
function listaProductores() {
  return `<button class="btn p" onclick="editProd()">Agregar productor</button>` + (S.productores.length ? S.productores.map(p => {
    const C = S.compras.filter(c => c.prodId === p.id), debe = suma(C, debeCompra);
    return `<div class="item" onclick="fichaProd('${p.id}')"><div><div class="t">${esc(p.nombre)}</div><div class="d">${p.sector ? esc(p.sector) + ' · ' : ''}${kg(suma(C, kgNeto))}</div></div><div class="m">${debe > 1 ? '<span class="tag bad">Debo ' + clp(debe) + '</span>' : clp(num(p.precio) || S.cfg.precioKg) + '/kg'}</div></div>`;
  }).join('') : '<p class="empty">Agrega a los productores a los que les compras frambuesa.</p>');
}
function listaLotes() {
  const L = S.compras.filter(c => kgQueda(c) > 0.05);
  return `<p class="sub">Fruta comprada que todavía no le vendes a una empresa. Cada compra es un lote, para saber de qué productor viene cada kilo.</p>` + (L.length ? L.map(c => `<div class="item"><div><div class="t">${loteCod(c)} · ${esc(prod(c.prodId).nombre)}</div><div class="d">${fec(c.fecha)} · ${esc(c.variedad || '')} · ${esc(c.destino || '')}</div></div><div class="m">${kg(kgQueda(c))}</div></div>`).join('') : '<p class="empty">No hay fruta en espera.</p>');
}

// ---------- Vender ----------
V.vender = () => head('Vender', 'Lo que le vendes a las empresas.') + `<main>
  ${tabs('vender', [['ventas', 'Ventas'], ['compradores', 'Empresas'], ['cobrar', 'Por cobrar']])}
  ${({ ventas: listaVentas, compradores: listaCompradores, cobrar: listaCobrar })[sub.vender || 'ventas']()}</main>`;
function listaVentas() {
  const L = [...S.ventas].sort((a, b) => b.fecha.localeCompare(a.fecha));
  return `<button class="btn p" onclick="editVenta()">Registrar venta</button>` + (L.length ? L.map(v => `<div class="item" onclick="editVenta('${v.id}')"><div><div class="t">${esc(comp(v.compId).nombre)}</div><div class="d">N° ${v.folio || "—"} · ${fec(v.fecha)} · ${kg(kgRecibidos(v))} recibidos${num(v.kgRec) && num(v.kgEnv) ? ' de ' + kg(num(v.kgEnv)) : ''}${v.guia ? ' · guía ' + esc(v.guia) : ''}</div></div><div class="m">${clp(totalVenta(v))}<br>${estado(totalVenta(v), cobradoVenta(v))}</div></div>`).join('') : '<p class="empty">Todavía no hay ventas.</p>');
}
function listaCompradores() {
  return `<button class="btn p" onclick="editComp()">Agregar empresa</button>` + (S.compradores.length ? S.compradores.map(p => {
    const Vv = S.ventas.filter(v => v.compId === p.id), debe = suma(Vv, debeVenta);
    return `<div class="item" onclick="editComp('${p.id}')"><div><div class="t">${esc(p.nombre)}</div><div class="d">${esc(p.tipo || '')} · ${kg(suma(Vv, kgRecibidos))} entregados</div></div><div class="m">${debe > 1 ? '<span class="tag bad">Debe ' + clp(debe) + '</span>' : num(p.precio) ? clp(num(p.precio)) + '/kg' : ''}</div></div>`;
  }).join('') : '<p class="empty">Agrega las empresas a las que les vendes.</p>');
}
function listaCobrar() {
  const L = S.ventas.filter(v => debeVenta(v) > 1), P = S.compras.filter(c => debeCompra(c) > 1);
  const dias = f => Math.floor((Date.now() - new Date(f)) / 864e5);
  return `<h2 style="margin-left:4px">Me deben</h2>` + (L.length ? L.map(v => `<div class="item" onclick="editVenta('${v.id}')"><div><div class="t">${esc(comp(v.compId).nombre)}</div><div class="d">Venta del ${fec(v.fecha)} · hace ${dias(v.fecha)} días</div></div><div class="m">${clp(debeVenta(v))}</div></div>`).join('') : '<p class="empty">Nadie te debe.</p>') +
    `<h2 style="margin-left:4px">Debo yo</h2>` + (P.length ? P.map(c => `<div class="item" onclick="editCompra('${c.id}')"><div><div class="t">${esc(prod(c.prodId).nombre)}</div><div class="d">Compra del ${fec(c.fecha)} · hace ${dias(c.fecha)} días</div></div><div class="m">${clp(debeCompra(c))}</div></div>`).join('') : '<p class="empty">No le debes a nadie.</p>');
}

// ---------- Caja ----------
V.caja = () => {
  const s = saldos();
  const L = [];
  S.compras.forEach(c => (c.pagos || []).forEach(p => L.push({ f: p.fecha, t: 'Pago a ' + prod(c.prodId).nombre, m: -num(p.monto), md: p.medio })));
  S.ventas.forEach(v => (v.cobros || []).forEach(p => L.push({ f: p.fecha, t: 'Cobro a ' + comp(v.compId).nombre, m: num(p.monto), md: p.medio })));
  S.gastos.forEach(g => L.push({ f: g.fecha, t: g.cat + (g.nota ? ': ' + g.nota : ''), m: -num(g.monto), md: g.medio, ed: `editGasto('${g.id}')` }));
  S.movs.forEach(m => L.push({ f: m.fecha, t: ({ aporte: 'Aporte', retiro: 'Retiro', deposito: 'Depósito de efectivo al banco', giro: 'Giro del banco a efectivo', ajuste: 'Ajuste' })[m.tipo] + (m.nota ? ': ' + m.nota : ''), m: m.tipo === 'retiro' ? -num(m.monto) : num(m.monto), md: m.tipo === 'deposito' || m.tipo === 'giro' ? 'traspaso' : m.medio, ed: `editMov('${m.id}')` }));
  L.sort((a, b) => b.f.localeCompare(a.f));
  return head('Caja', 'Plata en el banco y en efectivo, y cada movimiento.') + `<main>
  <div class="grid2"><div class="k"><span>Banco</span><b>${clp(s.banco)}</b></div><div class="k"><span>Efectivo</span><b>${clp(s.efectivo)}</b></div></div>
  <div class="row"><button class="btn p" onclick="editGasto()">Anotar gasto</button><button class="btn" onclick="editMov()">Otro movimiento</button></div>
  <button class="btn" onclick="contarEfectivo()">Contar efectivo</button>
  ${L.slice(0, 80).map(x => `<div class="item" ${x.ed ? `onclick="${x.ed}"` : ''}><div><div class="t">${esc(x.t)}</div><div class="d">${fec(x.f)} · ${x.md === 'transferencia' ? 'banco' : x.md === 'traspaso' ? 'traspaso' : 'efectivo'}</div></div><div class="m" style="color:${x.m < 0 ? 'var(--bad)' : 'var(--ok)'}">${clp(x.m)}</div></div>`).join('') || '<p class="empty">Sin movimientos.</p>'}
  </main>`;
};

// ---------- Más ----------
V.mas = a => {
  if (a && V['m_' + a]) return V['m_' + a]();
  const op = [['empresa', 'Mi empresa', 'Razón social, RUT, giro, código SAG y cuenta bancaria.'], ['envases', 'Cajas', 'Cuántas tienes, cuántas pasaste y quién te debe cajas.'], ['reporte', 'Reportes', 'Lo que compraste, vendiste y ganaste.'], ['flete', 'Fletes y viajes', 'Cuánto cuesta cada viaje.'], ['historial', 'Historial', 'Cada cambio que se hizo y cuándo.'], ['config', 'Configuración', 'Precios, combustible, tara, cajas y temporada.'], ['respaldo', 'Respaldo', 'Guardar o recuperar todos los datos.']];
  return head('Más', 'Tu empresa, cajas, reportes y configuración.') + `<main>${op.map(([k, t, d]) => `<div class="item" onclick="ir('mas/${k}')"><div><div class="t">${t}</div><div class="d">${d}</div></div><div class="m">›</div></div>`).join('')}</main>`;
};
const volver = `<button class="btn s" style="width:auto;padding:0 16px;margin:10px 0" onclick="ir('mas')">‹ Volver</button>`;
V.m_reporte = () => {
  const mes = sub.mes || HOY().slice(0, 7);
  const f = sub.rep === 'temp' ? enTemporada : x => delMes(x, mes), r = resumen(f);
  const porProd = {};
  S.compras.filter(f).forEach(c => { const p = porProd[c.prodId] ||= { kg: 0, $: 0 }; p.kg += kgNeto(c); p.$ += totalCompra(c); });
  const top = Object.entries(porProd).sort((a, b) => b[1].kg - a[1].kg);
  return head('Reportes', 'Números del mes o de toda la temporada.') + `<main>${volver}
  ${tabs('rep', [['mes', 'Por mes'], ['temp', 'Temporada']])}
  ${sub.rep === 'temp' ? '' : `<input type="month" value="${mes}" onchange="sub.mes=this.value;render()">`}
  <div class="card"><table>
   <tr><td>Kilos comprados</td><td>${kg(r.kgC)}</td></tr><tr><td>Kilos vendidos</td><td>${kg(r.kgE)}</td></tr>
   <tr><td>Kilos que pagó la empresa</td><td>${kg(r.kgV)}</td></tr><tr><td>Kilos perdidos en la entrega</td><td>${kg(r.merma)}</td></tr>
   <tr><td>Precio promedio compra</td><td>${clp(r.pCompra)}/kg</td></tr><tr><td>Precio promedio venta</td><td>${clp(r.pVenta)}/kg</td></tr>
   <tr><td>Vendido</td><td>${clp(r.$V)}</td></tr><tr><td>Pagado a productores</td><td>−${clp(r.$C)}</td></tr>
   <tr><td>Fletes</td><td>−${clp(r.fl)}</td></tr><tr><td>Otros gastos</td><td>−${clp(r.gas)}</td></tr>
   <tr><td><b>Ganancia</b></td><td style="color:${r.gan >= 0 ? 'var(--ok)' : 'var(--bad)'}">${clp(r.gan)}</td></tr>
  </table></div>
  <h2 style="margin-left:4px">Productores</h2>${top.map(([pid, x]) => `<div class="item"><div><div class="t">${esc(prod(pid).nombre)}</div><div class="d">${clp(x.kg ? x.$ / x.kg : 0)}/kg promedio</div></div><div class="m">${kg(x.kg)}</div></div>`).join('') || '<p class="empty">Sin compras en este período.</p>'}
  </main>`;
};
V.m_flete = () => {
  const L = [...S.compras.filter(c => num(c.km)).map(c => ({ f: c.fecha, t: 'Buscar fruta: ' + prod(c.prodId).nombre, km: c.km, fl: fleteDe(c) })),
  ...S.ventas.filter(v => num(v.km)).map(v => ({ f: v.fecha, t: 'Venta a ' + comp(v.compId).nombre, km: v.km, fl: fleteDe(v) })),
  ...S.viajes.map(v => ({ f: v.fecha, t: v.nota || 'Viaje', km: v.km, fl: fleteDe(v), ed: `editViaje('${v.id}')` }))].sort((a, b) => b.f.localeCompare(a.f));
  const mes = HOY().slice(0, 7), totMes = suma(L.filter(x => x.f.slice(0, 7) === mes), x => x.fl);
  return head('Fletes y viajes', 'Flete = km × (combustible ÷ rendimiento + desgaste).') + `<main>${volver}
  <div class="card"><b>Calculadora de viaje</b><label>Kilómetros ida y vuelta</label><input id="kmCalc" inputmode="decimal" placeholder="Ej: 30" oninput="$('#flCalc').textContent=clp(flete(this.value))">
  <div class="calc">Flete: <b id="flCalc">$0</b><br><span class="sub">${clp(costoKm())} por km (${clp(S.cfg.combustible)}/l ÷ ${S.cfg.rend} km/l + ${clp(S.cfg.desgaste)} desgaste)</span></div></div>
  <div class="k"><span>Fletes de este mes</span><b>${clp(totMes)}</b></div>
  <button class="btn" onclick="editViaje()">Anotar otro viaje</button>
  ${L.map(x => `<div class="item" ${x.ed ? `onclick="${x.ed}"` : ''}><div><div class="t">${esc(x.t)}</div><div class="d">${fec(x.f)} · ${num(x.km)} km</div></div><div class="m">${clp(x.fl)}</div></div>`).join('') || '<p class="empty">Sin viajes con kilómetros.</p>'}</main>`;
};
V.m_envases = () => {
  const L = movsCajas(), qs = [...S.productores.map(p => 'p:' + p.id), ...S.compradores.map(e => 'e:' + e.id)].map(q => ({ q, n: saldoCajas(q) })).filter(x => x.n);
  const fuera = suma(qs.filter(x => x.n > 0), x => x.n), ajenas = -suma(qs.filter(x => x.n < 0), x => x.n);
  return head('Cajas', 'Cuenta corriente de cajas: quién tiene cajas tuyas y de quién tienes tú.') + `<main>${volver}
  <div class="grid2"><div class="k"><span>Cajas en tu poder</span><b>${cajasEnMano()}</b></div><div class="k"><span>Cajas propias</span><b>${num(S.cfg.bandejasPropias)}</b></div>
  <div class="k"><span>Te deben</span><b style="color:var(--warn)">${fuera}</b></div><div class="k"><span>Debes tú</span><b style="color:var(--warn)">${ajenas}</b></div></div>
  <button class="btn p" onclick="editCajaMov()">Anotar movimiento de cajas</button>
  <h2 style="margin-left:4px">Saldo por persona</h2>
  ${qs.map(x => `<div class="item" onclick="${x.q.startsWith('p:') ? `fichaProd('${x.q.slice(2)}')` : `editComp('${x.q.slice(2)}')`}"><div><div class="t">${esc(nomQ(x.q))}</div><div class="d">${x.q.startsWith('p:') ? 'Productor' : 'Empresa'}</div></div><div class="m">${x.n > 0 ? 'Te debe ' + x.n : 'Le debes ' + -x.n}</div></div>`).join('') || '<p class="empty">Todas las cajas están al día.</p>'}
  <h2 style="margin-left:4px">Movimientos</h2>
  ${L.slice(0, 100).map(m => `<div class="item" onclick="${m.ref}"><div><div class="t">${esc(nomQ(m.q))}</div><div class="d">${fec(m.f)} · ${esc(m.tipo)} · ${esc(m.t)}</div></div><div class="m" style="color:${m.n > 0 ? 'var(--warn)' : 'var(--ok)'}">${m.n > 0 ? '−' + m.n : '+' + -m.n}</div></div>`).join('') || '<p class="empty">Sin movimientos de cajas.</p>'}
  <p class="sub">Las cajas con fruta y las vacías que dejas en una compra o venta se anotan solas. Usa "Anotar movimiento" para cajas vacías que recibes de una empresa o que pasas sin compra.</p></main>`;
};
V.m_empresa = () => {
  const e = S.cfg.empresa, f = (k, l, ph = '') => `<label>${l}</label><input value="${esc(e[k])}" placeholder="${ph}" onchange="S.cfg.empresa['${k}']=this.value.trim();anotar('editó','Mi empresa: ${l}');guardar();toast('Guardado')">`;
  return head('Mi empresa', 'Datos de tu empresa. Salen en los comprobantes. Se guardan solos.') + `<main>${volver}
  <div class="card"><b>Empresa</b>${f('razon', 'Razón social', 'Ej: Comercial Peña SpA')}${f('fantasia', 'Nombre de fantasía')}${f('rut', 'RUT empresa', '77.777.777-7')}${f('giro', 'Giro')}
  ${f('dir', 'Dirección')}${f('comuna', 'Comuna')}${f('region', 'Región')}${f('tel', 'Teléfono')}${f('correo', 'Correo')}</div>
  <div class="card"><b>Representante legal</b>${f('rep', 'Nombre')}${f('rutRep', 'RUT')}</div>
  <div class="card"><b>SAG</b>${f('sag', 'Código SAG / centro de acopio', 'si ya lo tienes')}</div>
  <div class="card"><b>Cuenta para pagos</b>${f('banco', 'Banco')}${f('tipoCta', 'Tipo de cuenta')}${f('nCta', 'Número de cuenta')}${f('correoPago', 'Correo para avisos de pago')}</div>
  </main>`;
};
V.m_historial = () => head('Historial', 'Cada registro que se agregó, editó o eliminó.') + `<main>${volver}
  ${S.log.slice(0, 200).map(l => `<div class="item"><div><div class="t">${esc(l.acc)} ${esc(l.que)}</div><div class="d">${fec(l.ts.slice(0, 10))} ${new Date(l.ts).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}</div></div></div>`).join('') || '<p class="empty">Sin cambios todavía.</p>'}</main>`;
V.m_config = () => {
  const c = S.cfg, f = (k, l, t = 'num', ex = '') => `<label>${l} ${ex ? '<small>' + ex + '</small>' : ''}</label><input ${t === 'num' ? 'inputmode="decimal"' : t === 'date' ? 'type="date"' : ''} value="${esc(c[k])}" onchange="S.cfg['${k}']=${t === 'num' ? 'num(this.value)' : 'this.value'};guardar();toast('Guardado')">`;
  return head('Configuración', 'Todo editable. Se guarda solo al cambiar.') + `<main>${volver}<div class="card">
  ${f('nombre', 'Tu nombre', 'txt')}${f('precioKg', 'Precio de compra por kilo')}${f('taraBandeja', 'Peso de una caja vacía (kg)', 'num', 'se descuenta del peso bruto')}
  ${f('bandejasPropias', 'Cajas propias', 'num', 'las que compraste tú')}
  <label>Tipos de caja <small>separados por coma</small></label><input value="${esc(c.tiposCaja.join(', '))}" onchange="S.cfg.tiposCaja=this.value.split(',').map(x=>x.trim()).filter(Boolean);if(!S.cfg.tiposCaja.length)S.cfg.tiposCaja=['Bandeja'];guardar();toast('Guardado')">
  <label>Variedades <small>separadas por coma</small></label><input value="${esc(c.variedades.join(', '))}" onchange="S.cfg.variedades=this.value.split(',').map(x=>x.trim()).filter(Boolean);guardar();toast('Guardado')">${f('combustible', 'Precio del litro de combustible')}${f('rend', 'Km por litro del vehículo')}
  ${f('desgaste', 'Desgaste por km', 'num', 'neumáticos, aceite, mantención')}${f('cargaMax', 'Carga máxima del vehículo (kg)')}
  ${f('temporadaDesde', 'La temporada empieza el', 'date')}${f('meta', 'Meta de kilos de la temporada')}
  ${f('saldoBanco', 'Saldo inicial del banco')}${f('saldoEfectivo', 'Saldo inicial en efectivo')}
  <label>Modo</label><div class="seg"><button class="${c.claro ? '' : 'on'}" onclick="S.cfg.claro=false;guardar();render()">Oscuro</button><button class="${c.claro ? 'on' : ''}" onclick="S.cfg.claro=true;guardar();render()">Claro</button></div>
  </div></main>`;
};
V.m_respaldo = () => head('Respaldo', 'Los datos se guardan en este teléfono. Descarga un respaldo seguido.') + `<main>${volver}
  <button class="btn p" onclick="exportar()">Descargar respaldo</button>
  <label class="btn" style="font-weight:800">Recuperar desde un respaldo<input type="file" accept=".json" style="display:none" onchange="importar(this.files[0])"></label>
  <p class="sub">${S.compras.length} compras · ${S.ventas.length} ventas · ${S.productores.length} productores · ${S.gastos.length} gastos</p></main>`;
function exportar() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })); a.download = 'frambuesa-respaldo-' + HOY() + '.json'; a.click(); }
function importar(file) { if (!file) return; file.text().then(t => { const d = JSON.parse(t); if (!d.compras) return toast('Ese archivo no es un respaldo'); if (!confirm('Esto reemplaza los datos actuales por los del respaldo. ¿Seguir?')) return; S = { ...structuredClone(BASE), ...d, cfg: { ...BASE.cfg, ...d.cfg } }; guardar(); render(); toast('Respaldo recuperado'); }).catch(() => toast('No se pudo leer el archivo')); }

// ---------- Formularios ----------
let F = null; // registro en edición
function hoja(html) { $('#sheetIn').innerHTML = html; $('#sheet').classList.add('on'); }
function cerrar() { $('#sheet').classList.remove('on'); F = null; render(); }
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') cerrar(); });
const inp = (k, l, o = {}) => `<label>${l}${o.ex ? ' <small>' + o.ex + '</small>' : ''}</label><input id="f_${k}" ${o.t === 'date' ? 'type="date"' : o.t === 'txt' ? '' : 'inputmode="decimal"'} ${o.ph ? `placeholder="${o.ph}"` : ''} value="${esc(F[k] ?? '')}" oninput="F['${k}']=this.value;${o.re || ''}">`;
const sel = (k, l, ops, re = '') => `<label>${l}</label><select onchange="F['${k}']=this.value;${re}">${ops.map(([v, t]) => `<option value="${esc(v)}" ${F[k] === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
const seg = (k, l, ops, re = '') => `<label>${l}</label><div class="seg">${ops.map(o => `<button type="button" class="${F[k] === o ? 'on' : ''}" onclick="F['${k}']='${o}';this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on'));this.classList.add('on');${re}">${o}</button>`).join('')}</div>`;
const pie = (guardarFn, borrarFn) => `<button class="btn p" style="margin-top:20px" onclick="${guardarFn}">Guardar</button>${borrarFn ? `<button class="btn" style="color:var(--bad)" onclick="${borrarFn}">Eliminar</button>` : ''}<button class="btn" onclick="cerrar()">Cancelar</button>`;
const NOMLISTA = l => l === S.compras ? 'compra' : l === S.ventas ? 'venta' : l === S.productores ? 'productor' : l === S.compradores ? 'empresa' : l === S.gastos ? 'gasto' : l === S.cajas ? 'movimiento de cajas' : l === S.viajes ? 'viaje' : 'movimiento de caja';
const descReg = (l, o) => NOMLISTA(l) + (o.nombre ? ' ' + o.nombre : '') + (o.folio ? ' N° ' + o.folio : '') + (o.prodId ? ' de ' + prod(o.prodId).nombre : '') + (o.compId ? ' a ' + comp(o.compId).nombre : '') + (o.monto ? ' ' + clp(num(o.monto)) : '') + (o.fecha ? ' (' + fec(o.fecha) + ')' : '');
function upsert(lista, obj) { const i = lista.findIndex(x => x.id === obj.id); obj._mod = new Date().toISOString(); if (i >= 0) { lista[i] = obj; anotar('Editó', descReg(lista, obj)); } else { obj._creado = obj._mod; lista.push(obj); anotar('Agregó', descReg(lista, obj)); } guardar(); }
function quitar(lista, idx, que) { if (!confirm('¿Eliminar ' + que + '? No se puede deshacer.')) return; const i = lista.findIndex(x => x.id === idx); if (i >= 0) { anotar('Eliminó', descReg(lista, lista[i])); lista.splice(i, 1); } guardar(); cerrar(); toast('Eliminado'); }
const segCaja = () => seg('tipoCaja', 'Tipo de caja', S.cfg.tiposCaja);

// Compra
function editCompra(cid, pidPre, pre) {
  const c = cid ? S.compras.find(x => x.id === cid) : null;
  const p0 = pidPre ? prod(pidPre) : (S.productores[0] || { id: '', precio: '', km: '' });
  F = pre ? pre : c ? structuredClone(c) : { id: id(), fecha: HOY(), prodId: p0.id, variedad: S.cfg.variedades[0], destino: S.cfg.destinos[0], tipoCaja: S.cfg.tiposCaja[0], bandejas: '', bruto: '', tara: S.cfg.taraBandeja, desc: '', precio: num(p0.precio) || S.cfg.precioKg, km: num(p0.km) || '', pagoHoy: '', medio: 'efectivo', bDejadas: '', bDevueltas: '', pagos: [] };
  F._nuevo = pre ? pre._nuevo : !c; F.tipoCaja = tipoC(F.tipoCaja);
  hoja(`<h3>${c ? 'Recepción N° ' + (c.folio || '—') : 'Registrar compra'}</h3><p class="sub">${c ? 'Lote ' + loteCod(c) + ' · ' : ''}Fruta que le compraste a un productor.</p>
  ${inp('fecha', 'Fecha', { t: 'date' })}
  ${sel('prodId', 'Productor', S.productores.map(p => [p.id, p.nombre]), 'cambioProd()')}
  ${seg('variedad', 'Variedad', S.cfg.variedades)}${seg('destino', 'Para', S.cfg.destinos)}
  ${segCaja()}
  <div id="pesadas">${pesadasHTML()}</div>
  <div class="row"><div>${inp('bandejas', 'Total de cajas', { re: 'calcC()', ph: '0' })}</div><div>${inp('bruto', 'Kilos brutos', { re: 'limpiarPesadas()', ph: 'fruta + cajas' })}</div></div>
  <div class="row"><div>${inp('tara', 'Tara por caja (kg)', { re: 'calcC()' })}</div><div>${inp('desc', 'Descuento %', { re: 'calcC()', ph: 'fruta mala' })}</div></div>
  ${inp('precio', 'Precio por kilo', { re: 'calcC()' })}
  ${inp('km', 'Km ida y vuelta', { re: 'calcC()', ex: 'para el flete' })}
  <div class="row"><div>${inp('bDejadas', 'Cajas vacías que le dejé', { re: 'calcC()' })}</div><div>${inp('bDevueltas', 'Cajas vacías que me devolvió', { re: 'calcC()' })}</div></div>
  <div class="calc" id="calcC"></div>
  ${c ? '' : `${inp('pagoHoy', 'Le pagué ahora', { ph: 'Vacío si quedó debiendo', re: '' })}${seg('medio', 'Cómo le pagaste', ['efectivo', 'transferencia'])}`}
  ${inp('nota', 'Notas', { t: 'txt', ph: 'Calidad, lluvia, hongos...' })}
  ${c ? pagosHTML('pagos', debeCompra(c), `pagarCompra('${c.id}')`, 'Pagos al productor') : ''}
  ${c && prod(c.prodId).tel ? `<a class="btn wa" href="${wa(prod(c.prodId).tel, comprobanteCompra(c))}" target="_blank">Enviar comprobante al productor</a>` : ''}
  ${pie('guardarCompra()', c ? `quitar(S.compras,'${c.id}','esta compra')` : '')}`);
  calcC();
}
function calcC() {
  const n = kgNeto(F), p = kgPagar(F), t = Math.round(p * num(F.precio)), fl = flete(F.km);
  const ex = S.compras.filter(c => c.fecha === F.fecha && c.id !== F.id && num(c.km)).reduce((s, c) => s + kgNeto(c), 0);
  const q = 'p:' + F.prodId, orig = S.compras.find(c => c.id === F.id);
  const delta = (o) => o ? num(o.bDejadas) - num(o.bandejas) - num(o.bDevueltas) : 0;
  const cajas = saldoCajas(q) - delta(orig) + delta(F);
  $('#calcC').innerHTML = `Kilos brutos: <b>${kg(num(F.bruto))}</b><br>Peso de las cajas: <b>−${kg(num(F.bandejas) * num(F.tara))}</b> (${num(F.bandejas)} cajas × ${String(num(F.tara)).replace(".", ",")} kg)<br>Kilos netos a pagar: <b>${kg(n)}</b>${num(F.desc) ? `<br>Con descuento: <b>${kg(p)}</b>` : ''}<br>Total a pagar: <b>${clp(t)}</b><br>Flete del viaje: <b>${clp(fl)}</b>${n ? ` (${clp(fl / n)}/kg)` : ''}<br>Costo real: <b>${clp(n ? (t + fl) / n : 0)}/kg</b><br>Cajas después de esta compra: ${txtSaldoCajas(q, cajas)}${n + ex > S.cfg.cargaMax ? `<br><span style="color:var(--bad)">Ojo: hoy llevas ${kg(n + ex)}, pasas la carga máxima de ${S.cfg.cargaMax} kg.</span>` : ''}`;
}
function guardarCompra() {
  if (!num(F.bruto)) return toast('Falta el peso');
  if (num(F.bandejas) * num(F.tara) >= num(F.bruto)) return toast('El peso de las cajas es mayor que el peso bruto');
  const nuevo = F._nuevo; delete F._nuevo;
  if (nuevo) { F.n = S.compras.filter(c => c.fecha === F.fecha).length + 1; F.folio = Math.round(num(F.folio)) || sigFolio(S.compras); if (num(F.pagoHoy)) F.pagos = [{ fecha: F.fecha, monto: num(F.pagoHoy), medio: F.medio }]; }
  delete F.pagoHoy;
  F.fleteMonto = flete(F.km); // queda fijo con el precio del combustible de hoy
  const fo = F.folio; upsert(S.compras, F); cerrar(); toast('Compra N° ' + fo + ' guardada');
}
function comprobanteCompra(c) {
  const e = S.cfg.empresa, p = prod(c.prodId);
  return [`*${e.razon || e.fantasia || 'Comprobante de recepción'}*${e.rut ? ' · RUT ' + e.rut : ''}`, `Recepción N° ${c.folio || '—'} · ${fec(c.fecha)}`, `Productor: ${p.nombre}${p.rut ? ' (' + p.rut + ')' : ''}`, `Fruta: frambuesa ${c.variedad || ''} · lote ${loteCod(c)}`,
    `Cajas: ${num(c.bandejas)} · Peso bruto: ${kg(num(c.bruto))}`, `Peso neto: ${kg(kgNeto(c))}${num(c.desc) ? ` · Descuento ${num(c.desc)}%: ${kg(kgPagar(c))}` : ''}`, `Precio: ${clp(num(c.precio))}/kg`, `*Total: ${clp(totalCompra(c))}*`, `Pagado: ${clp(pagadoCompra(c))} · Saldo: ${clp(debeCompra(c))}`,
    `Cajas: ${txtSaldoCajas('p:' + c.prodId).replace(/<\/?b>/g, '')}`].join('\n');
}
function pagosHTML(k, debe, fn, titulo) {
  return `<h3 style="margin-top:22px;font-size:19px">${titulo}</h3>${(F[k] || []).map((p, i) => `<div class="item"><div><div class="t">${clp(num(p.monto))}</div><div class="d">${fec(p.fecha)} · ${p.medio}</div></div><button class="btn s" style="width:auto;padding:0 14px" onclick="if(!confirm('¿Quitar este pago?'))return;F['${k}'].splice(${i},1);upsert(${k === 'pagos' ? 'S.compras' : 'S.ventas'},F);${k === 'pagos' ? 'editCompra' : 'editVenta'}(F.id)">Quitar</button></div>`).join('') || '<p class="sub">Sin pagos.</p>'}
  ${debe > 1 ? `<p>Falta: <b>${clp(debe)}</b></p><div class="row"><input id="pMonto" inputmode="decimal" value="${Math.round(debe)}"><select id="pMedio"><option value="efectivo">Efectivo</option><option value="transferencia">Transferencia</option></select></div><button class="btn" onclick="${fn}">Registrar pago</button>` : ''}`;
}
function pagarCompra(cid) { const m = num($('#pMonto').value); if (!m) return toast('Falta el monto'); F.pagos = F.pagos || []; F.pagos.push({ fecha: HOY(), monto: m, medio: $('#pMedio').value }); upsert(S.compras, F); editCompra(cid); toast('Pago anotado'); }

// Venta
function editVenta(vid) {
  if (!S.compradores.length) { toast('Primero agrega una empresa'); return editComp(null, true); }
  const v = vid ? S.ventas.find(x => x.id === vid) : null;
  F = v ? structuredClone(v) : { id: id(), fecha: HOY(), compId: S.compradores[0].id, lotes: {}, kgEnv: '', kgRec: '', desc: '', precio: num(S.compradores[0].precio) || '', km: num(S.compradores[0].km) || '', guia: '', tipoCaja: S.cfg.tiposCaja[0], cajas: '', cobroHoy: '', medio: 'transferencia', cobros: [] };
  F._nuevo = !v; F.tipoCaja = tipoC(F.tipoCaja);
  const lotes = S.compras.filter(c => kgQueda(c) > 0.05 || (F.lotes || {})[c.id]);
  hoja(`<h3>${v ? 'Despacho N° ' + (v.folio || '—') : 'Registrar venta'}</h3><p class="sub">Fruta que le vendiste a una empresa.</p>
  ${inp('fecha', 'Fecha', { t: 'date' })}
  ${sel('compId', 'Empresa', S.compradores.map(p => [p.id, p.nombre]), 'cambioEmp()')}
  <label>¿De qué lotes es la fruta? <small>para saber de qué productor viene</small></label>
  ${lotes.map(c => `<label class="chk"><input type="checkbox" ${(F.lotes || {})[c.id] ? 'checked' : ''} onchange="marcarLote('${c.id}',this.checked)"><span><b>${loteCod(c)}</b> ${esc(prod(c.prodId).nombre)} · ${kg(kgQueda(c) + num((v && v.lotes || {})[c.id]))} · ${num(c.bandejas)} cajas</span></label>`).join('') || '<p class="sub">No hay fruta en espera.</p>'}
  ${segCaja()}
  <div class="row"><div>${inp('cajas', 'Cajas con fruta que entregué', { re: 'calcV()' })}</div><div>${inp('kgEnv', 'Kilos que llevé', { re: 'calcV()' })}</div></div>
  <div class="row"><div>${inp('kgRec', 'Kilos que pesó la empresa', { re: 'calcV()' })}</div><div>${inp('desc', 'Descuento %', { re: 'calcV()', ph: 'castigo' })}</div></div>
  <div class="row"><div>${inp('precio', 'Precio por kilo', { re: 'calcV()' })}</div><div>${inp('km', 'Km ida y vuelta', { re: 'calcV()' })}</div></div>
  ${inp('guia', 'N° guía de despacho o factura', { t: 'txt' })}
  <div class="calc" id="calcV"></div>
  ${v ? '' : `${inp('cobroHoy', 'Me pagaron ahora', { ph: 'Vacío si quedaron debiendo' })}${seg('medio', 'Cómo te pagaron', ['efectivo', 'transferencia'])}`}
  ${inp('nota', 'Notas', { t: 'txt' })}
  ${v ? pagosHTML('cobros', debeVenta(v), `cobrarVenta('${v.id}')`, 'Pagos recibidos') : ''}
  ${pie('guardarVenta()', v ? `quitar(S.ventas,'${v.id}','esta venta')` : '')}`);
  calcV();
}
function marcarLote(cid, on) {
  F.lotes = F.lotes || {};
  const c = S.compras.find(x => x.id === cid), orig = S.ventas.find(x => x.id === F.id);
  if (on) F.lotes[cid] = Math.round((kgQueda(c) + num((orig && orig.lotes || {})[cid])) * 10) / 10; else delete F.lotes[cid];
  F.kgEnv = Math.round(suma(Object.values(F.lotes), num) * 10) / 10; $('#f_kgEnv').value = F.kgEnv;
  F.cajas = suma(Object.keys(F.lotes), k => num((S.compras.find(x => x.id === k) || {}).bandejas)) || F.cajas; $('#f_cajas').value = F.cajas; calcV();
}
function calcV() {
  const r = kgRecibidos(F), t = totalVenta(F), fl = flete(F.km), env = num(F.kgEnv);
  const costo = suma(Object.entries(F.lotes || {}), ([cid, k]) => { const c = S.compras.find(x => x.id === cid); return c && kgNeto(c) ? (totalCompra(c) + fleteDe(c)) / kgNeto(c) * num(k) : 0; });
  const q = 'e:' + F.compId, orig = S.ventas.find(v => v.id === F.id), cajas = saldoCajas(q) - num(orig && orig.cajas) + num(F.cajas);
  $('#calcV').innerHTML = `Total a cobrar: <b>${clp(t)}</b>${num(F.netoFact) ? `<br><small>Según tu guía de despacho: ${coma(num(F.kgFact) || env)} kg × ${clp(num(F.precio))}</small>` : ''}${env && num(F.kgRec) ? `<br>La planta pesó <b>${kg(Math.abs(r - env))} ${r >= env ? 'más' : 'menos'}</b> que tu guía (${(Math.abs(r - env) / env * 100).toFixed(1)}%)` : ''}<br>Flete: <b>${clp(fl)}</b>${costo ? `<br>Lo que te costó esa fruta: <b>${clp(costo)}</b><br>Ganancia de esta venta: <b style="color:${t - costo - fl >= 0 ? 'var(--ok)' : 'var(--bad)'}">${clp(t - costo - fl)}</b>` : ''}<br>Cajas después de esta venta: ${txtSaldoCajas(q, cajas)}`;
}
function guardarVenta() {
  if (!num(F.kgEnv) && !num(F.kgRec)) return toast('Faltan los kilos');
  const nuevo = F._nuevo; delete F._nuevo;
  if (nuevo) { F.folio = sigFolio(S.ventas); if (num(F.cobroHoy)) F.cobros = [{ fecha: F.fecha, monto: num(F.cobroHoy), medio: F.medio }]; }
  delete F.cobroHoy; F.fleteMonto = flete(F.km);
  const fo = F.folio; upsert(S.ventas, F); cerrar(); toast('Venta N° ' + fo + ' guardada');
}
function cobrarVenta(vid) { const m = num($('#pMonto').value); if (!m) return toast('Falta el monto'); F.cobros = F.cobros || []; F.cobros.push({ fecha: HOY(), monto: m, medio: $('#pMedio').value }); upsert(S.ventas, F); editVenta(vid); toast('Pago anotado'); }

// Productor
function editProd(pid, luegoCompra) {
  const p = pid ? S.productores.find(x => x.id === pid) : null;
  F = p ? structuredClone(p) : { id: id(), nombre: '', rut: '', sag: '', sagVence: '', sector: '', comuna: '', tel: '', correo: '', km: '', precio: S.cfg.precioKg, banco: '', tipoCta: '', nCta: '', has: '', nota: '' };
  hoja(`<h3>${p ? 'Editar productor' : 'Nuevo productor'}</h3><p class="sub">Productor al que le compras la fruta.</p>
  ${inp('nombre', 'Nombre completo', { t: 'txt' })}${inp('rut', 'RUT', { t: 'txt', ph: '12.345.678-9' })}
  <div class="row"><div>${inp('sag', 'Código SAG', { t: 'txt' })}</div><div>${inp('sagVence', 'Vence', { t: 'date' })}</div></div>
  ${inp('sector', 'Dirección o sector del huerto', { t: 'txt' })}<div class="row"><div>${inp('comuna', 'Comuna', { t: 'txt' })}</div><div>${inp('has', 'Hectáreas', { ph: 'aprox.' })}</div></div>
  ${inp('tel', 'Teléfono / WhatsApp', { t: 'txt', ph: '+56 9 ...' })}${inp('correo', 'Correo', { t: 'txt' })}
  <div class="row"><div>${inp('km', 'Km ida y vuelta')}</div><div>${inp('precio', 'Precio acordado $/kg')}</div></div>
  <label style="margin-top:20px;font-size:17px">Cuenta para pagarle</label>
  ${inp('banco', 'Banco', { t: 'txt' })}<div class="row"><div>${inp('tipoCta', 'Tipo de cuenta', { t: 'txt', ph: 'RUT, vista...' })}</div><div>${inp('nCta', 'N° de cuenta', { t: 'txt' })}</div></div>
  ${inp('nota', 'Notas', { t: 'txt' })}
  ${pie(`guardarProd(${!!luegoCompra})`, p ? `borrarProd('${p.id}')` : '')}`);
}
function guardarProd(luego) { if (!F.nombre.trim()) return toast('Falta el nombre'); upsert(S.productores, F); cerrar(); toast('Productor guardado'); if (luego) editCompra(); }
function borrarProd(pid) { if (S.compras.some(c => c.prodId === pid) || S.cajas.some(m => m.quien === 'p:' + pid)) return toast('Tiene compras o cajas anotadas: no se puede borrar'); quitar(S.productores, pid, 'este productor'); }
function wa(tel, txt) { const t = String(tel || '').replace(/\D/g, ''); return `https://wa.me/${t.length === 9 ? '56' + t : t}?text=${encodeURIComponent(txt)}`; }
function fichaProd(pid) {
  const p = S.productores.find(x => x.id === pid), C = S.compras.filter(c => c.prodId === pid).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const debe = suma(C, debeCompra), kgT = suma(C, kgNeto), q = 'p:' + pid, nc = saldoCajas(q);
  F = null;
  hoja(`<h3>${esc(p.nombre)}</h3><p class="sub">${p.rut ? 'RUT ' + esc(p.rut) + ' · ' : ''}${esc([p.sector, p.comuna].filter(Boolean).join(', '))}<br>${p.sag ? 'Código SAG ' + esc(p.sag) + (p.sagVence ? ' (vence ' + fec(p.sagVence) + ')' : '') : '<span style="color:var(--bad)">Sin código SAG</span>'}</p>
  <div class="grid2" style="margin-top:12px"><div class="k"><span>Kilos comprados</span><b>${kg(kgT)}</b></div><div class="k"><span>Le debo</span><b style="color:${debe > 1 ? 'var(--bad)' : 'var(--ok)'}">${clp(debe)}</b></div>
  <div class="k"><span>Precio promedio</span><b>${clp(kgT ? suma(C, totalCompra) / kgT : 0)}/kg</b></div><div class="k"><span>Cajas</span><b style="font-size:17px">${txtSaldoCajas(q, nc).replace(esc(p.nombre), 'Él')}</b></div></div>
  ${p.banco ? `<div class="calc">Pago: ${esc(p.banco)} · ${esc(p.tipoCta || '')} · ${esc(p.nCta || '')}</div>` : ''}
  ${p.tel ? `<a class="btn wa" href="${wa(p.tel, `Hola ${p.nombre.split(' ')[0]}, ¿tiene frambuesa para mañana? Paso a buscarla.`)}" target="_blank">WhatsApp: ¿tiene fruta?</a>` : ''}
  ${p.tel && debe > 1 ? `<a class="btn wa" href="${wa(p.tel, `Hola ${p.nombre.split(' ')[0]}, le cuento que le debo ${clp(debe)} por la fruta. Le transfiero hoy.`)}" target="_blank">WhatsApp: aviso de pago</a>` : ''}
  ${p.tel && nc > 0 ? `<a class="btn wa" href="${wa(p.tel, `Hola ${p.nombre.split(' ')[0]}, según mis registros tiene ${nc} cajas mías. ¿Me las puede tener listas para la próxima pasada? Gracias.`)}" target="_blank">WhatsApp: recordar ${nc} cajas</a>` : ''}
  <button class="btn p" onclick="editCompra(null,'${pid}')">Registrar compra a ${esc(p.nombre.split(' ')[0])}</button>
  <div class="row"><button class="btn" onclick="editCajaMov(null,'${q}')">Mover cajas</button><button class="btn" onclick="editProd('${pid}')">Editar datos</button></div>
  <h3 style="margin-top:18px;font-size:19px">Compras</h3>
  ${C.map(c => `<div class="item" onclick="editCompra('${c.id}')"><div><div class="t">N° ${c.folio || '—'} · ${fec(c.fecha)} · ${kg(kgNeto(c))}</div><div class="d">${loteCod(c)} · ${num(c.bandejas)} cajas · ${clp(num(c.precio))}/kg</div></div><div class="m">${clp(totalCompra(c))}<br>${estado(totalCompra(c), pagadoCompra(c))}</div></div>`).join('') || '<p class="sub">Sin compras.</p>'}
  <button class="btn" onclick="cerrar()">Cerrar</button>`);
}

// Empresa compradora
function editComp(cid, luego) {
  const p = cid ? S.compradores.find(x => x.id === cid) : null;
  F = p ? structuredClone(p) : { id: id(), nombre: '', fantasia: '', tipo: 'Exportadora', rut: '', giro: '', dir: '', comuna: '', contacto: '', cargo: '', tel: '', correo: '', diasPago: '', sag: '', km: '', precio: '', nota: '' };
  const Vv = p ? S.ventas.filter(v => v.compId === p.id) : [], debe = suma(Vv, debeVenta), q = 'e:' + (p && p.id);
  hoja(`<h3>${p ? esc(p.nombre) : 'Nueva empresa'}</h3><p class="sub">Empresa a la que le vendes la fruta.</p>
  ${p ? `<div class="grid2" style="margin-top:12px"><div class="k"><span>Kilos vendidos</span><b>${kg(suma(Vv, kgRecibidos))}</b></div><div class="k"><span>Me debe</span><b style="color:${debe > 1 ? 'var(--bad)' : 'var(--ok)'}">${clp(debe)}</b></div></div>
  <div class="calc">Cajas: ${txtSaldoCajas(q)}</div><button class="btn" onclick="editCajaMov(null,'${q}')">Mover cajas con esta empresa</button>` : ''}
  ${p && debe > 1 && p.tel ? `<a class="btn wa" href="${wa(p.tel, `Hola${p.contacto ? ' ' + p.contacto.split(' ')[0] : ''}, les escribo por el pago pendiente de ${clp(debe)} por la frambuesa entregada. ¡Gracias!`)}" target="_blank">WhatsApp: cobrar ${clp(debe)}</a>` : ''}
  ${inp('nombre', 'Razón social', { t: 'txt' })}${inp('fantasia', 'Nombre de fantasía', { t: 'txt' })}${inp('rut', 'RUT', { t: 'txt' })}${inp('giro', 'Giro', { t: 'txt' })}
  ${seg('tipo', 'Tipo', ['Exportadora', 'Congeladora / IQF', 'Agroindustria / jugo', 'Otra'])}
  ${inp('dir', 'Dirección de la planta o recepción', { t: 'txt' })}${inp('comuna', 'Comuna', { t: 'txt' })}${inp('sag', 'Código SAG de la planta', { t: 'txt' })}
  <div class="row"><div>${inp('contacto', 'Contacto', { t: 'txt' })}</div><div>${inp('cargo', 'Cargo', { t: 'txt' })}</div></div>
  ${inp('tel', 'Teléfono / WhatsApp', { t: 'txt' })}${inp('correo', 'Correo', { t: 'txt' })}
  <div class="row"><div>${inp('precio', 'Precio que paga $/kg')}</div><div>${inp('diasPago', 'Días que tarda en pagar', { ph: 'Ej: 30' })}</div></div>
  ${inp('km', 'Km ida y vuelta')}
  ${inp('nota', 'Notas', { t: 'txt', ph: 'Horario de recepción, exigencias...' })}
  ${pie(`guardarComp(${!!luego})`, p ? `borrarComp('${p.id}')` : '')}`);
}
function guardarComp(luego) { if (!F.nombre.trim()) return toast('Falta la razón social'); upsert(S.compradores, F); cerrar(); toast('Empresa guardada'); if (luego) editVenta(); }
function borrarComp(cid) { if (S.ventas.some(v => v.compId === cid) || S.cajas.some(m => m.quien === 'e:' + cid)) return toast('Tiene ventas o cajas anotadas: no se puede borrar'); quitar(S.compradores, cid, 'esta empresa'); }

// Movimiento de cajas vacías
function editCajaMov(mid, qPre) {
  const m = mid ? S.cajas.find(x => x.id === mid) : null;
  const ops = [...S.productores.map(p => ['p:' + p.id, 'Productor: ' + p.nombre]), ...S.compradores.map(e => ['e:' + e.id, 'Empresa: ' + e.nombre])];
  if (!ops.length) return toast('Primero agrega un productor o una empresa');
  F = m ? structuredClone(m) : { id: id(), fecha: HOY(), quien: qPre || ops[0][0], mov: 'entregue', n: '', tipo: S.cfg.tiposCaja[0], nota: '' };
  F.tipo = tipoC(F.tipo);
  const M = [['entregue', 'Yo le entregué cajas vacías'], ['recibi', 'Él me entregó cajas vacías']];
  hoja(`<h3>Movimiento de cajas</h3><p class="sub">Cajas vacías que entregas o recibes sin compra ni venta (por ejemplo, cajas que te pasa la empresa).</p>
  ${inp('fecha', 'Fecha', { t: 'date' })}${sel('quien', 'Con quién', ops)}${sel('mov', 'Qué pasó', M)}${seg('tipo', 'Tipo de caja', S.cfg.tiposCaja)}${inp('n', 'Cantidad de cajas')}${inp('nota', 'Detalle', { t: 'txt' })}
  ${pie(`if(!num(F.n))return toast('Falta la cantidad');upsert(S.cajas,F);cerrar();toast('Cajas anotadas')`, m ? `quitar(S.cajas,'${m.id}','este movimiento de cajas')` : '')}`);
}

function cambioProd() { const p = prod(F.prodId); if (F._nuevo) { F.precio = num(p.precio) || S.cfg.precioKg; F.km = num(p.km) || ''; $('#f_precio').value = F.precio; $('#f_km').value = F.km; } calcC(); }
function cambioEmp() { const p = comp(F.compId); if (F._nuevo) { F.precio = num(p.precio) || F.precio; F.km = num(p.km) || F.km; $('#f_precio').value = F.precio; $('#f_km').value = F.km; } calcV(); }
function limpiarPesadas() { if ((F.pesadas || []).length) { F.pesadas = []; $('#pesadas').innerHTML = pesadasHTML(); } calcC(); }
// Pesadas: cada vez que pones cajas en la pesa
function pesadasHTML() {
  const P = F.pesadas || [];
  return `<label>Pesadas <small>anota cada vez que pesas cajas; suma el peso bruto</small></label>
  ${P.length ? `<div class="seg" style="margin-bottom:6px">${P.map((x, i) => `<button type="button" onclick="F.pesadas.splice(${i},1);actPesadas()">${kg(num(x.kg))}${num(x.cajas) ? ' · ' + num(x.cajas) + ' cj' : ''} ✕</button>`).join('')}</div>` : ''}
  <div class="row"><input id="pzKg" inputmode="decimal" placeholder="Kilos en la pesa"><input id="pzCj" inputmode="numeric" placeholder="Cajas" style="max-width:110px"><button type="button" class="btn s" style="max-width:90px" onclick="agregarPesada()"></button></div>`;
}
function agregarPesada() {
  const k = num($('#pzKg').value), c = num($('#pzCj').value);
  if (!k) return toast('Escribe los kilos de la pesa');
  (F.pesadas ||= []).push({ kg: k, cajas: c }); actPesadas(); $('#pzKg').focus();
}
function actPesadas() {
  const P = F.pesadas || [];
  if (P.length) { F.bruto = Math.round(suma(P, x => num(x.kg)) * 100) / 100; $('#f_bruto').value = F.bruto; const cj = suma(P, x => num(x.cajas)); if (cj) { F.bandejas = cj; $('#f_bandejas').value = cj; } }
  $('#pesadas').innerHTML = pesadasHTML(); calcC();
}

// Pago semanal a productores
const lunes = f => { const d = new Date(f + 'T12:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
// ---------- Semana de pago ----------
// El día de pago (lunes) se paga lo de la semana anterior. Lo que entra ese mismo día ya es de la semana nueva.
function cortePago() { const d = new Date(HOY() + 'T12:00'), k = num(S.cfg.diaPago ?? 1); d.setDate(d.getDate() - ((d.getDay() - k + 7) % 7)); return d.toISOString().slice(0, 10); }
const esSemanal = c => ((prod(c.prodId) || {}).frecPago || 'Semanal') === 'Semanal';
// ¿Queda algo de la semana ya cerrada sin pagar? (menos de $10 no cuenta: no hay moneda)
function hayAtraso() { const k = cortePago(), P = {}; S.compras.forEach(c => { if (c.fecha < k && esSemanal(c)) P[c.prodId] = (P[c.prodId] || 0) + debeCompra(c); }); return Object.values(P).some(m => m >= 10); }
// Lo que toca pagar: primero la semana cerrada; si está al día, lo que se va juntando (menos el mismo día de pago)
function tocaPagar(c) { if (!esSemanal(c)) return true; const k = cortePago(); return c.fecha < k || (!hayAtraso() && k !== HOY()); }
// Redondeo del pago, a la vista: en efectivo en centenas; por transferencia en decenas
const paso76 = pid => { const p = S.productores.find(x => x.id === pid) || {}; return p.banco || p.nCta ? 10 : 100; };
const pago76 = (pid, m) => { const s = paso76(pid), t = Math.round(num(m)); return t >= 1000 ? Math.floor(t / s) * s : Math.floor(t / 10) * 10; };
function pagosTocan() {
  const P = {};
  S.compras.filter(c => debeCompra(c) > 1 && tocaPagar(c)).forEach(c => { const x = P[c.prodId] ||= { pid: c.prodId, monto: 0, desde: c.fecha, n: 0 }; x.monto += debeCompra(c); x.n++; if (c.fecha < x.desde) x.desde = c.fecha; });
  S.compras.filter(c => debeCompra(c) < -1 && P[c.prodId]).forEach(c => { P[c.prodId].monto += debeCompra(c); });
  return Object.values(P).map(x => ({ ...x, monto: pago76(x.pid, x.monto) })).filter(x => x.monto >= 10).sort((a, b) => b.monto - a.monto);
}
const masDias = (f, n) => { const d = new Date(f + 'T12:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
function listaSemana() {
  const ini = sub.semana || lunes(HOY()), fin = masDias(ini, 6);
  const C = S.compras.filter(c => c.fecha >= ini && c.fecha <= fin);
  const porP = {}; C.forEach(c => (porP[c.prodId] ||= []).push(c));
  const tot = suma(C, totalCompra), deb = suma(C, c => Math.max(0, debeCompra(c)));
  return `<p class="sub">Cada semana le pagas a cada productor lo que le compraste, solo por los kilos netos.</p>
  <div class="row" style="margin:10px 0"><button class="btn s" onclick="sub.semana='${masDias(ini, -7)}';render()">‹ Anterior</button><b style="text-align:center;flex:2">${fec(ini).slice(0, 5)} al ${fec(fin)}</b><button class="btn s" onclick="sub.semana='${masDias(ini, 7)}';render()">Siguiente ›</button></div>
  <div class="grid2"><div class="k"><span>Comprado esta semana</span><b>${clp(tot)}</b></div><div class="k"><span>Falta pagar</span><b style="color:${deb > 1 ? 'var(--bad)' : 'var(--ok)'}">${clp(deb)}</b></div></div>
  ${Object.entries(porP).map(([pid, L]) => { const d = suma(L, c => Math.max(0, debeCompra(c))); return `<div class="item" onclick="liquidacion('${pid}','${ini}')"><div><div class="t">${esc(prod(pid).nombre)}</div><div class="d">${L.length} compras · ${suma(L, c => num(c.bandejas))} cajas · bruto ${kg(suma(L, c => num(c.bruto)))} · neto ${kg(suma(L, kgNeto))}</div></div><div class="m">${clp(suma(L, totalCompra))}<br>${d > 1 ? '<span class="tag bad">Falta ' + clp(d) + '</span>' : '<span class="tag ok">Pagado</span>'}</div></div>`; }).join('') || '<p class="empty">No hay compras esta semana.</p>'}`;
}
function liquidacion(pid, ini) {
  const fin = masDias(ini, 6), p = prod(pid), L = S.compras.filter(c => c.prodId === pid && c.fecha >= ini && c.fecha <= fin).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const antes = suma(S.compras.filter(c => c.prodId === pid && c.fecha < ini), c => Math.max(0, debeCompra(c)));
  const deb = suma(L, c => Math.max(0, debeCompra(c)));
  F = { medio: 'transferencia', inclAntes: false };
  hoja(`<h3>Liquidación semanal</h3><p class="sub">${esc(p.nombre)}<br>Semana del lunes ${fec(ini).slice(0, 5)} al domingo ${fec(fin).slice(0, 5)}${L.length ? ' · compras desde el ' + fec(L[0].fecha).slice(0, 5) : ''}</p>
  <div class="card" style="padding:8px 12px"><table>
  ${L.map(c => `<tr><td>${fec(c.fecha).slice(0, 5)} · N° ${c.folio || '—'}<br><span class="sub">${num(c.bandejas)} cajas · bruto ${kg(num(c.bruto))} − cajas ${kg(num(c.bandejas) * num(c.tara))} = neto ${kg(kgNeto(c))}${num(c.desc) ? ' · −' + num(c.desc) + '%' : ''} · ${clp(num(c.precio))}/kg</span></td><td>${clp(totalCompra(c))}</td></tr>`).join('')}
  <tr><td>Cajas</td><td>${suma(L, c => num(c.bandejas))}</td></tr>
  <tr><td>Kilos brutos</td><td>${kg(suma(L, c => num(c.bruto)))}</td></tr>
  <tr><td>Kilos netos</td><td>${kg(suma(L, kgNeto))}</td></tr>
  <tr><td><b>Total semana</b></td><td>${clp(suma(L, totalCompra))}</td></tr>
  <tr><td>Ya pagado</td><td>${clp(suma(L, pagadoCompra))}</td></tr>
  <tr><td><b>Falta pagar</b></td><td style="color:${deb > 1 ? 'var(--bad)' : 'var(--ok)'}">${clp(deb)}</td></tr>
  </table></div>
  ${antes > 1 ? `<div class="al">Además le debes <b>${clp(antes)}</b> de semanas anteriores.</div><label class="chk"><input type="checkbox" onchange="F.inclAntes=this.checked"><span>Pagar también lo de semanas anteriores</span></label>` : ''}
  ${p.banco ? `<div class="calc">Cuenta: ${esc(p.banco)} · ${esc(p.tipoCta || '')} · ${esc(p.nCta || '')}${p.rut ? ' · RUT ' + esc(p.rut) : ''}</div>` : ''}
  ${deb + antes > 1 ? `${seg('medio', 'Cómo le pagas', ['efectivo', 'transferencia'])}<button class="btn p" style="margin-top:14px" onclick="pagarSemana('${pid}','${ini}')">Registrar pago</button>` : ''}
  ${p.tel ? `<a class="btn wa" href="${wa(p.tel, textoLiquidacion(pid, ini))}" target="_blank">Enviar liquidación por WhatsApp</a>` : ''}
  <button class="btn" onclick="cerrar()">Cerrar</button>`);
}
function pagarSemana(pid, ini) {
  const fin = masDias(ini, 6);
  const L = S.compras.filter(c => c.prodId === pid && debeCompra(c) > 1 && c.fecha <= fin && (F.inclAntes || c.fecha >= ini));
  const total = suma(L, debeCompra);
  if (!confirm(`¿Registrar pago de ${clp(total)} a ${prod(pid).nombre} por ${F.medio}?`)) return;
  const medio = F.medio;
  L.forEach(c => { (c.pagos ||= []).push({ fecha: HOY(), monto: debeCompra(c), medio, semana: ini }); c._mod = new Date().toISOString(); });
  anotar('Pagó', `${clp(total)} a ${prod(pid).nombre} (semana del ${fec(ini)}, ${medio})`); guardar();
  liquidacion(pid, ini); toast('Pago registrado');
}
function textoLiquidacion(pid, ini) {
  const fin = masDias(ini, 6), p = prod(pid), e = S.cfg.empresa, L = S.compras.filter(c => c.prodId === pid && c.fecha >= ini && c.fecha <= fin).sort((a, b) => a.fecha.localeCompare(b.fecha));
  return [`*${e.razon || e.fantasia || 'Liquidación semanal'}*${e.rut ? ' · RUT ' + e.rut : ''}`, `Liquidación de ${p.nombre}`, `Semana del lunes ${fec(ini).slice(0, 5)} al domingo ${fec(fin).slice(0, 5)}`, '',
    ...L.map(c => `${fec(c.fecha).slice(0, 5)}: ${num(c.bandejas)} cajas · bruto ${kg(num(c.bruto))} · neto ${kg(kgNeto(c))}${num(c.desc) ? ' (−' + num(c.desc) + '%)' : ''} × ${clp(num(c.precio))} = ${clp(totalCompra(c))}`), '',
    `Total cajas: ${suma(L, c => num(c.bandejas))}`, `Kilos brutos: ${kg(suma(L, c => num(c.bruto)))}`, `Kilos netos: ${kg(suma(L, kgNeto))} (se descuentan ${String(S.cfg.taraBandeja).replace(".", ",")} kg por caja)`,
    `*Total: ${clp(suma(L, totalCompra))}*`, `Pagado: ${clp(suma(L, pagadoCompra))}`, `Saldo: ${clp(suma(L, debeCompra))}`].join('\n');
}

// Gastos, movimientos y viajes
const CATS = ['Combustible', 'Cajas / envases', 'Ayudante / cosecha', 'Peaje / estacionamiento', 'Mantención vehículo', 'Otro'];
function editGasto(gid) {
  const g = gid ? S.gastos.find(x => x.id === gid) : null;
  F = g ? structuredClone(g) : { id: id(), fecha: HOY(), cat: CATS[0], monto: '', medio: 'efectivo', nota: '' };
  hoja(`<h3>${g ? 'Editar gasto' : 'Anotar gasto'}</h3><p class="sub">Todo lo que sale aparte de pagar la fruta.</p>
  ${inp('fecha', 'Fecha', { t: 'date' })}${seg('cat', 'Tipo de gasto', CATS)}${inp('monto', 'Monto')}${seg('medio', 'Pagado con', ['efectivo', 'transferencia'])}${inp('nota', 'Detalle', { t: 'txt' })}
  ${pie('if(!num(F.monto))return toast(\'Falta el monto\');upsert(S.gastos,F);cerrar();toast(\'Gasto guardado\')', g ? `quitar(S.gastos,'${g.id}','este gasto')` : '')}`);
}
function editMov(mid) {
  const m = mid ? S.movs.find(x => x.id === mid) : null;
  F = m ? structuredClone(m) : { id: id(), fecha: HOY(), tipo: 'aporte', monto: '', medio: 'efectivo', nota: '' };
  const T = [['aporte', 'Puse plata'], ['retiro', 'Saqué plata'], ['deposito', 'Efectivo banco'], ['giro', 'Banco efectivo'], ['ajuste', 'Ajuste']];
  hoja(`<h3>Movimiento de caja</h3><p class="sub">Plata que entra o sale sin ser compra, venta ni gasto.</p>
  ${inp('fecha', 'Fecha', { t: 'date' })}${sel('tipo', 'Qué pasó', T)}${inp('monto', 'Monto', { ex: 'en ajuste puede ser negativo' })}${seg('medio', 'Caja', ['efectivo', 'transferencia'])}${inp('nota', 'Detalle', { t: 'txt' })}
  ${pie('upsert(S.movs,F);cerrar();toast(\'Guardado\')', m ? `quitar(S.movs,'${m.id}','este movimiento')` : '')}`);
}
function contarEfectivo() {
  F = { real: '' }; const s = saldos();
  hoja(`<h3>Contar efectivo</h3><p class="sub">Cuenta los billetes y escribe cuánto hay de verdad.</p>
  <div class="calc">La app dice: <b>${clp(s.efectivo)}</b></div>${inp('real', 'Lo que contaste', { re: `$('#dif').innerHTML='Diferencia: <b>'+clp(num(F.real)-${s.efectivo})+'</b>'` })}<div class="calc" id="dif"></div>
  <button class="btn p" onclick="const d=num(F.real)-${s.efectivo};if(Math.abs(d)>0){S.movs.push({id:id(),fecha:HOY(),tipo:'ajuste',monto:d,medio:'efectivo',nota:'Cuadratura de efectivo'});guardar()}cerrar();toast('Efectivo cuadrado')">Ajustar a lo contado</button><button class="btn" onclick="cerrar()">Cancelar</button>`);
}
function editViaje(vid) {
  const v = vid ? S.viajes.find(x => x.id === vid) : null;
  F = v ? structuredClone(v) : { id: id(), fecha: HOY(), km: '', nota: '' };
  hoja(`<h3>Otro viaje</h3><p class="sub">Viajes que no son compra ni entrega, como buscar bandejas o ir al SAG.</p>
  ${inp('fecha', 'Fecha', { t: 'date' })}${inp('km', 'Km ida y vuelta', { re: `$('#flv').textContent=clp(flete(F.km))` })}<div class="calc">Flete: <b id="flv">${clp(flete(F.km))}</b></div>${inp('nota', '¿A qué fuiste?', { t: 'txt' })}
  ${pie('F.fleteMonto=flete(F.km);upsert(S.viajes,F);cerrar();toast(\'Viaje guardado\')', v ? `quitar(S.viajes,'${v.id}','este viaje')` : '')}`);
}

window.addEventListener('hashchange', () => { vista = location.hash.slice(1) || 'inicio'; render(); });
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
render();
