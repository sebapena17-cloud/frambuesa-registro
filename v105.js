'use strict';
// v105: la app de la secretaria. Panel propio que se entiende mirando y tocando, con muy poco texto, y Leonidas, su asistente.
// Los números salen de las mismas cuentas de la app; aquí solo cambia cómo se ven. No escribe nada.
const esSec = () => document.body.classList.contains('ro88');
const P105 = { nodo: 'caja', sem: null, dia: null, prod: null, doc: 'semana', visto: {}, entra: true };

// ---------- Leonidas ----------
const leo105 = (c = '') => `<svg class="leo ${c}" viewBox="0 0 120 120" aria-hidden="true">
 <path d="M14 122c1-19 13-28 30-31l16 9 16-9c17 3 29 12 30 31z" fill="#A3124A"/>
 <path d="M30 95v27M90 95v27M18 109h26M76 109h26" stroke="#fff" stroke-opacity=".2" stroke-width="4" fill="none"/>
 <path d="M48 79h24v14L60 104 48 93z" fill="#C98F68"/>
 <path d="M44 89l16 14-9 9-13-19zM76 89l-16 14 9 9 13-19z" fill="#F6E9E2"/>
 <ellipse cx="34.5" cy="61" rx="5" ry="7" fill="#D39B74"/><ellipse cx="85.5" cy="61" rx="5" ry="7" fill="#D39B74"/>
 <path d="M36 46h48v19c0 15-11 25-24 25S36 80 36 65z" fill="#E2AE87"/>
 <path d="M36 46h6c0 8-1 13-4 17l-2-1zM84 46h-6c0 8 1 13 4 17l2-1z" fill="#DAD5D0"/>
 <circle cx="44" cy="70" r="5" fill="#D97F68" opacity=".4"/><circle cx="76" cy="70" r="5" fill="#D97F68" opacity=".4"/>
 <g class="ojos"><ellipse cx="50" cy="59" rx="5" ry="5.4" fill="#fff"/><ellipse cx="70" cy="59" rx="5" ry="5.4" fill="#fff"/><g class="pup"><circle cx="50" cy="59.4" r="2.9" fill="#3A2318"/><circle cx="70" cy="59.4" r="2.9" fill="#3A2318"/><circle cx="51" cy="58.3" r=".9" fill="#fff"/><circle cx="71" cy="58.3" r=".9" fill="#fff"/></g></g>
 <g class="cej" stroke="#C9C3BD" stroke-width="3.2" stroke-linecap="round" fill="none"><path d="M44 51.5q6-3.6 11-.6M76 51.5q-6-3.6-11-.6"/></g>
 <path d="M60 60c-1 4-4 6-3.500 8.500.8 2 6.200 2 7 0C64 66 61 64 60 60z" fill="#CF936B"/>
 <path d="M52 77q8 7 16 0" stroke="#8E4A3A" stroke-width="2.6" fill="none" stroke-linecap="round"/>
 <path d="M60 71c-4-3-13-2-17 5 5 2 13 2 17-1.500 4 3.500 12 3.500 17 1.500-4-7-13-8-17-5z" fill="#E8E4E0"/>
 <g class="chu"><ellipse cx="60" cy="42" rx="50" ry="8.500" fill="#C99A4B"/><ellipse cx="60" cy="39.800" rx="50" ry="8" fill="#EBC67C"/><path d="M37 38l3-20c1-4 39-4 40 0l3 20c-8 5-38 5-46 0z" fill="#F2D38F"/><path d="M38.200 30.500l-1.200 8c8 5 38 5 46 0l-1.200-8c-9 4-35 4-43.600 0z" fill="#5B0A2C"/><path d="M18 40q42 9 84 0M28 36.500q3 1 7 1.500M92 36.500q-3 1-7 1.500" stroke="#C99A4B" stroke-width="1" fill="none" opacity=".7"/></g>
 <g class="mano"><path d="M99 122c-3-12-3-20 1-29l12 3c2 9 2 17 3 26z" fill="#A3124A"/><path d="M99 94c-5-6-7-11-5-12 2-.8 4 2 6 4l-1-13c0-3 4-3 4.500 0l1 9 1-11c.4-3 4.500-2.600 4.500.3l-.6 11 2.600-8c1-2.600 4.600-1.600 4 1.200l-3 14c-.6 3-2 5-4 6z" fill="#E2AE87"/></g></svg>`;

const baya105 = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="#FF8FB5"><circle cx="8" cy="10" r="3.300"/><circle cx="16" cy="10" r="3.300"/><circle cx="12" cy="9.500" r="3.400"/><circle cx="9.500" cy="14.500" r="3.200"/><circle cx="14.500" cy="14.500" r="3.200"/><circle cx="12" cy="18.500" r="3"/></g><path d="M12 8C9 7 8 5 7 4c2 0 4 .5 5 2 1-1.500 3-2 5-2-1 1-2 3-5 4z" fill="#8FE0A5"/></svg>';

// ---------- Piezas ----------
const cuenta105 = (k, v, f = 'clp') => `<b class="n105" data-k="${k}" data-v="${Math.round(v * 10) / 10}" data-f="${f}">${fmt105(P105.visto[k] ?? v, f)}</b>`;
const fmt105 = (v, f) => f === 'kg' ? (Math.round(v * 10) / 10).toLocaleString('es-CL', { maximumFractionDigits: 1 }) : f === 'n' ? String(Math.round(v)) : clp(Math.round(v));
const quieto105 = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function animar105() {
  document.querySelectorAll('.n105').forEach(e => {
    const k = e.dataset.k, v = +e.dataset.v, f = e.dataset.f, de = P105.visto[k] ?? 0; P105.visto[k] = v;
    if (de === v || quieto105() || document.hidden) { e.textContent = fmt105(v, f); return; }
    const t0 = performance.now(), paso = t => { const p = Math.min(1, Math.max(0, (t - t0) / 650)); e.textContent = fmt105(p < 1 ? de + (v - de) * (1 - Math.pow(1 - p, 4)) : v, f); if (p < 1 && e.isConnected) requestAnimationFrame(paso); };
    e.textContent = fmt105(de, f); requestAnimationFrame(paso);
  });
}
const anillo105 = (p, dentro, c = '') => `<span class="an105 ${c}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><circle class="v" cx="20" cy="20" r="17" pathLength="100" style="--p:${Math.max(0, Math.min(100, p))}"/></svg><span>${dentro}</span></span>`;
const av105 = n => `<span class="av" style="background:${tono(n)}">${esc(iniciales(n))}</span>`;
const dia105 = f => `${DIA99[new Date(f + 'T12:00').getDay()].slice(0, 3).toLowerCase()} ${corta99(f)}`;
const faltan105 = f => Math.round((new Date(f + 'T12:00') - new Date(HOY() + 'T12:00')) / 864e5);

function flujo105(F) {
  const nodo = (k, ic, t, v) => `<button type="button" class="nd105 ${P105.nodo === k ? 'on' : ''}" aria-pressed="${P105.nodo === k}" onclick="nodo105('${k}')"><span class="c">${svgI(ic)}</span>${cuenta105('f' + k, v)}<small>${t}</small></button>`;
  const via = '<span class="via" aria-hidden="true"><i class="ba">' + baya105 + '</i><i class="ba b2">' + baya105 + '</i><i class="mo">$</i><i class="mo b2">$</i></span>';
  const s = F.s, tot = Math.max(1, s.banco + s.efectivo), pl = {};
  F.cobrar.forEach(x => { const o = pl[x.v.compId] ||= { m: 0, v: x.vence }; o.m += x.monto; if (x.vence < o.v) o.v = x.vence; });
  const det = P105.nodo === 'cobrar' ? Object.entries(pl).map(([id, o]) => `<button type="button" onclick="ir('vender')"><span>${esc(comp(id).nombre.trim())}</span><b>${clp(o.m)}</b><small>desde ${dia105(o.v)}</small></button>`).join('') || '<p>Todo cobrado</p>'
    : P105.nodo === 'pagar' ? F.pagar.map(x => `<button type="button" onclick="prod105('${x.pid}',1)"><span>${esc(prod(x.pid).nombre.trim())}</span><b>${clp(x.monto)}</b><small>${cuando105(x.pid) === HOY() ? 'hoy' : dia105(cuando105(x.pid))}</small></button>`).join('') || '<p>Todo pagado</p>'
    : `<div class="bv105"><span class="bar"><i style="width:${s.banco / tot * 100}%"></i></span><div><span>Banco <b>${clp(s.banco)}</b></span><span>Efectivo <b>${clp(s.efectivo)}</b></span></div></div>`;
  return `<section class="fl105" aria-label="La plata"><div class="ruta">${nodo('cobrar', 'fabrica', 'Por cobrar', F.totCobrar)}${via}${nodo('caja', 'banco', 'En caja', F.plata)}${via}${nodo('pagar', 'gente105', 'Por pagar', F.totPagar)}</div><div class="det">${det}</div></section>`;
}
function semana105() {
  const W = semanas98(); if (!W.length) return '';
  if (P105.sem === null || P105.sem >= W.length) P105.sem = W.length - 1;
  const w = W[P105.sem], D = Array.from({ length: 7 }, (_, i) => { const f = masDias(w.k, i), C = S.compras.filter(c => c.fecha === f); return { f, C, k: suma(C, kgNeto) }; }), mx = Math.max(1, ...D.map(d => d.k));
  let sel = D.find(d => d.f === P105.dia && d.C.length); if (!sel) sel = [...D].reverse().find(d => d.C.length);
  return `<section class="t105 se105"><header><h2>Fruta</h2><div class="mv"><button type="button" aria-label="Semana anterior" ${P105.sem ? '' : 'disabled'} onclick="sem105(-1)">‹</button><span>${corta99(w.k)} al ${corta99(w.fin)}</span><button type="button" aria-label="Semana siguiente" ${P105.sem < W.length - 1 ? '' : 'disabled'} onclick="sem105(1)">›</button></div></header>
   <div class="ci"><span>${cuenta105('kc', w.kgC, 'kg')}<small>kilos comprados</small></span><span>${cuenta105('kv', w.kg, 'kg')}<small>kilos vendidos</small></span><span>${cuenta105('cj', w.cjC, 'n')}<small>cajas</small></span></div>
   <div class="bs105">${D.map((d, i) => `<button type="button" class="${sel === d ? 'on' : ''}" ${d.C.length ? '' : 'disabled'} aria-label="${dia105(d.f)}, ${fmt105(d.k, 'kg')} kilos" onclick="dia105sel('${d.f}')"><em>${d.k ? fmt105(d.k, 'kg') : ''}</em><i style="height:${d.k ? Math.max(6, d.k / mx * 100) : 2}%;--i:${i}"></i><small>${'LMMJVSD'[i]}</small></button>`).join('')}</div>
   <div class="li105">${sel ? sel.C.map(c => `<button type="button" onclick="editCompra('${c.id}')">${av105(prod(c.prodId).nombre)}<span>${esc(prod(c.prodId).nombre.trim())}</span><small>${fmt105(kgNeto(c), 'kg')} kg</small><b>${clp(totalCompra(c))}</b></button>`).join('') : ''}</div></section>`;
}
// Cuándo le toca a cada uno: la semana cerrada, el día de pago que corresponde; lo nuevo, el siguiente
const cuando105 = pid => pagosTocan().some(x => x.pid === pid) ? cortePago() : masDias(cortePago(), 7);
function pagos105() {
  const PG = Object.fromEntries(finanzas().pagar.map(x => [x.pid, x.monto]));
  const L = S.productores.map(p => { const C = S.compras.filter(c => c.prodId === p.id && enTemporada(c)).sort((a, b) => b.fecha.localeCompare(a.fecha)), t = suma(C, totalCompra), d = PG[p.id] || 0; return { p, C, t, d }; }).filter(x => x.C.length).sort((a, b) => b.d - a.d || b.t - a.t);
  const T = suma(L, x => x.t), D = suma(L, x => x.d), pc = T ? Math.floor((T - D) / T * 100) : 100;
  return `<section class="t105" id="pg105"><header><h2>Productores</h2>${anillo105(pc, pc + '%', 'gr')}</header><div class="li105 ac">${L.map(x => { const ab = P105.prod === x.p.id; return `<button type="button" class="${ab ? 'on' : ''}" aria-expanded="${ab}" onclick="prod105('${x.p.id}')">${av105(x.p.nombre)}<span>${esc(x.p.nombre.trim())}<i class="ba"><u style="width:${x.t ? (x.t - x.d) / x.t * 100 : 100}%"></u></i></span><b class="${x.d ? 'deb' : 'ok'}">${x.d ? clp(x.d) : svgI('ok105') + '<em>Al día</em>'}</b></button>${ab ? `<div class="va105">${x.C.map(c => `<button type="button" onclick="editCompra('${c.id}')"><small>${dia105(c.fecha)}</small><b>${clp(totalCompra(c))}</b><u class="${debeCompra(c) > 9 ? 'deb' : 'ok'}">${debeCompra(c) > 9 ? 'Falta' : 'Pagado'}</u></button>`).join('')}</div>` : ''}`; }).join('')}</div></section>`;
}
function cobros105(F) {
  return `<section class="t105"><header><h2>Plantas</h2>${F.vencido ? `<b class="deb">${clp(F.vencido)} atrasado</b>` : ''}</header><div class="li105 co">${F.cobrar.map(x => { const n = faltan105(x.vence), pl = Math.max(1, Math.round((new Date(x.vence) - new Date(x.v.fecha)) / 864e5)); return `<button type="button" onclick="editVenta('${x.v.id}')">${anillo105((pl - n) / pl * 100, `<b>${Math.abs(n)}</b><small>${Math.abs(n) === 1 ? 'día' : 'días'}</small>`, n < 0 ? 'mal' : '')}<span>${esc(comp(x.v.compId).nombre.trim())}<small>${n < 0 ? 'venció' : 'paga'} ${dia105(x.vence)}</small></span><b>${clp(x.monto)}</b></button>`; }).join('') || '<p>Todo cobrado</p>'}</div></section>`;
}
function papeles105() {
  const b = (fn, ic, t) => `<button type="button" onclick="${fn}"><span>${svgI(ic)}</span>${t}</button>`;
  return `<section class="t105 pa105"><header><h2>Papeles</h2></header><button type="button" class="xl106" onclick="hojaExcel106()"><span>${svgI('tabla106')}</span><b>Planilla Excel</b><small>Kilos por persona y día</small></button><div class="g">${b('doc105()', 'cuadra105', 'Cuadratura')}${b('vales105()', 'libro105', 'Vales')}${b('hojaLibro()', 'pago105', 'Pagos')}${b("ir('mas/plata')", 'iva105', 'IVA')}</div></section>`;
}
const saluda105 = () => { const h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 20 ? 'Buenas tardes' : 'Buenas noches'; };
function panel105() {
  const F = finanzas();
  return `<div class="p105 ${P105.entra ? 'entra' : ''}"><div class="top105"><h1>${saluda105()}</h1><button type="button" class="vivo" onclick="refrescarSec(true).then(()=>toast('Todo al día'))" aria-label="Actualizar"><i></i><span id="hace105">${haceTxt(NB.ult || new Date().toISOString())}</span></button></div>
   ${flujo105(F)}<div class="gr105"><div>${semana105()}${pagos105()}</div><div>
   <section class="ch105"><button type="button" class="fig" onclick="hojaPregunta()" aria-label="Hablar con Leonidas">${leo105('grande')}</button><div><h2>Leonidas</h2><div class="pr">${['¿Cuánto hay que pagar?', '¿Cuánto IVA va?'].map(q => `<button type="button" onclick="hojaPregunta();preguntar101('${q}')">${q}</button>`).join('')}</div></div></section>
   ${cobros105(F)}${papeles105()}</div></div>${PREV89 ? '' : '<button type="button" class="sal105" onclick="salirNube()">Salir</button>'}</div>`;
}
function pinta105() { if (!esSec()) return pintaDueno106(); if (!esSec() || vista.split('/')[0] !== 'inicio') return; $('#app').innerHTML = panel105(); animar105(); P105.entra = false; }
function nodo105(k) { P105.nodo = k; pinta105(); }
function sem105(d) { P105.sem += d; P105.dia = null; P105.entra = true; pinta105(); }
function dia105sel(f) { P105.dia = f; pinta105(); }
function prod105(id, ir1) { P105.prod = P105.prod === id && !ir1 ? null : id; pinta105(); if (ir1) $('#pg105')?.scrollIntoView({ behavior: quieto105() ? 'auto' : 'smooth', block: 'center' }); }
function vales105() { const L = S.compras.filter(enTemporada).sort((a, b) => a.fecha.localeCompare(b.fecha) || num(a.folio) - num(b.folio)).map(c => c.id); if (!L.length) return toast('No hay vales'); abrirCuaderno(L, L.length - 1); }
function doc105() {
  hoja(`<h3>Cuadratura</h3><div class="do105">${[['semana', 'Semana'], ['pasada', 'Semana pasada'], ['mes', 'Mes'], ['temp', 'Temporada']].map(([k, t]) => `<button type="button" onclick="sub.cq='${k}';cerrar();docSecretaria()">${svgI('boleta')}<b>${t}</b></button>`).join('')}</div><button class="btn" onclick="cerrar();ir('mas/cuadra')">Verla en pantalla</button>`);
}
Object.assign(ICONO, {
  gente105: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.800a3.500 3.500 0 0 1 0 6.400M18.500 14.500c2 .8 3 2.600 3 5.500"/>',
  ok105: '<path d="M5 12.500l4.500 4.500L19 7"/>', libro105: '<path d="M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>',
  pago105: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.800"/>', iva105: '<path d="M6 18L18 6"/><circle cx="7.500" cy="7.500" r="2.500"/><circle cx="16.500" cy="16.500" r="2.500"/>',
  cuadra105: '<path d="M12 4v16M5 7h14M5 7l-3 7h6zM19 7l-3 7h6zM8 20h8"/>'
});

// ---------- La app habla de Sebastián, no de quien la mira ----------
const PAL105 = { te: 'le', tu: 'su', tus: 'sus', 'tú': 'Sebastián', tuyas: 'de Sebastián', tuyo: 'de Sebastián', ti: 'Sebastián', debes: 'debe', pagas: 'paga', pagaste: 'pagó', pusiste: 'puso', compraste: 'compró', vendiste: 'vendió', llevaste: 'llevó', usaste: 'usó', descuentas: 'descuenta', ganas: 'gana', ganaste: 'ganó', ganabas: 'ganaba', pierdes: 'pierde', 'perdías': 'perdía', tienes: 'tiene', llevas: 'lleva', 'estás': 'está', necesitas: 'necesita', puedes: 'puede', me: 'le', debo: 'debe', pagué: 'pagó' };
const FRA105 = [[/Tu plata/g, 'Plata de Sebastián'], [/Mi sueldo/g, 'Sueldo de Sebastián'], [/\bTe quedó\b(?! sumando)/g, 'Le quedó a Sebastián'], [/Tu semana/g, 'La semana'], [/IVA y tu tata/g, 'IVA'], [/Te queda a ti/g, 'Le queda a Sebastián'], [/para la secretaria/g, '']];
function deSeb(t) {
  t = String(t); for (const [a, b] of FRA105) t = t.replace(a, b);
  return t.replace(/\p{L}+/gu, w => { const l = w.toLowerCase(), r = PAL105[l]; return !r || !Object.hasOwn(PAL105, l) ? w : w[0] !== l[0] ? r[0].toUpperCase() + r.slice(1) : r; });
}
function textos105(raiz) {
  const W = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT); let n;
  while (n = W.nextNode()) { if (n.parentElement.closest('.bol-nota,script,style,.p105,.dia-papel')) continue; const t = deSeb(n.data); if (t !== n.data) n.data = t; }
}

// ---------- Leonidas contesta ----------
const _loc105 = local101;
local101 = function (q) {
  const t = llano101(q), sec = esSec();
  if (/\biva\b/.test(t) && !/por que|porque|conviene|explica|como/.test(t)) { const { ff, t: tt } = per101(t), D = datosCuadra(x => ff(x.fecha)); return { t: `IVA de las ventas, ${tt}`, n: clp(suma(D.ven, x => x.iva)), L: [['Lo retiene la planta', clp(D.ret)], ['Lo deposita la planta', clp(D.ivaTata)]] }; }
  if (!sec) return _loc105(q);
  let p = t.replace(/\b(le|nos) (deben|debe)\b|deben las plantas|debe (vitafood|la planta)|por cobrar/g, 'me deben').replace(/hay que pagar(le)?|se (les )?debe|debe sebastian|sebastian debe|por pagar/g, 'debo').replace(/le (quedo|queda)|(gana|gano) sebastian|sebastian (gana|gano)/g, 'gano').replace(/plata hay/g, 'cuanta plata');
  const r = _loc105(p); if (!r) return r;
  const f = x => typeof x === 'string' ? deSeb(x) : x;
  return { ...r, t: f(r.t), nota: r.nota && f(r.nota), L: r.L.map(([a, b]) => [f(a), f(b)]), ...(r.G ? { G: r.G.map(g => ({ ...g, t: f(g.t), L: g.L.map(([a, b]) => [f(a), f(b)]) })) } : {}) };
};
const _por105 = porque101; porque101 = q => { const r = _por105(q); return esSec() ? deSeb(r) : r; };
const _pin105 = pintar101;
pintar101 = function () { _pin105.apply(this, arguments); $('#chat101')?.classList.toggle('piensa', P101.L.some(x => x.esp)); };
function ponerLeonidas() {
  if (A101.yo === 'Secretaria') return;
  Object.assign(A101, { n: 'Leonidas', yo: 'Secretaria', sub: 'Asistente', mas: '¿Cuánto hay que pagar?', av: leo105(), con: `${saluda105()}. ¿Qué cuenta revisamos?`, ini: `${saluda105()}, soy Leonidas. ¿Qué cuenta revisamos?`,
    sug: ['¿Cuánto hay que pagar?', '¿Cuánto deben las plantas?', '¿Cuánta plata hay?', '¿Cuánto IVA va?', '¿Cuántos kilos esta semana?', 'Productor por productor'],
    rol: 'Eres Leonidas, el asistente de la secretaria que lleva las cuentas del negocio de Sebastián. Él compra frambuesa a productores chicos en Coihueco, Chile, y la vende a plantas. Habla con la secretaria, con respeto y cercanía, y refiérete a Sebastián en tercera persona.' });
  MEM101 = 'fr-leonidas-chat'; P101.L = []; try { P101.L = (JSON.parse(localStorage.getItem(MEM101)) || []).filter(x => x && x.q && (x.ia || x.err || (x.r && x.r.L))); } catch (e) {}
  const b = $('#sofia'); if (b) { b.innerHTML = leo105(); b.classList.add('conleo'); } ubicar101();
}
// Sigue el puntero con la mirada
let mir105 = 0;
addEventListener('pointermove', e => { if (mir105 || quieto105()) return; mir105 = requestAnimationFrame(() => { mir105 = 0; document.querySelectorAll('.leo').forEach(s => { const r = s.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y) || 1, m = Math.min(1, d / 140) * 2; s.style.setProperty('--ex', x / d * m + 'px'); s.style.setProperty('--ey', y / d * m + 'px'); }); }); }, { passive: true });

// ---------- Armado ----------
let vis105 = '';
const _ren105 = render;
render = function () {
  _ren105.apply(this, arguments); if (!esSec()) return;
  ponerLeonidas(); const top = vista.split('/')[0], nueva = vis105 !== vista; vis105 = vista;
  const b = (k, ic, t, on) => `<button class="${on ? 'on' : ''}" ${on ? 'aria-current="page"' : ''} onclick="ir('${k}')">${svgI(ic)}<span>${t}</span></button>`;
  $('#nav').innerHTML = `<div class="lg105"><img src="icon-192.png" alt="" width="40" height="40"><b>Mi Frambuesa</b></div>` + b('inicio', 'inicio', 'Panel', top === 'inicio') + b('comprar', 'comprar', 'Compras', top === 'comprar') + b('vender', 'vender', 'Ventas', top === 'vender') + b('mas/cuadra', 'cuadra105', 'Cuadratura', vista === 'mas/cuadra') + b('caja', 'caja', 'Caja', top === 'caja');
  if (top === 'inicio') { if (nueva) { P105.entra = true; P105.visto = {}; } pinta105(); }
  else { textos105($('#app')); if (nueva) $('#app').querySelector('main')?.classList.add('pasa105'); }
};
new MutationObserver(() => { if (esSec()) textos105($('#sheetIn')); }).observe($('#sheetIn'), { childList: true, subtree: true });
new MutationObserver(() => { if (esSec() && !vista.startsWith('inicio')) textos105($('#app')); }).observe($('#app'), { childList: true, subtree: true });
document.addEventListener('click', e => { if (e.target.closest('#nav button,.p105 button,#app .item')) sonar('tap'); });
setInterval(() => { const h = $('#hace105'); if (h && NB.ult) h.textContent = haceTxt(NB.ult); }, 30000);
const _cua105 = abrirCuaderno;
abrirCuaderno = function () { _cua105.apply(this, arguments); const c = $('#cua77'); if (!c || !esSec()) return; textos105(c); new MutationObserver(() => textos105(c)).observe(c, { childList: true, subtree: true }); };
// Aviso cuando Sebastián anota algo mientras ella mira
const _ref105 = refrescarSec;
refrescarSec = async function (primera) { const v = NB.ver; await _ref105.apply(this, arguments); if (!primera && v && NB.ver !== v) toast('Sebastián anotó algo nuevo'); if (NB.ver) $('#sp105')?.remove(); };
// Al volver a abrirla no aparece la app vacía del dueño: una espera corta y directo al panel
function espera105() {
  document.body.insertAdjacentHTML('beforeend', `<div id="sp105" role="status">${leo105('grande')}<span class="car"><i></i></span><button class="btn ro-ok" hidden onclick="location.reload()">Probar de nuevo</button></div>`);
  setTimeout(() => { const s = $('#sp105'); if (s) { s.querySelector('.car').textContent = 'Sin conexión'; s.querySelector('button').hidden = false; } }, 15000);
}
const _ini105 = nbIniciar;
nbIniciar = async function () {
  const r = await _ini105.apply(this, arguments);
  if (NB.rol === 'secretaria') { localStorage.setItem('fr-sec', '1'); $('#sp105')?.remove(); }
  else if ($('#sp105') && !/Sin conexi/.test(NB.error || '')) { localStorage.removeItem('fr-sec'); $('#sp105').remove(); if (!NB.rol) pantallaEntrar104(); }
  return r;
};
document.head.insertAdjacentHTML('beforeend', `<style>
#nb88.sec,body.ro88 #nubeCard,body.ro88 [onclick*="cambiarBill"],body.ro88 [onclick*="contarEfectivo"],body.ro88 [onclick*="corregirBill"],body.ro88 [onclick*="hojaDiaPago"],body.ro88 [onclick*="pasarVale"]{display:none!important}.p105 .sal105{display:block;margin:18px auto 0;min-height:44px;padding:0 20px;color:var(--tx2);font-size:15px}body.ro88 .btn.p[onclick*="docSecretaria"]{display:block!important}
.leo{display:block;width:100%;height:100%;overflow:visible}.leo .pup{transform:translate(var(--ex,0),var(--ey,0))}.leo .ojos{transform-box:fill-box;transform-origin:center;animation:parp105 5.500s infinite}.leo .mano{display:none}.leo.grande .mano{display:block;opacity:0;transform-box:fill-box;transform-origin:50% 100%;transform:translateY(64px) rotate(8deg);transition:transform .35s cubic-bezier(.2,.8,.2,1),opacity .1s}
.fig:hover .mano,.fig:focus-visible .mano{transform:none;opacity:1;animation:hola105 .9s .2s ease-in-out 2}.entra .leo.grande .mano{animation:llega105 2.600s .5s ease-in-out both}.leo .chu,.leo .cej{transform-box:fill-box;transform-origin:50% 100%;transition:transform .25s}.fig:hover .chu{transform:translateY(-3px) rotate(-4deg)}.fig:hover .cej{transform:translateY(-1.500px)}
.piensa .leo .pup{transform:translate(1px,-2px)}.piensa .leo .chu{animation:pens105 1.200s ease-in-out infinite alternate}
@keyframes parp105{0%,95%,100%{transform:none}97.500%{transform:scaleY(.08)}}@keyframes hola105{50%{transform:rotate(16deg)}}@keyframes pens105{to{transform:rotate(3deg)}}@keyframes llega105{0%,100%{transform:translateY(64px) rotate(8deg);opacity:0}5%,94%{opacity:1}20%,80%{transform:none}35%,65%{transform:rotate(16deg)}50%{transform:rotate(-6deg)}}
#sofia.conleo{background:#F6DCE6;overflow:hidden;padding:5px 3px 0;box-shadow:0 0 0 3px #A3124A,0 8px 20px rgba(60,0,25,.3)}#sofia.conleo.esc{padding:0;opacity:1}#sofia.conleo.esc .leo{width:44px;height:44px;margin-left:-4px}
.d105 .av101{background:#F6DCE6;overflow:hidden;padding:4px 2px 0;width:48px;height:48px}
.p105{padding:calc(14px + env(safe-area-inset-top)) 14px 24px;max-width:1180px;margin:0 auto}.p105 button:where(:not(.ma106 *)){font:inherit;color:inherit;border:0;background:none;padding:0;margin:0;cursor:pointer;text-align:left}.p105 button:disabled{cursor:default}.p105 button:focus-visible,#nav button:focus-visible{outline:3px solid var(--ac);outline-offset:2px}
.top105{display:flex;align-items:center;justify-content:space-between;margin:2px 4px 14px}.top105 h1{font-size:28px;letter-spacing:-.03em;margin:0}.p105 .vivo{display:flex;align-items:center;gap:8px;min-height:44px;color:var(--tx2);font-size:15px}.vivo i{width:10px;height:10px;border-radius:50%;background:var(--ok)}
.fl105{background:linear-gradient(120deg,#5B0A2C,#A3124A 60%,#C4175A);color:#fff;border-radius:30px;padding:24px 14px 16px;overflow:hidden}
.fl105 .ruta{display:flex;align-items:flex-start;justify-content:center}.p105 .nd105{flex:none;width:104px;text-align:center;display:flex;flex-direction:column;align-items:center}.nd105 .c{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.16);transition:transform .25s cubic-bezier(.2,.8,.2,1),background .2s,color .2s}.nd105 .c svg{width:28px;height:28px}.nd105.on .c{background:#fff;color:#A3124A;transform:scale(1.100)}.nd105:active .c{transform:scale(.94)}
.nd105 b{font-size:20px;letter-spacing:-.03em;margin-top:12px;font-variant-numeric:tabular-nums}.nd105 small{font-size:14px;opacity:.85}
.via{flex:1;min-width:0;height:64px;margin:0 -18px;position:relative;container-type:inline-size;overflow:hidden;background:linear-gradient(rgba(255,255,255,.28),rgba(255,255,255,.28)) 0 22px/100% 2px no-repeat,linear-gradient(rgba(255,255,255,.28),rgba(255,255,255,.28)) 0 43px/100% 2px no-repeat}
.via i{position:absolute;left:0;width:20px;height:20px}.via .ba{top:13px;animation:izq105 7s linear infinite}.via .mo{top:34px;border-radius:50%;background:#F2C94C;color:#5B3A00;font:700 12px/20px system-ui;text-align:center;animation:der105 7s linear infinite}.via .b2{animation-delay:-3.500s!important}
@keyframes der105{from{transform:translateX(-20px)}to{transform:translateX(100cqw)}}@keyframes izq105{from{transform:translateX(100cqw)}to{transform:translateX(-20px)}}
.fl105 .det{display:flex;gap:10px;overflow-x:auto;margin-top:18px;scrollbar-width:none;min-height:76px;justify-content:safe center}.fl105 .det>button{flex:none;min-width:150px;background:rgba(255,255,255,.14);border-radius:18px;padding:10px 14px;display:grid}.det span,.det small{font-size:14px;opacity:.9}.det b{font-size:18px}.fl105 .det p{margin:auto;font-size:17px}
.bv105{width:min(440px,100%);align-self:center;padding:0 8px}.bv105 .bar{display:block;height:14px;border-radius:7px;background:#F2C94C;overflow:hidden}.bv105 .bar i{display:block;height:100%;background:#fff;border-right:3px solid #A3124A}.bv105 div{display:flex;justify-content:space-between;margin-top:8px}.bv105 span{font-size:15px;opacity:1}.bv105 div b{font-size:17px}
.gr105,.gr105>div{display:grid;gap:14px;align-content:start;min-width:0}.gr105{margin-top:14px}
.t105{background:var(--card);border-radius:24px;padding:18px 16px;min-width:0}.t105 header{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;padding:0}.p105 .t105 h2,.p105 .ch105 h2{margin:0;font-size:21px;letter-spacing:-.02em}
.mv{display:flex;align-items:center;gap:4px;font-size:15px;color:var(--tx2)}.p105 .mv button{width:44px;height:44px;border-radius:50%;text-align:center;font-size:24px;color:var(--tx)}.mv button:disabled{opacity:.25}
.t105 .ci{display:grid;grid-template-columns:repeat(3,auto);justify-content:space-between;margin:8px 0 4px}.ci span{display:grid}.ci b{font-size:30px;letter-spacing:-.04em;line-height:1.100;font-variant-numeric:tabular-nums}.ci small{font-size:14px;color:var(--tx2)}
.bs105{display:grid;grid-template-columns:repeat(7,1fr);gap:8px;height:170px;margin:14px 0 6px}.p105 .bs105 button{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;min-width:0}.bs105 i{width:100%;max-width:46px;border-radius:8px 8px 3px 3px;background:color-mix(in srgb,var(--ac) 32%,var(--card));transition:background .2s;flex:0 1 auto}.bs105 button.on i{background:var(--ac)}.bs105 button:disabled i{background:var(--line)}.bs105 em{font:600 14px system-ui;margin-bottom:4px;font-variant-numeric:tabular-nums}.bs105 small{color:var(--tx2);font-size:14px;margin-top:6px}.bs105 .on small{color:var(--tx);font-weight:700}
.entra .bs105 i{transform-origin:bottom;animation:sube105 .55s calc(var(--i)*45ms) cubic-bezier(.2,.8,.2,1) both}@keyframes sube105{from{transform:scaleY(0)}}
.p105 .li105>button{display:flex;align-items:center;gap:12px;width:100%;min-height:60px;padding:8px 4px;border-radius:14px;transition:background .15s}.li105>button>span:not(.av):not(.an105){flex:1;min-width:0;font-weight:600;font-size:16px;display:grid}.li105>button>b{font-size:17px;font-variant-numeric:tabular-nums}.li105 small{color:var(--tx2);font-size:14px;font-weight:400}.p105 .av{flex:none;margin:0}.li105 p{color:var(--tx2);font-size:16px}
@media(hover:hover){.p105 .li105>button:hover,.p105 .va105 button:hover{background:var(--card2)}.fl105 .det>button:hover{background:rgba(255,255,255,.24)}}.p105 .li105>button:active{transform:scale(.985)}
.li105 .ba{display:block;height:6px;border-radius:3px;background:var(--card2);margin-top:7px;overflow:hidden}.li105 .ba u{display:block;height:100%;background:var(--ok);border-radius:3px}.p105 .deb{color:var(--warn)}.p105 .ok{color:var(--ok)}.li105 b.ok{display:flex;align-items:center;gap:4px;font-size:15px}.li105 b.ok svg{width:20px;height:20px;stroke-width:3}.li105 em{font-style:normal}
.va105{display:flex;gap:8px;overflow-x:auto;padding:4px 0 12px;animation:abre105 .25s ease-out}.p105 .va105 button{flex:none;display:grid;gap:1px;min-width:104px;border-radius:14px;padding:10px 12px;border:1.500px solid var(--line)}.va105 u{text-decoration:none;font-size:14px;font-weight:600}@keyframes abre105{from{opacity:0;transform:translateY(-6px)}}
.an105{position:relative;flex:none;width:52px;height:52px;display:grid;place-items:center}.an105 svg{position:absolute;inset:0;transform:rotate(-90deg)}.an105 circle{fill:none;stroke:var(--card2);stroke-width:4}.an105 .v{stroke:var(--ac);stroke-linecap:round;stroke-dasharray:var(--p) 100;transition:stroke-dasharray .5s}.an105.gr .v{stroke:var(--ok)}.an105.mal .v{stroke:var(--bad)}.an105>span{position:relative;display:grid;text-align:center;line-height:1;font-size:14px;font-weight:700}.an105 span b{font-size:17px}.an105 span small{font-size:11px}.entra .an105 .v{animation:gira105 .8s .15s cubic-bezier(.2,.8,.2,1) both}@keyframes gira105{from{stroke-dasharray:0 100}}
.ch105{display:flex;align-items:flex-end;gap:12px;background:#F6DCE6;color:#4A0823;border-radius:24px;padding:14px 16px 0 10px;overflow:hidden}.p105 .fig{flex:none;width:132px;height:140px;align-self:flex-end}.ch105>div{flex:1;min-width:0;padding-bottom:16px;align-self:center}.ch105 .pr{display:grid;gap:8px;margin-top:10px}.p105 .pr button{background:#fff;border-radius:16px 16px 16px 4px;padding:11px 14px;font-size:15px;font-weight:600;min-height:44px}.pr button:active{transform:scale(.97)}:root.oscuro .ch105{background:#3B0D20;color:#FBE3EC}:root.oscuro .p105 .pr button{background:#5A1731}
.pa105 .g{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.p105 .pa105 .g button{display:grid;justify-items:center;gap:7px;font-size:14px;font-weight:600;text-align:center;padding:8px 0;min-width:0}.pa105 .g span{width:54px;height:54px;border-radius:18px;background:color-mix(in srgb,var(--ac) 12%,var(--card));color:var(--ac);display:grid;place-items:center;transition:transform .2s}.pa105 .g svg{width:26px;height:26px}.pa105 button:hover span{transform:translateY(-3px)}
.do105{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:14px 0}.do105 button{font:inherit;color:var(--tx);border:0;background:var(--card2);border-radius:18px;padding:18px 6px;display:grid;justify-items:center;gap:8px;cursor:pointer}.do105 svg{width:28px;height:28px;color:var(--ac)}
.lg105{display:none}body.ro88 #nav button span{display:block}.pasa105{animation:pasa105 .22s ease-out}@keyframes pasa105{from{opacity:0;transform:translateY(8px)}}
#sp105{position:fixed;inset:0;z-index:80;background:var(--bg);display:grid;place-content:center;justify-items:center;gap:18px;overflow:hidden}#sp105 [hidden]{display:none!important}#sp105 .leo{width:150px;height:150px}#sp105 .car{min-width:150px;text-align:center;color:var(--tx2)}#sp105 .car i{display:block;height:5px;border-radius:3px;background:linear-gradient(90deg,var(--line) 0 35%,var(--ac) 50%,var(--line) 65%) 0/300% 100%;animation:car105 1.200s linear infinite}@keyframes car105{from{background-position:100%}to{background-position:0}}
@media(min-width:900px){
 .d105 #app{padding-left:228px;padding-bottom:30px}.d105 #app>header,.d105 #app>main,.d105 #app>.hero{max-width:860px;margin-left:auto;margin-right:auto}
 :root.nuevo body.d105 nav{top:0;right:auto;width:228px;flex-direction:column;gap:4px;padding:20px 14px;border:0;background:var(--card)}:root.nuevo body.d105 nav button{flex:none;flex-direction:row;justify-content:flex-start;gap:12px;min-height:50px;padding:0 14px;border-radius:15px;font-size:16px;font-weight:600;cursor:pointer;transition:background .15s}:root.nuevo body.d105 nav button svg{width:23px;height:23px}:root.nuevo body.d105 nav button.on{background:var(--ac);color:#fff}:root.nuevo body.d105 nav button:not(.on):hover{background:var(--card2)}
 .lg105{display:flex;align-items:center;gap:11px;margin:0 6px 22px;font-size:18px;letter-spacing:-.02em}.lg105 img{border-radius:12px}
 .p105{padding:24px 28px 40px}.top105 h1{font-size:34px}.fl105{padding:30px 34px 22px}.p105 .nd105{width:170px}.nd105 .c{width:76px;height:76px}.nd105 .c svg{width:33px;height:33px}.nd105 b{font-size:32px}.nd105 small{font-size:16px}.via{height:76px;margin:0 -44px;background-position:0 27px,0 50px}.via .ba{top:18px}.via .mo{top:41px}
 .gr105{grid-template-columns:minmax(0,1.350fr) minmax(0,1fr);gap:18px;margin-top:18px}.gr105>div{gap:18px}.t105{padding:22px 24px}.ci b{font-size:38px}.bs105{height:200px}
 .d105 #chat101{left:auto;right:24px;top:auto!important;bottom:24px;width:410px;height:min(660px,calc(100vh - 48px))!important;border-radius:26px;overflow:hidden;box-shadow:0 20px 60px rgba(40,0,18,.35);animation:sale105 .24s cubic-bezier(.2,.8,.2,1);transform-origin:100% 100%}@keyframes sale105{from{opacity:0;transform:scale(.92)}}
}
@media(prefers-reduced-motion:reduce){.p105 *,.leo *,.via i,#sp105 *{animation:none!important;transition:none!important}.via .ba{transform:translateX(24cqw)}.via .mo{transform:translateX(56cqw)}.via .b2{display:none}}
</style>`);
if (localStorage.getItem('fr-sec') === '1' && !PREV89 && !$('#ent104')) espera105();
if (esSec()) render();
if (PREV89) document.head.insertAdjacentHTML('beforeend', '<style>.ro88 #app{padding-top:34px}</style>');
