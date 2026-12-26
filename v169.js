'use strict';
// v169: cajas para una o varias personas a la vez, con los nombres como se escuchan ("Lomán" es Luman). La cuenta parte de cuántas
// cajas junta cada uno por día, porque dos cajas con un día de espera no es lo mismo que dos cajas con seis.

// ---------- Nombres ----------
function cerca169(a, b) {   // una letra de diferencia, sin contar la primera
  if (a === b) return true; if (a[0] !== b[0] || Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++; const x = a.slice(i), y = b.slice(i); return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1);
}
const nom169 = p => llano101(p.nombre).split(' ').filter(x => x.length > 2);
function prods169(t) {   // todos los que se nombran; "los Peña" son los dos
  const W = t.split(' ').map(w => w === 'penas' ? 'pena' : w), N = S.productores.map(nom169), todos = new Set(N.flat());
  const C = S.productores.map((p, k) => ({ p, m: N[k].filter(n => W.some(w => w === n || !todos.has(w) && cerca169(w, n))) })).filter(x => x.m.length);
  return C.filter(x => !C.some(y => y !== x && y.m.length > x.m.length && x.m.every(n => y.m.includes(n)))).map(x => ({ p: x.p, i: W.findIndex(w => x.m.some(n => w === n || cerca169(w, n))) })).sort((a, b) => a.i - b.i).map(x => x.p);
}
prod101 = (_p => function (q) { const p = _p.apply(this, arguments); if (p) return p; const L = prods169(String(q)); return L.length === 1 ? L[0] : null; })(prod101);

// ---------- Cuánto junta por día y qué necesita ----------
let CADA169 = 0;   // cada cuántos días sacan, si lo dijo en la pregunta
function tasa169(D) {   // cajas por día entre una entrega y la siguiente; las últimas pesan más
  const G = D.slice(1).map((x, i) => x.n / Math.max(1, diasEntre(D[i].f, x.f))).slice(-4); if (!G.length) return D[0].n / 2;
  return G.reduce((a, x, k) => a + x * (k + 1), 0) / (G.length * (G.length + 1) / 2);
}
function retiros169(l) {   // día por medio desde el lunes; si ese día no atienden, se corre al siguiente
  const c = CADA169 || 2, K = c === 7 ? [2] : c === 9 ? [0, 3] : [0, 1, 2, 3, 4, 5].filter(k => k % c === 0 && (c > 1 || k < 6) && !(c === 2 && k > 4));
  const no = f => C_IRR.includes(f.slice(5)) || new Date(f + 'T12:00').getDay() === 0;
  const cor = [], V = [...new Set(K.map(k => { let f = masDias(l, k); if (no(f)) { cor.push(f); f = !no(masDias(f, 1)) ? masDias(f, 1) : masDias(f, -1); } return f; }))].sort(); V.cor = cor; return V;
}
function necesita169(ts, r, desde, V) {   // la fruta que se junta hasta el último retiro, más una reserva de una parte de una entrega normal
  let a = desde; const vis = V.map(f => { const n = ts * Math.max(0, Math.min(6, diasEntre(a, f))); a = f; return { f, n }; }); return { vis, meta: Math.max(1, Math.ceil(suma(vis, x => x.n) + ts * 2 * r - .05)) };
}
ritmo110 = (_r => function (pid, nueva, prox) {
  const R = _r.apply(this, arguments); if (!R) return R; const h = HOY(), u = R.D[R.D.length - 1].f, l = lunes(h), A = retiros169(l), esta = A.filter(f => f > h || f === h && u < h && new Date().getHours() < 18), sig = prox || !esta.length, B = retiros169(masDias(l, 7)), V = sig ? [...esta, ...B] : esta; V.cor = sig ? B.cor : A.cor;
  const ts = tasa169(R.D), N = necesita169(ts, R.reserva, u, V); return { ...R, tasa: ts, V, vis: N.vis, prox169: sig, quedan: V.length, meta: N.meta };   // para la otra semana cuenta también lo que falta de esta, porque esas cajas salen de las que ya tienen
})(ritmo110);
semana165 = (_s => function () {
  const W = _s.apply(this, arguments); if (W.prox) W.antes = '';
  W.P.forEach(x => { x.sale = 0; x.vis = x.R.vis; x.n = x.R.V.length; x.vez = Math.max(1, Math.round(x.R.tasa * 2)); x.meta = x.R.meta; if (W.prox) { x.hay = x.hoy; x.dejar = Math.max(0, x.meta - x.hay); } });
  W.P.sort((a, b) => b.dejar - a.dejar || b.meta - a.meta); W.tot = suma(W.P, x => x.dejar); W.meta = suma(W.P, x => x.meta); W.hay = suma(W.P, x => Math.min(x.hay, x.meta)); W.falta = W.casa === null ? null : Math.max(0, W.tot - W.casa); return W;
})(semana165);

// ---------- La respuesta ----------
const cada169 = t => { const m = /\bcada (dos|tres|cuatro|2|3|4) dias\b/.exec(t); return m ? { dos: 2, tres: 3, cuatro: 4 }[m[1]] || +m[1] : /\b(dia por medio|dia si (y )?(un )?dia no|un dia si|dejando un dia)\b/.test(t) ? 2 : /\b(todos los dias|cada dia|a diario|diariamente)\b/.test(t) ? 1 : /\b(una|1) (sola )?vez\b/.test(t) ? 7 : /\b(dos|2) veces\b/.test(t) ? 9 : 0; };
function cajas169(P, otra) {
  const W = semana165(otra), X = P.map(p => W.P.find(x => x.p.id === p.id)).filter(Boolean), F = P.filter(p => !X.some(x => x.p.id === p.id)).map(p => ({ p, r: cajas165(p.id, otra) })).filter(x => x.r); if (!X.length) return F[0]?.r || null;
  const V = X[0].R.V, tot = suma(X, x => x.dejar), con = X.filter(x => x.dejar), sin = X.filter(x => !x.dejar), uno = X.length === 1, d1 = diasEntre(X.map(x => x.R.D[x.R.D.length - 1].f).sort().pop(), V[0]), dn = V.map(f => tNom(f).replace(/ \d+.*$/, '')), cor = V.cor || [];
  const cta = x => `${x.dejar} a ${x.corto}`, dice = con.length ? `Llévale ${y165(con.map(cta))}.${con.length > 1 ? ` Son ${cj165(tot)}, y con eso les alcanza para ${W.t}.` : ` Con eso le alcanza para ${W.t}.`}${sin.length ? ` A ${y165(sin.map(x => x.corto))} no le lleves, que con las que tiene le alcanza.` : ''}` : `No ${uno ? 'le' : 'les'} lleves más. Con las que ${uno ? 'tiene' : 'tienen'} ${uno ? 'le' : 'les'} alcanza para ${W.t}.`;
  const baja = X.filter(x => x.R.D.length > 2 && x.R.D[x.R.D.length - 1].n < x.R.usual * .6 && x.R.tasa < 1), largo = diasEntre(V[0], V[V.length - 1]) > 6, por = `${largo ? `Cuento lo que falta de esta semana y día por medio hasta el ${tNom(V[V.length - 1])}` : `Cuento con que saquen ${dn.length > 1 ? `el ${y165(dn)}` : `el ${dn[0]}`}${cor.length ? `, porque el ${tNom(cor[0])} es feriado y no atienden` : ''}`}.${d1 > 3 ? ` El primer retiro viene más cargado, porque van a ser ${d1} días sin sacar.` : ''}${baja.length ? ` ${y165(baja.map(x => x.corto))} viene bajando.` : ''}`;
  const casa = W.casa === null ? '' : W.casa >= tot ? `En tu casa quedan ${W.casa}, así que alcanza.` : `En tu casa quedan ${W.casa}, así que te faltan ${tot - W.casa}.`, fuera = F.map(x => x.r.T[0][1]).join(' '), m = Math.max(...X.map(x => x.dejar), 1);
  const nota = [por, tot ? casa : '', fuera].filter(Boolean).join(' '), quien = uno ? P[0].nombre.trim() : y165(X.map(x => x.corto));
  return { dir: 1, k154: 'raul', solo: 1, t: `Cajas para ${quien}, ${W.t}`, n: tot ? cj165(tot) : 'No lleves más', L: uno ? [['Junta por día', X[0].R.tasa.toLocaleString('es-CL', { maximumFractionDigits: 1 })], ['Necesita', cj165(X[0].meta)], ['Ya tiene tuyas', cj165(X[0].hay)]] : X.map(x => [x.corto, x.dejar]), nota, T: [['raul', dice], ['gabriel', [por, fuera].filter(Boolean).join(' ')]], voz: `NÚMERO QUE PIDE: ${dice} ${por}${fuera ? ' ' + fuera : ''}`,
    h165: `<div data-ojo><strong>${tot ? `Lleva ${cj165(tot)}` : 'Les alcanza con las que tienen'}</strong></div><div>${X.map(x => fila165(esc(x.corto), `Necesita ${x.meta}, ${'tiene'} ${x.hay}`, x.dejar, m, x.dejar)).join('')}</div>${X.map(x => `<h4>${uno ? 'Cajas que puede llenar' : `Cajas que puede llenar ${esc(x.corto)}`}</h4>${cols164(x.vis.map(v => [tNom(v.f).slice(0, 3) + ' ' + +v.f.slice(8), v.n, String(Math.max(1, Math.round(v.n)))]))}`).join('')}${nota ? `<p>${esc(nota)}</p>` : ''}` };
}
pideCaja165 = (_p => function (t) {
  let L = prods169(t); const c = cada169(t), hay = RE165.caja.test(t), sg = C165?.pids?.length && Date.now() - C165.ts < 240000 && t.split(' ').length < 14 && !/\b(kilos?|plata|precio)\b/.test(t);
  if (!hay && /\b(llov\w*|llueve\w*|lluvia|nublad\w*|calor|frio|temperatura|grados|sol|viento|quien\w*|cuando|que dia|noticias?)\b/.test(t)) return null;
  if (!hay && c && sg) return { pid: C165.pid, otra: C165.otra, pids: L.length ? L.map(p => p.id) : C165.pids, cada: c };
  let r = _p.call(this, t);
  if (!r && RE165.caja.test(t) && RE165.sem.test(t)) r = _p.call(this, t.replace(/\bque (les?) (deje|lleve|entregue|pase)\b/g, 'dejar').replace(/\bdebo\b/g, 'tengo que').replace(/\bdiari\w+\b|\bal dia\b/g, ' '));
  return r && { ...r, pid: L.length === 1 ? L[0].id : r.pid, pids: L.length ? L.map(p => p.id) : r.pid ? [r.pid] : [], cada: c };
})(pideCaja165);
// "¿Cuántas cajas tiene la María?", para una o varias personas
function tiene169(t) {
  const L = prods169(t); if (!L.length || !RE165.caja.test(t) || RE165.sem.test(t) || !/\b(tiene|tienen|quedan|queda)\b/.test(t) || /\b(que|dej\w+|llev\w+|verdes?|azul(es)?|casa|fruta|devolver\w*|deb\w+|suyas?)\b/.test(t)) return null;
  const X = L.map(p => [cor153(p.nombre), tiene98(p.id)]), tot = suma(X, x => x[1]), T = `${X.map(([c, n]) => `${c} tiene ${cj165(n)}`).join(', ')}${X.length > 1 ? `. Son ${tot} tuyas` : n1169(tot)}.`;
  return { dir: 1, k154: 'raul', solo: 1, t: `Cajas tuyas que ${X.length > 1 ? 'tienen' : `tiene ${L[0].nombre.trim()}`}`, n: cj165(tot), L: X.length > 1 ? X : [], nota: 'Según lo que has anotado.', T: [['raul', T]], voz: `NÚMERO QUE PIDE: ${T}` };
}
const n1169 = n => n === 1 ? ' tuya' : n ? ' tuyas' : '';
// "¿Cuánto sacan en promedio?": cajas y kilos por retiro, sacando día por medio
const kc169 = pid => { const C = S.compras.filter(c => c.prodId === pid && enTemporada(c) && num(c.bandejas)).sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(-5); return suma(C, kgNeto) / (suma(C, c => num(c.bandejas)) || 1); };
const d169 = n => n.toLocaleString('es-CL', { maximumFractionDigits: 1 });
function prom169(t) {
  if (!/\bpromedios?\b/.test(t) || !/\b(sac\w+|entreg\w+|cosech\w+|tra(e|en|er)|cajas?|bandejas?|kilos?)\b/.test(t) || /\b(precio|pag\w+|gan\w+|plata|vend\w+|planta|semanas?|mes|deb\w+|dej\w+|llev\w+)\b/.test(t)) return null;
  const N = prods169(t), X = semana165(true).P.filter(x => !N.length || N.some(p => p.id === x.p.id)).sort((a, b) => b.R.tasa - a.R.tasa); if (!X.length) return null; const uno = X.length === 1;
  const k = x => x.R.tasa * 2 * kc169(x.p.id), T = `Sacando día por medio, ${y165(X.map(x => `${x.corto} saca unas ${d169(x.R.tasa * 2)} cajas, que son ${d169(k(x))} kilos`))}.`;
  return { dir: 1, k154: 'raul', solo: 1, t: `Promedio por retiro${uno ? ` de ${X[0].p.nombre.trim()}` : ''}`, n: `${d169(suma(X, x => x.R.tasa * 2))} cajas`, L: uno ? [['Kilos', d169(k(X[0]))]] : X.map(x => [x.corto, `${d169(x.R.tasa * 2)} cajas, ${d169(k(x))} kg`]), nota: 'Sacando día por medio, con todas sus entregas. Las últimas pesan más.', T: [['raul', T]], voz: `NÚMERO QUE PIDE: ${T}` };
}
// "¿Cuántos kilos va a sacar Marina el lunes?": lo que viene, no el lunes que pasó
function saca169(t) {
  if (!/\bva[n]? a (sacar|entregar|cosechar|traer|dar)\b/.test(t) || !/\bcuant[oa]s?\b/.test(t) || RE165.sem.test(t) || /\b(plata|precio|pag\w+)\b/.test(t)) return null; const N = prods169(t); if (!N.length) return null; let f = dia152(t); if (!f) return null; while (f < HOY()) f = masDias(f, 7);
  const J = junta152(f).L, X = N.map(p => { const x = J.find(y => y.p.id === p.id); return x && { c: cor153(p.nombre), k: x.kg, n: x.kg / (kc169(p.id) || 2.2) }; }).filter(Boolean); if (X.length < N.length) return null;   // el mismo cálculo del total del día
  const T = `El ${tNom(f)}, ${y165(X.map(x => `${x.c} sacaría más o menos ${Math.round(x.k)} kilos, en ${cj165(Math.max(1, Math.round(x.n)))}`))}, según sus entregas.`;
  return { dir: 1, k154: 'gabriel', solo: 1, t: `Lo que sacaría${X.length > 1 ? 'n' : ` ${X[0].c}`} el ${tNom(f)}`, n: `${Math.round(suma(X, x => x.k))} kg`, L: X.length > 1 ? X.map(x => [x.c, `${Math.round(x.k)} kg`]) : [['Cajas', Math.max(1, Math.round(X[0].n))]], nota: 'Aproximado, según sus entregas.', T: [['gabriel', T]], voz: `NÚMERO QUE PIDE: ${T}` };
}
function sabe169(preg) {
  if (esSec()) return null; const t = llano101(preg).replace(/\b(leonidas|elena|raul|victoria|bruno|gabriel)\b/g, ' ').replace(/\s+/g, ' ').trim(); if (/\b(discut\w+|debat\w+|entre ustedes)\b/.test(t)) return null;
  const k = tiene169(t) || prom169(t) || saca169(t); if (k) return k; const c = pideCaja165(t); if (!c) return null; CADA169 = c.cada; try { const r = c.pids.length ? cajas169(c.pids.map(prod), c.otra) : cajas165('', c.otra); if (r) C165 = { ...c, ts: Date.now() }; return r; } finally { CADA169 = 0; }
}
const con169 = _f => function (preg) { try { const r = sabe169(preg); if (r) return r; } catch (e) { console.error('v169', e); } return _f.apply(this, arguments); };
exacto148 = con169(exacto148); local101 = con169(local101);

// ---------- En Inicio, a la vista ----------
// La sección de la semana y Inicio usan la misma cuenta que contesta el equipo
plan98 = (_p => function () {
  const D = _p.apply(this, arguments), W = semana165(true); D.P = D.P.map(x => { const y = W.P.find(z => z.p.id === x.p.id); return y && Object.assign(x, { meta: y.meta, hay: y.hay, dejar: y.dejar }); }).filter(Boolean).sort((a, b) => b.dejar - a.dejar || b.meta - a.meta);
  D.meta = suma(D.P, x => x.meta); D.dejar = suma(D.P, x => x.dejar); D.con = suma(D.P, x => Math.min(x.hay, x.meta)); D.falta = D.casa === null ? null : Math.max(0, D.dejar - D.casa); D.sobra = D.casa === null ? 0 : Math.max(0, D.casa - D.dejar); return D;
})(plan98);
aviso98 = (_a => function () { return _a.apply(this, arguments).replace(/Para lo que viene le sirven/, 'Hasta terminar la otra semana necesita'); })(aviso98);
V.m_semanas = (_v => function () { return _v.apply(this, arguments).replace('Cajas para dejar esta semana', 'Cajas para la otra semana'); })(V.m_semanas);
function card169() {
  const W = semana165(true); if (!W.P.length) return ''; const [c, o] = COL108('Azul');
  return `<section class="cj93 oc169"><div class="ca169"><span><b>Cajas para la otra semana</b><small>Del ${tNom(W.ini)} al ${tNom(masDias(W.ini, 5))}</small></span></div>
  <button type="button" class="to169" onclick="hoja169('')">${caja108(c, o)}<strong>${W.tot}</strong><span>${W.tot ? 'cajas por llevar' : 'ya las llevaste todas'}${W.casa === null ? '' : `<small>${W.falta ? `Te faltan ${W.falta}` : `En tu casa hay ${W.casa}`}</small>`}</span></button>
  <div class="li169">${W.P.map(x => `<button type="button" onclick="hoja169('${x.p.id}')"><span><b>${esc(x.p.nombre.trim())}</b><small>Saca ${d169(x.R.tasa * 2)} día por medio, tiene ${x.hay}</small></span><strong class="${x.dejar ? '' : 'ok'}">${x.dejar || 'Listo'}</strong></button>`).join('')}</div></section>`;
}
function hoja169(pid) {
  const r = pid ? cajas169([prod(pid)], true) : cajas165('', true); if (!r) return; const n = pid ? semana165(true).P.find(x => x.p.id === pid)?.dejar || 0 : 0;
  hoja(`<h3>${esc(r.t)}</h3><div class="hj169 ve146">${r.h165 || ''}</div>${pid && n ? `<button class="btn p" onclick="dejar98('${pid}',${n})">Anotar que se las dejé</button>` : ''}<button class="btn" onclick="cerrar()">Cerrar</button>`);
}
armarInicio = (_a => function () {
  const r = _a.apply(this, arguments); if (esSec()) return r;
  try { const m = document.querySelector('#app main'), t = m?.querySelector('.ti112'), h = m && !m.querySelector('.oc169') && card169(); if (h) t ? t.insertAdjacentHTML('afterend', h) : m.insertAdjacentHTML('afterbegin', h); const a = m?.querySelector('.sm98 .ac98'); if (a) { a.textContent = 'Kilos y cajas'; a.className = 'ac98 ne169'; } } catch (e) { console.error('v169', e); } return r;
})(armarInicio);
document.head.insertAdjacentHTML('beforeend', `<style>
.oc169{cursor:default}.ca169 b{display:block;font-size:20px;line-height:1.2}.ca169 small{display:block;margin-top:2px;font-size:15px;color:var(--tx2)}
.oc169 button{font:inherit;color:var(--tx);background:none;border:0;text-align:left;cursor:pointer}
.oc169 .to169{display:flex;align-items:center;gap:14px;width:100%;margin:14px 0 6px;padding:0}.to169 svg{width:76px;flex:none}.to169 strong{font-size:52px;line-height:1;letter-spacing:-.03em}.to169 span{font-size:16px;line-height:1.25}.to169 small{display:block;font-size:14px;color:var(--tx2)}
.oc169 .li169 button{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:58px;padding:8px 0;border-top:1px solid color-mix(in srgb,var(--tx) 12%,transparent)}
.li169 span{min-width:0}.li169 b{display:block;font-size:16px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.li169 small{display:block;font-size:14px;color:var(--tx2)}.li169 strong{font-size:26px;letter-spacing:-.02em}.li169 strong.ok{font-size:16px;color:var(--ok);letter-spacing:0}
.hj169.ve146{height:auto;max-height:none;margin:12px 0;padding:16px;border-radius:18px;overflow:visible}
.sm98 .ac98.ne169{color:var(--tx)}
</style>`);
// "Sacando día por medio" no es que alguien deje de sacar: si pregunta por cajas, se contesta eso y no se arma un aviso
situ166 = (_s => function (raw) {
  try { const t = llano101(raw); if (!/\b(no|sin|tampoco|menos|acab\w+|termin\w+)\b/.test(t) && sabe169(raw)) return null; } catch (e) { console.error('v169', e); } return _s.apply(this, arguments);
})(situ166);
// La llamada pregunta directo por aquí
sabe165 = (_s => function (preg) { try { const r = sabe169(preg); if (r) return r; } catch (e) { console.error('v169', e); } return _s.apply(this, arguments); })(sabe165);
