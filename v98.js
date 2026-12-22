'use strict';
// v98: "Kilos y cajas por semana". Cuánto vendió y cuántas cajas usó cada semana (lunes a domingo), el promedio,
// cuántas cajas dejarle a cada productor para la semana y cuántas ir a buscar, según lo anotado y la etapa de la frambuesa.
const SEM98 = { sel: null };
const dm98 = f => fec(f).slice(0, 5);
const kg98 = n => (Math.round(n * 10) / 10).toLocaleString('es-CL', { maximumFractionDigits: 1 }) + ' kg';

// Semanas de la temporada, de la primera entrega hasta hoy. La primera no entra al promedio si partió a mitad de semana.
function semanas98() {
  const V = S.ventas.filter(v => enTemporada(v) && v.fecha <= HOY()), C = S.compras.filter(c => enTemporada(c) && c.fecha <= HOY()), F0 = [...V, ...C].map(x => x.fecha).sort()[0];
  if (!F0) return [];
  const act = lunes(HOY()), out = [];
  for (let k = lunes(F0); k <= act; k = masDias(k, 7)) {
    const fin = masDias(k, 6), en = x => x.fecha >= k && x.fecha <= fin, v = V.filter(en), c = C.filter(en);
    out.push({ k, fin, kg: suma(v, kgFacturados), cj: suma(v, x => num(x.cajas)), kgC: suma(c, kgNeto), cjC: suma(c, x => num(x.bandejas)), ent: v.length, act: k === act, parcial: k === lunes(F0) && diasEntre(k, F0) > 1 });
  }
  const llenas = out.filter(w => !w.act && !w.parcial);
  out.forEach(w => w.cuenta = llenas.length ? llenas.includes(w) : !w.act);
  return out;
}
// Las últimas semanas pesan más, porque la producción va cambiando
const peso98 = L => { const U = L.slice(-3); return U.length ? U.reduce((a, x, i) => a + x * (i + 1), 0) / (U.length * (U.length + 1) / 2) : 0; };

// ---- Etapa de la frambuesa remontante en Ñuble: primera cosecha dic-ene, segunda feb-abr. ----
// Desde que abre la flor hasta la fruta madura pasan unos 30 días: si anota la flor, la fecha se calcula con eso.
function etapa98() {
  const h = HOY(), y = Number(h.slice(0, 4)) + (Number(h.slice(5, 7)) >= 6 ? 1 : 0), fl = S.cfg.flor2 && S.cfg.flor2 >= `${y - 1}-12-01` && S.cfg.flor2 <= `${y}-04-30` ? S.cfg.flor2 : null;
  const ini = fl ? masDias(fl, 30) : `${y}-02-01`, junta = masDias(ini, -10), fuerte = masDias(ini, 14), baja = masDias(ini, 60), o = { fl, ini, junta, fuerte, y };
  if (h < `${y - 1}-11-01` || h > `${y}-05-15`) return { ...o, e: 'Fuera de temporada', r: .1, t: 'La primera cosecha parte entre fines de noviembre y diciembre.' };
  if (h >= baja) return { ...o, e: 'Final de temporada', r: .15, t: 'La producción va bajando hasta las primeras heladas. No juntes cajas de más.' };
  if (h >= fuerte) return { ...o, e: 'Segunda cosecha, lo más fuerte', r: .25, t: 'Es cuando más fruta suele salir. Revisa las cajas cada semana.' };
  if (h >= ini) return { ...o, e: 'Partiendo la segunda cosecha', r: .3, t: 'Los kilos suelen subir semana a semana. Ten cajas de reserva.' };
  if (h >= junta) return { ...o, e: 'Viene la segunda cosecha', r: .3, t: `Se espera para el ${dm98(ini)}. Es el momento de ir a buscar más cajas.` };
  const sig = `La segunda cosecha se espera desde el ${dm98(ini)}. Junta más cajas desde el ${dm98(junta)}.`;
  if (h > `${y}-01-10`) return { ...o, e: 'Pausa entre las dos cosechas', r: .15, t: 'Es normal que bajen los kilos. ' + sig };
  return { ...o, e: 'Primera cosecha', r: .2, t: 'Dura hasta más o menos mediados de enero y después baja. ' + sig };
}

// ---- Cajas para 7 días, por productor ----
// Cajas de Sebastián que tiene hoy cada productor. Aquí el color no importa: si entregó en azules, salen de las que se le dejaron.
// Si las contó allá, se parte de ese conteo. S.cfg.cont98: [{ id, pid, fecha, n, debia, antes:[ids] }]
const conteos98 = pid => (S.cfg.cont98 || []).filter(x => x.pid === pid);
// Si al contar ya estaba anotada la compra de ese día y sobraban justo esas cajas, es que contó también las que se iba a llevar: esas ya no las tiene.
const lleva98 = x => x.llevo ?? (() => { const n = suma(S.compras.filter(c => c.prodId === x.pid && c.fecha === x.fecha && (x.antes || []).includes(c.id) && de95(c) !== 'el'), c => num(c.bandejas)); return n && x.n - x.debia === n ? n : 0; })();
const neto98 = c => (de95(c) === 'el' ? 0 : num(c.bandejas) + num(c.bDevueltas)) - num(c.bDejadas);
function cuenta98(pid) {
  const con = conteos98(pid).slice(-1)[0], ya = new Set(con?.antes || []), vale = x => x.fecha <= HOY() && (!con || (x.fecha >= con.fecha && !ya.has(x.id)));
  const E = [...S.cajas.filter(m => m.quien === 'p:' + pid && !m.cierre && m.tipo !== 'Pallet' && vale(m)).map(m => ({ k: m.fecha, f: m.fecha, mas: m.mov === 'recibi' ? 0 : num(m.n), men: m.mov === 'recibi' ? num(m.n) : 0, vacias: m.mov === 'recibi', ref: `editCajaMov('${m.id}')` })),
    ...S.compras.filter(c => c.prodId === pid && vale(c)).map(c => { const el = de95(c) === 'el'; return { k: c.fecha + String(num(c.folio)).padStart(8, '0'), f: c.fecha, el, fruta: num(c.bandejas), dev: num(c.bDevueltas), men: el ? 0 : num(c.bandejas) + num(c.bDevueltas), mas: num(c.bDejadas), ref: `editCompra('${c.id}')` }; })].sort((a, b) => a.k.localeCompare(b.k));
  let n = con ? Math.max(0, num(con.n) - lleva98(con)) : 0;
  // Una compra anotada antes del conteo y corregida después: solo cuenta la diferencia
  if (con?.netos) S.compras.forEach(c => { if (c.id in con.netos) n = Math.max(0, n - (neto98(c) - con.netos[c.id])); });
  E.forEach(e => { e.extra = Math.max(0, e.men - n); n = Math.max(0, n - e.men) + e.mas; e.queda = n; });
  return { n, con, E };
}
const tiene98 = pid => cuenta98(pid).n;
const suyas98 = pid => Math.max(0, tiene98(pid) - saldoCajas('p:' + pid));   // las del productor que hay que devolverle
const conProd98 = () => S.productores.map(p => ({ p, n: tiene98(p.id), ult: S.compras.filter(c => c.prodId === p.id).map(c => c.fecha).sort().pop() })).filter(x => x.n || x.ult).sort((a, b) => b.n - a.n);
// Cajas con fruta que ya retiró y todavía no lleva a la planta
const conFruta98 = pid => suma(S.compras.filter(c => (!pid || c.prodId === pid) && c.fecha <= HOY() && enTemporada(c) && kgQueda(c) > .05), c => num(c.bandejas));
// Lo que necesita este productor, con su última entrega comparada con lo normal
function aviso98(pid) {
  const x = plan98().P.find(y => y.p.id === pid); if (!x) return '';
  const R = x.R, d = R.vez && R.fult >= lunes(HOY()) ? R.ult / R.vez : 0;
  return `<div class="card av98"><b>${x.dejar ? `Déjale ${cj98(x.dejar)} más` : 'Le alcanzan las cajas'}</b><p>Para la semana le sirven ${x.meta} y tiene ${x.hay}.</p>${d ? `<p>Su última entrega fue en ${cj98(R.ult)}. Antes traía ${cj98(R.vez)} por vez${d > 1.15 ? ', así que viene subiendo' : d < .85 ? ', así que viene bajando' : ''}.</p>` : ''}</div>`;
}
function hojaProd98(pid) {
  const { n, con, E } = cuenta98(pid), cf = conFruta98(pid), H = conteos98(pid).slice().reverse(), c = x => cj98(x);
  hoja(`<h3>Cajas que tiene ${esc(prod(pid).nombre.trim())}</h3><div class="card n98"><b>${n}</b><span>${n === 1 ? 'caja tuya' : 'cajas tuyas'} según lo anotado${conteos98(pid).length ? '' : suyas98(pid) ? `. Tú le debes ${suyas98(pid)} suyas` : ''}</span></div>${cf ? `<p class="sub">Aparte, tienes ${cj98(cf)} con fruta de ${esc(prod(pid).nombre.trim().split(' ')[0])}, por entregar a la planta.</p>` : ''}${aviso98(pid)}
  <label for="ct98">¿Cuántas contaste allá?</label><div class="ct98"><input id="ct98" inputmode="numeric" placeholder="${n}" oninput="dif98(${n})"><button class="btn p" onclick="guardarCont98('${pid}')">Guardar</button></div><p class="sub" id="df98" role="status">Cuéntalas tú cuando pases, con vacías y llenas, antes de cargar. La app te dice si faltan.</p>
  ${H.length ? `<h2>Conteos</h2>${H.map((x, i) => { const ll = lleva98(x), d = x.n - ll - x.debia; return `<div class="ln98"><span>${fec(x.fecha)}<small>Contaste ${x.n}${ll ? ` y te llevaste ${ll}` : ''}, debía tener ${x.debia}</small></span><b class="${d < 0 ? 'mal' : ''}">${d < 0 ? 'Faltaron ' + -d : d > 0 ? 'Sobraron ' + d : 'Calzó'}</b>${i ? '' : `<button class="btn s" onclick="borrarCont98('${x.id}')">Borrar</button>`}</div>`; }).join('')}` : ''}
  <details class="mo95"><summary>Ver de dónde sale el número</summary>${E.slice().reverse().map(e => `<button type="button" class="p98" onclick="${e.ref}"><span><b>${fec(e.f)}</b><small>${[e.fruta ? `Entregó fruta en ${c(e.fruta)} ${e.el ? 'suyas' : 'tuyas'}` : '', e.dev ? `Te devolvió ${e.dev} vacías` : e.vacias ? `Te devolvió ${e.men} vacías` : '', e.mas ? `Le dejaste ${e.mas}` : '', e.extra ? `Usó ${e.extra} más de las que tenías anotadas` : ''].filter(Boolean).join('. ')}.</small></span><em>Quedó con ${e.queda}</em></button>`).join('')}
  ${con ? `<div class="ln98"><span>${fec(con.fecha)}<small>Conteo</small></span><b>Quedó con ${Math.max(0, con.n - lleva98(con))}</b></div>` : ''}${!E.length && !con ? '<p class="empty">Todavía no le has dejado cajas.</p>' : ''}</details>
  <button class="btn" onclick="dejar98('${pid}',0)">Dejarle cajas</button><button class="btn" onclick="cerrar()">Cerrar</button>`);
}
function dif98(n) { const i = $('#ct98'), v = i.value.trim(), d = num(v) - n, o = $('#df98'); o.className = 'sub' + (v && d < 0 ? ' mal98' : ''); o.textContent = !v ? 'Cuéntalas tú cuando pases, con vacías y llenas, antes de cargar. La app te dice si faltan.' : d < 0 ? `Faltan ${-d}. Pregúntale antes de guardar.` : d > 0 ? `Hay ${d} más de las anotadas. Revisa si faltó anotar una entrega.` : 'Calza justo.'; }
function guardarCont98(pid) {
  const v = $('#ct98').value.trim(); if (!/^\d+$/.test(v)) return toast('Escribe cuántas contaste');
  const debia = tiene98(pid), n = Number(v), hoy = S.compras.filter(c => c.prodId === pid && c.fecha === HOY()), car = suma(hoy.filter(c => de95(c) !== 'el'), c => num(c.bandejas));
  const llevo = car && confirm(`Hoy ya le compraste fruta en ${cj98(car)}. ¿Contaste también esas? Aceptar: sí, las conté y me las llevo. Cancelar: no, conté solo las que se quedan con él.`) ? Math.min(car, n) : 0, d = n - llevo - debia;
  (S.cfg.cont98 ||= []).push({ id: id(), pid, fecha: HOY(), n, debia, llevo, netos: Object.fromEntries(S.compras.filter(c => c.prodId === pid).map(c => [c.id, neto98(c)])), antes: [...S.compras.filter(c => c.prodId === pid), ...S.cajas.filter(m => m.quien === 'p:' + pid)].map(x => x.id) });
  anotar('Conté cajas donde un productor', `${prod(pid).nombre}: ${n}, debía tener ${debia}`); guardar(); render(); hojaProd98(pid); toast(d < 0 ? `Quedó anotado que faltan ${-d}` : 'Conteo guardado');
}
function borrarCont98(cid) {
  const x = (S.cfg.cont98 || []).find(y => y.id === cid); if (!x || !confirm('¿Borrar este conteo? El número vuelve a salir de lo anotado.')) return;
  S.cfg.cont98 = S.cfg.cont98.filter(y => y.id !== cid); anotar('Borró un conteo de cajas', prod(x.pid).nombre); guardar(); render(); hojaProd98(x.pid);
}
// Cuánto necesita por semana, con todo lo que ha entregado hasta hoy: cada compra nueva mueve el promedio
function ritmo98(C, N, W) {
  const prom = peso98(N), act = lunes(HOY()), dias = L => new Set(L.map(c => c.fecha)).size, cj = L => suma(L, c => num(c.bandejas));
  const A = C.filter(c => c.fecha >= act), par = W.filter(w => w.parcial).map(w => w.k), P = C.filter(c => c.fecha < act && c.fecha >= masDias(act, -21) && !par.includes(lunes(c.fecha))), ka = dias(A), kp = dias(P), vez = kp ? cj(P) / kp : 0, ult = C.filter(c => c.fecha === C.map(x => x.fecha).sort().pop());
  const o = { prom, vez, ult: cj(ult), fult: ult[0]?.fecha, est: prom };
  if (!ka || !kp) return o;
  const sem = new Set(P.map(c => lunes(c.fecha))).size, veces = Math.max(ka, kp / sem);   // entregas por semana
  return { ...o, est: Math.max(cj(A), veces * (vez + cj(A) / ka) / 2) };
}
function plan98() {
  const W = semanas98(), E = etapa98(), act = lunes(HOY()), ult = W.filter(w => w.cuenta).slice(-2), sube = ult.length === 2 && ult[0].kg > 0 && ult[1].kg > ult[0].kg * 1.2, r = Math.max(E.r, sube ? .3 : 0);
  const P = S.productores.map(p => {
    const C = S.compras.filter(c => c.prodId === p.id && enTemporada(c) && c.fecha <= HOY()), fs = C.map(c => c.fecha).sort(); if (!fs.length || diasEntre(fs[fs.length - 1], HOY()) > 14) return null;
    const s0 = lunes(fs[0]), T = W.filter(w => w.k >= s0).map(w => ({ w, n: suma(C.filter(c => c.fecha >= w.k && c.fecha <= w.fin), c => num(c.bandejas)) }));
    let L = T.filter(x => !x.w.act && !x.w.parcial); if (!L.length) L = T.slice(-1);
    const N = L.map(x => x.n), u = N[N.length - 1], v = N[N.length - 2], R = ritmo98(C, N, W), tend = R.est > R.prom * 1.15 || (v > 0 && u > v * 1.2) ? 1 : R.est < R.prom * .8 || (v > 0 && u < v * .8) ? -1 : 0;
    const prom = R.est, meta = Math.ceil(prom * (1 + (v > 0 && u > v * 1.2 ? Math.max(r, .35) : r))), hay = tiene98(p.id);
    return { p, tend, R, prom: Math.round(prom), meta, hay, dejar: Math.max(0, meta - hay) };
  }).filter(Boolean).sort((a, b) => b.meta - a.meta);
  const s = stockCajas(), casa = s.n === null ? null : Math.max(0, s.n), meta = suma(P, x => x.meta), dejar = suma(P, x => x.dejar);
  return { P, E, r, sube, casa, meta, dejar, con: suma(P, x => Math.min(x.hay, x.meta)), falta: casa === null ? null : Math.max(0, dejar - casa), sobra: casa === null ? 0 : Math.max(0, casa - dejar), W };
}

// ---- Gráfico: una serie por gráfico, porque kilos y cajas no comparten escala ----
function barras98(W, k, tit, uni, cls) {
  const L = W.slice(-10), max = Math.max(...L.map(w => w[k]), 1), H = 112, prom = W.filter(w => w.cuenta), av = prom.length ? suma(prom, w => w[k]) / prom.length : 0, top = L.reduce((a, w) => w[k] > a[k] ? w : a, L[0]);
  return `<div class="g98 ${cls}"><div class="g98-t"><b>${tit}</b><span>${av ? `Promedio ${uni(av)}` : ''}</span></div>
   <div class="g98-p">${av ? `<i class="g98-a" style="bottom:${Math.round(av / max * H)}px"></i>` : ''}${L.map(w => { const on = w.k === SEM98.sel; return `<button type="button" class="${on ? 'on' : ''} ${w.act ? 'act' : ''}" onclick="SEM98.sel='${w.k}';render()" aria-label="Semana del ${dm98(w.k)}: ${uni(w[k])}"><em>${on || w === top || w === L[L.length - 1] ? uni(w[k]).replace(/ .*/, '') : ''}</em><i style="height:${w[k] ? Math.max(3, Math.round(w[k] / max * H)) : 0}px"></i></button>`; }).join('')}</div>
   <div class="g98-x">${L.map(w => `<span class="${w.k === SEM98.sel ? 'on' : ''}">${dm98(w.k)}</span>`).join('')}</div></div>`;
}
const cj98 = n => { const x = Math.round(n); return x + (x === 1 ? ' caja' : ' cajas'); };

const MES98 = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const largo98 = f => `${Number(f.slice(8, 10))} de ${MES98[Number(f.slice(5, 7)) - 1]}`;
const rango98 = w => w.k.slice(5, 7) === w.fin.slice(5, 7) ? `${Number(w.k.slice(8, 10))} al ${largo98(w.fin)}` : `${largo98(w.k)} al ${largo98(w.fin)}`;
const nom98 = (W, w) => w.act ? 'Esta semana' : W[W.length - 2] === w ? 'La semana pasada' : 'Semana elegida';
// La respuesta, como la diría un asesor: qué hacer y por qué, en una línea
function consejo98(D) {
  const por = D.sube ? 'Tus kilos vienen subiendo.' : D.E.e === 'Viene la segunda cosecha' ? 'Viene la segunda cosecha.' : D.E.e === 'Partiendo la segunda cosecha' ? 'Está partiendo la segunda cosecha.' : D.E.e === 'Pausa entre las dos cosechas' ? 'Está bajando la fruta, no juntes de más.' : '';
  if (!D.P.length) return { t: 'Sin entregas recientes', d: 'Cuando te entreguen fruta, te digo cuántas cajas necesitas.' };
  if (D.casa === null) return { t: `Necesitas ${cj98(D.dejar)}`, d: 'Cuenta las de tu casa y te digo cuántas ir a buscar.', b: 1 };
  if (D.falta) return { t: `Anda a buscar ${cj98(D.falta)}`, d: `${por} Tienes ${D.casa} y necesitas repartir ${D.dejar}.`.trim(), mal: 1 };
  return { t: 'Te alcanzan las cajas', d: `${por} Repartes ${D.dejar} y te quedan ${D.sobra} en la casa.`.trim() };
}
const tiles98 = w => `<div class="tl98"><span><b>${kg98(w.kgC).replace(' kg', '')}</b><small>kilos compraste</small></span><span><b>${kg98(w.kg).replace(' kg', '')}</b><small>kilos vendiste</small></span><span><b>${Math.round(w.cj || w.cjC)}</b><small>cajas usaste</small></span></div>`;

V.m_semanas = () => {
  const D = plan98(), W = D.W, E = D.E;
  if (!W.length) return head('Tu semana', 'Kilos y cajas.') + `<main>${volver}<p class="empty">Cuando anotes tu primera venta, aquí vas a ver tus kilos y cajas de cada semana.</p></main>`;
  if (!W.some(w => w.k === SEM98.sel)) SEM98.sel = (W[W.length - 2] || W[W.length - 1]).k;
  const i = W.findIndex(w => w.k === SEM98.sel), w = W[i], A = consejo98(D), max = Math.max(...D.P.map(x => Math.max(x.meta, x.hay)), 1), luego = HOY() < E.junta;
  return head('Tu semana', 'Kilos y cajas.') + `<main>${volver}
  <section class="as98 ${A.mal ? 'mal' : ''}"><b>${A.t}</b><p>${A.d}</p>${A.b ? '<button class="btn" onclick="hojaStock()">Contar las cajas de mi casa</button>' : ''}</section>
  <div class="card c84"><div class="nv98"><button type="button" aria-label="Semana anterior" ${i ? '' : 'disabled'} onclick="SEM98.sel='${W[i - 1]?.k}';render()">‹</button><span><b>${nom98(W, w)}</b><small>${rango98(w)}</small></span><button type="button" aria-label="Semana siguiente" ${W[i + 1] ? '' : 'disabled'} onclick="SEM98.sel='${W[i + 1]?.k}';render()">›</button></div>
   ${tiles98(w)}${barras98(W, 'kg', 'Kilos vendidos', kg98, 'kg')}${barras98(W, 'cj', 'Cajas usadas', cj98, 'cj')}</div>
  ${D.P.length ? `<div class="card c84"><b class="t98">Cajas para dejar esta semana</b>
   ${D.P.map(x => `<button type="button" class="q98" onclick="dejar98('${x.p.id}',${x.dejar})"><span class="q98-n"><b>${esc(x.p.nombre.trim())}</b>${x.tend > 0 ? '<small class="up">Va subiendo</small>' : x.tend < 0 ? '<small>Va bajando</small>' : ''}</span><span class="q98-b"><i style="width:${Math.min(x.hay, x.meta) / max * 100}%"></i><i class="f" style="width:${x.dejar / max * 100}%"></i></span><em class="${x.dejar ? '' : 'ok'}">${x.dejar ? '+' + x.dejar : 'Listo'}</em></button>`).join('')}
   <div class="lg98"><span><i></i>Ya tiene</span><span><i class="f"></i>Déjale</span></div></div>` : ''}
  <button type="button" class="card fl98" onclick="hojaFlor98()"><span><small>${luego ? 'Junta más cajas desde el' : 'Ahora'}</small><b>${luego ? largo98(E.junta) : E.e}</b><small>${luego ? 'Ahí viene la segunda cosecha.' : E.t}</small></span><em>${E.fl ? 'Cambiar flor' : 'Ya vi la flor'}</em></button></main>`;
};
function dejar98(pid, n) {
  if (document.body.classList.contains('ro88')) return;
  dejarCajas(pid);
  const s = stockCajas(); if (!n || $('#hint98')) return;
  $('#dcSug')?.insertAdjacentHTML('afterend', `<div class="calc" id="hint98">Para la semana le sirven ${n} más${s.n !== null && s.n < n ? `, y en la casa tienes ${Math.max(0, s.n)}` : ''}.</div>`);
}
function hojaFlor98() {
  hoja(`<h3>Segunda flor</h3><p class="sub">Anota el día en que viste las primeras flores nuevas en los retoños, donde la mayoría de tus productores.</p>
  <label>Fecha</label><input type="date" id="fl98" value="${etapa98().fl || HOY()}" max="${HOY()}">
  <button class="btn p" onclick="guardarFlor98()">Guardar</button>${S.cfg.flor2 ? '<button class="btn" onclick="guardarFlor98(true)">Borrar la fecha</button>' : ''}<button class="btn" onclick="cerrar()">Cancelar</button>`);
}
function guardarFlor98(no) {
  const v = no ? '' : $('#fl98').value;
  if (!no && !v) return toast('Elige la fecha');
  if (v > HOY()) return toast('Esa fecha todavía no llega');
  S.cfg.flor2 = v;
  if (v && etapa98().fl !== v) { S.cfg.flor2 = ''; return toast('La segunda flor sale entre diciembre y abril'); }
  anotar(v ? 'Segunda flor' : 'Borró la segunda flor', v ? fec(v) : ''); guardar(); cerrar(); render(); toast(v ? `Fruta esperada desde el ${dm98(etapa98().ini)}` : 'Fecha borrada');
}

// En la compra y en el comprobante, el mismo número de cajas que en Inicio
function trasCompra98(c) {
  const i = S.compras.findIndex(x => x.id === c.id), b = S.compras; S.compras = i < 0 ? [...b, c] : b.map(x => x.id === c.id ? c : x);
  try { return tiene98(c.prodId); } finally { S.compras = b; }
}
const _cc98 = calcC;
calcC = function () {
  const r = _cc98.apply(this, arguments), el = $('#calcC'); if (!el || !F || !F.prodId) return r;
  const n = trasCompra98(F);
  el.innerHTML = el.innerHTML.replace(/<b>Cajas después de esta compra:<\/b><br>[\s\S]*$/, '') + `<b>Cajas después de esta compra:</b><br>${esc(prod(F.prodId).nombre.trim())} queda con <b>${n}</b> ${n === 1 ? 'caja tuya' : 'cajas tuyas'}`;
  return r;
};
const _com98 = comprobanteCompra;
comprobanteCompra = function (c) { return _com98.apply(this, arguments).replace(/^Saldo de cajas: .*$/m, `Cajas mías que tiene: ${tiene98(c.prodId)}${suyas98(c.prodId) ? `. Cajas suyas que le debo: ${suyas98(c.prodId)}` : ''}`); };

// ---- Inicio: una línea bajo las cajas ----
const _ai98 = armarInicio;
armarInicio = function () {
  _ai98.apply(this, arguments);
  const main = document.querySelector('#app main'), c = main?.querySelector('.cj93:not(.pg97)'); if (!c || main.querySelector('.sm98')) return;
  const D = plan98(), w = D.W[D.W.length - 1]; if (!w) return;
  const A = consejo98(D), cf = conFruta98(), pas = D.W[D.W.length - 2], L = conProd98(), tot = suma(L, x => x.n);
  c.insertAdjacentHTML('afterend', `${L.length ? `<section class="cj93 pr98"><span class="cj93-h"><b>Cajas tuyas con los productores</b><span>${tot}</span></span><div class="pg98">${L.map(x => `<button type="button" onclick="hojaProd98('${x.p.id}')"><span>${esc(x.p.nombre.trim())}</span><b>${x.n}</b></button>`).join('')}</div>${cf ? `<div class="cf98"><span>Con fruta, por entregar a la planta</span><b>${cf}</b></div>` : ''}</section>` : ''}
  <section class="cj93 sm98"><b class="ac98 ${A.mal ? 'mal' : ''}">${A.t}</b>
   <table class="tb98"><tr><td></td><th>Kilos vendidos</th><th>Cajas</th></tr>${pas ? `<tr><th>Semana pasada</th><td>${kg98(pas.kg).replace(' kg', '')}</td><td>${Math.round(pas.cj)}</td></tr>` : ''}<tr><th>Esta semana</th><td>${kg98(w.kg).replace(' kg', '')}</td><td>${Math.round(w.cj)}</td></tr></table>
   <button type="button" class="btn p" onclick="SEM98.sel=null;ir('mas/semanas')">Ver gráfico y qué dejar a cada uno</button></section>`);
};
const _mas98 = V.mas;
V.mas = a => a ? _mas98(a) : _mas98(a).replace('<main>', () => `<main><div class="item" onclick="ir('mas/semanas')"><div><div class="t">Kilos y cajas por semana</div><div class="d">Lo que vendiste, cuántas cajas buscar y cuántas dejar.</div></div><div class="m">›</div></div>`);

document.head.insertAdjacentHTML('beforeend', `<style>
.g98{--b98:var(--ac)}.g98.cj{--b98:#2459bd;margin-top:22px}:root.oscuro .g98.cj{--b98:#3f7be0}
.g98-t{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.g98-t b,.t98{font-size:17px}.g98-t span{font-size:14px;color:var(--tx2)}
.g98-p{position:relative;display:flex;align-items:flex-end;gap:2px;height:140px;border-bottom:1px solid var(--line)}
.g98-p button{flex:1;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px;background:none;border:0;padding:0;font:inherit;cursor:pointer}
.g98-p button>i{display:block;width:min(24px,72%);border-radius:4px 4px 0 0;background:var(--b98);opacity:.5}.g98-p button.on>i{opacity:1}
.g98-p em{font-style:normal;font-size:13px;font-weight:600;color:var(--tx);white-space:nowrap}
.g98-a{position:absolute;left:0;right:0;border-top:1px dashed var(--tx2);opacity:.7;pointer-events:none}
.g98-x{display:flex;gap:2px;margin-top:6px}.g98-x span{flex:1;min-width:0;text-align:center;font-size:12px;color:var(--tx2);white-space:nowrap}.g98-x .on{color:var(--tx);font-weight:700}
.d98{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:20px 0 4px}.t98{display:block;margin-bottom:4px}.e98{margin:4px 0 8px;font-size:16px;line-height:1.45}
.p98{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:10px 0;background:none;border:0;border-top:1px solid var(--line);font:inherit;color:var(--tx);text-align:left;cursor:pointer}
.p98 span{flex:1;min-width:0}.p98 b{display:block;font-size:16px;font-weight:600}.p98 small{display:block;font-size:14px;color:var(--tx2)}.p98 em{font-style:normal;font-weight:700;font-size:16px;white-space:nowrap}.p98 em.ok{color:var(--ok);font-weight:600;font-size:14px}
.cf98{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-top:12px;font-size:15px;color:var(--tx2)}.cf98 b{font-size:18px;color:var(--tx)}.av98 b{font-size:20px}.av98 p{margin:4px 0 0;font-size:15px;color:var(--tx2)}:root.nuevo .btn.wa{color:var(--tx);text-decoration:none}.mo95{margin:14px 0}.mo95>summary{display:flex;align-items:center;min-height:44px;font-size:15px;font-weight:600;color:var(--tx2);cursor:pointer;list-style:none}.mo95>summary::-webkit-details-marker{display:none}.mo95>summary::after{content:'';width:7px;height:7px;margin:-3px 0 0 10px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}.mo95[open]>summary::after{transform:rotate(225deg);margin-top:4px}
.pr98,.sm98{cursor:default}.pr98 .cj93-h>span{font-size:22px;font-weight:700;color:var(--tx)}
.pg98{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.pg98 button{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;min-height:48px;padding:8px 12px;border:0;border-radius:14px;background:var(--card2);font:inherit;color:var(--tx);text-align:left;cursor:pointer}
.pg98 span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px}.pg98 b{font-size:20px;font-weight:700}
.s98{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}.s98 b{display:block;font-size:26px;font-weight:700;letter-spacing:-.02em}.s98 small{font-size:14px;color:var(--tx2)}.sm98 .btn{margin:12px 0 0}
.n98{display:flex;align-items:baseline;gap:10px}.n98 b{font-size:40px;line-height:1;letter-spacing:-.02em}.n98 span{color:var(--tx2)}
.ct98{display:flex;gap:10px}.ct98 input{flex:1;min-width:0;margin:0}.ct98 .btn{width:auto;margin:0;padding:0 22px}.mal98,.ln98 .mal{color:var(--bad)!important}
.ln98{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--line)}.ln98 span{flex:1}.ln98 small{display:block;color:var(--tx2);font-size:14px}.ln98 .btn{width:auto;margin:0;padding:0 14px}
.as98{background:#1f7a42;color:#fff;border-radius:22px;padding:22px 20px;margin:0 0 12px}.as98.mal{background:#C2185B}
.as98>b{display:block;font-size:30px;line-height:1.12;font-weight:700;letter-spacing:-.03em}.as98 p{margin:8px 0 0;font-size:17px;line-height:1.4}.as98 .btn{margin:16px 0 0;background:#fff;color:#1C1C1E}
.nv98{display:flex;align-items:center;gap:8px}.nv98 span{flex:1;text-align:center}.nv98 b{display:block;font-size:20px}.nv98 small{color:var(--tx2);font-size:15px}
.nv98 button{width:44px;height:44px;border:0;border-radius:50%;background:var(--card2);color:var(--tx);font-size:24px;line-height:1;cursor:pointer}.nv98 button:disabled{opacity:.3}
.tl98{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:16px 0 26px;text-align:center}.tl98 b{display:block;font-size:30px;font-weight:700;letter-spacing:-.03em;line-height:1.1}.tl98 small{font-size:13px;color:var(--tx2)}
.q98{display:grid;grid-template-columns:1fr auto;align-items:center;gap:6px 14px;width:100%;padding:12px 0;background:none;border:0;border-top:1px solid var(--line);font:inherit;color:var(--tx);text-align:left;cursor:pointer}
.q98-n{display:flex;align-items:baseline;gap:8px;min-width:0}.q98-n b{font-size:17px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.q98-n small{font-size:14px;color:var(--tx2);white-space:nowrap}.q98-n .up{color:var(--ok);font-weight:600}
.q98 em{grid-column:2;grid-row:1/3;font-style:normal;font-size:28px;font-weight:700;letter-spacing:-.02em}.q98 em.ok{font-size:17px;color:var(--ok)}
.q98-b{display:flex;gap:2px;height:10px}.q98-b i{border-radius:4px;background:var(--tx2);opacity:.55}.q98-b i.f,.lg98 i.f{background:var(--ac);opacity:1}
.lg98{display:flex;gap:18px;padding-top:12px;border-top:1px solid var(--line);font-size:14px;color:var(--tx2)}.lg98 i{display:inline-block;width:12px;height:12px;border-radius:4px;background:var(--tx2);opacity:.55;margin-right:6px;vertical-align:-1px}
.fl98{display:flex;align-items:center;gap:12px;width:100%;border:0;font:inherit;color:var(--tx);text-align:left;cursor:pointer}.fl98 span{flex:1}.fl98 b{display:block;font-size:22px;letter-spacing:-.02em}.fl98 small{display:block;font-size:15px;color:var(--tx2)}.fl98 em{font-style:normal;font-weight:600;color:var(--ac);white-space:nowrap}
.ac98{display:block;font-size:24px;letter-spacing:-.02em;color:var(--ok)}.ac98.mal{color:var(--bad)}
.sm98 .tb98 td,.sm98 .tb98 th{border:0;padding-left:14px}.sm98 .tb98 tr>:first-child{padding-left:0}
.tb98{width:100%;border-collapse:collapse;margin-top:8px}.tb98 th{font-weight:500;font-size:14px;color:var(--tx2);text-align:right;padding:4px 0}.tb98 th:first-child{text-align:left;font-size:16px;color:var(--tx)}.tb98 td{text-align:right;font-size:22px;font-weight:700;padding:4px 0}
</style>`);
render();
