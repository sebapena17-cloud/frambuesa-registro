'use strict';
// v181: quién trae la mejor fruta y quién trae más. Junta las fotos que miró la IA con lo que dijo la planta, para saber si alguien merece mejor precio o que se le pague antes.
// Calidad: promedio de sus fotos según los kilos. El primer vistazo de la IA de reserva no cuenta, porque se equivoca mucho.
// La planta mezcla la fruta de todos: su resultado corrige por igual a todos los de esa carga, en la mitad de la diferencia y máximo 10 puntos. Nunca se usa para culpar a uno.
// Nota de 1 a 7: en calidad el 70% que pide la planta es un 4; en cantidad, el que más cajas trae es un 7. La calidad pesa 60 y la cantidad 40.
const FIRME181 = 3, nota181 = n => (Math.round(n * 10) / 10).toFixed(1).replace('.', ','), acota181 = (n, a, b) => Math.max(a, Math.min(b, n));
const cj181 = n => `${n} ${n === 1 ? 'caja' : 'cajas'}`, fo181 = n => `${n} ${n === 1 ? 'foto' : 'fotos'}`, y181 = L => L.length > 1 ? `${L.slice(0, -1).join(', ')} y ${L[L.length - 1]}` : L[0] || '';
function corrige181() {   // cuánto corrige la planta a cada carga
  const M = {}; cargas().forEach(k => { const p = planta132(k); if (!p || p.b == null) return; const con = comprasDe(k).filter(c => okRev132(c.revIA) && !c.revIA.rap), kg = suma(con, kgNeto), kt = suma(comprasDe(k), kgNeto); if (!kt || kg / kt < .5) return; M[k.id] = acota181((p.b - suma(con, c => kgNeto(c) * n56(c.revIA.buena_pct)) / kg) / 2, -10, 10); }); return M;
}
function todos181(per) {   // sin período: la calidad de toda la temporada y las cajas de las últimas 3 semanas, que es lo que se usa para decidir
  const M = corrige181(), h = HOY(), ini = per === 'sem' ? lunes177(h) : per === 'mes' ? h.slice(0, 7) + '-01' : per === 'temp' ? '' : masDias(h, -20), corto = per === 'ult' || per === 'sem';
  const L = S.productores.map(p => {
    const C = S.compras.filter(c => c.prodId === p.id && enTemporada(c) && kgNeto(c) > 0).sort((a, b) => a.fecha.localeCompare(b.fecha)); if (!C.length) return null; const uf = C[C.length - 1].fecha, en = f => per === 'ult' ? f === uf : f >= ini; if (per && !C.some(c => en(c.fecha))) return null;
    const Q = C.filter(c => okRev132(c.revIA) && !c.revIA.rap && (!per || en(c.fecha))).map(c => ({ c, f: c.fecha, k: kgNeto(c), b: acota181(n56(c.revIA.buena_pct) + (M[c.cargaId] || 0), 0, 100) })), kq = suma(Q, x => x.k), D = {};
    Q.forEach(x => (x.c.revIA.defectos || []).forEach(d => { if (n56(d.pct) > 0) D[d.nombre] = (D[d.nombre] || 0) + n56(d.pct) * x.k / kq; }));
    const R = C.filter(c => en(c.fecha)), sem = R.length && !corto ? Math.max(1, (diasEntre(R[0].fecha, h) + 1) / 7) : 1;
    const P = cargas().filter(k => comprasDe(k).some(c => c.prodId === p.id)).map(planta132).filter(x => x && x.b != null);
    return { p, id: p.id, nom: nom142(p), C, Q, n: Q.length, b: Q.length ? Math.round(suma(Q, x => x.b * x.k) / kq) : null, firme: Q.length >= FIRME181, vistazo: C.filter(c => c.revIA && c.revIA.rap).length,
      D: Object.entries(D).map(([n, x]) => ({ n, x: Math.round(x) })).filter(d => d.x > 0).sort((a, b) => b.x - a.x), cj: Math.round(suma(R, c => num(c.bandejas)) / sem), kg: suma(R, kgNeto) / sem, pl: P.length ? { n: P.length, b: Math.round(suma(P, x => x.b) / P.length) } : null };
  }).filter(Boolean), mx = Math.max(1, ...L.map(x => x.cj)), pr = L.length ? suma(L, x => x.cj) / L.length : 0, lugar = (k, x) => x[k] == null ? null : 1 + L.filter(y => y[k] != null && y[k] > x[k]).length;
  L.forEach(x => { x.nq = x.b == null ? null : x.b >= MIN_IQF ? 4 + (x.b - MIN_IQF) / (100 - MIN_IQF) * 3 : 1 + x.b / MIN_IQF * 3; x.nc = 1 + 6 * x.cj / mx; x.nt = x.nq == null ? null : Math.round((x.nq * .6 + x.nc * .4) * 10) / 10; x.harto = x.cj >= pr; });
  L.forEach(x => { x.lb = lugar('b', x); x.lc = lugar('cj', x); x.lt = lugar('nt', x); }); return L;
}
const uno181 = pid => todos181().find(x => x.id === pid) || null;
const PIDE181 = { 'Sobre madurez': 'que coseche más seguido, para que no venga tan madura', 'Rota o aplastada': 'que le eche menos fruta a cada caja', 'Inmadura': 'que deje la fruta clara para la próxima pasada', 'Con cáliz': 'que la saque sin el cáliz', 'Drupéolos blancos': 'que aparte la que viene con granitos blancos', 'Muy chica': 'que aparte la muy chica', 'Moho o pudrición': 'que no eche fruta con moho', 'Insectos': 'que revise que no vengan insectos', 'Hojas o basura': 'que la mande sin hojas' };
// Si merece mejor precio o que se le pague antes. Es solo para cuando lo pidan: subir no se ofrece
function merece181(x) {
  const d = datos116(x.p), tope = d && d.tope > d.hoy ? d.tope : 0, peor = x.D[0], pide = peor && PIDE181[peor.n], veces = (llenas177().find(g => g.pid === x.id) || {}).veces || 0;
  const porq = [x.b == null ? '' : `Su fruta va en ${x.b}% buena, con ${fo181(x.n)}. La planta pide ${MIN_IQF}%.`, `Trae ${cj181(x.cj)} a la semana. ${x.lc === 1 ? 'Es de quien más te llega.' : x.harto ? 'Es más que el promedio.' : 'Es menos que el promedio.'}`, veces > 1 ? `Van ${veces} veces que se pasa de ${k177(tope177())} kilos por caja. Pídele eso primero.` : ''].filter(Boolean);
  const r = (v, t, s, c) => ({ v, t, s, c, porq, tope, pide, d });
  if (!x.firme) return r('falta', 'Todavía no se sabe', `${x.n ? `Tiene ${fo181(x.n)}` : 'No tiene fotos'}. Con ${FIRME181} ya te puedo decir.`, '');
  if (x.b < MIN_IQF) return r('no', 'Por ahora no', `Está bajo el ${MIN_IQF}% de la planta.${pide ? ` Pídele ${pide}.` : ''}`, 'mal');
  if (x.b >= 80 && x.harto) return tope ? r('precio', 'Sí, se lo merece', `Trae buena y harta. Puedes llegar a ${clp(tope)}.`, 'bien') : r('antes', 'Se lo merece, pero no te alcanza', 'Con lo que paga la planta no hay espacio. Ofrécele pagarle antes.', 'bien');
  if (x.b >= 80 || x.harto) return r('antes', 'Mejor págale antes', x.b >= 80 ? 'Trae buena fruta, pero poca. No da para subirle el precio.' : 'Trae harta, pero la calidad es normal. No da para subirle el precio.', 'bien');
  return r('no', 'Mantén el precio', `Calidad normal y pocas cajas.${pide ? ` Para mejorar, pídele ${pide}.` : ''}`, '');
}
const antes181 = 'Si necesita la plata antes del lunes, me avisa y se la adelanto.';
function gana181(L) {   // quién va primero en calidad, dicho con la seguridad que dan las fotos
  const Q = L.filter(x => x.b != null).sort((a, b) => b.b - a.b); if (!Q.length) return null; const A = Q.filter(x => Q[0].b - x.b <= 3), f = A.every(x => x.firme);
  const u = A.at(-1).b; return { A, b: Q[0].b, r: u < Q[0].b ? `${u} a ${Q[0].b}%` : `${u}%`, f, t: A.length > 1 ? 'Van parejos en calidad' : f ? 'La mejor fruta es de' : 'Por ahora, la mejor es de', n: y181(A.map(x => x.nom)) };
}

let VE181 = 'b', PE181 = 'temp';
const CU181 = { ult: 'en su última entrega', sem: 'esta semana', mes: 'a la semana, este mes', temp: 'a la semana' };
function pe181(k) { PE181 = k; ve181(VE181); }
const VISTA181 = [['b', 'Calidad'], ['cj', 'Cantidad'], ['nt', 'Las dos']];
function ve181(k) { VE181 = k; const s = $('#sheetIn'), y = s.scrollTop; hoja181(); s.scrollTop = y; }
function hoja181() {
  if (esSec()) return; F = null; const k = VE181, T = todos181(PE181), B = new Map((PE181 === 'temp' ? [] : todos181()).map(x => [x.id, x])), cu = CU181[PE181], cam = x => { const b = B.get(x.id); return x.b != null && b && b.n > x.n && Math.abs(x.b - b.b) >= 3 ? `${x.b > b.b ? 'Subió' : 'Bajó'} ${Math.abs(x.b - b.b)}, su temporada va en ${b.b}%` : ''; }, g = gana181(T), mx = Math.max(1, ...T.map(x => x.cj)), L = T.slice().sort((a, b) => (b[k] ?? -1) - (a[k] ?? -1) || b.cj - a.cj);
  const val = x => x[k] == null ? '<strong class="no">Sin foto</strong>' : k === 'b' ? `<strong class="${clsFruta(x.b)}">${x.b}%</strong>` : k === 'cj' ? `<strong>${x.cj}</strong>` : `<strong>${nota181(x.nt)}</strong>`;
  const sub = x => k === 'cj' ? `${kg98(x.kg)} ${cu}` : k === 'nt' ? (x.nt == null ? `${cj181(x.cj)} ${cu}` : `${x.b}% buena, ${cj181(x.cj)}`) : x.b == null ? 'Sácale foto al recibir' : cam(x) ? cam(x) : x.firme || PE181 !== 'temp' ? (x.D[0] ? x.D[0].n : fo181(x.n)) : `${fo181(x.n)}, puede cambiar`;
  const an = x => k === 'b' ? x.b || 0 : k === 'cj' ? x.cj / mx * 100 : ((x.nt || 1) - 1) / 6 * 100, l = x => k === 'b' ? x.lb : k === 'cj' ? x.lc : x.lt;
  const top = L.filter(x => l(x) === 1), he = !T.length ? '<small>Sin entregas</small><b>Nadie todavía</b><span>Mira el mes o la temporada</span>' : k === 'b' ? (g ? `<small>${g.t}</small><b>${esc(g.n)}</b><span>${g.r} de fruta buena${g.f ? '' : ', con pocas fotos'}</span>` : '<small>Calidad</small><b>Faltan fotos</b><span>Saca una de la fruta al recibir</span>') : !top.length ? '<small>Las dos juntas</small><b>Faltan fotos</b>' : k === 'cj' ? `<small>Quien más te trae</small><b>${esc(y181(top.map(x => x.nom)))}</b><span>${cj181(top[0].cj)} ${cu}</span>` : `<small>Quien más te conviene</small><b>${esc(y181(top.map(x => x.nom)))}</b><span>Nota ${nota181(top[0].nt)} de 7${top.every(x => x.firme) ? '' : ', con pocas fotos todavía'}</span>`;
  hoja(`<h3 id="me181">Quién trae la mejor fruta</h3>${!S.compras.length ? '<p class="empty">Cuando anotes compras con foto de la fruta, aquí ves quién trae la mejor.</p>' : `
   <div class="seg se181" role="group" aria-label="Ordenar por">${VISTA181.map(([a, t]) => `<button type="button" class="${a === k ? 'on' : ''}" aria-pressed="${a === k}" onclick="ve181('${a}')">${t}</button>`).join('')}</div>
   <div class="seg se181 pe181" role="group" aria-label="Período">${PERS177.map(([a, t]) => `<button type="button" class="${a === PE181 ? 'on' : ''}" aria-pressed="${a === PE181}" onclick="pe181('${a}')">${t}</button>`).join('')}</div>
   <div class="he181">${he}</div>
   <div class="card li181">${L.map(x => `<button type="button" data-pid="${x.id}" onclick="de181('${x.id}')"><em>${l(x) ?? ''}</em>${cara142(x.p)}<span><b>${esc(x.p.nombre.trim())}</b><small>${sub(x)}</small></span>${val(x)}<i class="${k === 'b' && x.b != null ? clsFruta(x.b) : ''}"><u style="width:${an(x)}%"></u>${k === 'b' ? `<s style="left:${MIN_IQF}%"></s>` : ''}</i></button>`).join('')}</div>
   <p class="sub">${k === 'b' ? `La raya es el ${MIN_IQF}% que pide la planta. Hasta 3 puntos de diferencia es un empate.` : k === 'cj' ? `Cajas ${cu}.` : 'La calidad vale un poco más que la cantidad.'} ${PE181 === 'temp' ? 'La temporada es la que vale para decidir un precio.' : 'Sirve para ver si alguien cambió. Para decidir un precio, mira la temporada.'} Míralo a solas.</p>
   <button class="btn p" onclick="quien116()">Me pidieron más precio</button>`}<button class="btn" onclick="cerrar()">Cerrar</button>`);
}
function de181(pid) {
  if (esSec()) return; const x = uno181(pid), T = todos181().length; if (!x) return toast('Todavía no te entrega fruta'); F = null; const m = merece181(x), Q = x.Q.slice(-6), t = (s, v, l, c) => `<div><small>${s}</small><b class="${c || ''}">${v}</b><span>${l}</span></div>`, lu = n => n == null ? 'Sin foto' : `Lugar ${n} de ${T}`;
  hoja(`<div class="de181"><header>${cara142(x.p)}<h3>${esc(x.p.nombre.trim())}</h3></header>
   <div class="tr181">${t('Calidad', x.b == null ? 'Falta' : x.b + '%', lu(x.lb), clsFruta(x.b))}${t('Cajas por semana', x.cj, lu(x.lc))}${t('Nota', x.nt == null ? 'Falta' : nota181(x.nt), x.nt == null ? 'Sin foto' : 'de 7')}</div>
   <h4>Si te pide mejor precio</h4><div class="n116 ${m.c === 'bien' ? 'si' : m.c === 'mal' ? 'no' : ''}"><b>${m.t}</b><span>${m.s}</span></div>${por116(m.porq)}
   ${Q.length ? `<h4>Su fruta en cada entrega</h4><div class="card fe181">${Q.map(q => `<button type="button" onclick="editCompra('${q.c.id}')" aria-label="${Math.round(q.b)}% el ${tNom(q.f)}"><b class="${clsFruta(q.b)}">${Math.round(q.b)}%</b><i class="${clsFruta(q.b)}"><u style="height:${q.b}%"></u></i><small>${corta142(q.f)}</small></button>`).join('')}</div>` : ''}
   ${x.D.length ? `<h4>Lo que más se repite</h4><div class="card df181">${x.D.slice(0, 4).map(d => `<div><span>${esc(d.n)}</span><b>${d.x}%</b><i><u style="width:${d.x / x.D[0].x * 100}%"></u></i></div>`).join('')}</div>${m.pide ? `<p class="sub">Pídele ${m.pide}.</p>` : ''}` : ''}
   ${x.pl ? `<p class="sub">La planta le dio ${x.pl.b}% ${x.pl.n === 1 ? 'a la carga' : `en promedio a las ${x.pl.n} cargas`} donde iba su fruta. Va mezclada con la de los demás, así que no es solo suya.</p>` : ''}
   ${x.vistazo ? `<p class="sub">${x.vistazo === 1 ? 'Una foto todavía no cuenta' : `${x.vistazo} fotos todavía no cuentan`}: falta que la IA buena la${x.vistazo === 1 ? '' : 's'} mire.</p>` : ''}
   <button class="btn p" onclick="pide116('${pid}')">Me pidió más precio</button><button class="btn" onclick="adelanto170('${pid}')">Pagarle antes</button><button class="btn" onclick="hoja181()">Ver a todos</button></div>`);
}

// ---------- Cuando alguien pide más precio, pesa también su fruta ----------
decide116 = (_d => function (d, x, otro) {
  const r = _d.apply(this, arguments); if (x <= d.hoy) return r;
  try {
    const u = uno181(d.p.id); if (!u) return r; const m = merece181(u), por = u.b == null ? `No tiene fotos de su fruta. Trae ${cj181(u.cj)} a la semana.` : `Su fruta: ${u.b}% buena${u.firme ? '' : `, con ${fo181(u.n)} no más`}. Trae ${cj181(u.cj)} a la semana.`, o = { ...r, porq: [por, ...r.porq] };
    if (m.v === 'no' && u.b < MIN_IQF && r.c !== 'no') return { ...o, tit: `Mantén ${clp(d.hoy)}`, sub: 'Primero tiene que mejorar la fruta', c: 'no', fin: d.hoy, di: `Por ahora le mantengo los ${clp(d.hoy)}. La planta me exige buena fruta. Lo que necesito es ${m.pide || 'que venga más firme'}, y ahí lo conversamos.` };
    if (!otro && (m.v === 'antes' || m.v === 'no')) {   // no hay apuro en subir: primero lo que no cuesta plata por kilo
      const a = m.v === 'antes', max = Math.min(r.fin, d.tope); return { ...o, c: 'neg', tit: `Mantén ${clp(d.hoy)}`, sub: `${a ? 'Ofrécele pagarle antes.' : 'Todavía no se lo gana.'}${max > d.hoy ? ` Si igual se quiere ir, puedes llegar a ${clp(max)}` : ''}`, fin: d.hoy, porq: a ? [...o.porq, 'Pagarle antes no te cuesta nada por kilo.'] : o.porq,
        di: `Por ahora le mantengo los ${clp(d.hoy)}, estoy justo con lo que paga la planta. ${a ? `${u.b >= 80 ? 'Usted me trae buena fruta. ' : ''}${antes181}` : m.pide ? `Lo que me sirve es ${m.pide}, y ahí lo conversamos.` : 'Cuando juntemos más fruta, lo vemos de nuevo.'}` };
    }
    if (m.v === 'antes' || m.v === 'precio' && r.c === 'no') { o.di += ` ${u.b >= 80 ? 'Usted me trae buena fruta. ' : ''}${antes181}`; o.porq.push('Pagarle antes no te cuesta nada por kilo.'); }
    return o;
  } catch (e) { console.error('v181', e); return r; }
})(decide116);
detalle116 = (_d => function (pid) {
  const r = _d.apply(this, arguments); try { const x = uno181(pid), q = document.querySelector('#sheetIn .q116'); if (x && q) q.insertAdjacentHTML('afterend', `<button type="button" class="btn" onclick="de181('${pid}')">${x.b == null ? 'Ver su fruta' : `Su fruta: ${x.b}%, ${cj181(x.cj)} por semana`}</button>`); } catch (e) { console.error('v181', e); } return r;
})(detalle116);

// ---------- A la vista en Compras y en Precios a productores ----------
render = (_r => function () {
  const r = _r.apply(this, arguments); try {
    if (esSec()) return r; const m = document.querySelector('#app main'); if (!m || m.querySelector('.me181')) return r;
    if (vista === 'comprar' && S.compras.length) { const a = m.querySelector('.btn.av177'); a?.insertAdjacentHTML('beforebegin', '<button type="button" class="btn av177 me181" onclick="VE181=\'b\';PE181=\'temp\';hoja181()">Quién trae la mejor fruta</button>'); }
    else if (vista === 'inicio') { const c = m.querySelector('.pr116'), g = c && gana181(todos181()); if (g) (c.querySelector('.cj93-h') || c).insertAdjacentHTML('afterend', `<button type="button" class="me181 in181" onclick="VE181='b';PE181='temp';hoja181()"><small>${g.A.length > 1 ? 'Van parejos en calidad' : g.f ? 'La mejor fruta' : 'La mejor fruta, por ahora'}</small><b>${esc(g.n)}</b><span>${g.r}</span></button>`); }
  } catch (e) { console.error('v181', e); } return r;
})(render);

// ---------- El equipo lo sabe, por chat y por voz ----------
function texto181() {
  const L = todos181().sort((a, b) => (b.b ?? -1) - (a.b ?? -1)); if (!L.length) return '';
  return `CALIDAD POR PRODUCTOR (fruta buena en sus fotos; cuántas fotos; defecto que más se repite; cajas por semana; nota de 1 a 7; qué hacer si pide más precio): ${L.map(x => `${x.nom}: ${x.b == null ? 'sin foto' : x.b + '%'}; ${x.n}${x.firme ? '' : ', pocas'}; ${x.D[0] ? x.D[0].n.toLowerCase() : 'nada'}; ${x.cj}; ${x.nt == null ? 'falta' : nota181(x.nt)}; ${merece181(x).t.toLowerCase()}`).join(' | ')}. Hasta 3 puntos es empate. No se ofrece subir, solo si lo piden; pagar antes también es premio. El resultado de la planta es de la carga mezclada, no de uno. Se ve en Compras, Quién trae la mejor fruta.`;
}
const con181 = _f => function (k) { const r = _f.apply(this, arguments); if (esSec() || k === 'elena' || k === 'victoria' || typeof r !== 'string') return r; try { const t = texto181(); return t ? `${t}\n${r}` : r; } catch (e) { console.error('v181', e); return r; } };
todo107 = con181(todo107); hechos134 = con181(hechos134);
function sabe181(q) {
  if (esSec()) return null; const t = llano101(q), p = prod101(t); if (/\d|\b(vitafood|huerto|planta|plantas|analisis|carga|mensaje|escrib\w+|europa|serbia|chile|mundo|variedad\w*|no me|foto)\b/.test(t)) return null;
  const sube = /\bmerec\w+|\b(subir(le)?|subo|subirl[ea]s?|pagar(le)? mas|pago mas)\b.*\bprecio\b|\bprecio\b.*\b(subir(le)?|subo)\b/.test(t), cal = /\bcalidad\b|\b(mejor|peor|buena|mala|bonita|linda)\b.{0,14}\b(fruta|frambuesa)\b|\b(fruta|frambuesa)\b.{0,16}\b(mejor|peor|buena|mala|bonita|linda)\b|\bcomo (es|viene|esta) la (fruta|frambuesa) de\b/.test(t);
  if (p && (sube || cal)) {
    const x = uno181(p.id); if (!x) return null; const m = merece181(x);
    if (sube) return { t: `Si ${x.nom} pide más precio`, n: m.t, L: [['Fruta buena', x.b == null ? 'Sin foto' : x.b + '%'], ['Cajas por semana', x.cj]], nota: m.s, dir: 1, k154: 'raul', voz: `${m.t}. ${m.s} ${m.porq.join(' ')}` };
    return { t: `La fruta de ${x.nom}`, n: x.b == null ? 'Sin foto' : x.b + '% buena', L: [['Lugar en calidad', x.lb ?? 'Falta'], ['Fotos', x.n], ...x.D.slice(0, 2).map(d => [d.n, d.x + '%'])], nota: x.firme || x.b == null ? '' : 'Son pocas fotos, todavía puede cambiar.', dir: 1, k154: 'bruno' };
  }
  if (!/\b(quien|quienes|cual|cuales|productor|productores|ranking|a quien)\b/.test(t) || !(sube || cal)) return null; const L = todos181(); if (!L.length) return null;
  if (sube) { const R = L.map(x => ({ x, m: merece181(x) })), A = R.filter(r => r.m.v === 'precio'), B = R.filter(r => r.m.v === 'antes'); return { t: 'Quién merece mejor precio', n: A.length ? y181(A.map(r => r.x.nom)) : 'Por ahora nadie', L: R.sort((a, b) => (b.x.nt ?? 0) - (a.x.nt ?? 0)).map(r => [r.x.nom, r.m.t]), nota: `${B.length ? `A ${y181(B.map(r => r.x.nom))} mejor pagarle antes si lo pide. ` : ''}No lo ofrezcas tú.`, dir: 1, k154: 'raul' }; }
  const g = gana181(L); if (!g) return { t: 'Quién trae la mejor fruta', n: 'Faltan fotos', L: [], nota: 'Saca una foto de la fruta al recibir.', dir: 1, k154: 'bruno' };
  const O = L.filter(x => x.b != null).sort((a, b) => b.b - a.b), peor = /\b(peor|mala)\b/.test(t); return { t: peor ? 'La fruta más baja' : g.t, n: peor ? `${O.at(-1).nom}, ${O.at(-1).b}%` : g.n, L: (peor ? O.slice().reverse() : O).map(x => [x.nom, `${x.b}%, ${fo181(x.n)}`]), nota: (peor ? O.at(-1).firme : g.f) ? '' : 'Son pocas fotos, todavía puede cambiar.', dir: 1, k154: 'bruno' };
}
const pre181 = _f => function (q) { try { const r = sabe181(q); if (r) return r; } catch (e) { console.error('v181', e); } return _f.apply(this, arguments); };
exacto148 = pre181(exacto148); local101 = pre181(local101); sabe165 = pre181(sabe165);

document.head.insertAdjacentHTML('beforeend', `<style id="css181">
.pe181.se181{grid-template-columns:repeat(4,1fr)!important}.pe181.se181 button{padding-left:2px!important;padding-right:2px!important;min-width:0;font-size:15px}.se181{display:grid!important;grid-template-columns:repeat(3,1fr);margin:0 0 12px!important}.he181{padding:6px 2px 16px}.he181 small,.he181 span{display:block;font-size:16px;color:var(--tx2)}.he181 b{display:block;font-size:34px;line-height:1.1;letter-spacing:-.03em;margin:3px 0 5px}
.li181{padding:4px 16px;margin:0 0 12px}.li181 button{display:grid;grid-template-columns:18px 42px 1fr auto;gap:8px 10px;align-items:center;width:100%;padding:13px 0;border:0;border-top:1px solid color-mix(in srgb,var(--tx) 13%,transparent);background:none;color:var(--tx);font:inherit;text-align:left;cursor:pointer}.li181 button:first-child{border-top:0}.li181 em{font-style:normal;font-size:18px;font-weight:700;color:var(--tx2);text-align:center}.li181 .ca142{width:42px;height:42px;font-size:15px}.li181 span b{display:block;font-size:17px;line-height:1.2}.li181 small{display:block;font-size:14px;line-height:1.3;color:var(--tx2)}.li181 strong{font-size:24px;letter-spacing:-.02em;font-variant-numeric:tabular-nums}.li181 strong.no{font-size:15px;letter-spacing:0;color:var(--tx2)}
.li181 button>i:last-child{grid-column:1/-1;display:block;position:relative;height:9px;border-radius:5px;background:color-mix(in srgb,var(--tx) 12%,transparent)}.li181 u,.df181 u{display:block;height:100%;border-radius:5px;background:var(--ac)}.li181 .bien u{background:var(--ok)}.li181 .reg u{background:var(--warn,#d99a1e)}.li181 .mal u{background:var(--bad)}.li181 s{position:absolute;top:-3px;bottom:-3px;width:3px;margin-left:-1px;border-radius:2px;background:var(--tx)}
#sheetIn .li181 strong.bien,.de181 b.bien,.fe181 b.bien{color:var(--ok)}#sheetIn .li181 strong.reg,.de181 b.reg{color:var(--warn,#d99a1e)}#sheetIn .li181 strong.mal,.de181 b.mal{color:var(--bad)}
.de181 header{display:flex;align-items:center;gap:14px;padding:0 48px 0 0!important;margin:0 0 14px}.de181 h3{margin:0;text-align:left;font-size:25px;line-height:1.12}.de181 h4{margin:22px 0 8px;font-size:18px}.de181 .n116{margin:0 0 6px}.de181 .n116 b{font-size:27px}
.tr181{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.tr181 div{padding:13px 12px;border-radius:18px;background:var(--card);display:flex;flex-direction:column}.tr181 small{font-size:14px;line-height:1.2;color:var(--tx2)}.tr181 b{margin-top:auto;font-size:28px;line-height:1.25;letter-spacing:-.03em;font-variant-numeric:tabular-nums}.tr181 span{font-size:14px;color:var(--tx2)}
.fe181{display:flex;gap:10px;padding:16px}.fe181 button{flex:1 1 0;min-width:0;max-width:64px;padding:0;border:0;background:none;color:var(--tx);font:inherit;text-align:center;cursor:pointer}.fe181 b{font-size:15px;font-variant-numeric:tabular-nums}.fe181 i{display:flex;align-items:flex-end;height:84px;margin:4px 0;border-radius:6px;background:color-mix(in srgb,var(--tx) 9%,transparent)}.fe181 u{width:100%;border-radius:6px;background:var(--ac)}.fe181 .bien u{background:var(--ok)}.fe181 .reg u{background:var(--warn,#d99a1e)}.fe181 .mal u{background:var(--bad)}.fe181 small{font-size:13px;white-space:nowrap;color:var(--tx2)}
.df181{padding:6px 16px 14px}.df181 div{display:grid;grid-template-columns:1fr auto;gap:6px;padding-top:10px;font-size:16px}.df181 i{grid-column:1/3;height:8px;border-radius:5px;background:color-mix(in srgb,var(--tx) 12%,transparent)}
.pr116 .in181{display:grid;grid-template-columns:1fr auto;align-items:center;width:100%;margin:10px 0 0;padding:10px 0;border:0;background:none;color:var(--tx);font:inherit;text-align:left;cursor:pointer}.in181 small{grid-column:1/3;font-size:15px;color:var(--tx2)}.in181 b{font-size:22px;letter-spacing:-.02em}.in181 span{font-size:22px;font-weight:700;color:var(--ok)}
</style>`);
render();
