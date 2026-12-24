'use strict';
// v133: precios con los pies en la tierra (consejo y juzgado, 24-12). Con poca fruta se mantiene el precio de todos: bajar $50 ahorra poco y puede costar un productor.
// Máximo por productor: planta - 50. Tope del promedio de la semana: lo que paga la planta menos 3% por si pesa menos. Cambia solo si la planta se mueve $50 o más,
// si 5 cargas pagadas confirman que pesa menos, o cuando entre todos junten 300 kilos por semana, dos semanas seguidas. La subida se conversa cuando la piden.
const GRUPO133 = 300, MERMA133 = .03;
planta116 = function () {
  const V = S.ventas.filter(v => v.fecha <= HOY() && num(v.precio) > 0).sort((a, b) => b.fecha.localeCompare(a.fecha)); if (!V.length) return null;
  const G = {}; V.filter(v => v.fecha >= masDias(V[0].fecha, -14)).forEach(v => G[v.compId] = (G[v.compId] || 0) + (num(v.kgEnv) || num(v.cajas)));
  const i = Object.keys(G).sort((a, b) => G[b] - G[a])[0], c = comp(i), L = V.filter(v => v.compId === i), P = L.slice(0, 3).map(v => num(v.precio)).sort((a, b) => a - b);
  let nuevo = null; try { nuevo = histPrecios(c).slice(-1)[0]; } catch { }   // si avisaron un precio después de la última venta, manda ese
  return { c, precio: nuevo && nuevo.fecha > L[0].fecha && num(c.precio) ? num(c.precio) : P[Math.floor(P.length / 2)] };
};
const sem133 = (n, pid) => { const a = masDias(lunes(HOY()), -7 * n), b = masDias(a, 6); return suma(S.compras.filter(c => c.fecha >= a && c.fecha <= b && (!pid || c.prodId === pid)), kgNeto); };
const kg133 = pid => Math.max(sem133(0, pid), sem133(1, pid), sem133(2, pid));
const hoy133 = p => num(p.precio) || num(S.cfg.precioKg);
// Merma: solo cuenta cuando la planta ya pagó
function merma133() { const V = S.ventas.filter(v => debeVenta(v) <= 1 && Object.keys(v.lotes || {}).length).map(v => ({ c: compraDeVenta(v).kgs, p: kgFacturados(v) })).filter(x => x.c && Math.abs(x.p / x.c - 1) <= .06); return { n: V.length, m: V.length >= 5 ? Math.max(0, 1 - suma(V, x => x.p) / suma(V, x => x.c)) : MERMA133 }; }
function grupo133() {
  const P = planta116(); if (!P) return null; const L = S.productores.map(p => ({ p, k: kg133(p.id), x: hoy133(p) })).filter(d => d.k > 0 && d.x), K = suma(L, d => d.k), M = merma133(), tope = P.precio * (1 - M.m), prom = K ? suma(L, d => d.k * d.x) / K : 0;
  const esc = k => P.precio - (k >= 100 ? 50 : k >= 50 ? 100 : 150), con = L.map(d => ({ ...d, n: Math.max(d.x, baja10(esc(d.k))) })), pn = K ? suma(con, d => d.k * d.n) / K : 0;
  const muchos = sem133(1) >= GRUPO133 && sem133(2) >= GRUPO133;
  return { P, L, K, M, tope, prom, premio: muchos && pn <= tope - 30 ? new Map(con.map(d => [d.p.id, d.n])) : null, muchos, baja: M.n >= 5 && prom > tope };
}
// La diferencia con la planta de cada productor queda anotada; si cambia su precio, se anota la nueva
const ref133 = (p, P) => p.dif133 && p.dif133.x === hoy133(p) ? p.dif133.d : P - hoy133(p);
datos116 = function (p) {
  const g = grupo133(); if (!g) return null; const P = g.P.precio, k = kg133(p.id), hoy = hoy133(p), prox = p.prox, mov = P - ref133(p, P) - hoy, ult = (p.tratos || []).slice(-1)[0], reciente = ult && ult.fecha > masDias(HOY(), -14);
  const max = P - 50, otros = suma(g.L.filter(d => d.p.id !== p.id), d => d.k * d.x), aire = k ? (g.tope * g.K - otros) / k : max;   // hasta dónde aguanta el promedio
  const tope = Math.max(hoy, baja10(Math.min(max, aire)));
  let rec = hoy, por = 'mantener';
  if (!prox) { if (mov <= -50) { rec = hoy + Math.max(-50, baja10(mov)); por = 'planta'; } else if (hoy > max && hoy - max >= 20) { rec = Math.max(baja10(max), hoy - 50); por = 'planta'; } else if (g.baja && !reciente) { rec = hoy - 20; por = 'peso'; } else if (g.premio && g.premio.get(p.id) > hoy) { rec = g.premio.get(p.id); por = 'premio'; } }
  return { p, nom: p.nombre.trim(), P, planta: g.P.c.nombre.trim(), k, hoy, prox, grande: k >= META116, meta: hoy, tope, max, rec, por, g };
};
const _ap133 = aplica116; aplica116 = function () { _ap133(); if (esSec()) return; const g = planta116(); if (!g) return; let c = 0; S.productores.forEach(p => { const x = hoy133(p); if (x && (!p.dif133 || p.dif133.x !== x)) { p.dif133 = { d: g.precio - x, x }; c = 1; } }); if (c) guardar(); };
const que133 = d => d.rec < d.hoy ? `Baja a ${clp(d.rec)}` : d.rec > d.hoy ? `Súbele a ${clp(d.rec)}` : `Mantén ${clp(d.hoy)}`;
hojaPrecios116 = function () {
  const L = lista116().sort((a, b) => b.k - a.k); if (!L.length) return; const g = L[0].g, cambia = L.filter(d => d.rec !== d.hoy).length, aire = g.tope - g.prom;
  hoja(`<h3>Precios a productores</h3><div class="n116"><b>${cambia ? `${cambia} ${cambia === 1 ? 'cambio' : 'cambios'}` : 'Mantén los precios'}</b><span>${cambia ? 'Mira el porqué en cada uno.' : 'Bajar ahora te ahorra poco y puedes perder un productor.'}</span></div>
   <div class="pm133"><div><small>${esc(L[0].planta)} paga</small><b>${clp(g.P.precio)}</b></div><div><small>Pagas en promedio</small><b>${clp(Math.round(g.prom))}</b></div><div><small>Tope del promedio</small><b class="${aire < 0 ? 'mal' : ''}">${clp(Math.floor(g.tope))}</b></div></div>
   <p class="sub">${aire < 0 ? 'Estás sobre el tope: si la planta pesa menos que tú, pierdes. No subas a nadie.' : `Te queda poco espacio, unos ${clp(Math.floor(aire))} por kilo. El tope deja un 3% por si la planta pesa menos. Cada máximo sirve para subir a uno solo, no a todos.`.replace('un 3%', `un ${Math.round(g.M.m * 1000) / 10}%`.replace('.', ','))}</p>
   ${L.map(d => `<div class="ln98" onclick="detalle116('${d.p.id}')"><span><b>${esc(d.nom)}</b><small>${KG116(d.k)} en su mejor semana</small></span><span class="f116"><b class="${d.rec !== d.hoy ? 'baja' : ''}">${que133(d)}</b><small>${d.prox ? `${clp(d.prox.precio)} desde el ${dm98(d.prox.desde)}` : `máximo ${clp(d.tope)}`}</small></span></div>`).join('')}
   <div class="mt133"><b>${g.muchos ? 'Ya juntan harta fruta' : 'Cuando entreguen más'}</b><i><u style="width:${Math.min(100, sem133(1) / GRUPO133 * 100)}%"></u></i><p>La semana pasada juntaron ${KG116(sem133(1))} entre todos. Con ${GRUPO133} por semana, dos semanas seguidas, ${g.muchos && !g.premio ? 'tocaría pagar mejor, pero todavía no te alcanza: pide mejor precio a la planta.' : 'la app revisa si te alcanza para pagar mejor.'}</p></div>
   <button class="btn p" onclick="quien116()">Me pidieron más precio</button><button class="btn" onclick="cerrar()">Cerrar</button>`);
};
detalle116 = function (pid) {
  const d = datos116(prod(pid)), baja = d.rec < d.hoy, sube = d.rec > d.hoy;
  const porq = [d.por === 'planta' ? `${esc(d.planta)} ahora paga ${clp(d.P)}, y le mantienes la misma diferencia de siempre.` : d.por === 'peso' ? 'La planta te está pagando menos kilos de los que compras. La baja es igual para todos.' : d.por === 'premio' ? `Junta ${KG116(d.k)} y ya entra harta fruta entre todos.` : `Junta ${KG116(d.k)}. Con esa fruta conviene cuidarlo, no bajarle.`,
    `La planta paga ${clp(d.P)}. Hoy te deja ${clp(d.P - d.hoy)} por kilo, si pesan lo mismo que tú.`,
    d.tope > d.hoy ? `Si te pide más, puedes llegar a ${clp(d.tope)}. No se lo ofrezcas.` : 'Si te pide más, no tienes espacio por ahora.'];
  hoja(`<h3>${esc(d.nom)}</h3><div class="n116"><b>${clp(d.rec)}</b><span>${d.prox ? `cambia solo a ${clp(d.prox.precio)} el ${largo98(d.prox.desde)}` : baja || sube ? `desde el lunes ${prox116()}, hoy le pagas ${clp(d.hoy)}` : 'mantén este precio'}</span></div><h2>Por qué</h2>${por116(porq)}
   ${decir116(baja ? `Le aviso con tiempo: ${d.por === 'peso' ? 'la planta me está pagando menos kilos de los que le llevo' : 'la planta bajó el precio'}, así que desde el lunes le puedo pagar ${clp(d.rec)} el kilo. Es igual para todos. ¿Le parece?` : sube ? `Como estamos juntando más fruta, desde el lunes le pago ${clp(d.rec)} el kilo.` : `Le mantengo los ${clp(d.hoy)}. Si la planta me baja el precio, le aviso antes de que coseche.`)}
   ${baja || sube ? `<p class="sub">Dilo antes de que coseche, nunca pesando.</p><button class="btn p" onclick="lunes116('${pid}',${d.rec})">Quedamos en ${clp(d.rec)}</button>` : ''}
   <button class="btn" onclick="pide116('${pid}')">Me pidió más precio</button><button class="btn" onclick="hojaPrecios116()">Volver</button>`);
};
decide116 = function (d, x, otro) {
  const tope = otro ? Math.max(d.tope, baja10(d.max)) : d.tope, extra = (x - d.hoy) * d.k, m = d.P - x, g = d.g, prom = (g.prom * g.K + extra) / g.K, pierde = `Si se va, dejas de mover ${KG116(d.k)} a la semana.`;
  const cuesta = `Subirle te cuesta ${sem116(extra)} a la semana.`, queda = m > 0 ? `A ${clp(x)} te quedan ${clp(m)} por kilo, si la planta pesa lo mismo que tú.` : `A ${clp(x)} ${m < 0 ? `pierdes ${clp(-m)} por kilo` : 'no ganas nada'}: la planta te paga ${clp(d.P)}.`, justo = prom > g.tope ? 'Quedarías sobre el tope de la semana: si la planta pesa menos, pierdes.' : '';
  if (x <= d.hoy) return { c: 'si', tit: 'Ya le pagas eso', sub: `Hoy le pagas ${clp(d.hoy)}`, fin: d.hoy, porq: ['No hay nada que subir.'], di: `Ya le estoy pagando ${clp(d.hoy)}, estamos bien ahí.` };
  if (x <= tope) return { c: 'neg', tit: `Primero mantén ${clp(d.hoy)}`, sub: `Si insiste, puedes llegar a ${clp(x)}`, fin: x, porq: [queda, cuesta, justo, pierde + (otro ? ' Por eso vale la pena ceder.' : '')], di: `Estoy justo con lo que paga la planta. Si me asegura toda su fruta, le puedo llegar a ${clp(x)}.` };
  return { c: 'no', tit: tope > d.hoy ? `Ofrécele ${clp(tope)}` : `Quédate en ${clp(d.hoy)}`, sub: tope > d.hoy ? `Es tu máximo. ${clp(x)} no te alcanza` : `${clp(x)} no te alcanza por ahora`, fin: tope, porq: [queda, cuesta, justo, otro && x >= d.max ? `Si de verdad le pagan ${clp(x)}, no lo puedes igualar sin perder plata. Quedan en buena, puede volver.` : pierde], di: `A ${clp(x)} no me dan los números, la planta me paga muy justo. ${tope > d.hoy ? `Le puedo llegar a ${clp(tope)}` : `Le mantengo los ${clp(d.hoy)}`}, con el pago todos los lunes. Cuando juntemos más fruta, lo vemos de nuevo.` };
};

// ---------- Lo que dejó cada venta, con la ayuda del petróleo a la vista ----------
function gano133(v) {
  const q = quedo84(v); let tata = 0;
  cargasDeVenta(v).forEach(k => { const kt = suma(comprasDe(k), kgNeto), kv = suma(Object.entries(v.lotes || {}).filter(([i]) => (S.compras.find(c => c.id === i) || {}).cargaId === k.id), e => num(e[1])); if (kt) tata += (fullDe(k) - fleteDe(k)) * Math.min(1, kv / kt); });
  if (num(v.km) || v.fleteFull != null) tata += fullDe(v) - fleteDe(v);
  const kf = kgFacturados(v), kp = num(v.kgRec), g = Math.round(q.gan);
  // La planta paga los kilos que pesa ella: si son menos y todavía no paga, la ganancia se cuenta con esos
  const m = q.debe > 1 && kp && kf - kp > .3, real = m ? Math.round(q.gan - (kf - kp) * num(v.precio)) : g;
  return { g: real, tata: Math.round(tata), pagado: Math.round((q.flB || 0) + (q.flE || 0)), solo: Math.round(real - tata), kg: m ? kp : q.kg, menos: m ? { kp, kf, g } : null, fruta: q.fruta };
}
const sg133 = n => (n < 0 ? '−' : '') + clp(Math.abs(n));
const lin133 = (r, lista) => `${lista && r.menos ? `<div class="lg133"><span>Con los ${kg98(r.menos.kp)} que pesó la planta</span><b class="${r.g < 0 ? 'mal' : 'bien'}">${sg133(r.g)}</b></div>` : ''}${r.tata > 0 ? `<div class="lg133"><span>Petróleo que puso tu tata</span><b>${clp(r.tata)}</b></div><div class="lg133"><span>Si lo pagaras tú</span><b class="${r.solo < 0 ? 'mal' : 'bien'}">${sg133(r.solo)}</b></div>` : ''}${!lista && r.menos ? `<div class="lg133"><span>Con los ${kg98(r.menos.kf)} que pesaste tú</span><b class="${r.menos.g < 0 ? 'mal' : 'bien'}">${sg133(r.menos.g)}</b></div>` : ''}`;
const _mq133 = V.m_quedo; V.m_quedo = function () {
  const h = _mq133.apply(this, arguments); if (esSec()) return h; const d = document.createElement('div'); d.innerHTML = h;
  const Vs = S.ventas.filter(v => filtro80(PER84.p)[0](v.fecha)).sort((a, b) => b.fecha.localeCompare(a.fecha)), T = [...d.querySelectorAll('.c84 .h84')].map(x => x.closest('.c84')); if (T.length !== Vs.length) return h;
  T.forEach((c, i) => c.querySelector('.tot84')?.insertAdjacentHTML('afterend', lin133(gano133(Vs[i]), true))); return d.innerHTML;
};
const _bv133 = boletaVenta; boletaVenta = function (v) {
  const h = _bv133.apply(this, arguments); if (esSec()) return h; const r = gano133(v); if (!r.fruta) return h;
  return h.replace('<div class="bol-sec">De qué fruta es</div>', () => `<div class="bol-sec">Lo que te dejó esta venta</div><div class="lg133 g"><span>Ganaste</span><b class="${r.g < 0 ? 'mal' : 'bien'}">${sg133(r.g)}</b></div>${lin133(r)}<div class="bol-sec">De qué fruta es</div>`);
};
armarInicio = (_ai => function () {
  const r = _ai.apply(this, arguments); if (esSec()) return r; const m = document.querySelector('#app main'), p = m && m.querySelector('.pr116'); if (!p) return r;
  const L = lista116(), n = L.filter(d => d.rec !== d.hoy).length, t = p.querySelector('p'); if (t && L.length) t.textContent = n ? `${n} ${n === 1 ? 'cambio recomendado' : 'cambios recomendados'}` : `Mantén los precios. Pagas ${clp(Math.round(L[0].g.prom))} en promedio, tu tope es ${clp(Math.floor(L[0].g.tope))}.`;
  const v = S.ventas.filter(x => x.fecha <= HOY() && Object.keys(x.lotes || {}).length).sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
  if (v && !m.querySelector('.ga133')) { const g = gano133(v); p.insertAdjacentHTML('beforebegin', `<section class="cj93 ga133" onclick="PER84.p='temporada';ir('mas/quedo')"><span class="cj93-h"><b>Tu última venta, ${fec(v.fecha).slice(0, 5)}</b><button type="button">Ver todas ›</button></span><div class="gr133 ${g.g < 0 ? 'mal' : 'bien'}">${sg133(g.g)}</div><p>${g.g < 0 ? 'Perdiste' : 'Ganaste'} con ${kg98(g.kg)}</p>${lin133(g)}</section>`); }
  return r;
})(armarInicio);
document.head.insertAdjacentHTML('beforeend', `<style>
.pm133{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 10px}.pm133 small{display:block;font-size:14px;line-height:1.25;color:var(--tx2);min-height:35px}.pm133 b{font-size:22px;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.mt133{margin:16px 0;padding:16px;border-radius:18px;background:color-mix(in srgb,var(--tx) 7%,transparent)}.mt133 b{font-size:17px}.mt133 i{display:block;height:10px;margin:10px 0;border-radius:5px;overflow:hidden;background:color-mix(in srgb,var(--tx) 12%,transparent)}.mt133 u{display:block;height:100%;border-radius:5px;background:var(--ok)}.mt133 p{margin:0;font-size:16px;line-height:1.4}
.lg133{display:flex;justify-content:space-between;gap:12px;align-items:baseline;padding:8px 0;border-top:1px solid var(--line,rgba(0,0,0,.08));font-size:16px;line-height:1.3}.lg133 b{white-space:nowrap}.bol .lg133,#bolPags .lg133{border-color:rgba(0,0,0,.1)}#bolPags .lg133 .bien{color:#1b7a43}#bolPags .lg133 .mal{color:#b3261e}.lg133.g{border:0}.lg133.g b{font-size:28px;letter-spacing:-.02em}
.ga133{cursor:pointer}.ga133 .cj93-h button{min-height:44px;margin:-12px 0;padding:0;border:0;background:none;color:var(--tx2);font:inherit;font-size:15px}.gr133{font-size:42px;line-height:1.1;font-weight:700;letter-spacing:-.03em;margin-top:6px}.ga133 p{margin:2px 0 10px;font-size:16px;color:var(--tx2)}
</style>`);
render();
