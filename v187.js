'use strict';
// v187: la app de la secretaria, pulida. (1) Pagos: qué le toca a cada persona, con nombre completo, RUT, vales, cuenta y total, y su planilla.
// (2) Solo ve lo que puede usar: los botones y formularios para anotar no aparecen, y lo que abre es una ficha para leer.
// (3) Abre al tiro con lo último que vio y las fotos llegan cuando las pide. (4) Le muestra lo nuevo desde su última entrada.

// ---------- Fotos: si todavía no está en su teléfono, la trae de internet en el momento ----------
const TR187 = new Map();
function traeFoto187(k) {
  if (NB.rol !== 'secretaria' || !k || typeof k !== 'string' || !navigator.onLine) return undefined;
  if (TR187.has(k)) return TR187.get(k);
  const p = (async () => {
    try {
      const { data } = await NB.sb.storage.from(NUBE.bucket).download(k + '.jpg'); if (!data) return undefined;
      const d = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(data); });
      fotoGuardar(k, d).catch(() => { }); return d;
    } catch (e) { return undefined; }
  })();
  TR187.set(k, p); p.then(d => setTimeout(() => TR187.delete(k), d ? 0 : 60000)); return p;
}

// ---------- Abrir al tiro: guarda en su equipo lo último que vio ----------
const CA187 = { k: 'fr-sec-datos', on: false };
const olvida187 = () => { localStorage.removeItem(CA187.k); localStorage.removeItem('fr-sec'); localStorage.removeItem(VE187); };
function abre187() {
  if (PREV89 || localStorage.getItem('fr-sec') !== '1' || $('#ent104')) return; let c = null;
  try { c = JSON.parse(localStorage.getItem(CA187.k)); } catch (e) { } if (!c || !c.d) return;
  CA187.on = true; document.body.classList.add('ro88'); guardar = function () { };
  for (const k of Object.keys(S)) delete S[k]; Object.assign(S, c.d); NB.ult = c.ult; $('#sp105')?.remove(); render();
}
// Este equipo abrió con la copia de la secretaria: si entra otra persona, primero se borra, para que nunca se suba como si fuera de Sebastián
const _dn187 = entrarDueno; entrarDueno = function () { if (!CA187.on) return _dn187.apply(this, arguments); olvida187(); location.reload(); return new Promise(() => { }); };
const _rf187 = refrescarSec;
refrescarSec = async function () {
  const r = await _rf187.apply(this, arguments);
  if (NB.rol === 'secretaria' && NB.ult) { try { localStorage.setItem(CA187.k, JSON.stringify({ d: S, ult: NB.ult })); } catch (e) { } }
  return r;
};
const _in187 = nbIniciar;
nbIniciar = async function () {
  const r = await _in187.apply(this, arguments);
  if (CA187.on && NB.rol !== 'secretaria' && !/Sin conexi/.test(NB.error || '')) { olvida187(); location.hash = 'entrar'; location.reload(); }   // le quitaron el acceso o cerró sesión
  return r;
};
// Abrió sin señal: apenas vuelve, se pone al día sola
const vuelveRed187 = () => { if (CA187.on && NB.rol !== 'secretaria' && navigator.onLine && !document.hidden) nbIniciar(); };
window.addEventListener('online', vuelveRed187); document.addEventListener('visibilitychange', vuelveRed187); setInterval(vuelveRed187, 30000);
const _sa187 = salirNube;
salirNube = async function () { if (!esSec()) return _sa187.apply(this, arguments); if (!confirm('¿Salir? Para volver se pide el código al correo.')) return; try { await NB.sb.auth.signOut(); } catch (e) { } olvida187(); location.hash = 'entrar'; location.reload(); };

// ---------- Pagos ----------
const PG187 = { ab: null };
function paga187() {
  const T = pagosTocan(), k = cortePago(), sig = masDias(k, 7), en = new Set(T.map(x => x.pid)), deb = c => Math.abs(debeCompra(c)) > 1;
  const arma = (pid, C, monto) => { const p = prod(pid), tot = suma(C, totalCompra), falta = suma(C, debeCompra); return { p, pid, C: C.sort((a, b) => a.fecha.localeCompare(b.fecha) || num(a.folio) - num(b.folio)), tot, ya: tot - falta, monto, red: falta - monto, kg: suma(C, kgNeto), cj: suma(C, c => num(c.bandejas)), tr: tiene119(p) || p.pago === 'Transferencia' }; };
  const toca = T.map(x => arma(x.pid, S.compras.filter(c => c.prodId === x.pid && deb(c) && (tocaPagar(c) || debeCompra(c) < 0)), x.monto));
  const luego = S.productores.map(p => { const C = S.compras.filter(c => c.prodId === p.id && deb(c) && !(en.has(p.id) && (tocaPagar(c) || debeCompra(c) < 0))); return arma(p.id, C, C.length ? pago76(p.id, suma(C, debeCompra)) : 0); }).filter(x => x.monto >= 10).sort((a, b) => b.monto - a.monto);
  return { toca, luego, k, sig };
}
const nomc187 = p => (p.completo || p.nombre).trim();
function ficha187(x) {
  const ab = PG187.ab === x.pid, p = x.p, f = (t, v, c) => `<div class="${c || ''}"><span>${t}</span><b>${v}</b></div>`;
  const D = cam186(p).map(([t, v], i) => ({ t, v: String(v || '').trim(), i })).filter(d => d.v && (d.i === 1 || (x.tr && d.i > 4)));
  return `<article class="pe187 ${ab ? 'ab' : ''}"><button type="button" class="ca187" aria-expanded="${ab}" onclick="abre187p('${x.pid}')">${av105(p.nombre)}<span>${esc(nomc187(p))}<small>${p.rut ? esc(rutLindo117(p.rut)) : '<i class="deb">Falta el RUT</i>'}</small></span><b>${clp(x.monto)}<small>${x.tr ? 'transferencia' : 'efectivo'}</small></b></button>
   ${ab ? `<div class="de187">${x.C.map(c => `<button type="button" onclick="editCompra('${c.id}')"><span>Vale ${esc(c.folio || 's/n')}<small>${dia105(c.fecha)}</small></span><span class="r">${fmt105(kgNeto(c), 'kg')} kg<small>${num(c.bandejas)} caja${num(c.bandejas) === 1 ? '' : 's'}, a ${clp(num(c.precio))}</small></span><b>${clp(totalCompra(c))}</b></button>`).join('')}
    <div class="su187">${x.C.length > 1 || x.ya >= 10 || x.red >= 1 ? f('Total de vales', clp(x.tot)) : ''}${x.ya >= 10 ? f('Ya abonado', '−' + clp(x.ya)) : ''}${x.red >= 1 ? f('Redondeo', '−' + clp(x.red)) : ''}${f('A pagar', clp(x.monto), 'to')}</div>
    ${D.length ? `<div class="da187">${D.map(d => `<button type="button" onclick="copia186('${x.pid}',${d.i})"><small>${d.t}</small><b>${esc(d.v)}</b></button>`).join('')}</div>` : ''}
    <button type="button" class="bt187" onclick="copiaPago187('${x.pid}')">Copiar todo</button></div>` : ''}</article>`;
}
function abre187p(pid) { PG187.ab = PG187.ab === pid ? null : pid; const y = scrollY; render(); scrollTo(0, y); }
function copiaPago187(pid) {
  const P = paga187(), x = [...P.toca, ...P.luego].find(y => y.pid === pid); if (!x) return;
  copia119([nomc187(x.p), ...cam186(x.p).map(([t, v], i) => (i === 1 || (x.tr && i > 4)) && String(v || '').trim() ? `${t}: ${String(v).trim()}` : ''), `Kilos: ${fmt105(x.kg, 'kg')}`, `Vales: ${x.C.map(c => c.folio || 's/n').join(', ')}`, `A pagar: ${clp(x.monto)}`].filter(Boolean).join('\n'), 'Pago de ' + nom142(x.p));
}
V.pagos = () => {
  const { toca, luego, k, sig } = paga187(), hay = toca.length > 0, L = hay ? toca : luego, tot = suma(L, x => x.monto), tr = suma(L.filter(x => x.tr), x => x.monto), H = gruposPagos().slice(0, 6), d = hay ? k : sig;
  const cu = !L.length ? 'Todo pagado' : hay ? (k === HOY() ? 'Toca pagar hoy' : `Tocaba pagar el ${tNom(k)}`) : `Se paga el ${tNom(sig)}`;
  return `<div class="p105 pg187"><div class="top105"><h1>Pagos</h1>${L.length ? `<button type="button" class="ex187" onclick="excelPago187()">${svgI('tabla106')}<span>Planilla</span></button>` : ''}</div>
   <section class="fl105 he187"><p>${cu}</p>${cuenta105('pg' + d, tot)}${L.length ? `<div><span>Efectivo<b>${clp(tot - tr)}</b></span><span>Transferencia<b>${clp(tr)}</b></span><span>Kilos<b>${fmt105(suma(L, x => x.kg), 'kg')}</b></span></div>` : ''}</section>
   ${L.length ? `<section class="t105">${L.map(ficha187).join('')}</section>` : ''}
   ${hay && luego.length ? `<section class="t105"><header><h2>Para el ${tNom(sig)}</h2><b>${clp(suma(luego, x => x.monto))}</b></header>${luego.map(ficha187).join('')}</section>` : ''}
   ${H.length ? `<section class="t105"><header><h2>Ya pagados</h2><button type="button" class="vt187" onclick="hojaLibro('todo')">Ver todos</button></header><div class="li105">${H.map(g => `<button type="button" onclick="verPagoHecho('${g.k}')">${av105(prod(g.pid).nombre)}<span>${esc(prod(g.pid).nombre.trim())}<small>${dia105(g.fecha)}, ${g.tra ? (g.efe ? 'efectivo y transferencia' : 'transferencia') : 'efectivo'}</small></span><b>${clp(Math.round(g.efe + g.tra))}</b></button>`).join('')}</div></section>` : ''}</div>`;
};
function excelPago187() {
  const { toca, luego, k, sig } = paga187(), L = toca.length ? toca : luego, f = toca.length ? k : sig, e = S.cfg.empresa || {}, n = L.length, r2 = v => Math.round(v * 100) / 100; if (!n) return toast('No hay pagos pendientes');
  const cab = ['Nombre completo', 'RUT', 'N° de vales', 'Cajas', 'Kg netos', 'Total vales', 'Ya abonado', 'Redondeo', 'A pagar', 'Forma de pago', 'Banco', 'Tipo de cuenta', 'N° de cuenta', 'Correo'], col = (l, v, s) => [v, s, `SUM(${l}5:${l}${4 + n})`];
  const A = [[['Pago a productores', 1]], [[`${e.razon || e.fantasia ? (e.razon || e.fantasia) + '. ' : ''}Pago del ${fec(f)}. Hecha el ${fec(HOY())}.`, 10]], [], cab.map(t => [t, 2]),
    ...L.map(x => { const t = Math.round(x.tot), y = Math.round(x.ya); return [[nomc187(x.p)], [x.p.rut ? rutLindo117(x.p.rut) : 'Falta'], [x.C.map(c => c.folio || 's/n').join(', ')], [x.cj, 5], [r2(x.kg), 4], [t, 5], [y, 5], [t - y - x.monto, 5], [x.monto, 9], [x.tr ? 'Transferencia' : 'Efectivo'], ...(x.tr ? [x.p.banco, x.p.tipoCta, x.p.nCta, x.p.correo] : ['', '', '', '']).map(v => [String(v || '')])]; }),
    [['Total', 7], ['', 7], ['', 7], col('D', suma(L, x => x.cj), 9), col('E', r2(suma(L, x => x.kg)), 6), col('F', suma(L, x => Math.round(x.tot)), 9), col('G', suma(L, x => Math.round(x.ya)), 9), col('H', suma(L, x => Math.round(x.tot) - Math.round(x.ya) - x.monto), 9), col('I', suma(L, x => x.monto), 9), ...Array(5).fill(['', 7])]];
  const det = [[['Vales que se pagan', 1]], [[`Pago del ${fec(f)}.`, 10]], [], ['Fecha', 'N° vale', 'Productor', 'Cajas', 'Kg brutos', 'Kg netos', 'Precio por kilo', 'Total'].map(t => [t, 2]), ...L.flatMap(x => x.C.map(c => [[ser106(c.fecha), 3], [String(c.folio || '')], [nomc187(x.p)], [num(c.bandejas), 5], [r2(num(c.bruto)), 4], [r2(kgNeto(c)), 4], [num(c.precio), 5], [Math.round(totalCompra(c)), 5]]))];
  return entrega106({ blob: libro106([['Pago', hoja106(A, [32, 15, 14, 8, 10, 12, 12, 10, 12, 15, 18, 16, 20, 26], [1, 4])], ['Vales', hoja106(det, [12, 10, 32, 8, 11, 10, 14, 12], [0, 4])]]), nombre: `Pago a productores ${fec(f)}.xlsx` });
}

// ---------- Fichas para leer, en vez del formulario ----------
const LUG187 = () => [['Movimiento', S.movs], ['Gasto', S.gastos], ['Viaje', S.viajes], ['Pago', S.pagosCuenta], ['Deuda', S.deudasMan], ['Cajas', S.cajas], ['Planta', S.compradores]];
const TIPO187 = { aporte: 'Entró plata', retiro: 'Salió plata', giro: 'Del banco a efectivo', deposito: 'De efectivo al banco', ajuste: 'Ajuste de caja', capital: 'Capital de inversión' };
function ver187(id) {
  let t = '', r = null; for (const [n, L] of LUG187()) if (r = (L || []).find(x => x.id === id)) { t = n; break; } if (!r) return toast('Solo lectura');
  const $$ = v => num(v) ? clp(num(v)) : '', T = v => typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '', cap = s => s ? s[0].toUpperCase() + s.slice(1) : '', pd = r.prodId && prod(r.prodId).nombre;
  const tit = t === 'Movimiento' ? TIPO187[r.tipo] || t : t === 'Gasto' ? T(r.cat) || t : t === 'Planta' ? T(r.nombre) : t, gr = $$(r.monto) || $$(r.precio);
  const F0 = [['Fecha', r.fecha ? fec(r.fecha) : ''], ['Productor', T(pd)], ['Con', cap(T(r.medio))], ['Motivo', T(r.motivo)], ['Documento', t === 'Gasto' ? (r.conFactura ? 'Factura' : 'Boleta o sin documento') : ''], ['IVA', r.conFactura ? $$(r.iva) : ''], ['Proveedor', T(r.proveedor)], ['Litros', T(r.litros)], ['Kilómetros', num(r.km) ? T(r.km) : ''], ['Vehículo', T(r.veh)], ['Cajas', T(r.cant ?? r.n)], ['Contacto', T(r.contacto)], ['Teléfono', T(r.tel)], ['RUT', T(r.rut)], ['Paga a', num(r.diasPago) ? `${num(r.diasPago)} días` : ''], ['Nota', T(r.nota)]].filter(x => x[1]);
  const fo = (r.fotos || []).map(f => typeof f === 'string' ? { id: f } : f).filter(f => f && f.id);
  hoja(`<h3>${esc(tit)}</h3><div class="ve187">${gr ? `<p>${gr}${t === 'Planta' ? '<small>por kilo</small>' : ''}</p>` : ''}${F0.map(([a, b]) => `<div><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>${fo.length ? `<div class="fo187">${fo.map(f => `<button type="button" data-g187="${esc(f.id)}" onclick="verFoto('${esc(f.id)}')" aria-label="Ver la foto"></button>`).join('')}</div>` : ''}<button type="button" class="btn" onclick="cerrar()">Cerrar</button>`);
  document.querySelectorAll('[data-g187]').forEach(async b => { try { const d = await fotoLeer(b.dataset.g187); if (d) b.style.backgroundImage = `url(${d})`; else b.remove(); } catch (e) { b.remove(); } });
}
const lee187 = f => function (id) { if (!esSec()) return f.apply(this, arguments); return typeof id === 'string' && id ? ver187(id) : toast('Solo lectura'); };
editMov = lee187(editMov); editGasto = lee187(editGasto); editSueldo = lee187(editSueldo); editCapital = lee187(editCapital); editPagoCuenta = lee187(editPagoCuenta); editViaje = lee187(editViaje); editComp = lee187(editComp); editDeuda = lee187(editDeuda); editCajaMov = lee187(editCajaMov);
// La carga del día: quién entregó, cuánto y a qué planta fue
const _cc187 = cerrarCarga;
cerrarCarga = function (kid) {
  if (!esSec()) return _cc187.apply(this, arguments); const k = cargas().find(x => x.id === kid); if (!k) return; const C = comprasDe(k), V1 = S.ventas.filter(v => C.some(c => num((v.lotes || {})[c.id])));
  hoja(`<h3>Carga del ${tNom(k.fecha || C[0]?.fecha || HOY())}</h3><div class="ve187"><p>${fmt105(suma(C, kgNeto), 'kg')}<small>kilos en ${suma(C, c => num(c.bandejas))} cajas</small></p>${V1.map(v => `<div><span>${esc(comp(v.compId).nombre.trim())}</span><b>${v.guia ? 'Guía ' + esc(v.guia) : 'Sin guía'}, ${fmt105(num(v.kgEnv), 'kg')} kg</b></div>`).join('') || '<div><span>Planta</span><b>Todavía no se vende</b></div>'}<div><span>A productores</span><b>${clp(suma(C, totalCompra))}</b></div></div><div class="p105 cg187"><div class="li105">${C.map(c => `<button type="button" onclick="editCompra('${c.id}')">${av105(prod(c.prodId).nombre)}<span>${esc(prod(c.prodId).nombre.trim())}<small>Vale ${esc(c.folio || 's/n')}, ${fmt105(kgNeto(c), 'kg')} kg</small></span><b>${clp(totalCompra(c))}</b></button>`).join('')}</div></div><button type="button" class="btn" onclick="cerrar()">Cerrar</button>`);
};
const _eq187 = editQuien80; editQuien80 = function (t, id) { return esSec() ? (t === 'carga' ? cerrarCarga(id) : t === 'compra' ? editCompra(id) : t === 'venta' ? editVenta(id) : ver187(id)) : _eq187.apply(this, arguments); };

// ---------- Lo que no puede usar no aparece ----------
const NO187 = /editMov\(null|editGasto\((null)?\)|editDeuda\((null)?\)|editSueldo\(null|editCapital\(null|editViaje\((null)?\)|editComp\((null)?\)|editProd\(|editCompra\((null)?\)|editVenta\((null)?\)|editCajaMov\(null|editVeh|elegirVeh|editEmisor|\bcuadrar\(|cambiarBill|corregirBill|contarEfectivo|armarSobre|hojaSobres|hojaVolverSobre|deshacerSobre|entregarSobre|prestamoBrasco|devolverBrasco|pagarProductor|pagarCompra|cobrarVenta|hojaDiaPago|dejar98|hojaVeh|hojaPermisos|hojaEntrar|hojaSecretaria|hojaNube|adelanto170|quien170|guardar|borrar|quitar\w*\(|mas\/(config|empresa|respaldo|pesocajas)|S\.cfg|hojaDiario|hojaStock|hojaCierre|hojaFlor|cerrarDif85|recibe141|nuevaRecepcion|hojaAn176|calcV|pintarMontos54|volverASobre|fijarTramo|moverOrden|juntarCarga|elegirJuntar|mapaKm|hojaOrden|cierre173|estilo109|fiestas139|F\[|marcarLote|flCalc/;
const TX187 = /^(Corregir|Editar|Borrar|Eliminar|Quitar|Agregar|Anotar|Contar|Guardar|Deshacer|Sacar foto|Subir foto|Otro pago)\b/;
const esc187 = e => e.classList.contains('no187') || e.hidden;
function limpia187(z) {
  if (!esSec() || !z) return; const quita = e => { if (e && !e.classList.contains('no187')) e.classList.add('no187'); };
  z.querySelectorAll('[onclick],[onchange],[oninput],label.btn').forEach(e => {
    if (e.closest('.no187,.ro-ok,#ent104,#chat101')) return; const h = (e.getAttribute('onclick') || '') + (e.getAttribute('onchange') || '') + (e.getAttribute('oninput') || ''), campo = /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName);
    if (/elegirTema|elegirSonido/.test(h) || !(NO187.test(h) || (e.tagName === 'LABEL') || (!campo && e.tagName === 'BUTTON' && TX187.test(e.textContent.trim())))) return;
    if (!campo) return quita(e); const c = e.closest('label'); quita(c || e); const a = (c || e).previousElementSibling; if (a && a.tagName === 'LABEL') quita(a);
  });
  // Lo que quedó sin nada adentro también se va
  z.querySelectorAll('.row > div,.row,.card').forEach(c => { if (c.classList.contains('no187') || !c.querySelector('.no187')) return; if (![...c.children].some(x => !esc187(x) && !/^(B|H2|H3|H4|P|STYLE)$/.test(x.tagName) && !(x.classList.contains('sub') && c.classList.contains('card')))) quita(c); });
  // Un selector sin opciones se va con su título y su explicación
  z.querySelectorAll('.seg').forEach(g => { if (g.classList.contains('no187') || !g.children.length || ![...g.children].every(esc187)) return; quita(g); const a = g.previousElementSibling, d = g.nextElementSibling; if (a && a.tagName === 'LABEL') quita(a); if (d && d.classList.contains('sub')) quita(d); });
  z.querySelectorAll('h2,h4').forEach(h => { let n = h.nextElementSibling, hay = false, vio = false; while (n && !/^H[1-4]$/.test(n.tagName)) { vio = true; if (!esc187(n) && n.offsetParent !== undefined && !(n.children.length && [...n.children].every(esc187))) { hay = true; break; } n = n.nextElementSibling; } if (vio && !hay) quita(h); });
  z.querySelectorAll('header h1').forEach(h => { const n = { Comprar: 'Compras', Vender: 'Ventas', 'Más': 'Más' }[h.textContent.trim()]; if (n && n !== h.textContent) h.textContent = n; });
  z.querySelectorAll('button[onclick="ir(\'mas\')"]').forEach(b => { if (/Volver/.test(b.textContent)) { b.setAttribute('onclick', 'vuelve187()'); if (vista === 'mas/cuadra') quita(b); } });
}
let ant187 = 'inicio', act187 = 'inicio';
function vuelve187() { ir(ant187 === vista ? 'inicio' : ant187); }
new MutationObserver(() => limpia187($('#sheetIn'))).observe($('#sheetIn'), { childList: true, subtree: true });
new MutationObserver(() => limpia187($('#app'))).observe($('#app'), { childList: true, subtree: true });
// Por si algo se escapa: tocar algo que cambia datos no hace nada
document.addEventListener('click', e => { if (!esSec()) return; const b = e.target.closest?.('[onclick]'); if (b && !b.closest('.ro-ok,#chat101') && NO187.test(b.getAttribute('onclick')) && !/elegirTema|elegirSonido/.test(b.getAttribute('onclick'))) { e.preventDefault(); e.stopImmediatePropagation(); toast('Solo lectura'); } }, true);

// ---------- Lo nuevo desde su última entrada ----------
const VE187 = 'fr-sec-visto';
const cosas187 = () => [...S.compras.map(c => ({ k: 'c' + c.id, f: c.fecha, t: 'Compra a ' + prod(c.prodId).nombre.trim(), m: totalCompra(c), on: `editCompra('${c.id}')` })), ...S.ventas.map(v => ({ k: 'v' + v.id, f: v.fecha, t: 'Venta a ' + comp(v.compId).nombre.trim(), m: totalVenta(v), on: `editVenta('${v.id}')` })), ...gruposPagos().map(g => ({ k: 'p' + g.k, f: g.fecha, t: 'Pago a ' + prod(g.pid).nombre.trim(), m: g.efe + g.tra, on: `verPagoHecho('${g.k}')` }))].sort((a, b) => b.f.localeCompare(a.f));
function nuevo187() {
  const L = cosas187(); if (!L.length) return ''; let N;
  if (PREV89) N = PG187.visto ? [] : L.filter(x => x.f >= masDias(HOY(), -1));   // muestra, para la vista previa
  else { let v = null; try { v = JSON.parse(localStorage.getItem(VE187)); } catch (e) { } if (!v) { localStorage.setItem(VE187, JSON.stringify(L.map(x => x.k))); return ''; } const s = new Set(v); N = L.filter(x => !s.has(x.k)); }
  if (!N.length) return ''; const v = PG187.todo ? N : N.slice(0, 3);
  return `<section class="t105 nu187"><header><h2>Nuevo<i>${N.length}</i></h2><button type="button" class="vt187" onclick="visto187()">Visto</button></header><div class="li105">${v.map(x => `<button type="button" onclick="${x.on}"><span>${esc(x.t)}<small>${x.f === HOY() ? 'hoy' : dia105(x.f)}</small></span><b>${clp(Math.round(x.m))}</b></button>`).join('')}</div>${N.length > v.length ? `<button type="button" class="vt187 ma187" onclick="PG187.todo=1;pinta105()">Ver los ${N.length}</button>` : ''}</section>`;
}
function visto187() { PG187.visto = 1; PG187.todo = 0; if (!PREV89) localStorage.setItem(VE187, JSON.stringify(cosas187().map(x => x.k))); pinta105(); }
function tira187() {
  const { toca, luego, k, sig } = paga187(), L = toca.length ? toca : luego; if (!L.length) return '';
  return `<button type="button" class="ti187 ${toca.length ? 'ya' : ''}" onclick="ir('pagos')"><span class="c">${svgI('pago105')}</span><span><small>${toca.length ? (k === HOY() ? 'Toca pagar hoy' : `Tocaba pagar el ${tNom(k)}`) : `Se paga el ${tNom(sig)}`}</small><b>${clp(suma(L, x => x.monto))}</b></span><em>${L.length} persona${L.length === 1 ? '' : 's'}</em><i aria-hidden="true"></i></button>`;
}
const _pa187 = panel105;
panel105 = function () {
  let h = _pa187.apply(this, arguments); if (!esSec()) return h;
  h = h.replace('<div class="gr105">', () => tira187() + nuevo187() + '<div class="gr105">').replace(`onclick="hojaLibro()"`, `onclick="ir('pagos')"`);
  return P105.nodo === 'caja' ? h.replace('<div class="bv105">', '<div class="bv105" role="button" tabindex="0" onclick="ir(\'caja\')">') : h;
};

// ---------- Barra de abajo y palabras ----------
// Su modo claro u oscuro y sus sonidos son de ella: no se los cambia lo que elija Sebastián
const GU187 = 'fr-sec-gustos', gustos187 = () => { try { return JSON.parse(localStorage.getItem(GU187)) || {}; } catch (e) { return {}; } };
const gusto187 = (f, k) => function (v) { if (esSec() && !PREV89) localStorage.setItem(GU187, JSON.stringify({ ...gustos187(), [k]: v })); return f.apply(this, arguments); };
elegirTema = gusto187(elegirTema, 'tema'); elegirSonido = gusto187(elegirSonido, 'sonidos');
const _re187 = render;
render = function () {
  if (vista !== act187) { ant187 = act187; act187 = vista; }
  if (esSec() && !PREV89) Object.assign(S.cfg, { tema: 'auto' }, gustos187());
  const r = _re187.apply(this, arguments); if (!esSec()) return r; const top = vista.split('/')[0];
  const b = (k, ic, t, on) => `<button class="${on ? 'on' : ''}" ${on ? 'aria-current="page"' : ''} onclick="ir('${k}')">${svgI(ic)}<span>${t}</span></button>`;
  $('#nav').innerHTML = `<div class="lg105"><img src="icon-192.png" alt="" width="40" height="40"><b>Mi Frambuesa</b></div>` + b('inicio', 'inicio', 'Panel', top === 'inicio') + b('pagos', 'pago105', 'Pagos', top === 'pagos') + b('comprar', 'comprar', 'Compras', top === 'comprar') + b('vender', 'vender', 'Ventas', top === 'vender') + b('mas/cuadra', 'cuadra105', 'Cuadratura', vista === 'mas/cuadra');
  if (top === 'pagos') animar105(); limpia187($('#app')); return r;
};
Object.assign(PAL105, { vendes: 'vende', contaste: 'contó', anotaste: 'anotó', sacaste: 'sacó', gastaste: 'gastó', recibiste: 'recibió', entregaste: 'entregó', diste: 'dio', cobraste: 'cobró', pones: 'pone', sacas: 'saca', quieres: 'quiere', 'debías': 'debía', 'tenías': 'tenía', 'gané': 'ganó', 'compré': 'compró', 'vendí': 'vendió', 'presté': 'prestó', 'pasé': 'pasó', recibes: 'recibe', entregas: 'entrega', pagabas: 'pagaba', dejaste: 'dejó', prestaste: 'prestó', devolviste: 'devolvió', cobras: 'cobra', eres: 'es', perdiste: 'perdió', fuiste: 'fue', quedaste: 'quedó', repartes: 'reparte', pagaras: 'pagara', 'déjale': 'dejarle' });
FRA105.push([/\b([Mm])i tata\b/g, (m, a) => a === 'M' ? 'Su tata' : 'su tata'], [/^\s*Mías\s*$/, 'De Sebastián'], [/^\s*Suyas, se le devuelven\s*$/, 'Del productor'], [/De mi plata/gi, 'De plata de Sebastián'], [/Empresas a las que vendo/g, 'Plantas'], [/para no ilusionarte hasta que paguen/g, 'hasta que paguen'], [/Has sacado/g, 'Ha sacado'], [/Esta foto no está en este teléfono/g, 'Esta foto todavía no se sube']);

document.head.insertAdjacentHTML('beforeend', `<style>
body.ro88 .no187{display:none!important}
.pg187>section{margin-bottom:14px}.p105 .ex187{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:22px;background:var(--card);font-size:16px;font-weight:600}.ex187 svg{width:22px;height:22px;color:var(--ac)}
.he187{padding:22px 22px 20px}.he187 p{margin:0;font-size:17px;opacity:.9}.he187>.n105{display:block;font-size:46px;line-height:1.1;letter-spacing:-.04em;font-variant-numeric:tabular-nums;margin:4px 0 0}.he187 div{display:flex;gap:26px;margin-top:16px}.he187 span{display:grid;font-size:14px}.he187 span b{font-size:19px;letter-spacing:-.02em}
.pe187+.pe187{border-top:1px solid var(--line)}.p105 .ca187{display:flex;align-items:center;gap:12px;width:100%;min-height:72px;padding:10px 2px}.ca187>span:not(.av){flex:1;min-width:0;display:grid;font-size:17px;font-weight:600;line-height:1.25}.ca187 small{display:block;font-size:14px;font-weight:400;color:var(--tx2)}.ca187 small i{font-style:normal}.ca187>b{text-align:right;font-size:19px;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.de187{padding:0 0 16px;animation:abre105 .22s ease-out}.p105 .de187>button:not(.bt187){display:grid;grid-template-columns:1fr auto 84px;gap:10px;align-items:center;width:100%;min-height:54px;padding:6px 12px;background:var(--card2);margin-bottom:2px;font-size:15px}.p105 .de187>button:first-child{border-radius:14px 14px 0 0}.de187 small{display:block;font-size:13px;color:var(--tx2)}.de187 .r,.de187>button>b{text-align:right;font-variant-numeric:tabular-nums}
.su187{background:var(--card2);border-radius:0 0 14px 14px;padding:8px 12px 12px}.su187 div{display:flex;justify-content:space-between;padding:4px 0;font-size:15px;color:var(--tx2)}.su187 b{font-weight:600;font-variant-numeric:tabular-nums}.su187 .to{color:var(--tx);font-size:19px;font-weight:700}.su187 .to b{font-weight:700}
.da187{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.p105 .da187 button{border:1.5px solid var(--line);border-radius:14px;padding:9px 12px;min-width:0}.da187 b{display:block;font-size:15px;overflow-wrap:anywhere}
.p105 .bt187{display:block;width:100%;min-height:48px;margin-top:10px;border-radius:24px;background:var(--ac);color:#fff;text-align:center;font-weight:700;font-size:16px}.p105 .vt187{min-height:44px;padding:0 6px;color:var(--ac);font-weight:600;font-size:16px}.p105 .ma187{display:block;margin:4px auto 0}
.p105 .ti187{display:flex;align-items:center;gap:14px;width:100%;margin-top:14px;padding:14px 18px 14px 14px;min-height:76px;border-radius:24px;background:var(--card)}.ti187 .c{flex:none;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--ac) 14%,var(--card));color:var(--ac)}.ti187 .c svg{width:25px;height:25px}.ti187 span:nth-child(2){flex:1;display:grid}.ti187 small{font-size:15px;color:var(--tx2)}.ti187 b{font-size:24px;letter-spacing:-.03em;line-height:1.15}.ti187 em{font-style:normal;font-size:15px;color:var(--tx2)}.ti187>i{width:10px;height:10px;border:solid var(--tx2);border-width:2.5px 2.5px 0 0;transform:rotate(45deg)}
.ti187.ya .c{background:var(--ac);color:#fff}.nu187{margin-top:14px}.nu187 h2 i{font:700 14px/24px system-ui;display:inline-block;min-width:24px;padding:0 7px;margin-left:8px;border-radius:12px;background:var(--ac);color:#fff;text-align:center;vertical-align:3px}.bv105[role]{cursor:pointer}
.ve187{background:var(--card2);border-radius:18px;padding:16px;margin:14px 0}.ve187 p{margin:0 0 10px;font-size:34px;font-weight:700;letter-spacing:-.03em}.ve187 p small{font-size:15px;font-weight:400;color:var(--tx2);margin-left:6px;letter-spacing:0}.ve187 div{display:flex;justify-content:space-between;gap:18px;padding:9px 0;border-top:1px solid var(--line);font-size:16px}.ve187 span{color:var(--tx2);flex:none}.ve187 b{font-weight:600;text-align:right;overflow-wrap:anywhere}
.cg187{padding:0;margin-bottom:14px}.fo187{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}.fo187 button{aspect-ratio:1;border:0;border-radius:14px;background:var(--card2) center/cover}
@media(min-width:900px){.pg187{max-width:860px}.he187{padding:28px 34px}.he187>.n105{font-size:60px}.da187{grid-template-columns:repeat(4,1fr)}}
</style>`);
// Leonidas parte guardado en el borde, para no tapar los montos
const _le187 = POS101.lee; POS101.lee = function () { if (!esSec()) return _le187.call(this); this.k = 'fr-sofia-sec'; const o = _le187.call(this); return o.esc === undefined ? { ...o, esc: true } : o; };
abre187(); if (esSec()) { render(); ubicar101(); }
