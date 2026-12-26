'use strict';
// v167: quién saca tal día y cómo está saliendo la fruta. "El lunes sacan Marina y Ana, los Peña no, y está saliendo poca" se anota y se vuelve a sacar la cuenta con la probabilidad de cada uno.
// Probado con sus días de compra hasta el 22-12: contar que entregan todos fallaba en promedio 25 kg por día; contando cada cuánto entrega cada uno, 15 kg.

const sac167 = () => S.cfg.sac167 || {}, fru167 = () => S.cfg.fru167 || [];
const conf167 = (pid, f) => !!sac167()[f]?.includes(pid) && !fuera166(pid, f);
// Cada cuánto entrega: de los días que él compró desde que esa persona partió, cuántos entregó
function vez167(pid, f) {
  const D = new Set(), M = new Set(); let p0 = ''; S.compras.forEach(c => { if (enTemporada(c) && c.fecha < f && diasEntre(c.fecha, f) <= 21) { D.add(c.fecha); if (c.prodId === pid) M.add(c.fecha); } }); [...M].forEach(d => { if (!p0 || d < p0) p0 = d; });
  const n = [...D].filter(d => p0 && d >= p0).length; return { a: M.size, n, pr: (M.size + 1) / (n + 2) };   // con pocos días, la cuenta no se va a los extremos
}
// Lo que le contaron de la fruta: vale una semana, o hasta que le compre de nuevo a esa persona
function nota167(pid, f) { const u = ult166(pid); return fru167().filter(x => (!x.pid || x.pid === pid) && x.f <= f && diasEntre(x.f, f) <= 7 && u <= x.f).at(-1); }
function ajusta167(pid, f, kg) {
  const n = nota167(pid, f)?.n; if (!n) return kg; const V = hist153(pid, f).slice(-5).map(x => x.kg), lo = Math.min(...V), hi = Math.max(...V);
  const v = n < 0 ? (V.length > 1 && lo < kg * .95 ? lo : kg * .8) : (V.length > 1 && hi > kg * 1.05 ? hi : kg * 1.2); return r153(n === -2 ? v * .7 : n === 2 ? v * 1.2 : v);
}
junta152 = (_j => function (f) {
  const J = _j.apply(this, arguments); (sac167()[f] || []).forEach(pid => {   // confirmó: entra aunque no le tocara
    const p = S.productores.find(x => x.id === pid); if (!p || fuera166(pid, f) || J.L.some(x => x.p.id === pid)) return; let H = hist153(pid, f), k = 1; if (!H.length) return; if (diasEntre(H.at(-1).f, f) < 2) k = .5;   // si sacó el día antes, queda menos fruta en la mata
    J.L.push({ p, nom: p.nombre.trim(), kg: r153(da153(H, 'kg') * k), cj: Math.max(1, Math.round(da153(H, 'cj') * k)), V: H.slice(-5).map(x => Math.round(x.kg * 10) / 10), te: 'estable', media: k < 1 });
    J.fuera = J.fuera.filter(n => n !== p.nombre.trim()); J.para = (J.para || []).filter(n => n !== p.nombre.trim());
  });
  J.L.forEach(x => { const av = x.te === 'avisado'; x.cf = !x.ya && conf167(x.p.id, f); x.v = vez167(x.p.id, f); if (!x.ya && !av) { const k = ajusta167(x.p.id, f, x.kg); if (k !== x.kg) { x.cj = Math.max(1, Math.round(x.cj * k / x.kg)); x.antes = x.kg; x.kg = k; } } x.pr = x.ya ? 1 : x.cf || av ? .95 : x.v.pr; });
  J.L.sort((a, b) => b.kg - a.kg); J.tot = suma(J.L, x => x.kg); J.cjT = suma(J.L, x => x.cj); J.kg = suma(J.L, x => x.kg * x.pr); J.cj = Math.round(suma(J.L, x => x.cj * x.pr));
  const X = J.L.filter(x => !x.ya), fijo = J.tot - suma(X, x => x.kg), sd = Math.sqrt(suma(X, x => x.pr * (1 - x.pr) * x.kg * x.kg + x.pr * (.35 * x.kg) ** 2)); J.a = Math.max(fijo, J.kg - sd); J.z = Math.min(J.tot * 1.2, J.kg + sd); return J;
})(junta152);
lista129 = (_l => function (obj) { const f = obj ? obj.f : HOY(); return _l.apply(this, arguments).map(r => conf167(r.p.id, f) ? { ...r, k: r.k === 'pasa' ? 'pasa' : 'toca', sac: 1 } : r).sort((a, b) => ORD129[a.k] - ORD129[b.k]); })(lista129);

// ---------- Anotar ----------
aplica166 = (_a => function (M) {
  const h = HOY(), C = S.cfg.sac167 = S.cfg.sac167 || {}, N = S.cfg.fru167 = S.cfg.fru167 || []; _a.call(this, M.filter(m => m.t !== 's' && m.t !== 'fr'));
  M.forEach(m => {
    if (m.t === 'fr') { S.cfg.fru167 = S.cfg.fru167.filter(x => m.pid ? x.pid !== m.pid : false); if (m.n || m.pid) S.cfg.fru167.push({ f: m.f, pid: m.pid || '', n: m.n }); return; }
    if (m.t === 's') { const c = cos129()[m.pid]; if (c?.p) cos129()[m.pid] = { t: h, v: 1 }; const a = aus166()[m.pid]; if (a && m.f >= a.d && m.f <= a.h) delete aus166()[m.pid]; C[m.f] = [...new Set([...(C[m.f] || []), m.pid])]; return; }
    if (m.t === 'p' || m.t === 'd') Object.keys(C).forEach(f => { if (m.t === 'p' || f >= m.d && f <= m.h) C[f] = C[f].filter(x => x !== m.pid); });
  });
  Object.keys(C).forEach(f => { if (f < h || !C[f].length) delete C[f]; }); S.cfg.fru167 = S.cfg.fru167.filter(x => diasEntre(x.f, h) <= 7);
})(aplica166);

// ---------- Entender ----------
const DIAS167 = t => { const O = [], q = t.replace(/\b(de|en|por|a) la manana\b/g, ' '); if (/pasado manana/.test(q)) O.push(tMas(HOY(), 2)); q.replace(/pasado manana/g, ' ').split(/\s+/).forEach((w, i, W) => { const d = T_DIA.findIndex(x => llano101(x) === w || llano101(x) + 's' === w); if (d >= 0 || w === 'hoy' || w === 'manana') { const f = dia152(w.replace(/^(domingo|sabado)s$/, '$1')); if (f && !O.includes(f)) O.push(f); } }); if (!O.length) { const f = dia152(t); if (f) O.push(f); } return O.sort(); };
const VA167 = /\b((va|van|iba|iban) a (sacar|cosechar|entregar|traer|dar|estar (sacando|cosechando))|sacan?|sacaran?|sacando(?! a\b)|cosechan?|cosecharan?|cosechando|entregan?|entregaran?|traen?|tiene[n]? fruta|estan? (sacando|cosechando))\b/;
const AJ167 = /\b(ganancias?|boletas?|facturas?|plata|precios?|pesos|pag\w+|confianza|recibos?|vales?|rut|telefono|guias?|cuentas?|fotos?|petroleo|diesel|vitafood|huerto|europa|serbia|mercado|quiero|necesito|hay que|febrero|marzo|abril|temporada|vacias|prest\w+|deb\w+)\b/;
const FR167 = /\b(fruta|frambuesas?|cosecha|produccion|matas?)\b/, SALE167 = /\b(sale[n]?|sali\w+|salga|viene[n]?|viniendo|hay|queda|tiene[n]?|sac\w+|cosech\w+|dando|da|dan|carg\w+|produc\w+|madur\w+)\b/;
function cant167(t) {
  const no = /\bno (me |le |les |esta |estan |hay |tiene |tienen |sale |va a |van a )/.test(t); let n = null;
  if (/\b(muy poc[ao]|poquit[ao]|poquisim[ao]|casi nada)\b/.test(t)) n = -2; else if (/\b(much[ao] menos|poc[ao]|menos|baj[oa]n?do|bajo|baj[ao]|escas[ao]|floj[ao])\b/.test(t)) n = -1; else if (/\b(much[ao] mas|muchisim[ao]|hartisim[ao]|llen[oa]s? de)\b/.test(t)) n = 2; else if (/\b(hart[ao]|much[ao]|bastante|mas|buena cantidad|subiendo|subio|cargad[ao]s?)\b/.test(t)) n = 1; else if (/\b(normal|como siempre|igual que siempre)\b/.test(t)) n = 0;
  return n === null || no && n < 0 ? null : no ? -1 : n;
}
// Lee la frase por partes: cada parte dice de quién, qué día y qué pasa
function lee167(raw) {
  const act = S.productores.filter(p => ult166(p.id) && diasEntre(ult166(p.id), HOY()) <= 21), f0 = dia141()?.f || HOY(), M = [], G = { s: 0, n: 0, fr: 0, e: 0 }, DD = []; let ds = [], pend = [], ult = [];
  const P = raw.split(/[,.;:¿?¡!]+(?!\d)/).map(llano101).flatMap(c => c.split(/\bpero\b|\ben cambio\b|\bmientras que\b|\by (?=(?:los |la |el |las )?\w+(?: \w+){0,2} (?:si|no|tampoco)\b)|\by (?=(?:que |me |le |les )?(?:esta|estan|sale|viene|hay|dic\w+|le sale|les sale)\b)/)).map(s => (s || '').trim()).filter(Boolean);
  const todos = P.some(c => /\btodos\b/.test(c)), menos = /\b(menos|excepto|salvo)\b/;
  P.forEach(c => {
    const D = DIAS167(c); if (D.length) { ds = D; D.forEach(d => DD.includes(d) || DD.push(d)); } let N = nombres166(c); const verbo = VA167.test(c) || NO166.test(c) || /\b(no|si|tampoco|tambien)\b/.test(c), can = cant167(c), le = /\b(le|les)\b/.test(c), num = /\b(\d{1,3}|un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta) (cajas?|bandejas?|kilos?)\b/.exec(c);
    if (AJ167.test(c)) { ult = N.length ? N : ult; pend = []; return; }
    if (/\btodos\b/.test(c) && VA167.test(c) && !NO166.test(c)) { const x = menos.test(c) ? nombres166(c.split(menos).pop()) : [], F = ds.length ? ds : [f0]; act.forEach(p => F.forEach(f => M.push(x.includes(p) ? { t: 'd', pid: p.id, d: f, h: f } : { t: 's', pid: p.id, f }))); G.s++; ult = act; return; }
    if (/\b(nadie mas|los demas no|el resto no|los otros no)\b/.test(c)) { G.solo = 1; return; }
    if (N.length && !verbo && can === null && !num) { pend.push(...N); return; } if (pend.length) { N = [...new Set([...pend, ...N])]; pend = []; }
    // Cómo sale la fruta
    if (can !== null && !num && SALE167.test(c) && (FR167.test(c) || N.length || le && ult.length) && !/\b(cajas?|bandejas?|calor|lluvia|agua|viento)\b/.test(c)) { const Q = N.length ? N : le && ult.length && !/\b(todos|productores|ellos)\b/.test(c) ? ult : []; G.fr++; (Q.length ? Q.map(p => p.id) : ['']).forEach(pid => M.push({ t: 'fr', pid, n: can, f: HOY() })); ult = N.length ? N : ult; if (!(N.length && ds.length && VA167.test(c) && D.length)) return; }
    if (!N.length) { if (/^(y )?(ellos |ella |el |ellas )?(tampoco|no|si|tambien)\b/.test(c) && ult.length) N = ult; else return; } ult = N;
    if (num && N.length === 1 && /\b(entreg\w+|tra(e|er|era)|dar?|tiene|tener|sac\w+|cosech\w+)\b/.test(c) && !/\b(mias|dej\w+|entregue|pase|di)\b/.test(c)) { const v = +num[1] || NUM166[num[1]]; if (v <= 400) { G.e++; M.push({ t: 'e', pid: N[0].id, f: ds[0] || f0, ...(/^k/.test(num[2]) ? { kg: v } : { cj: v }) }); } return; }
    if (NO166.test(c) || /\b(no|tampoco)\b/.test(c) && !/\bno se\b/.test(c)) { const z = D.length || !ds.length ? plazo166(c) : { ...plazo166(c), ...(/\bhasta\b|semana/.test(c) || plazo166(c).p ? {} : { d: ds[0], h: ds.at(-1) }) }, y = !z.p && D.length > 1 ? { d: D[0], h: D.at(-1) } : z; G.n++; N.forEach(p => M.push(y.p ? { t: 'p', pid: p.id } : { t: 'd', pid: p.id, d: y.d, h: y.h })); return; }
    if ((VA167.test(c) || /\b(si|tambien)\b/.test(c)) && (ds.length || /\b(van? a|dij\w+|avis\w+|confirm\w+|estan? (sac|cosech)ando)\b/.test(c))) { G.s++; (ds.length ? ds : [f0]).forEach(f => N.forEach(p => M.push({ t: 's', pid: p.id, f }))); if (/\b(solo|solamente|unic[ao]s?|nomas|nada mas)\b/.test(c)) G.solo = 1; }
  });
  if (G.solo) { const si = M.filter(m => m.t === 's'); [...new Set(si.map(m => m.f))].forEach(f => act.filter(p => !si.some(m => m.pid === p.id && m.f === f)).forEach(p => M.push({ t: 'd', pid: p.id, d: f, h: f }))); }
  return { M, G, f: DD[0] || M.find(m => m.f && m.t !== 'fr')?.f || M.find(m => m.t === 'd')?.d || '', DD };
}

// ---------- Lo que sabe Gabriel según la fecha ----------
function etapa167(f) { const E = etapa98(); return f >= E.baja ? 'final' : f >= E.fuerte ? 'fuerte' : f >= E.ini ? 'parte' : f >= E.junta ? 'viene' : f > `${E.y}-01-10` ? 'pausa' : 'primera'; }
function fecha167(n, f) {
  const E = etapa98(), e = etapa167(f), s = Math.max(1, Math.round(diasEntre(f, `${E.y}-01-15`) / 7)), q = s === 1 ? 'más o menos una semana' : `unas ${s} semanas`, W = entregas165(), a = W.at(-1), b = W.at(-2), x = v => coma135(Math.round(v * 10) / 10), d = a && b ? a.por / b.por - 1 : 0;
  const ve = !d || Math.abs(d) < .05 || !n ? '' : d < 0 === n < 0 ? ` Y calza con tus compras: cada entrega ${d < 0 ? 'bajó' : 'subió'} de ${x(b.por)} a ${x(a.por)} kilos en la última semana.` : ` Ojo, tus compras decían otra cosa: cada entrega ${d < 0 ? 'venía bajando' : 'venía subiendo'}, de ${x(b.por)} a ${x(a.por)} kilos.`;
  const T = n < 0 ? { primera: `Por la fecha todavía no debiera acabarse: a la primera flor le ${s === 1 ? 'queda' : 'quedan'} ${q}. Si sale poca ahora, hay que mirar si les falta agua o si les pegó el calor.`, pausa: `Es lo normal en esta fecha. La primera flor se acabó y la segunda parte cerca del ${dia165(E.ini)}.`, viene: `Es normal, falta poco para la segunda. Parte cerca del ${dia165(E.ini)} y ahí vuelve a subir.`, parte: 'La segunda cosecha recién está partiendo, así que debiera subir en las próximas semanas.', fuerte: 'Eso no es normal ahora, porque es cuando más fruta sale. Hay que preguntar por el agua, el calor y si hay fruta enferma.', final: 'Es normal, la temporada se está acabando. Con las primeras heladas se termina.' }
    : n > 0 ? { primera: `Es normal por la fecha: la primera flor está dando y le ${s === 1 ? 'queda' : 'quedan'} ${q}. Después baja hasta febrero, así que hay que aprovecharla ahora.`, pausa: `Es raro para la fecha, puede ser lo último de la primera flor. No cuentes con que siga así: la segunda parte cerca del ${dia165(E.ini)}.`, viene: 'Buena señal, la segunda cosecha se puede estar adelantando. Hay que tener las cajas listas.', parte: 'Calza con la fecha, está partiendo la segunda cosecha y debiera seguir subiendo.', fuerte: 'Es lo que corresponde: esta es la mejor parte de la temporada.', final: 'Aprovéchala, porque queda poco: con el frío se acaba.' }
      : { primera: `Por la fecha está bien: a la primera flor le ${s === 1 ? 'queda' : 'quedan'} ${q}.` };
  return `${T[e] || 'Entonces vuelvo a lo que muestran sus últimas entregas.'}${ve}`;
}

// ---------- La respuesta ----------
const pct167 = x => Math.round(x.pr * 100), ent167 = x => x.v.n > 1 ? `Sacó ${x.v.a} de ${x.v.n} días` : 'Una sola entrega';
const est167 = x => x.ya ? 'Ya recibido' : x.te === 'avisado' ? 'Lo que avisó' : x.cf ? `Confirmó que saca${x.media ? ', sacó el día antes' : ''}` : `${ent167(x)}, ${pct167(x)}%`;
const kl167 = n => `${n} ${n === 1 ? 'kilo' : 'kilos'}`, ran167 = J => [red152(J.a), red152(J.z)];
function tarj167(b, a, sale, pie) {
  const J = b.J, m = Math.max(1, ...J.L.map(x => x.kg), ...(a ? a.J.L.map(x => x.kg) : [])), [lo, hi] = ran167(J);
  return `<div data-ojo><strong>${b.kg} kg</strong></div>${a && a.kg !== b.kg ? `<div class="an166">${cols164([['Antes', a.kg, `${a.kg} kg`], ['Ahora', b.kg, `${b.kg} kg`]])}</div>` : ''}<div>${paso164('Lo más probable', `${lo} a ${hi} kg`)}${Math.round(J.tot) !== b.kg ? paso164('Si entregan todos', `${Math.round(J.tot)} kg`) : ''}${paso164('Cajas con fruta', J.cj === J.cjT ? J.cj : `${J.cj}, máximo ${J.cjT}`)}</div><div>${J.L.map(x => fila165(esc(cor153(x.nom)), est167(x), x.kg, m, `${Math.round(x.kg)} kg`)).join('')}${sale.map(p => fila165(esc(cor153(p.nombre)), 'No saca', 0, m, '0 kg')).join('')}</div>${b.G?.length ? `<div>${b.G.map(x => paso164(`${x.g < 0 ? 'Pierdes' : 'Te queda'} en ${esc(x.n)}`, mil166(x.g), x.g < 0 ? 'mal' : 'ok')).join('')}</div>` : ''}${pie ? `<p>${pie}</p>` : ''}`;
}
const CAN167 = { '-2': 'muy poca fruta', '-1': 'poca fruta', 0: 'lo normal', 1: 'harta fruta', 2: 'mucha más fruta' };
function dice167(M, f) {   // lo que quedó anotado, en palabras
  const act = S.productores.filter(p => ult166(p.id) && diasEntre(ult166(p.id), HOY()) <= 21), sD = [...new Set(M.filter(m => m.t === 's').map(m => m.f))], solo = sD.length && act.length > 2 && act.every(p => M.some(m => m.pid === p.id && m.t !== 'fr')) && M.filter(m => m.t === 'd').length > 1, N = ids => y165([...new Set(ids)].map(i => cor153(prod(i).nombre))), de = t => M.filter(m => m.t === t), O = [];
  const F = [...new Set(de('s').map(m => m.f))], g = {}; F.forEach(x => { const k = de('s').filter(m => m.f === x).map(m => m.pid).join(); (g[k] ||= []).push(x); }); Object.entries(g).forEach(([k, D]) => { const I = k.split(','); O.push(`${y165(D.map(cu166))} ${I.length > 1 ? 'sacan' : 'saca'} ${solo ? 'solo ' : ''}${N(I)}`); });
  if (de('p').length) O.push(`${N(de('p').map(m => m.pid))} no ${de('p').length > 1 ? 'tienen' : 'tiene'} fruta hasta que me avises`); const dd = {}; de('d').forEach(m => (dd[m.d + '|' + m.h] ||= []).push(m.pid)); Object.entries(dd).forEach(([k, I]) => { const [d, h] = k.split('|'); if (solo && sD.includes(d)) return; O.push(`${N(I)} no${sD.length === 1 && sD[0] === d && d === h ? '' : ` ${I.length > 1 ? 'sacan' : 'saca'} ${d === h ? cu166(d) : `hasta el ${tNom(h)}`}`}`); });
  de('e').forEach(m => O.push(`${N([m.pid])} trae ${m.cj ? cj165(m.cj) : kl167(m.kg)}`)); const fr = {}; de('fr').forEach(m => (fr[m.n] ||= []).push(m.pid)); Object.entries(fr).forEach(([n, I]) => O.push(I[0] ? `a ${N(I)} ${I.length > 1 ? 'les' : 'le'} sale ${CAN167[n]}` : `está saliendo ${CAN167[n]}`)); return O.length > 1 ? `${O.slice(0, -1).join(', ')}${O.length > 2 ? ',' : ''} y ${O.at(-1)}` : O[0] || '';
}
function arma167(o) {   // o: { M, f, hip }
  const { M, f, hip } = o, a = foto166(f), b = con166(M, () => foto166(f)), J = b.J, cu = cu166(f), T = [], [lo, hi] = ran167(J), dif = b.kg - a.kg, X = J.L.filter(x => !x.ya), sin = X.filter(x => !x.cf && x.te !== 'avisado'), sale = S.productores.filter(p => J.no.includes(p) || M.some(m => m.t === 'd' && m.pid === p.id && f >= m.d && f <= m.h)), fr = M.filter(m => m.t === 'fr'), dj = dice167(M, f), pc = a.kg ? Math.round(Math.abs(dif) / a.kg * 100) : 0;
  T.push(['raul', `${hip ? `Si ${dj}, ` : `Anotado: ${dj}. `}${dj.includes(cu) ? hip ? '' : 'Quedan ' : (hip ? cu : cap165(cu)) + ' '}${b.kg ? `${dj.includes(cu) && !hip ? '' : 'serían '}unos ${kl167(b.kg)}${dif ? `, en vez de ${a.kg}` : ''}. Lo más probable es entre ${lo} y ${hi}.` : dj.includes(cu) && !hip ? 'cero kilos.' : 'no quedaría fruta que retirar.'}`]);
  if (fr.length) { const n = fr.at(-1).n; T.push(['gabriel', fecha167(n, f)]); if (n && X.some(x => x.antes)) { const x = X.filter(x => x.antes).sort((p, q) => Math.abs(q.antes - q.kg) - Math.abs(p.antes - p.kg))[0]; T.push(['raul', `Para la cuenta usé ${n < 0 ? 'la entrega más chica' : 'la entrega más grande'} que ha tenido cada uno. ${cor153(x.nom)}, por ejemplo, pasa de ${Math.round(x.antes)} a ${kl167(Math.round(x.kg))}.`]); } }
  const top = sin.slice(0, 2), van = X.length;
  if (!b.kg) T.push(['leonidas', `Entonces ${cu} no salgas a retirar. Pregunta quién tiene fruta para la próxima vuelta.`]);
  else if (top.length) T.push(['leonidas', `Falta confirmar a ${y165(top.map(x => cor153(x.nom)))}: ${top.length > 1 ? 'suman' : top[0].kg === 1 ? 'es' : 'son'} ${kl167(Math.round(suma(top, x => x.kg)))} que todavía no son seguros. Lo primero: pregúntales si sacan ${cu}, y me dices.`.replace('pregúntales', top.length > 1 ? 'pregúntales' : 'pregúntale').replace('si sacan', top.length > 1 ? 'si sacan' : 'si saca')]);
  else T.push(['leonidas', `Ya está claro quién saca ${cu}: ${van === 1 ? 'una parada' : van + ' paradas'}. Lleva espacio para ${cj165(J.cjT)}${b.G[0] ? `, y la carga va a ${b.G[0].n}` : ''}.`]);
  return { dir: 1, k154: 'raul', t: `${cap165(cu)}, lo más probable`, n: `${b.kg} kg`, mal: 0, L: [['Entre', `${lo} y ${hi} kg`], ...J.L.map(x => [cor153(x.nom), `${Math.round(x.kg)} kg`]), ...sale.map(p => [cor153(p.nombre), 'No saca'])], nota: T.at(-1)[1], T, M: hip ? null : M, dice: cap165(dj), h165: tarj167(b, a, sale, hip ? 'Es una cuenta de prueba, no quedó anotado.' : 'Quedó anotado. Si algo está mal, di “deshácelo” o dime cómo es.'), falta: null };
}
// "¿Quién saca el lunes?"
function quien167(f) {
  const b = foto166(f), J = b.J, X = J.L.filter(x => !x.ya), si = X.filter(x => x.cf || x.te === 'avisado'), no = X.filter(x => !x.cf && x.te !== 'avisado').sort((a, b) => b.pr - a.pr), cu = cu166(f), nn = L => y165(L.map(x => cor153(x.nom))), [lo, hi] = ran167(J), T = [];
  T.push(['raul', `${si.length ? `${cap165(cu)} ${si.length > 1 ? 'confirmaron' : 'confirmó'} ${nn(si)}.` : `Para ${cu} nadie ha confirmado todavía.`}${J.no.length ? ` ${nn166(J.no)} no ${J.no.length > 1 ? 'sacan' : 'saca'}.` : ''}${no.length ? ` Por lo que han entregado, ${no.length > 1 ? 'los más probables son' : 'queda'} ${y165(no.slice(0, 3).map(x => `${cor153(x.nom)}, ${pct167(x)}%`)).replace(/%, /g, '%; ')}.` : ''} Serían unos ${kl167(b.kg)}, entre ${lo} y ${hi}.`]);
  if (no.length) T.push(['leonidas', `Pregúntales hoy a ${nn([...no].sort((a, b) => b.kg - a.kg).slice(0, 2))}, que son los que más mueven la cuenta. Me dices quién saca y la dejo cerrada.`.replace('Pregúntales', no.length > 1 ? 'Pregúntales' : 'Pregúntale').replace('que son los que más mueven', no.length > 1 ? 'que son los que más mueven' : 'que mueve')]);
  return { dir: 1, k154: 'raul', t: `Quién saca ${cu}`, n: si.length ? nn(si) : 'Nadie ha confirmado', L: X.map(x => [cor153(x.nom), est167(x)]), nota: T.at(-1)[1], T, h165: tarj167(b, null, J.no) };
}
// "¿Y si me falla uno?": cuánto baja la carga sin cada persona
function falla167(f) {
  const b = foto166(f), J = b.J, X = J.L.filter(x => !x.ya); if (X.length < 2) return null; const cu = cu166(f), m = Math.max(...X.map(x => x.kg)), T = Math.round(J.tot), p = X[0], u = X.at(-1);
  return { dir: 1, k154: 'raul', t: `${cap165(cu)}, si te falla uno`, n: `Bajas hasta ${Math.round(p.kg)} kg`, mal: 0, L: X.map(x => [`Sin ${cor153(x.nom)}`, `${T - Math.round(x.kg)} kg`]), nota: `Si entregan todos son ${T} kg.`, T: [['raul', `Si entregan todos, ${cu} son ${kl167(T)}. La baja más grande es sin ${cor153(p.nom)}: quedan ${T - Math.round(p.kg)}, un ${Math.round(p.kg / T * 100)}% menos. Sin ${cor153(u.nom)} casi no se nota, son ${kl167(Math.round(u.kg))}.`], ['leonidas', `Asegura primero a ${cor153(p.nom)}. ${p.cf ? 'Ya confirmó, así que vas bien.' : `Pregúntale si saca ${cu}.`} Contando que siempre alguien falla, lo más probable son ${b.kg}.`]],
    h165: `<div data-ojo><strong>${T} kg si entregan todos</strong></div><div>${X.map(x => fila165(`Sin ${esc(cor153(x.nom))}`, `Quedan ${T - Math.round(x.kg)} kg`, x.kg, m, `−${Math.round(x.kg)} kg`)).join('')}</div><div>${paso164('Lo más probable', `${b.kg} kg`)}</div>` };
}
function persona167(P, f) {
  const b = foto166(f), J = b.J, cu = cu166(f), L = P.map(p => ({ p, x: J.L.find(x => x.p.id === p.id) })), si = L.filter(y => y.x), k = Math.round(suma(si, y => y.x.kg)), T = [];
  L.forEach(({ p, x }) => { const n = cor153(p.nombre), no = fuera166(p.id, f); T.push(['raul', no ? `${n} avisó que no saca ${cu}.` : !x ? `${n} no debiera tener fruta ${cu}, porque le compraste hace muy poco o hace mucho que no entrega.` : x.ya ? `${n} ya te entregó ${kl167(Math.round(x.kg))} ${cu}.` : `${n} te entregaría unos ${kl167(Math.round(x.kg))} ${cu}, en ${cj165(x.cj)}.${x.V?.length > 1 ? ` Sus últimas entregas fueron de ${y165(x.V.slice(-3).map(v => coma135(v)))} kilos.` : ''} ${x.cf || x.te === 'avisado' ? 'Ya confirmó.' : `Que saque ese día es un ${pct167(x)}%: entregó ${x.v.a} de tus ${x.v.n} días de compra.`}`]); });
  const F = si.filter(y => !y.x.ya && !y.x.cf && y.x.te !== 'avisado'); if (F.length) T.push(['leonidas', `${F.length > 1 ? 'Pregúntales' : 'Pregúntale'} si ${F.length > 1 ? 'sacan' : 'saca'} ${cu} y me dices, así el número queda firme.`]);
  return { dir: 1, k154: 'raul', t: `${nn166(P)}, ${cu}`, n: si.length ? `${k} kg` : 'No saca', mal: si.length ? 0 : 1, L: si.map(y => [cor153(y.p.nombre), est167(y.x)]), nota: T.at(-1)[1], T, h165: `<div data-ojo><strong>${si.length ? `${k} kg` : 'No saca'}</strong></div><div>${L.map(({ p, x }) => fila165(esc(cor153(p.nombre)), x ? est167(x) : 'No saca', x ? x.kg : 0, Math.max(1, ...si.map(y => y.x.kg)), x ? `${Math.round(x.kg)} kg` : '0 kg')).join('')}</div>${si.length === 1 && si[0].x.V?.length > 1 ? `<h4>Sus últimas entregas</h4>${cols164(si[0].x.V.map((v, i, V) => [i === V.length - 1 ? 'Última' : '', v, `${coma135(v)}`]))}` : ''}` };
}
situ166 = (_s => function (raw, antes) {
  if (esSec()) return null; raw = String(raw || ''); const t = llano101(raw), n = t.split(' ').length; if (!t || n > 90 || n < 3) return _s.apply(this, arguments);
  const h0 = raw.indexOf('¿'), cab = h0 > 8 ? raw.slice(0, h0) : '', preg = /[¿?]/.test(raw) || /^(y |entonces |oye )*(en )?(cuant\w+|quien\w*|que pasa)\b/.test(t), fd = DIAS167(h0 > 8 ? raw.slice(h0) : raw), f0 = dia141()?.f || HOY();
  if (/\bquien(es)?\b/.test(t) && !/\bno\b/.test(t) && /\b(sac\w+|cosech\w+|confirm\w+|van? a (sacar|entregar|cosechar|estar)|entreg(a|an|ara|aran))\b/.test(t) && !AJ167.test(t) && !/\b(mas|mejor|peor|menos|entregaron|cuant\w+|ayer|pasad\w+|subiendo|bajando)\b/.test(t) && !nombres166(t).length) return quien167(fd[0] || f0);
  if (/\b((si|y si) (me )?(falla|falta|no (me )?(entrega|saca))|sacando a|sin contar a|sin) (a )?(uno|una|un productor|una persona|alguien|alguno|cualquiera)\b/.test(t)) { const r = falla167(fd[0] || f0); if (r) return r; }
  // "¿Cuánta fruta me va a entregar Marina el lunes?"
  if (preg && !cab && /\b(cuant\w+|que tanto|probab\w+)\b/.test(t) && /\b(kilos?|fruta|probab\w+|(va|van) a (sacar|entregar|traer|cosechar))\b/.test(t) && !AJ167.test(t) && !/\b(si|sin|cajas?|bandejas?|entrego|saco|trajo|semana|ayer)\b/.test(t)) { const P = nombres166(t); if (P.length && (fd.length || /\b(van? a|probab\w+)\b/.test(t))) return persona167(P, fd[0] || f0); }
  if (TARDE166.test(t.replace(/\b(como|igual que|lo de) siempre\b/g, ''))) return _s.apply(this, arguments);
  let x = lee167(cab || raw), hip = !cab && (preg || HIP166.test(t) && !/\b(dijo|dijeron|aviso|avisaron)\b/.test(t)); if (cab && !x.M.length) { x = lee167(raw); hip = true; }
  const { M, G } = x; if (!preg && !G.n && !G.fr && !G.e && SI166.test(t) && /\b(tiene[n]?|hay|volv\w+)\b/.test(t) && FR167.test(t)) { const r = _s.apply(this, arguments), P = nombres166(t); return r || (P.length ? arma166({ P, f: fd[0] || f0, tipo: 'v', M: [], ya: 1 }) : null); }
  if (!M.length || !G.s && !G.fr && !(G.n && G.e) && !(G.n > 1)) return _s.apply(this, arguments);   // solo quién falta, o un solo aviso de cajas: ya lo ve la v166
  if (hip && !(/\b(cuant\w+|kilos?|que pasa|como queda\w*)\b/.test(t) && /\b(si|sin|solo|con|suponiendo|sabiendo)\b/.test(t))) return _s.apply(this, arguments); const re = /\b(sabiendo|considerando|teniendo en cuenta|tomando en cuenta|ya que)\b/.test(t); C166 = { P: [...new Set(M.filter(m => m.pid).map(m => m.pid))].map(prod), ts: Date.now() }; const f = fd[0] || x.f || f0; return arma167({ M, f: f < HOY() ? f0 : f, hip: hip && !re });
})(situ166);

// ---------- La cuenta de cada día dice la probabilidad ----------
cuenta152 = (_c => function (q) {
  const r = _c.apply(this, arguments); if (!r || !r.est && !prod101(q)) return r; const f = dia152(q) || dia129(null)?.f || tMas(HOY(), 1), J = junta152(f), p = prod101(q), T = Math.round(J.tot), k = Math.round(J.kg), lej = etapa167(f) !== etapa167(HOY()) ? ' Para esa fecha la fruta cambia de etapa, así que hay que preguntar de nuevo más cerca del día.' : '';
  if (p && !r.est?.todo && r.L.length < 6) { const x = J.L.find(x => x.p.id === p.id); if (x && !x.ya) r.nota = `${est167(x)}. ${r.nota || ''}`.trim(); return r; }
  const no = J.L.filter(x => !x.ya && !x.cf && x.te !== 'avisado'), n1 = fru167().filter(x => !x.pid && diasEntre(x.f, f) <= 7).at(-1)?.n, ex = `${T !== k ? `Si entregan todos serían ${T}.` : ''}${no.length ? ` Falta confirmar a ${y165(no.slice(0, 2).map(x => cor153(x.nom)))}.` : ''}${lej}`.trim();
  r.est.falta = no.slice(0, 2).map(x => cor153(x.nom)); r.est.L.forEach(y => { const x = J.L.find(x => x.nom === y.n); if (x) y.pr = x.ya ? '' : x.cf ? 'Confirmó' : x.te === 'avisado' ? 'Avisó' : `Saca un ${pct167(x)}%`; });
  const co = `${T !== k ? `Si entregan todos, ${T} kg. ` : ''}${n1 ? `Está saliendo ${CAN167[n1]}. ` : ''}${J.no.length ? `No cuento a ${J.no.map(p => cor153(p.nombre)).join(' ni ')}.` : ''}${lej}`.trim();
  r.nota = `${co} ${r.nota.replace(/Ya descuento a [^.]*\.\s*/, '').replace(/Si pasas donde todos\. Con tus entregas anteriores, esta cuenta ha fallado cerca de \d+%\.\s*/, '')}`.trim(); if (r.voz) r.voz = r.voz.replace(/Ya descuento a [^.]*\.\s*/, '').replace('Sale de estudiar todas las entregas de cada uno.', ex); if (!r.est.todo) r.h165 = tarj167(foto166(f), null, J.no); return r;
})(cuenta152);
hechos134 = (_h => function () {
  const r = _h.apply(this, arguments); if (esSec() || typeof r !== 'string') return r; try {
    const A = Object.entries(sac167()).filter(([f]) => f >= HOY()).map(([f, I]) => `${tNom(f)} sacan ${y165(I.map(i => cor153(prod(i).nombre)))}`), B = fru167().filter(x => x.n).map(x => `${x.pid ? cor153(prod(x.pid).nombre) : 'en general'} ${CAN167[x.n]}, dicho el ${tNom(x.f)}`), f = dia141()?.f || HOY(), J = junta152(f);
    return `QUIÉN SACA Y CÓMO SALE LA FRUTA, ya contado en los kilos: ${A.length ? A.join('; ') : 'nadie ha confirmado'}. ${B.length ? `Fruta: ${B.join('; ')}. ` : ''}Probabilidad de que cada uno entregue el ${tNom(f)}, según sus días anteriores: ${J.L.map(x => `${cor153(x.nom)} ${x.ya ? 'ya entregó' : pct167(x) + '%'} con ${Math.round(x.kg)} kilos`).join('; ')}. Lo más probable ese día son ${Math.round(J.kg)} kilos; si entregan todos, ${Math.round(J.tot)}.\n${r}`;
  } catch { return r; }
})(hechos134);
TEMA151.push([/entreg|kilos?|fruta|junt|llev|recib|productor|cosech|sac(a|an|ar)|probab|hoy|manana|semana|lunes|martes|miercoles|jueves|viernes|sabado/, /^QUIÉN SACA/]);
render();
