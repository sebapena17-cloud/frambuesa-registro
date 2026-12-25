'use strict';
// v136: a qué planta conviene llevar la carga. Una queda más cerca y no hace análisis; la otra paga más y queda más lejos.
// Compara lo que queda de verdad: precio, kilos que cuentan ellos, distancia y cuándo pagan. Con el préstamo de su abuelo la caja no frena la compra.
S.compradores.forEach(c => { if (/huerto/i.test(c.nombre) && c.mira == null) c.mira = true; });   // dicho por Sebastián: la ven así nomás, sin análisis
// Lo prestado que falta devolver y lo que deben las plantas, sin IVA y con los kilos de ellas si son menos
function presta136() {
  const C = S.movs.filter(m => m.capital), Q = [...new Set(C.filter(m => m.clase === 'prestamo').map(m => m.quien))];
  const debe = suma(Q, q => Math.max(0, suma(C.filter(m => m.quien === q && m.tipo === 'aporte' && m.clase === 'prestamo'), m => num(m.monto)) - suma(C.filter(m => m.quien === q && m.tipo !== 'aporte'), m => num(m.monto))));
  const viene = suma(S.ventas, v => { const b = brutoVenta(v), d = Math.max(0, debeVenta(v)); if (d <= 1 || !b) return 0; const kf = kgFacturados(v), kp = num(v.kgRec), n = totalVenta(v) - (kp && kf - kp > .3 ? (kf - kp) * num(v.precio) : 0); return n * d / b; });
  return { debe: Math.round(debe), viene: Math.round(viene) };
}
const dia136 = c => num(c.diasPago) ? ({ 7: 'cada semana', 15: 'cada quincena', 30: 'a 30 días' }[num(c.diasPago)] || `a ${num(c.diasPago)} días`) : '';
function cajaKg147() {   // kilos extra por kilo comprado, con cajas azules
  const C = S.compras.filter(c => enTemporada(c) && num(c.bandejas) && kgNeto(c) > 0), n = suma(C, c => num(c.bandejas)), kc = n ? suma(C, kgNeto) / n : 2.1; return (num(S.cfg.taraBandeja) - azul135()) / kc;
}
function plantas136() {
  const casa = S.cfg.casa, K = S.cfg.km136 ||= {};
  return S.compradores.filter(c => S.ventas.some(v => v.compId === c.id) && c.ubic).map(c => {
    const V = S.ventas.filter(v => v.compId === c.id && num(v.precio)).sort((a, b) => b.fecha.localeCompare(a.fecha)); let nuevo = null; try { nuevo = histPrecios(c).slice(-1)[0]; } catch { }
    const ult = num(V[0]?.precio), precio = nuevo && V[0] && nuevo.fecha > V[0].fecha && num(c.precio) ? num(c.precio) : ult || num(c.precio);
    let kc = 0, kp = 0, n = 0; V.forEach(v => { const q = compraDeVenta(v).kgs, r = num(v.kgRec), f = num(v.kgFact); if (!q || !r) return; kc += q; kp += f ? Math.min(f, r) : r; n++; });
    // Con pocas cargas pesadas se usa lo más bajo entre lo que pasó y lo que darían las cajas si las dos pesas marcan igual
    const md = kc ? kp / kc : 0, es = 1 + cajaKg147(), fac = n >= 3 ? md : md ? Math.min(md, es) : 1, fijo = casa ? kmFijo('casa', 'e:' + c.id) : null, g = K[c.id], km = fijo ?? (g && casa && g.u === String([casa, c.ubic]) ? g.km : null);
    return { c, nom: c.nombre.trim(), precio, ult, n, fac, real: precio * fac, km };
  }).sort((a, b) => (a.km ?? 999) - (b.km ?? 999)).slice(0, 2);
}
let pide136 = false;
async function km136() {
  if (pide136 || !S.cfg.casa) return; const L = plantas136().filter(p => p.km == null); if (!L.length) return; pide136 = true;
  for (const p of L) { const r = await rutaKm([S.cfg.casa, p.c.ubic]); if (r.km) S.cfg.km136[p.c.id] = { km: r.km, u: String([S.cfg.casa, p.c.ubic]) }; }
  guardar(); if (vista === 'inicio' && !F && !document.querySelector('#sheet.on,#sheet.open')) render();
}
function compara136(kid) {
  const [a, b] = plantas136(); if (!a || !b) return null; const k = kid ? cargas().find(x => x.id === kid) : cargas().find(x => x.estado === 'abierta' && comprasDe(x).length), u = [...S.ventas].filter(v => Object.keys(v.lotes || {}).length).sort((x, y) => y.fecha.localeCompare(x.fecha))[0];
  const kg = k ? suma(comprasDe(k), kgNeto) : u ? compraDeVenta(u).kgs : 0; if (!kg) return null;
  const dif = Math.round((b.real - a.real) * kg), kms = a.km != null && b.km != null ? Math.max(0, (b.km - a.km) * 2) : null, pet = kms != null ? combDe(kms).$ : null;   // a queda más cerca que b
  const justo = Math.abs(dif) < kg * 30, gana = justo || dif < 0 ? a : b;
  return { a, b, kg, dif, kms, pet, justo, gana, abierta: !!k, prueba: a.n < 3 || b.n < 3, desde: b.real > a.real && pet != null ? Math.ceil(pet / (b.real - a.real)) : null };
}
const tit136 = x => x.justo ? `Casi empatan. ${x.a.nom} queda más cerca` : `${x.gana.nom} te deja ${clp(Math.abs(x.dif))} más`;
const col136 = (p, x) => `<div class="${x.gana === p ? 'si' : ''}"><b>${esc(p.nom)}</b><strong>${clp(Math.round(p.real))}</strong><small>${Math.abs(p.fac - 1) > .005 ? `por kilo. Paga ${clp(p.precio)}${p.fac < 1 ? ', pero' : ' y'} te cuenta ${coma135(p.fac * 100)} por cada 100 kilos que compras` : 'por kilo'}</small><span>${p.km != null ? `${coma135(p.km)} km de tu casa` : 'Sin distancia'}</span><span>${p.c.mira ? 'La ven sin análisis' : 'Hace análisis'}</span><span>${dia136(p.c) ? `Paga ${dia136(p.c)}` : 'Falta saber cuándo paga'}</span></div>`;
const cuando136 = p => dia136(p.c) ? '' : `<div class="cu136"><p>¿Cada cuánto paga ${esc(p.nom)}?</p><div>${[[7, 'Semanal'], [15, 'Quincenal'], [30, 'Mensual']].map(([d, t]) => `<button type="button" class="btn" onclick="paga136('${p.c.id}',${d},this)">${t}</button>`).join('')}</div></div>`;
function paga136(i, d) { const c = comp(i); c.diasPago = String(d); c._mod = new Date().toISOString(); guardar(); try { sonar('ok'); } catch { } toast('Anotado'); hojaPlantas136(); }
function hojaPlantas136() {
  if (esSec()) return; const x = compara136(); if (!x) return; const { a, b } = x;
  hoja(`<h3>A qué planta la llevo</h3><div class="n116"><b>${esc(tit136(x))}</b><span>con ${kg98(x.kg)}, ${x.abierta ? 'tu carga de hoy' : 'como tu última carga'}</span></div><div class="dos136">${col136(a, x)}${col136(b, x)}</div>
   ${x.kms != null ? `<div class="lg133"><span>Ir a ${esc(b.nom)} son ${coma135(x.kms)} km más, ida y vuelta</span><b>${clp(x.pet)}</b></div><p class="sub">Ese petróleo hoy lo pone tu tata.${x.desde ? ` Contándolo, ${esc(b.nom)} conviene sobre ${x.desde} kg.` : ''}</p>` : '<p class="sub">Falta marcar tu casa en el mapa para saber los kilómetros.</p>'}
   ${x.prueba ? `<p class="sub">Todavía son pocas cargas en ${esc(a.n < 3 ? a.nom : b.nom)}. Con 3 cargas pesadas la comparación es más segura.</p>` : ''}
   ${cuando136(a)}${cuando136(b)}
   ${[a, b].filter(p => p.ult && p.ult !== p.precio).map(p => `<p class="sub">En ${esc(p.nom)} la última vez te pagaron ${clp(p.ult)}. Ahora tienes anotado ${clp(p.precio)}.</p>`).join('')}
   <button type="button" class="btn p" onclick="cerrar();hojaEquipo('¿A qué planta llevo la próxima carga?')">Preguntarle al equipo</button><button type="button" class="btn" onclick="cerrar()">Cerrar</button>`);
}
// Lo que sabe el equipo
function plantas136T() {
  const x = compara136(); if (!x) return ''; const { a, b } = x, alto = a.precio > b.precio ? a : b, t = p => `${p.nom}: ${p.km != null ? `a ${coma135(p.km)} km de su casa` : 'distancia sin anotar'}; ${p.c.mira ? 've la fruta sin hacer análisis' : 'hace análisis de calidad'}; ${dia136(p.c) ? 'paga ' + dia136(p.c) : 'no está anotado cuándo paga'}; precio anunciado ${clp(p.precio)}${p.ult && p.ult !== p.precio ? `, la última vez ${clp(p.ult)}` : ''}; ${p.n >= 3 ? `cuenta ${coma135(p.fac * 100)} de cada 100 kilos; PLATA FINAL ${clp(Math.round(p.real))} por kilo comprado` : `cuenta ${coma135(p.fac * 100)} por cada 100 kilos que él compra, por el descuento de cajas; PLATA FINAL ${clp(Math.round(p.real))} por kilo comprado, con solo ${p.n} carga pesada, falta comprobarlo`}`;
  return `A QUÉ PLANTA CONVIENE, CUENTA EXACTA sin IVA, úsala tal cual: con ${kg98(x.kg)}, ${x.justo ? `CASI EMPATAN en plata final y ${a.nom} queda más cerca. ${alto.nom} anuncia más precio, pero no digas que deja más plata: la diferencia es de ${clp(Math.abs(x.dif))} en toda la carga` : `${x.gana.nom} deja ${clp(Math.abs(x.dif))} más`}, antes del petróleo.${x.kms != null ? ` Ir a ${b.nom} son ${coma135(x.kms)} km más entre ida y vuelta, ${clp(x.pet)} de petróleo que hoy pone el tata.` : ''} ${t(a)}. ${t(b)}.`;
}
// A la vista: en Inicio y al cerrar la carga
const tar136 = x => `<section class="cj93 pl136" onclick="hojaPlantas136()"><span class="cj93-h"><b>A qué planta la llevo</b></span><h4>${esc(tit136(x))}</h4><div class="dos136 ch">${[x.a, x.b].map(p => `<div class="${x.gana === p ? 'si' : ''}"><b>${esc(p.nom)}</b><strong>${clp(Math.round(p.real))}</strong><small>por kilo${p.km != null ? `, a ${coma135(p.km)} km` : ''}</small></div>`).join('')}</div></section>`;
armarInicio = (_ai => function () {
  const r = _ai.apply(this, arguments); if (esSec()) return r; const m = document.querySelector('#app main'); if (!m || m.querySelector('.pl136')) return r; km136(); const x = compara136(); if (!x) return r;
  const a = m.querySelector('.ga133'); a ? a.insertAdjacentHTML('beforebegin', tar136(x)) : m.insertAdjacentHTML('beforeend', tar136(x)); return r;
})(armarInicio);
cerrarCarga = (_c => function (kid) {
  const r = _c.apply(this, arguments), a = document.querySelector('#sheetIn .ca135'), x = a && !esSec() && !document.querySelector('#sheetIn .pl136') && compara136(kid);
  if (x) a.insertAdjacentHTML('beforebegin', `<div class="card pl136 qu"><h2>${esc(tit136(x))}</h2><div class="dos136 ch">${[x.a, x.b].map(p => `<div class="${x.gana === p ? 'si' : ''}"><b>${esc(p.nom)}</b><strong>${clp(Math.round(p.real))}</strong><small>por kilo${p.km != null ? `, a ${coma135(p.km)} km` : ''}</small></div>`).join('')}</div></div>`); return r;
})(cerrarCarga);
document.head.insertAdjacentHTML('beforeend', `<style>
.pl136{cursor:pointer}.pl136.qu{cursor:default;padding:18px 16px;margin:0 0 12px}.pl136 h4,#sheetIn .pl136 h2{margin:8px 0 12px;padding:0;font-size:22px;line-height:1.25;letter-spacing:-.01em;font-weight:700}#sheetIn .pl136 h2{margin-top:0}
.dos136{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 12px}.dos136.ch{margin:0}.dos136>div{border-radius:18px;padding:14px;background:color-mix(in srgb,var(--tx) 7%,transparent);min-width:0}.dos136>.si{box-shadow:inset 0 0 0 2px var(--ok)}.dos136 b{display:block;font-size:16px;line-height:1.25;overflow-wrap:anywhere}.dos136 strong{display:block;font-size:28px;letter-spacing:-.02em;line-height:1.2;margin-top:4px;font-variant-numeric:tabular-nums}.dos136 small{display:block;font-size:14px;line-height:1.35;color:var(--tx2)}.dos136 span{display:block;font-size:15px;line-height:1.35;padding-top:8px;margin-top:8px;border-top:1px solid var(--line)}
.cu136{border-radius:18px;padding:14px;margin:12px 0;background:var(--card)}.cu136 p{margin:0 0 10px;font-size:17px;font-weight:600}.cu136>div{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.cu136 .btn{margin:0;padding:0 4px;font-size:16px;background:color-mix(in srgb,var(--tx) 10%,transparent)}
</style>`);
render();
