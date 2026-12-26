'use strict';
// v153: el estudio de cada productor. Mira todas sus entregas, dice cuánto daría cada uno un día, el total, y cuánto le ha errado la cuenta con las entregas que ya pasaron.
// Probado con sus 21 compras hasta el 22-12: mezclar el promedio de las últimas cuatro con la última es lo que menos falla. Los días de más sin comprar no trajeron más fruta, así que ya no suman.
const r153 = n => Math.max(1, Math.round(n));
const cor153 = n => n.trim().split(' ')[0], EST153 = { k: '', e: .3 };
// Entregas de una persona antes de un día. Dos días seguidos son una misma cosecha
function hist153(pid, f) {
  const K = {}, B = {}; S.compras.forEach(c => { if (c.prodId === pid && enTemporada(c) && c.fecha < f && kgNeto(c) > 0) { K[c.fecha] = (K[c.fecha] || 0) + kgNeto(c); B[c.fecha] = (B[c.fecha] || 0) + num(c.bandejas); } });
  const L = []; Object.keys(K).sort().forEach(d => { const u = L[L.length - 1]; if (u && diasEntre(u.f, d) === 1) { u.f = d; u.kg += K[d]; u.cj += B[d]; } else { if (u && diasEntre(u.f, d) > 14) L.length = 0; L.push({ f: d, kg: K[d], cj: B[d] }); } }); return L;   // después de una pausa larga empieza otra cosecha: lo de antes ya no sirve para calcular
}
// De febrero a abril viene la segunda flor: si alguien va subiendo, manda su última entrega y el promedio no lo tira para abajo
const alza153 = f => /^\d{4}-0[234]/.test(f || '');
const da153 = (H, k) => { const m = pro152(H.slice(-4).map(x => x[k])), u = H[H.length - 1]; return alza153(u.f) && u[k] > m ? u[k] : (m + u[k]) / 2; };
// Cuánto le ha errado al total de cada día, calculando solo con lo que se sabía antes de ese día
function error153() {
  const k = S.compras.length + ':' + suma(S.compras, kgNeto); if (EST153.k === k) return EST153.e;
  const F = [...new Set(S.compras.filter(enTemporada).map(c => c.fecha))].sort(), E = [];
  F.forEach(f => { let a = 0, b = 0; new Set(S.compras.filter(c => c.fecha === f).map(c => c.prodId)).forEach(p => { const H = hist153(p, f); if (!H.length || diasEntre(H[H.length - 1].f, f) < 2) return; a += da153(H, 'kg'); b += suma(S.compras.filter(c => c.prodId === p && c.fecha === f), kgNeto); }); if (b > 0) E.push(Math.abs(a - b) / b); });
  EST153.k = k; EST153.n = E.length; return EST153.e = E.length >= 3 ? Math.max(.15, Math.min(.45, suma(E, x => x) / E.length)) : .3;
}
junta152 = function (f) {
  const L = [], fuera = [], para = [], er = error153(), hoy = {}; S.compras.forEach(c => { if (c.fecha === f && enTemporada(c)) { const h = hoy[c.prodId] ||= { kg: 0, cj: 0 }; h.kg += kgNeto(c); h.cj += num(c.bandejas); } });
  S.productores.forEach(p => {
    const nom = p.nombre.trim(), H = hist153(p.id, f), c = cos129()[p.id] || {}, V = H.slice(-5).map(x => Math.round(x.kg * 10) / 10); if (hoy[p.id]) return L.push({ p, nom, ...hoy[p.id], ya: 1, V, te: '' }); if (!H.length) return;
    const u = H[H.length - 1], g = diasEntre(u.f, f); if (g > 14 || c.p && c.t >= u.f) return para.push(nom); if (g < 2) return fuera.push(nom);
    const an = H.slice(0, -1), m = an.length ? suma(an, x => x.kg) / an.length : 0, te = !an.length ? 'una sola entrega' : u.kg < m * .75 ? 'bajando' : u.kg > m * 1.25 ? 'subiendo' : 'estable';
    L.push({ p, nom, kg: r153(da153(H, 'kg')), cj: Math.max(1, Math.round(da153(H, 'cj'))), g, V, te, u });
  });
  L.sort((a, b) => b.kg - a.kg); const kg = suma(L, x => x.kg), fijo = suma(L.filter(x => x.ya), x => x.kg), du = kg - fijo; return { f, L, fuera, para, kg, er, a: fijo + du * (1 - er), z: fijo + du * (1 + er), cj: suma(L, x => x.cj) };
};
cuenta152 = (_c => function (q) {
  const p = prod101(q), est = estudia153(q); if (p && !est && !/\b(cada uno|cada productor|todos)\b/.test(q)) { const r = _c.call(this, q), f = dia152(q) || dia129(null)?.f || tMas(HOY(), 1), x = r && junta152(f).L.find(x => x.p.id === p.id); if (r && x && !x.ya) { r.n = `${x.kg} kg`; r.voz = r.voz.replace(/más o menos \d+ kilos/, `más o menos ${x.kg} kilos`); r.L.push(['Últimas entregas', x.V.map(n => String(n).replace('.', ',')).join(', ') + ' kg']); r.nota = `Va ${x.te}.${r.nota.replace(/^Según las últimas entregas de cada uno\./, '')}`; } return r; }
  let f = dia152(q); if (!f) { const d = dia129(null); f = d ? d.f : tMas(HOY(), 1); } const J = junta152(f), X = J.L; if (!X.length) return null; if (X.every(x => x.ya) && !est) return _c.call(this, q);
  const E = plantas136().map(e => ({ n: e.nom, s: cPlanta(cal137()[e.c.id] || {}, f) })), du = E.filter(e => e.s === 'duda').map(e => e.n), si = E.filter(e => e.s === 'si' || e.s === 'medio').map(e => e.n), cu = f === HOY() ? 'hoy' : `el ${tNom(f)}`, llu = dias112().find(d => d.f === f && d.v === 'no');
  const abre = !E.length ? '' : si.length ? si.length < E.length ? `Ese día recibe ${si.join(' y ')}.` : '' : du.length ? `Pregunta antes si ${du.join(' o ')} ${du.length > 1 ? 'reciben' : 'recibe'} ese día.` : 'Ojo: ese día no recibe ninguna planta.', sin = [J.fuera.length ? `No cuento a ${J.fuera.map(cor153).join(' ni ')}, porque les compraste el día antes.` : '', llu ? 'Ojo con el tiempo: ese día sale que no conviene cosechar.' : ''].filter(Boolean).join(' ');
  const kg = Math.round(J.kg), a = red152(J.a), z = red152(J.z), baja = X.filter(x => x.te === 'bajando').map(x => cor153(x.nom)), sube = X.filter(x => x.te === 'subiendo').map(x => cor153(x.nom)), pct = Math.round(J.er * 100), quien = X.map(x => `${cor153(x.nom)} ${r153(x.kg)}${x.ya ? ' ya recibidos' : x.te ? `, ${x.te}` : ''}`).join('; ');
  return { t: `Llevarías ${cu}, más o menos`, n: `${kg} kg`, L: [['Lo más probable', `${a} a ${z} kg`], ['Cajas con fruta', String(J.cj)], ...X.map(x => [x.nom, `${r153(x.kg)} kg`])], nota: `Si pasas donde todos. Con tus entregas anteriores, esta cuenta ha fallado cerca de ${pct}%. ${sin} ${abre}`.replace(/\s+/g, ' ').trim(),
    est: { a, z, cj: J.cj, todo: est ? 1 : 0, L: X.map(x => ({ n: x.nom, k: r153(x.kg), te: x.ya ? 'ya recibido' : x.te, V: x.V })) },
    voz: `NÚMERO QUE PIDE, dilo con seguridad y sin decir que no se puede saber: ${cu} llevaría a la planta más o menos ${kg} kilos en total, lo más probable entre ${a} y ${z}, en unas ${J.cj} cajas. Sale de estudiar todas las entregas de cada uno. ${sin} ${abre} ${est ? 'DE CADA UNO, dilo entero' : 'DETALLE, solo si lo pide'}, en kilos: ${quien}.`,
    cie: `Cierra con el total: ${cu} son más o menos ${kg} kilos, entre ${a} y ${z}. ${baja.length ? `Que llame antes a ${baja.slice(0, 2).join(' y ')}, que ${baja.length > 1 ? 'vienen' : 'viene'} bajando.` : sube.length ? `${sube[0]} viene subiendo.` : ''} ${si.length ? '' : 'Y que confirme si la planta recibe.'} Máximo 35 palabras.` };
})(cuenta152);
// ¿Pide que estudien a cada productor?
const estudia153 = q => /\b(anali[zsc]\w*|estudi\w+|revis\w+|detall\w+|mir\w+)\b/.test(q) && /\b(productor\w*|cada uno|a todos|ellos|cosecheros?)\b/.test(q) || /\bpor (cada )?(productor|persona)\b|\bcada (productor|uno)\b.*\b(cuant\w+|kilos?)\b|\bcuant\w+\b.*\bcada (productor|uno)\b/.test(q);
const FUT153 = /\b(van? a|vamos a|voy a|ire|\w{2,}(aran|eran|iran|aremos|eremos|iremos)|(llev|sac|junt|entreg|cosech|recib|retir|tra|dar|tendr|saldr)\w*(a|e|ia)|deberia\w*|podria\w*|crees?|creen|calcul\w+)\b/;
lleva152 = (_l => function (q) {
  if (_l.call(this, q)) return true; const f = dia152(q), est = estudia153(q);
  if (/\b(pag\w+|cuanta plata|gan(o|ar|e|ancia)\w*|precios?|petroleo|diesel|vacias?|me deben?|le debo|prest\w+|cuentas?|fotos?|boletas?|guias?|excel|planilla|calidad|analisis de (la )?fruta|que significa)\b/.test(q)) return false;
  if (/\b(ayer|entregue|lleve|compre|junte|vendi|recibi|retire)\b/.test(futu152(q)) || /\b(pasad[oa]s?|anterior(es)?)\b/.test(q.replace(/pasado manana/g, '')) && !(f && FUT153.test(q))) return false;
  if (/\b(cajas?|bandejas?)\b/.test(q) && !/\b(fruta|kilos?)\b/.test(q)) return false;
  const v = /\b(llev|junt|entreg|retir|recib|sac|tra[ei]|cosech|sald|dar[aei]|van a dar|tendr|tener)\w*/.test(q), n = /\b(cuant[oa]s?|cifras?|numero|promedio|total(es)?|aprox\w*|mas o menos|estimad\w+|kilos?)\b/.test(q);
  if (est && !f && q.split(' ').length <= 9 && /\banali[zc]\w*|estudi\w+/.test(q)) return true;
  return est ? n && (v || !!f) && (!!f || FUT153.test(q) || /\b(proxim\w+|semana)\b/.test(q)) : v && n && !!f && FUT153.test(q);
})(lleva152);
// ---------- La temporada, la mira Bruno ----------
const vuelta153 = () => { const J = junta152(dia129(null)?.f || tMas(HOY(), 1)); return Math.round(J.kg); };
function sigue153() { const m = +HOY().slice(5, 7); return m === 12 || m === 1 ? 'Esto es la primera cosecha. En febrero y marzo, con la segunda flor, sube harto: tu tata calcula de 200 a 400 kilos diarios.' : m === 2 || m === 3 ? 'Ya es tiempo de la segunda flor: si suben las entregas, la cuenta sube sola.' : ''; }
function tempo153(q) {
  if (/\b(precios?|pag\w+|plata|diesel|petroleo|dolar|gan(o|ar|e|ancia)\w*|mes(es)? pasad\w+)\b/.test(q)) return null; const m = +HOY().slice(5, 7), fm = /\b(febrero|marzo)\b/.test(q) && (/\b(cuant\w+|kilos?|fruta|sub\w+|vien\w+|aument\w+)\b/.test(q)), su = /\b(sub(e|en|ir|ira|iran|iendo)|aument\w+|mas fruta|mucha fruta|harta fruta|temporada (alta|fuerte)|segunda flor|proyecci\w+|proyect\w+)\b/.test(q) && /\b(fruta|frambuesa|kilos?|cosecha|entregas?|temporada|flor|productor\w*|proyec\w+)\b/.test(q) && /\b(cuando|cuanto|como|va a|van a|despues|adelante|futuro|proyec\w+|flor|temporada)\b/.test(q); if (!fm && !su || !(m === 12 || m <= 3)) return null;
  const v = vuelta153(), C = S.compras.filter(c => enTemporada(c) && kgNeto(c) > 0 && num(c.bandejas)), kc = suma(C, c => num(c.bandejas)) ? suma(C, kgNeto) / suma(C, c => num(c.bandejas)) : 0, cd = kc ? [200, 400].map(k => Math.round(k / kc / 10) * 10) : null; return { t: 'Cómo viene la fruta', n: m === 2 || m === 3 ? 'Es la temporada fuerte' : 'Sube en febrero', L: [['Ahora, por vuelta', v ? `unos ${v} kg` : 'sin datos'], ...(m === 12 || m === 1 ? [['Enero', 'igual o menos']] : []), ['Febrero y marzo', '200 a 400 kg al día'], ...(cd ? [['En cajas', `${cd[0]} a ${cd[1]} al día`]] : [])], nota: 'Lo de febrero y marzo lo calcula tu tata, tus datos todavía no lo muestran. En enero se va acabando la primera flor. Cada compra que anotes ajusta la cuenta.', bru: 1,
    voz: `Ahora junta unos ${v} kilos por vuelta. En enero se va acabando la primera flor, así que puede ser igual o menos. En febrero y marzo viene la segunda flor y su tata calcula de 200 a 400 kilos diarios; es cálculo del tata, los datos todavía no lo muestran. ${cd ? `Serían unas ${cd[0]} a ${cd[1]} cajas diarias. ` : ''}Se prepara antes con más cajas y viendo cuánto recibe cada planta.` };
}
// ---------- Noticias: están en su diario, no hay que salir a buscarlas ----------
function noti153(q) {
  if (!/\b(notici\w+|novedad(es)?)\b/.test(q) || /\b(europa|serbia|polonia|ucrania|mexico|estados unidos|mundo|vitafood|huerto|ayer|semana pasada|como (se|pongo|veo)|donde)\b/.test(q)) return null; const D = DIARIO; if (!D?.noticias?.length || diasEntre(D.fecha, HOY()) > 3) return null;
  const f = D.fecha === HOY() ? 'hoy' : `el ${tNom(D.fecha)}`, N = D.noticias.slice(0, 4), im = (D.importante || []).slice(0, 2);
  return { t: `Tu diario, ${f}`, n: '', L: N.map(x => [x.titulo, x.fuente]), nota: im.join(' '), news: { h: D.titular, f: D.fecha, N: N.map(x => ({ t: x.titulo, r: x.resumen, s: x.fuente, u: /^https?:\/\//.test(x.url || '') ? x.url : '' })) },
    voz: `NOTICIAS DE ${f.toUpperCase()}, de El Diario de la Frambuesa. Lo principal: ${im.join(' ') || D.titular}. También: ${N.slice(0, 3).map(x => `${x.titulo}, según ${x.fuente}`).join('; ')}. Cuéntale lo principal en dos frases, con el número y qué significa para él. No digas que no encontraste nada.` };
}
exacto148 = (_e => function (preg) { const q = llano101(preg); try { const n = noti153(q) || !esSec() && !estudia153(q) && tempo153(q); if (n) return n; } catch (e) { console.error('v153', e); } return _e.apply(this, arguments); })(exacto148);
const directo153 = q => { try { const r = exacto148(q); return r && (r.est || r.news || r.bru || r.dir) ? r : null; } catch (e) { console.error('v153', e); return null; } };
local101 = (_l => function (preg) { return directo153(preg) || _l.apply(this, arguments); })(local101);
// ---------- Cómo se ve ----------
function ficha153(r) {
  if (r.news) return `<strong class="ti153">${esc(r.news.h)}</strong>${r.news.N.map(x => `<div class="no153"><b>${esc(x.t)}</b><span>${esc(x.r || '')}</span>${x.u ? `<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.s)}</a>` : `<small>${esc(x.s)}</small>`}</div>`).join('')}`;
  const e = r.est, m = Math.max(1, ...e.L.flatMap(x => [x.k, ...x.V]));
  return `<div class="ra153"><span>De <b>${e.a}</b> a <b>${e.z}</b> kg</span><span><b>${e.cj}</b> cajas</span></div>${e.L.map(x => `<div class="es153"><span><b>${esc(x.n)}</b>${x.te ? `<small class="${x.te === 'bajando' ? 'ba' : x.te === 'subiendo' ? 'su' : ''}">${x.te[0].toUpperCase() + x.te.slice(1)}${x.pr ? `, ${x.pr.toLowerCase()}` : ''}</small>` : ''}</span><i role="img" aria-label="Entregas anteriores: ${x.V.map(v => String(v).replace('.', ',')).join(', ')} kilos">${x.V.map(v => `<u style="height:${Math.max(8, v / m * 100)}%"></u>`).join('')}<u class="ya" style="height:${Math.max(8, x.k / m * 100)}%"></u></i><em>${x.k} kg</em></div>`).join('')}`;
}
PANT146.dato[1] = (_p => o => { const r = o?.r; return r?.news ? `<div data-ojo>${ficha153(r)}</div>` : r?.est ? `<div data-ojo><strong>${esc(r.n)}</strong></div>${ficha153(r)}<p>${esc(r.nota)}</p>` : _p(o); })(PANT146.dato[1]);
const globo153 = r => r.bru || r.dir ? `<span class="t101">${esc(r.t)}</span><b class="n101 ${r.mal ? 'bad' : ''}">${esc(r.n)}</b><div class="l101">${r.L.map(([a, b]) => `<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div><p class="p101">${esc(r.nota)}</p>` : `<span class="t101">${esc(r.t)}</span>${r.n ? `<b class="n101">${esc(r.n)}</b>` : ''}${ficha153(r)}${r.nota && r.est ? `<p class="p101">${esc(r.nota)}</p>` : ''}`;
resp101 = (_r => function (x, i) {
  if (!x.r || !(x.r.est || x.r.news) || x.esp) return _r.apply(this, arguments);
  return `<div class="b101 yo" data-i="${i}">${esc(x.q)}</div><div class="b101 ella ancho101">${globo153(x.r)}</div>${!esSec() && i === P101.L.length - 1 ? `<div class="s101"><button type="button" onclick="hojaEquipo(P101.L[${i}].q)">Que lo discuta el equipo</button></div>` : ''}`;
})(resp101);
preguntar101 = (_p => function (q) {
  const a = P101.L.length ? P101.L[P101.L.length - 1].q : '', p = conAntes152(q || '', a) || String(q || '').trim(), r = p && directo153(p); if (!r || P101.L.some(y => y.esp)) return _p.call(this, q);
  P101.L.push({ q: p, r, base: p }); if ($('#q101')) $('#q101').value = ''; guarda101(); return pintar101();
})(preguntar101);
// ---------- Chat del equipo: la cuenta sale al tiro y Leonidas cierra ----------
const cierre153 = r => { const e = r.est, b = e.L.filter(x => x.te === 'bajando').map(x => cor153(x.n)); return `Cuenta con unos ${r.n.replace(' kg', ' kilos')}. ${e.falta?.length ? `Pregunta hoy si ${e.falta.length > 1 ? 'sacan' : 'saca'} ${e.falta.join(' y ')} y dímelo, así queda firme.` : e.falta ? 'Ya están todos confirmados.' : b.length ? `Llama antes a ${b.slice(0, 2).join(' y ')}, que ${b.length > 1 ? 'vienen' : 'viene'} bajando.` : 'Vienen todos estables.'}${/Pregunta antes si (.*?) ese día/.test(r.nota) ? ' Y pregunta si la planta recibe ese día.' : ''}`; };
junta134 = (_j => async function (j) {
  if (!j.run && !j.ops && !j.fin && !j.rev && !j.todos && !j.solo) {
    const L = jun134(), pv = L[L.indexOf(j) - 1], q = conAntes152(j.q, pv?.q) || j.q, r = directo153(q);
    if (r && !(r.dir && /^A qué planta/.test(r.t))) { const k = r.news ? 'victoria' : r.bru ? 'bruno' : r.k154 || 'raul', fr = r.news ? r.nota || r.news.h : `${r.t}: ${r.n}`; Object.assign(j, { uno: k, r153: r, ch: `${fr}${r.est ? `. ${r.est.L.map(x => `${cor153(x.n)} ${x.k} kg`).join(', ')}. ${cierre153(r)}` : ''}`, ops: { [k]: { frase: lim134(fr, 170), razon: '' } }, lista: true, _mod: new Date().toISOString() }); guardar(); if ($('#sala134')) sala134(); try { sonar(); } catch { } return ver134(j.id); }
  }
  return _j.call(this, j);
})(junta134);
hila134 = (_h => function (j) {
  const h = _h.apply(this, arguments); if (!j.r153 || !j.lista || /class="vj134"/.test(h)) return h; const i = h.indexOf('<div class="ch150">'), f = h.lastIndexOf('<div class="s101">'); if (i < 0) return h; const k = j.uno, cab = n => `<span class="no134">${nom150(n)}<small>${n === 'leonidas' ? 'Dirige el equipo' : EQ134[n].c}</small></span>`;
  return `<div class="b101 yo" data-j="${j.id}">${esc(j.q)}</div>${dice134(k, `<div class="ch150">${cab(k)}${globo153(j.r153)}</div>`)}${j.r153.est?.todo && sigue153() ? dice134('bruno', `<div class="ch150">${cab('bruno')}<p>${esc(sigue153())}</p></div>`) : ''}${j.r153.est ? dice134('leonidas', `<div class="ch150">${cab('leonidas')}<p>${esc(cierre153(j.r153))}</p></div>`) : ''}${f > 0 ? h.slice(f) : ''}`;
})(hila134);
// ---------- Reunión ----------
// Si pidió el estudio, Raúl va productor por productor y Leonidas cierra con el total
ronda146 = (_r => function (R, T, fin) {
  const r = R?.cta?.r; if (r?.est?.todo && T.length && T[0].k !== 'x') T = [{ k: 'raul', muestra: 'dato', que: 'Parte por el total. Después nombra a cada productor con sus kilos y si viene estable, subiendo o bajando, conversado y sin saltarte a nadie. Esta vez puedes usar hasta 65 palabras.' }, ...(sigue153() ? [{ k: 'bruno', que: `Di solo esto, con tus palabras y en 25 palabras: ${sigue153()}` }] : []), { k: 'leonidas', que: r.cie.slice(0, 290) }];
  else if (r && T.length && T.length < 3 && !T.some(t => t.k !== T[0].k)) { const nom = QUI146.find(k => new RegExp(`\\b${k}\\b`).test(llano101(R.dijo || ''))); if (r.news) T = [{ k: nom || 'victoria', muestra: 'dato', que: 'Cuéntale lo principal de las noticias de hoy en dos frases, con su número y qué cambia para él.' }]; else if (r.bru || r.est) T = [{ ...T[0], k: nom || (r.bru ? 'bruno' : 'raul'), muestra: 'dato', que: 'Contesta directo lo que te preguntó, con ese número, y nada más.' }]; }
  return _r.call(this, R, T, fin);
})(ronda146);
if (!TEMA151.some(x => /SUBE EN FEBRERO/.test(x[1]))) TEMA151.push([/llev|junt|entreg|kilos|fruta|adelante|despues|sub[ei]|proyec|futuro|cajas/, /^LA FRUTA SUBE EN FEBRERO/]);
TEMA151.push([/compr|productor|entreg|\b(como (viene|va|anda))\b/, /^KILOS QUE JUNTARÍA/]);
hechos134 = (_h => function () { const r = _h.apply(this, arguments); return esSec() || !sigue153() ? r : `${r}\nLA FRUTA SUBE EN FEBRERO: ${sigue153()} Los kilos de estos días no sirven para calcular esos meses, y es cálculo del tata, no un dato probado.`; })(hechos134);
// El teléfono a veces entrega la misma frase pegada muchas veces: queda una sola
function unaVez153(s) {
  let W = String(s || '').trim().split(/\s+/); for (let n = Math.min(14, Math.floor(W.length / 2)); n >= 1; n--) for (let i = 0; i + 2 * n <= W.length;) { const k = j => llano101(W.slice(j, j + n).join(' ')); let v = 1; const a = k(i); while (a && i + (v + 1) * n <= W.length && k(i + v * n) === a) v++; if (v >= (n > 2 ? 2 : 3)) W.splice(i + n, (v - 1) * n); i++; } return W.join(' ');
}
oye146 = (_o => function (R, o) { if (o?.texto && !/\d/.test(o.texto)) { const t = unaVez153(o.texto); if (t !== o.texto) o = { ...o, texto: t }; } return _o.call(this, R, o); })(oye146);
// "Tu vuelta" usa los mismos kilos, para que no haya dos números distintos del mismo día
plan141 = (_p => function () {
  const p = _p.apply(this, arguments); if (!p) return p; try { const J = junta152(p.d.f); [...p.L, ...p.fuera].forEach(x => { const y = !x.hecha && J.L.find(y => y.p.id === x.p.id); if (y) x.kg = y.kg; }); p.kg = suma(p.L, x => x.kg); p.pago = suma(p.L, x => x.kg * x.precio); p.gana = p.planta ? p.kg * p.planta.real - p.pago : null; } catch (e) { console.error('v153', e); } return p;
})(plan141);
document.head.insertAdjacentHTML('beforeend', `<style>.ra153{display:flex;justify-content:space-between;gap:12px;font-size:17px;padding:2px 0 8px}.ra153 b{font-variant-numeric:tabular-nums}.es153{display:grid!important;grid-template-columns:1fr 84px 58px;gap:10px;align-items:center;min-height:52px;border-top:1px solid color-mix(in srgb,currentColor 16%,transparent);border-radius:0!important;padding:4px 0}.es153 span b{display:block;font-size:16px;line-height:1.2}.es153 small{font-size:14px;opacity:.72}.es153 small.ba{color:#D9482B;opacity:1}.es153 small.su{color:#2C9A5B;opacity:1}.es153 i{display:flex;align-items:flex-end;justify-content:flex-end;gap:3px;height:34px}.es153 u{width:10px;border-radius:3px 3px 0 0;background:color-mix(in srgb,currentColor 28%,transparent);text-decoration:none}.es153 u.ya{background:#E0407B}.es153 em{font-style:normal;font-weight:700;font-size:18px;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.ti153{display:block;font-size:20px!important;line-height:1.25!important;margin:2px 0 8px}.no153{border-top:1px solid color-mix(in srgb,currentColor 16%,transparent);padding:10px 0;border-radius:0!important}.no153 b{display:block;font-size:16px;line-height:1.3}.no153 span{display:block;font-size:15px;line-height:1.4;opacity:.85;margin-top:3px}.no153 a,.no153 small{display:inline-flex;align-items:center;min-height:32px;font-size:14px;color:inherit;opacity:.8}</style>`);
render();
