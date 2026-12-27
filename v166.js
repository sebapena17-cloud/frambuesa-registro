'use strict';
// v166: lo que él cuenta se anota y se saca la cuenta de nuevo. "Los Peña no me van a entregar" los saca de la vuelta, de los kilos y de las cajas, y el equipo dice cuánto baja y qué se hace.
// También: alguien vuelve a tener fruta, trae más o menos de lo normal, o una planta no recibe. Todo se puede deshacer diciéndolo. No toca compras, pagos ni borra nada.

const ult166 = pid => S.compras.reduce((m, x) => x.prodId === pid && x.fecha > m ? x.fecha : m, '');
const aus166 = () => S.cfg.aus166 || {}, esp166 = () => S.cfg.esp166 || {};
// 'p': no tiene fruta hasta que avise o le compre de nuevo. 'd': no entrega entre dos fechas
function fuera166(pid, f) { const c = cos129()[pid] || {}, a = aus166()[pid]; if (c.p && c.t >= ult166(pid)) return 'p'; return a && f >= a.d && f <= a.h ? 'd' : ''; }
function nada166(pid, ini, fin) { const a = aus166()[pid], d = ini > HOY() ? ini : HOY(); return fuera166(pid, HOY()) === 'p' || !!a && a.d <= d && a.h >= fin; }
const nn166 = P => y165(P.map(p => cor153(p.nombre)));

// ---------- Todas las cuentas de la app lo respetan ----------
junta152 = (_j => function (f) {
  const J = _j.apply(this, arguments), E = esp166(); J.no = S.productores.filter(p => fuera166(p.id, f) && ult166(p.id) && diasEntre(ult166(p.id), f) <= 21 && !J.L.some(x => x.p.id === p.id && x.ya));
  J.L = J.L.filter(x => x.ya || !fuera166(x.p.id, f)); J.fuera = J.fuera.filter(n => !J.no.some(p => p.nombre.trim() === n));
  S.productores.forEach(p => { const e = E[p.id]; if (!e || e.f !== f) return; const kc = kgCaja141(p.id) || 2.2, y = J.L.find(x => x.p.id === p.id); if (y?.ya) return; const kg = r153(e.kg || e.cj * kc), cj = Math.max(1, Math.round(e.cj || e.kg / kc)); if (y) Object.assign(y, { kg, cj, te: 'avisado' }); else J.L.push({ p, nom: p.nombre.trim(), kg, cj, V: [], te: 'avisado' }); J.fuera = J.fuera.filter(n => n !== p.nombre.trim()); });
  J.L.sort((a, b) => b.kg - a.kg); J.kg = suma(J.L, x => x.kg); J.cj = suma(J.L, x => x.cj); const fijo = suma(J.L.filter(x => x.ya), x => x.kg), du = J.kg - fijo; J.a = fijo + du * (1 - J.er); J.z = fijo + du * (1 + J.er); return J;
})(junta152);
lista129 = (_l => function (obj) { const f = obj ? obj.f : HOY(); return _l.apply(this, arguments).map(r => r.k !== 'pausa' && fuera166(r.p.id, f) ? { ...r, k: 'espera', aus: 1 } : r).sort((a, b) => ORD129[a.k] - ORD129[b.k]); })(lista129);
plan141 = (_p => function () { const p = _p.apply(this, arguments); if (p) p.L.forEach(x => { const e = esp166()[x.p.id]; if (e && e.f === p.d.f && !x.hecha) x.cj = Math.max(1, Math.round(e.cj || e.kg / (kgCaja141(x.p.id) || 2.2))); }); return p; })(plan141);
plan98 = (_p => function () {
  const D = _p.apply(this, arguments), fin = masDias(lunes(HOY()), 5), n = D.P.length; D.P = D.P.filter(x => !nada166(x.p.id, HOY(), fin)); if (D.P.length === n) return D;
  D.meta = suma(D.P, x => x.meta); D.dejar = suma(D.P, x => x.dejar); D.con = suma(D.P, x => Math.min(x.hay, x.meta)); D.falta = D.casa === null ? null : Math.max(0, D.dejar - D.casa); D.sobra = D.casa === null ? 0 : Math.max(0, D.casa - D.dejar); return D;
})(plan98);
cajas165 = (_c => function (pid) {
  if (pid && fuera166(pid, HOY()) === 'p') { const c = cor153(prod(pid).nombre), n = tiene98(pid); return { dir: 1, k154: 'raul', t: `Cajas para ${prod(pid).nombre.trim()}`, n: 'No le dejes', L: [['Tuyas que tiene', n]], nota: `Avisó que no tiene fruta.${n > 0 ? ` Recógele las ${n} que tiene.` : ''}`, T: [['raul', `A ${c} no le dejes, porque avisó que no tiene fruta.${n > 0 ? ` Al revés: recógele ${cj165(n)} que tiene tuyas, que en otra casa sirven.` : ''}`]] }; }
  return _c.apply(this, arguments);
})(cajas165);
cuenta152 = (_c => function (q) {
  let f = dia152(q); if (!f) f = dia129(null)?.f || tMas(HOY(), 1); const J = junta152(f), p = prod101(q);
  if (p && J.no.some(x => x.id === p.id)) return { dir: 1, k154: 'raul', t: `${p.nombre.trim()}, ${f === HOY() ? 'hoy' : 'el ' + tNom(f)}`, n: 'No entrega', mal: 1, L: [], nota: fuera166(p.id, f) === 'p' ? 'Avisó que no tiene fruta. Cuando tenga de nuevo, dímelo.' : 'Avisó que ese día no entrega.' };
  const r = _c.apply(this, arguments); if (r && !p && J.no.length) { const t = `Ya descuento a ${nn166(J.no)}, que ${J.no.length > 1 ? 'avisaron' : 'avisó'} que no ${J.no.length > 1 ? 'entregan' : 'entrega'}.`; r.nota = `${t} ${r.nota || ''}`.trim(); if (r.voz) r.voz = r.voz.replace(/(Sale de estudiar)/, `${t} $1`); } return r;
})(cuenta152);

// ---------- Entender lo que cuenta ----------
let C166 = { P: [], ts: 0 }, U166 = null, PE166 = null;   // de quién se hablaba, cómo estaba antes, y lo que falta confirmar
const NUM166 = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, veinte: 20, treinta: 30, cuarenta: 40, cincuenta: 50, cien: 100 };
function nombres166(t) {
  const W = t.replace(/\b(tonio|antonio)\b/g, 'tono').replace(/\bleonidas pena\b/g, ' ').split(/\s+/), N = S.productores.map(p => ({ p, n: llano101(p.nombre).split(' ').filter(x => x.length > 2) })), O = new Set();
  W.forEach((w, i) => {
    N.forEach(x => { if (w === x.n[0]) O.add(x.p); }); const s = N.filter(x => x.n.slice(1).some(a => a === w || a + 's' === w)); if (!s.length || w === 'flores') return;
    const a = W[i - 1] || ''; if (/^penas?$/.test(w) && /^(que|una|da|la|con|tengo|mucha|harta|vale|me)$/.test(a) || s.some(x => x.n.includes(a))) return; s.forEach(x => O.add(x.p));
  }); return [...O];
}
const VE166 = 'entreg\\w+|dar|daran?|da|dan|dio|dieron|tra(?:er|e|en|era|eran|jo|jeron)|vend(?:er|e|en|era|eran)|cosech\\w+|sac(?:ar|a|an|ara|aran|o|aron)';
const NO166 = new RegExp(`\\bno (?:me |nos |le |les |te )*(?:(?:va|van|iba|iban) a |pued\\w+ |podr\\w+ |pud\\w+ |quier\\w+ )?(?:${VE166})\\b|\\bno (?:me |nos |le |les )*(?:va a |van a )?(?:tien\\w+|tener|tendr\\w+|qued\\w+|hay)(?: (?:mas|ya|ni|nada de|nada))*(?: (?:fruta|frambuesas?|nada|mas)|(?= (?:hoy|manana|esta|la|hasta|porque|y|por)\\b)|$)|\\bse (?:me |le |les )?(?:acabo|acabaron|termino|terminaron)\\b|\\bse (?:le |les )?(?:perdio|paso|seco|quemo|mojo) (?:toda )?la (?:fruta|frambuesa)|\\b(?:estan?|quedo|quedaron) sin (?:fruta|frambuesas?)\\b|\\b(?:nadie|ninguno) (?:me |nos )?(?:va a |van a |quiere |puede )?(?:${VE166}|tiene fruta)\\b|\\b(?:dejo|dejaron|paro|pararon) de (?:entregar|cosechar|sacar)\\b`);
const SIN166 = /\b(sin contar (a )?|descontando (a )?|sacando (a )?|quitando (a )?|sin )(los |la |el )?\w+/, HIP166 = /\b(y si|que pasa(ria)? si|si (el |la |los |las )?\w+( \w+){0,3} no\b|en caso|supon\w+|imagin\w+|sin contar|descontando|sacando a|quitando a)\b/;
const SI166 = /\b(ya (tiene|tienen|le queda|les queda|hay)|(tiene|tienen|hay) (fruta )?(de nuevo|otra vez)|si (me )?(va|van) a (entregar|traer|dar)|si (tiene|tienen|entrega|entregan)|volv(io|ieron|era|eran) a (tener|entregar|cosechar))\b/;
const TARDE166 = /\b(ayer|anoche|anteayer|pasad[oa]|nunca|siempre)\b/, AJENO166 = /\b(ganancias?|boletas?|facturas?|plata|precios?|vacias|confianza|ganas|lo mismo|recibo|recibos|vales?|rut|telefono|guias?)\b/;
function plazo166(t) {   // desde cuándo y hasta cuándo no entrega
  const h = HOY(), f0 = dia141()?.f || h, d = dia152(t), m = /\bhasta (el |la )?(proxim[oa] )?(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/.exec(t);
  if (/\bse (me |le |les )?(acab|termin|perdi|sec|quem)|segunda flor|nuevo aviso|\bya no\b|dej(o|aron) de|par(o|aron) de/.test(t)) return { p: 1 }; if (m) return { d: h, h: masDias(d, -1) >= h ? masDias(d, -1) : masDias(d, 6) };
  if (/\b(otra|proxima|siguiente) semana\b|semana que viene/.test(t)) { const l = masDias(lunes(h), 7); return { d: l, h: masDias(l, 6) }; } if (/\besta semana\b|toda la semana/.test(t)) return { d: h, h: masDias(lunes(h), 6) }; if (/\bestos dias\b/.test(t)) return { d: h, h: masDias(h, 3) };
  if (d) return { d, h: d }; if (/\b(no (tien|qued|hay|le qued|les qued)|sin fruta|sin frambuesa)/.test(t)) return { p: 1 }; return { d: f0, h: f0 };
}
const copia166 = () => structuredClone({ cosecha: S.cfg.cosecha || {}, aus166: S.cfg.aus166 || {}, esp166: S.cfg.esp166 || {}, cal137: S.cfg.cal137 || {}, sac167: S.cfg.sac167 || {}, fru167: S.cfg.fru167 || [], baja183: S.cfg.baja183 || {}, vehActivo: S.cfg.vehActivo }), pone166 = c => Object.assign(S.cfg, structuredClone(c));
function aplica166(M) {
  const h = HOY(), A = S.cfg.aus166 = S.cfg.aus166 || {}, E = S.cfg.esp166 = S.cfg.esp166 || {}, C = cos129();
  M.forEach(m => { if (m.t === 'c') { const p = cal137()[m.id] || (S.cfg.cal137[m.id] = { n: comp(m.id).nombre.trim() }); (p.dias ||= {})[m.f] = 'no'; if (p.hd) delete p.hd[m.f]; return; } if (m.t === 'veh') { S.cfg.vehActivo = m.id; return; } if (m.t !== 'e') { delete A[m.pid]; delete E[m.pid]; } if (m.t === 'p') C[m.pid] = { t: h, p: 1, pr: h, m: 1 }; else if (m.t === 'd') { if (C[m.pid]?.p) delete C[m.pid]; A[m.pid] = { d: m.d, h: m.h }; } else if (m.t === 'v') C[m.pid] = { t: h, v: 1 }; else if (m.t === 'x') delete C[m.pid]; else if (m.t === 'e') { if (C[m.pid]?.p) C[m.pid] = { t: h, v: 1 }; delete A[m.pid]; E[m.pid] = { f: m.f, kg: m.kg || 0, cj: m.cj || 0 }; } });
  Object.keys(A).forEach(k => { if (A[k].h < h) delete A[k]; }); Object.keys(E).forEach(k => { if (E[k].f < h) delete E[k]; });
}
function con166(M, fn) { const c = copia166(); try { aplica166(M); return fn(); } finally { pone166(c); } }   // saca la cuenta como si ya estuviera anotado, sin anotarlo
// Cómo queda un día: kilos, cajas, plata, vuelta y cajas de la otra semana
function foto166(f) {
  const J = junta152(f), pago = suma(J.L, x => x.kg * (x.pr ?? 1) * num(x.p.precio)), G = plantas136().filter(e => e.real > 0 && cPlanta(cal137()[e.c.id] || {}, f) !== 'no').map(e => ({ n: nomb166(e.nom), g: J.kg * e.real - pago, real: e.real, duda: cPlanta(cal137()[e.c.id] || {}, f) === 'duda' })).sort((a, b) => b.g - a.g), V = plan141(), s = V && V.d.f === f ? salida161() : null; let W = null; try { W = semana165(true).tot; } catch { }
  return { J, kg: Math.round(J.kg), cj: J.cj, G, V: V && V.d.f === f ? V : null, sal: s ? hhmm141(s.sal) : '', tarde: !!s && f === HOY() && new Date().getHours() * 60 + new Date().getMinutes() > s.sal + 10, W };
}
const nomb166 = n => String(n).trim().replace(/^agr[ií]cola (el )?huerto$/i, 'El Huerto'), mil166 = n => clp(Math.round(Math.abs(n) / 1000) * 1000), cu166 = f => f === HOY() ? 'hoy' : f === tMas(HOY(), 1) ? 'mañana' : `el ${tNom(f)}`;

// ---------- La respuesta: cuánto cambia, qué se hace y quién lo dice ----------
function arma166(o) {   // o: { M, P, f, tipo, ya, hip, pz }
  const { P, f, tipo, hip } = o, lim = P.map(p => ({ t: 'x', pid: p.id })), a = con166(tipo === 'v' ? P.map(p => ({ t: 'p', pid: p.id })) : lim, () => foto166(f)), b = con166(o.M, () => foto166(f)), cu = cu166(f), nn = nn166(P), pl = P.length > 1, dif = a.kg - b.kg, pct = a.kg ? Math.round(Math.abs(dif) / a.kg * 100) : 0, g = b.G[0], g0 = a.G.find(x => x.n === g?.n), T = [], L = b.J.L;
  const an = o.ya ? 'Eso ya lo tengo anotado' : 'Anotado', kilos = n => `${n} ${n === 1 ? 'kilo' : 'kilos'}`, orden = (b.V?.L.filter(x => !x.hecha).map(x => cor153(x.p.nombre)) || []).filter(n => L.some(x => cor153(x.nom) === n && !x.ya)), van = orden.length ? orden : L.filter(x => !x.ya).map(x => cor153(x.nom));
  const vac = tipo === 'n' && P.every(p => fuera166p(o.M, p.id)) ? suma(P, p => Math.max(0, tiene98(p.id))) : 0;
  if (tipo === 'n') {
    const hasta = o.pz.p ? 'hasta que me avises que hay fruta de nuevo' : o.pz.d === o.pz.h ? `por ${cu166(o.pz.d).replace(/^el /, 'el ')}` : `hasta el ${tNom(o.pz.h)}`;
    T.push(['raul', `${hip ? `Sin ${nn}` : `${an}: ${nn} ${pl ? 'quedan' : 'queda'} fuera ${hasta}. Sin ${pl ? 'ellos' : 'esa fruta'}`}, ${cu} ${dif > 0 ? `bajas de ${a.kg} a ${kilos(b.kg)}, un ${pct}% menos` : `quedas en ${kilos(b.kg)}, porque ese día no ${pl ? 'les' : 'le'} tocaba entregar`}.${b.kg ? ` Son unas ${b.cj} cajas con fruta.` : ''}`]);
    if (!b.kg) T.push(['leonidas', `Entonces ${cu} no salgas a retirar. Llama a los demás y pregunta quién tiene fruta para la próxima vuelta.`]);
    else {
      if (van.length) T.push(['bruno', `${van.length > 1 ? `Quedan ${van.length} paradas: ${y165(van)}` : `Queda una sola parada, ${van[0]}`}.${b.tarde ? ' Ya es hora: hay que salir ahora.' : b.sal ? ` La salida ${cu === 'hoy' ? 'es' : 'sería'} como a las ${b.sal}.` : ''}${vac && !hip ? ` Y si pasas por ahí, recoge ${cj165(vac)} vacías que ${pl ? 'tienen' : 'tiene'} ${nn}.` : ''}`]);
      if (g) T.push(['elena', `Con esos kilos ${g.g >= 0 ? `te quedarían unos ${mil166(g.g)}` : `perderías unos ${mil166(g.g)}`} entregando en ${g.n}${g0 && Math.abs(g0.g - g.g) >= 1000 ? `, en vez de ${g0.g < 0 ? 'perder ' : ''}${mil166(g0.g)}` : ''}, sin contar el petróleo.`]);
      const top = L.filter(x => !x.ya).slice(0, 2).map(x => cor153(x.nom)), W = a.W !== null && b.W !== null && a.W !== b.W && o.pz.p ? ` Para la otra semana son ${b.W} cajas que dejar, no ${a.W}.` : '';
      T.push(['leonidas', `${hip ? 'Si pasa eso, se' : 'Se'} sale igual, porque la fruta de los demás no espera.${top.length ? ` Lo primero: llama a ${y165(top)}, que son los que más traen, y pregunta si ${top.length > 1 ? 'tienen' : 'tiene'} más lista.` : ''}${W}`]);
    }
  } else if (tipo === 'v') T.push(['raul', `${o.ya ? 'Ya cuento con' : 'Listo, vuelvo a contar a'} ${nn}. ${cap165(cu)} quedarían unos ${kilos(b.kg)}${b.kg > a.kg ? `, ${b.kg - a.kg} más que antes` : ''}, en ${cj165(b.cj)}.`], ...(van.length && b.sal ? [['bruno', `Son ${van.length} paradas: ${y165(van)}. ${b.tarde ? 'Hay que salir ahora' : `Salida como a las ${b.sal}`}.`]] : []));
  else { const x = L.find(x => x.p.id === P[0].id), y = a.J.L.find(x => x.p.id === P[0].id); T.push(['raul', `${an}: ${nn} trae ${x.cj} ${x.cj === 1 ? 'caja' : 'cajas'}, unos ${kilos(Math.round(x.kg))}${y ? `, y lo normal eran ${Math.round(y.kg)}` : ''}. El total de ${cu} queda en ${kilos(b.kg)}.`]); if (g) T.push(['elena', `Con eso ${g.g >= 0 ? 'te quedarían' : 'perderías'} unos ${mil166(g.g)} en ${g.n}, sin contar el petróleo.`]); }
  const m = Math.max(...a.J.L.map(x => x.kg), ...L.map(x => x.kg), 1), sale = P.filter(p => !L.some(x => x.p.id === p.id)), deci = T.find(x => x[0] === 'leonidas')?.[1] || '';
  const h165 = `<div data-ojo><strong>${b.kg} kg</strong></div>${a.kg !== b.kg ? `<div class="an166">${cols164([['Antes', a.kg, `${a.kg} kg`], ['Ahora', b.kg, `${b.kg} kg`]])}</div>` : ''}<div>${L.map(x => fila165(esc(cor153(x.nom)), est167(x), x.kg, m, `${Math.round(x.kg)} kg`)).join('')}${sale.map(p => fila165(esc(cor153(p.nombre)), 'No entrega', 0, m, '0 kg')).join('')}</div><div>${dif ? paso164(dif > 0 ? 'Baja' : 'Sube', `${pct}%`, dif > 0 ? 'mal' : 'ok') : ''}${Math.round(b.J.tot) !== b.kg ? paso164('Si entregan todos', `${Math.round(b.J.tot)} kg`) : ''}${paso164('Cajas con fruta', b.cj)}${b.G.map(x => paso164(`${x.g < 0 ? 'Pierdes' : 'Te queda'} en ${esc(x.n)}`, mil166(x.g), x.g < 0 ? 'mal' : 'ok')).join('')}${a.W !== b.W && b.W !== null ? paso164('Cajas para la otra semana', b.W) : ''}</div>${hip ? '<p>Es una cuenta de prueba, no quedó anotado.</p>' : tipo === 'n' ? `<p>Quedó anotado. Si fue un error, di que ${esc(nn)} sí ${pl ? 'entregan' : 'entrega'}.</p>` : ''}`;
  return { dir: 1, k154: 'raul', t: tipo === 'n' ? `${cap165(cu)}, sin ${nn}` : `${cap165(cu)}, con ${nn}`, n: `${b.kg} kg`, mal: 0, L: [['Antes', `${a.kg} kg`], ...L.map(x => [cor153(x.nom), `${Math.round(x.kg)} kg`]), ...(tipo === 'n' ? sale.map(p => [cor153(p.nombre), 'No entrega']) : [])], nota: deci, T, h165, M: hip || o.ya ? null : o.M, falta: tipo === 'n' && dif > 0 ? { nn, dif, kg: b.kg, pla: g && g0 ? Math.round(g0.g / 1000) * 1000 - Math.round(g.g / 1000) * 1000 : 0, cu, pl, top: L.filter(x => !x.ya).slice(0, 2).map(x => cor153(x.nom)) } : null, dice: `${nn}: ${tipo === 'n' ? 'no entrega' + (pl ? 'n' : '') : tipo === 'v' ? 'tiene' + (pl ? 'n' : '') + ' fruta de nuevo' : 'aviso de cantidad'}` };
}
const fuera166p = (M, pid) => M.some(m => m.pid === pid && m.t === 'p');
function planta166(raw, t) {   // una planta que no recibe, o que cambia el precio
  const c = planta148(t); if (!c || /[¿?]/.test(raw) || TARDE166.test(t)) return null; const nom = nomb166(c.nombre);
  if (/\bno (me |nos )?(va a |van a |esta |estan |pued\w+ )?(recib\w+|atiend\w+|atender|abr\w+|trabaj\w+|funcion\w+)\b|\b(esta|estan|estara|estaran|va a estar) cerrad[oa]s?\b/.test(t) && !/\bdomingos\b|\bnunca\b|\bsabados\b|feriados/.test(t)) {
    const f = dia152(t) || dia141()?.f || HOY(), M = [{ t: 'c', id: c.id, f }], a = con166([], () => foto166(f)), b = con166(M, () => foto166(f)), o = b.G[0], cu = cu166(f), g0 = a.G.find(x => x.n === nom), T = [['victoria', `Anotado: ${nom} no recibe ${cu}. ${o ? `Queda ${o.n}, que te deja ${clp(Math.round(o.real))} por kilo${g0 ? `, y ${nom} te deja ${clp(Math.round(g0.real))}` : ''}.` : 'No tenemos otra planta que reciba ese día.'}`]];
    if (o) T.push(['elena', `Con los ${b.kg} kilos que esperamos, en ${o.n} ${o.g < 0 ? 'perderías' : 'te quedarían'} unos ${mil166(o.g)}${g0 ? `, contra ${g0.g < 0 ? 'perder ' : ''}${mil166(g0.g)} en ${nom}` : ''}.`]); T.push(['leonidas', o ? `La carga completa va a ${o.n}. Lo primero: llámalos para confirmar que reciben ${b.kg} kilos ${cu} y hasta qué hora.` : `Entonces no retires fruta ${cu}, porque no hay dónde entregarla. Avísales a los productores que no cosechen, y llama a las plantas para ver qué día reciben.`]);
    return { dir: 1, k154: 'victoria', t: `${nom} no recibe ${cu}`, n: o ? `A ${o.n}` : 'No retirar', mal: o ? 0 : 1, L: [['Kilos que esperamos', `${b.kg} kg`]], nota: T.at(-1)[1], T, M, dice: `${nom}: no recibe ${cu}`, h165: `<div data-ojo><strong>${o ? `A ${esc(o.n)}` : 'No retirar'}</strong></div><div>${paso164(`${esc(nom)}, ${cu}`, 'No recibe', 'mal')}${paso164('Kilos que esperamos', `${b.kg} kg`)}${b.G.map(x => paso164(`${x.g < 0 ? 'Pierdes' : 'Te queda'} en ${esc(x.n)}`, mil166(x.g), x.g < 0 ? 'mal' : 'ok')).join('')}</div>` };
  }
  const n = +(/\b([1-5])[. ]?(\d{3})\b/.exec(t) || []).slice(1).join(''); if (n && /\b(baj\w+|sub\w+|cambi\w+|ahora (me )?paga\w*)\b/.test(t) && /\b(precio|kilo|pag\w+|baj\w+|sub\w+)\b/.test(t) && !/\b(si|puede|podria|quiero|deberia)\b/.test(t)) {
    const E = plantas136(), e = E.find(x => x.c.id === c.id); if (!e || !(e.precio > 0) || n === Math.round(e.precio) || Math.abs(n / e.precio - 1) > .35) return null; const pr = grupo133()?.prom || 0, real = Math.round(e.real * n / e.precio), o = E.filter(x => x !== e && x.real > 0).sort((x, y) => y.real - x.real)[0], g = real - pr, va = o && o.real > real ? nomb166(o.nom) : nom;
    PE166 = { ts: Date.now(), m: { t: 'planta', id: c.id, campo: 'precio', a: n, tit: c.nombre.trim(), cam: 'Precio por kilo', de: clp(e.precio), x: clp(n) } };
    const T = [['victoria', `Con ${clp(n)}, en ${nom} el kilo te queda en ${clp(real)} de verdad. Tú pagas ${clp(Math.round(pr))} en promedio, así que ${g < 0 ? 'pierdes' : 'ganas'} ${clp(Math.round(Math.abs(g)))} por kilo.`], ...(o ? [['elena', `En ${nomb166(o.nom)} el kilo te queda en ${clp(Math.round(o.real))}.`]] : []), ['leonidas', `Entonces la próxima carga va a ${va}. Di anótalo y dejo el precio nuevo de ${nom} en la app.`]];
    return { dir: 1, k154: 'victoria', t: `${nom} a ${clp(n)}`, n: `${g < 0 ? 'Pierdes' : 'Ganas'} ${clp(Math.round(Math.abs(g)))} por kilo`, mal: g < 0 ? 1 : 0, L: [['Antes pagaba', clp(e.precio)]], nota: T.at(-1)[1], T, M: null, h165: `<div data-ojo><strong class="${g < 0 ? 'mal' : 'ok'}">${g < 0 ? 'Pierdes' : 'Ganas'} ${clp(Math.round(Math.abs(g)))} por kilo</strong></div><div>${paso164('Pagaba', clp(e.precio))}${paso164('Pagaría ahora', clp(n))}${paso164('Te queda de verdad', clp(real), 'tot')}${paso164('Le pagas al productor', clp(Math.round(pr)))}${o ? paso164(`En ${esc(nomb166(o.nom))} te queda`, clp(Math.round(o.real))) : ''}</div>` };
  }
  return null;
}
// El vehículo en pana, o que no puede salir: se saca la vuelta en el otro
function pana166(raw, t) {
  if (/[¿?]/.test(raw) || TARDE166.test(t) || !/\b(camioneta|furgon|vehiculo|partner|peugeot|hyundai|h100|motor|neumatico)\b/.test(t) || !/\b(se (me |le )?(echo a perder|rompio|pincho|quedo|murio|calento|fundio)|no (me )?(prende|parte|funciona|anda|arranca)|en pana|esta (mal[oa]|pinchad[oa])|en el taller)\b/.test(t)) return null;
  const a = vehAct(), V = S.cfg.vehiculos, malo = V.find(v => llano101(v.nombre).split(' ').some(w => w.length > 3 && t.includes(w))) || a, o = V.find(v => v.id !== malo.id), f = dia141()?.f || HOY(), b = foto166(f), cu = cu166(f), g = b.G[0], van = b.J.L.filter(x => !x.ya).map(x => cor153(x.nom)), T = [];
  if (o) { T.push(['bruno', `${o.id === a.id ? `La vuelta ya estaba en el ${o.nombre}, así que no cambia` : `Anotado: la vuelta de ${cu} pasa al ${o.nombre}`}. Son ${b.cj} cajas en ${van.length} paradas. Rinde ${coma135(num(o.rend))} kilómetros por litro, y el otro ${coma135(num(malo.rend))}.`]); }
  T.push(['raul', `Hay ${b.kg} kilos esperando ${cu}. ${o ? 'Si ese vehículo tampoco se puede usar, ' : 'Sin vehículo, '}avísale altiro a ${y165(van)} que no cosechen, y pregunta quién puede traer la fruta.`]);
  if (g && g.g > 0) T.push(['elena', `Si no se retira, dejas de ganar unos ${mil166(g.g)}, sin contar el petróleo. No conviene arrendar algo que cueste más que eso.`]);
  T.push(['leonidas', o ? `Se hace la vuelta en el ${o.nombre}. Lo primero: confirma que está disponible y con petróleo.` : 'Lo primero: llama a los productores antes de que sigan cosechando.']);
  return { dir: 1, k154: 'bruno', t: `Vuelta de ${cu}`, n: o ? `En el ${o.nombre}` : 'Sin vehículo', L: [['Kilos', `${b.kg} kg`], ['Cajas', b.cj]], nota: T.at(-1)[1], T, M: o && o.id !== a.id ? [{ t: 'veh', id: o.id }] : null, dice: `${malo.nombre} en pana, vuelta en ${o ? o.nombre : 'nada'}`, h165: `<div data-ojo><strong>${o ? `En el ${esc(o.nombre)}` : 'Sin vehículo'}</strong></div><div>${paso164(esc(malo.nombre), 'En pana', 'mal')}${paso164('Kilos esperando', `${b.kg} kg`)}${paso164('Cajas con fruta', b.cj)}${paso164('Paradas', van.length)}</div>` };
}
// Lee una frase y devuelve la respuesta completa, o null si no es de esto. No guarda nada: eso lo hace guarda166
function situ166(raw, antes) {
  if (esSec()) return null; raw = String(raw || ''); const t = llano101(raw).replace(/\s+/g, ' ').trim(), n = t.split(' ').length; if (!t || n > 70) return null;
  if (n <= 7 && /^(ya |oye |si |bueno |dale )*(anot\w+|registr\w+|guard\w+)( (eso|esto|lo|ahora|entonces|por favor|pues|po|tu|ustedes))*$/.test(t)) {
    if (PE166 && Date.now() - PE166.ts < 3e5) { const m = PE166.m; return { dir: 1, k154: 'victoria', t: m.tit, n: m.x, L: [['Antes', m.de]], nota: 'Precio nuevo anotado.', T: [['victoria', `Listo, ${nomb166(m.tit)} queda a ${m.x} el kilo. Antes estaba a ${m.de}.`]], p138: m, h165: `<div data-ojo><strong>${m.x}</strong></div><div>${paso164('Antes', m.de)}${paso164('Ahora', m.x, 'tot')}</div>` }; }
    if (U166 && Date.now() - U166.ts < 25e3) return { ...U166.r, M: null };   // dijo "anótalo" encima de la respuesta: se da completa
    if (U166 && Date.now() - U166.ts < 3e5) return { ...U166.r, M: null, T: [[U166.r.k154, `Ya quedó anotado. ${U166.r.dice}.`]] }; if (antes && antes !== raw) { const r = situ166(antes); if (r) return r; } return null;
  }
  if (n <= 8 && U166 && Date.now() - U166.ts < 9e5 && /\b(deshaz(lo)?|deshac\w*|deshag\w*|borr(a|en|ar)(lo|enlo)?|quit(a|en|ar)(lo|enlo)?|me equivoque|era mentira|vuelve atras)\b/.test(t)) return { dir: 1, k154: 'raul', t: 'Quedó como antes', n: 'Deshecho', L: [], nota: U166.r.dice, T: [['raul', `Listo, lo deshice. Queda como estaba antes.`]], volver: 1, h165: `<div data-ojo><strong>Deshecho</strong></div><p>${esc(U166.r.dice)}</p>` };
  if (/\b(quien|quienes)\b.*\b(no (me )?(va|van|entreg|tien)|sin fruta)/.test(t)) { const X = S.productores.filter(p => fuera166(p.id, dia141()?.f || HOY())); return { dir: 1, k154: 'raul', t: 'No entregan por ahora', n: X.length ? nn166(X) : 'Nadie ha avisado', L: X.map(p => [p.nombre.trim(), fuera166(p.id, HOY()) === 'p' ? 'Sin fruta' : `Hasta el ${tNom(aus166()[p.id]?.h || HOY())}`]), nota: '', T: [['raul', X.length ? `${nn166(X)} ${X.length > 1 ? 'avisaron que no entregan' : 'avisó que no entrega'}. Ya los tengo descontados.`.replace('los tengo descontados', X.length > 1 ? 'los tengo descontados' : 'lo tengo descontado') : 'Nadie ha avisado que no entrega. Cuento con todos los que tocan.']] }; }
  const pl = planta166(raw, t) || pana166(raw, t); if (pl) return pl;
  const h0 = raw.indexOf('¿'), dec = h0 > 8 ? llano101(raw.slice(0, h0)) : t, preg = /[¿?]/.test(raw), hecho = !preg || h0 > 8 && NO166.test(dec) || /\b(sabiendo|dandose cuenta|considerando|tomando en cuenta|teniendo en cuenta|ya que|acuerd\w+|si ya te dije|pero)\b/.test(t); let P = nombres166(t); const act = S.productores.filter(p => ult166(p.id) && diasEntre(ult166(p.id), HOY()) <= 21);
  if (/\bpor ?que\b/.test(t) && preg && /\b(por ?que)\b.*\bno\b/.test(t) && h0 <= 8) return null; if (TARDE166.test(t) && !/\bse (le |les )?acab/.test(t)) return null;
  const neg = NO166.test(t) && !(AJENO166.test(t) && !/\bfruta|frambuesa/.test(t)), sin = !neg && SIN166.test(t) && P.length && /\b(cuant\w+|kilos?|recib\w+|junt\w+|llev\w+|qued\w+)\b/.test(t);
  // "Solo la Marina me va a entregar": los demás no
  if (!neg && P.length && /\b(solo|solamente|unic[oa]s?|nada mas|nomas)\b/.test(t) && /\bentreg\w+|\btraer|\btien\w+ fruta/.test(t) && !/\d|cajas|kilos/.test(t) && act.length > P.length) { const f = dia152(t) || dia141()?.f || HOY(), Q = act.filter(p => !P.includes(p)), pz = { d: f, h: f }; return arma166({ P: Q, f, tipo: 'n', pz, hip: !hecho, M: Q.map(p => ({ t: 'd', pid: p.id, ...pz })) }); }
  if (neg && !P.length) { if (/\b(nadie|ninguno|todos)\b/.test(t)) P = act; else if (/\b(el|ella|ellos|ellas|me|nos|le|les)\b/.test(t) && Date.now() - C166.ts < 24e4) P = C166.P; else if (antes) P = nombres166(llano101(antes)); if (!P.length) return null; }
  if (!P.length) return null; C166 = { P, ts: Date.now() };
  if (neg || sin) {
    // "Los Peña no, pero la Marina sí": quien va con sí no se saca
    const cl = t.split(/\bpero\b|\ben cambio\b|\by (?=\w+( \w+)? si\b)/); if (cl.length > 1) { const si = cl.filter(x => !NO166.test(x) && /\bsi\b/.test(x)).flatMap(nombres166); if (si.length < P.length) P = P.filter(p => !si.includes(p)); }
    const pz = plazo166(t), f0 = dia141()?.f || HOY(), f = pz.p ? dia152(t) || f0 : f0 >= pz.d && f0 <= pz.h ? f0 : pz.d, M = P.map(p => pz.p ? { t: 'p', pid: p.id } : { t: 'd', pid: p.id, d: pz.d, h: pz.h }), hip = sin || HIP166.test(t) && !/\bdijo|dijeron|aviso|avisaron\b/.test(t) || !hecho, ya = P.every(p => { const x = fuera166(p.id, f); return x === 'p' || x === 'd' && !pz.p; });
    if (preg && hip && !/\b(cuant\w+|que (hago|hacemos|pasa)|y si|kilos?|como quedo)\b/.test(t)) return null; return arma166({ P, f, tipo: 'n', pz, M, hip: ya ? false : hip, ya });
  }
  if (preg) return null; const X = P.filter(p => fuera166(p.id, HOY()) || fuera166(p.id, dia141()?.f || HOY())), f = dia152(t) || dia141()?.f || HOY();
  const m = /\b(\d{1,3}|un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|veinte|treinta|cuarenta|cincuenta|cien) (cajas?|bandejas?|kilos?)\b/.exec(t), mit = /\bla mitad\b/.test(t) ? .5 : /\bel doble\b/.test(t) ? 2 : 0;
  if (P.length === 1 && (m || mit) && /\b(va a|van a|dijo que|aviso que|hoy|manana|me (trae|entrega|tiene)|tiene)\b/.test(t) && /\b(entreg(a|ar|ara)|tra(e|er|era)|dar(a|me)?|va a tener|tiene|sac(a|ar|ara)|cosech(a|ar|ara))\b/.test(t) && !/\b(mias|vacias|prest\w+|deb\w+|dej\w+|pag\w+|le (entregue|di|pase))\b/.test(t)) {
    const v = m ? +m[1] || NUM166[m[1]] : 0, x = junta152(f).L.find(x => x.p.id === P[0].id); if (x?.ya || !m && !x) return null; const e = m ? /^k/.test(m[2]) ? { kg: v } : { cj: v } : { kg: x.kg * mit }; if ((e.kg || e.cj * 2) > 900) return null; return arma166({ P, f, tipo: 'e', M: [{ t: 'e', pid: P[0].id, f, ...e }] });
  }
  if (X.length && SI166.test(t)) return arma166({ P: X, f, tipo: 'v', M: X.map(p => ({ t: 'v', pid: p.id })) }); return null;
}
function guarda166(r) {
  if (!r) return; try {
    if (r.volver && U166) { pone166(U166.c); try { aplicarVeh(); } catch { } anotar('Editó', `Se deshizo: ${U166.r.dice}`); U166 = null; } else if (r.p138) { if (aplica138(r.p138)) PE166 = null; } else if (r.M) { U166 = { c: copia166(), ts: Date.now(), r: { ...r, M: null } }; aplica166(r.M); if (r.M.some(m => m.t === 'veh')) try { aplicarVeh(); } catch { } anotar('Aviso', r.dice); } else return;
    guardar(); try { aplica122(); if (vista !== 'mas/clima') pone129(); } catch { }
  } catch (e) { console.error('v166', e); }
}

// ---------- En la llamada ----------
// Algo que pasó en el negocio y que no tiene cuenta fija: qué cambia y qué se hace, sin consuelo
const PASO166 = /\b(me (dijo|dijeron|aviso|avisaron|conto|contaron|llamo|llamaron)|anot(a|en|alo|enlo)|se (me )?(rompio|echo a perder|pincho|corto|perdio|cayo|murio|paso)|no (prende|parte|funciona|alcanz\w+))\b/, NEG166 = /\b(camioneta|furgon|vehiculo|neumatico|motor|pesa|bateria|cosech\w+|frambuesas?|fruta|productor\w*|planta|cajas?|bandejas?|kilos?|plata|precio|carga|chofer|vitafood|huerto|tata|secretaria|cliente\w*)\b/;
const HACE166 = 'Te avisó algo que pasó en el negocio. Primera frase: qué cambia para hoy o esta semana, con el número de los DATOS que corresponda. Segunda: qué se hace, concreto. Prohibido consolar, decir pucha o qué mala, comentar cómo se siente o preguntarle algo.';
mesa146 = (_m => async function (R, o) {
  const yo = () => [...R.acta].reverse().find(x => x.k === 'yo')?.t || '';
  const da = (m, d) => { let r = null; try { r = situ166(d, yo()); } catch (e) { console.error('v166', e); } if (!r) return null; guarda166(r); const T = r.T.map(([k, x]) => ({ k, muestra: 'dato', dice: habla164(x), que: 'Di solo esto', guion: 1, ya157: 1 })); T.r165 = { r, L: [...T] }; return { ...(m || { fin: false, medias: false, mira: false }), dijo: d, preg: d, tipo: 'dato', busca: '', cta: null, T }; };
  if (o?.texto) { const j = da(null, o.texto); if (j) return j; } const m = await _m.apply(this, arguments); if (!m?.dijo || m.fin || m.medias || m.mira) return m; if (!o?.texto) { const j = da(m, m.dijo); if (j) return j; }
  try {
    const d = m.dijo, t = llano101(d); if (T_FIJO166(m.T) || m.busca || !cuenta155(d) || PENA150.test(t) || !(NEG166.test(t) || PASO166.test(t)) || pide164(d) || abre157(d)) return m;
    if (PASO166.test(t) && !/\d{7,}|@/.test(d.replace(/[\s.-]/g, ''))) { aplica138({ t: 'nota', a: lim134(d.replace(/[,.\s]*\ban[oó]t(a|en)(lo|enlo)?\b[,.\s]*/gi, ' ').trim(), 220) }); guardar(); }
    const k = area159(d) || quien151(d) || 'raul', k1 = k === 'leonidas' ? 'raul' : k; return { ...m, tipo: 'charla', cta: null, T: [{ k: k1, muestra: '', ap: 1, que: HACE166 }, { k: 'leonidas', muestra: '', ap: 1, que: 'Cierra con la decisión y lo primero que hay que hacer hoy, en una frase. Sin consolar, sin felicitar y sin preguntar.' }] };
  } catch (e) { console.error('v166', e); return m; }
})(mesa146);
const T_FIJO166 = T => !!(T && (T.r165 || T.x165 || T.j164 || T.s164 || T.ex164 || T.some(t => t.dice || t.guion)));

// "Discutan cómo recuperamos esos kilos": se discute de esos kilos, no de otra cosa
let FA166 = null;
abre164 = (_a => function (o) {
  FA166 = null; const x = U166 && Date.now() - U166.ts < 18e5 && U166.r.falta; if (!x || o.obj || !/recuper|esos kilos|reempla|compens|sin ellos|sin (los|la|el) |falta|que hacemos/.test(llano101(o.q))) return _a.apply(this, arguments);
  o.q = `${o.q}. Se trata de los ${x.dif} kilos que faltan ${x.cu} porque ${x.nn} no ${x.pl ? 'entregan' : 'entrega'}: quedan ${x.kg}. Discutan solo cómo recuperarlos, hoy y la próxima semana.`; FA166 = x; o.corta = 1; o.k = 'bruno'; o.no = ['planta', 'peso', 'febrero'];
  const u = (k, muestra, dice) => ({ k, muestra, dice: habla164(dice), que: 'Di solo esto', guion: 1, ya157: 1 });
  return [u('leonidas', '', `Faltan ${x.dif} kilos sin ${x.nn}. Raúl, parte tú: ¿de dónde los sacamos?`), u('raul', 'entregan', x.top.length ? `Lo más rápido es llamar a ${y165(x.top)}, que son los que más traen, y ver si alcanzan a juntar un poco más.` : 'Hoy no queda nadie más que retire, así que hay que mirar la próxima vuelta.')];
})(abre164);

fijo164 = (_f => function () {   // sin IA disponible, la misma discusión con las cuentas de la app
  const x = FA166, id = x && ideas164(['planta', 'peso', 'febrero']).find(i => !i.ya); if (!x || !id) return _f.apply(this, arguments);
  return { T: [{ k: 'bruno', m: 'entregan', t: `Eso puede ayudar hoy, Raúl, pero no lo daría por hecho. Si nadie tiene más fruta, se sale con los ${x.kg} kilos que hay y no se alarga la vuelta.` },
    { k: 'elena', m: '', t: `Yo le pondría plata al tema.${x.pla >= 500 ? ` Esos ${x.dif} kilos son unos ${mil166(x.pla)} menos ${x.cu}.` : ` Son ${x.dif} kilos, y la plata que se pierde es poca.`} No conviene pagar más caro por recuperarlos: se nos iría toda la ganancia.` },
    { k: 'raul', m: '', t: `Ahí sí te discuto, Elena. Hoy es poco, pero si ${x.nn} ${x.pl ? 'siguen' : 'sigue'} sin fruta se repite toda la semana. Yo buscaría un productor nuevo en la misma ruta, al precio de siempre.` },
    { k: 'leonidas', m: 'propuesta', t: `Quedamos así. Hoy se llama a los que más traen, sin subir el precio. Y esta semana buscamos un productor nuevo en la misma ruta, y vemos sus primeras tres entregas. ¿La aprobamos así?` }], prop: pro164(id) };
})(fijo164);

guion164 = (_g => async function (R, o, d) { if (FA166 && !o.obj && o.no?.length === 3) return fijo164(); return _g.apply(this, arguments); })(guion164);   // estas cuentas ya están hechas: no hay que esperar a la IA

// Una cifra exacta se lee tal cual: contada con sus palabras, la voz alcanzó a cambiar un precio
function frase166(r) {
  const v = /^NÚMERO QUE PIDE[^:]*:\s*([\s\S]+)$/.exec(r.voz || ''); if (v) return cap165(v[1].split(/\s(?=[A-ZÁÉÍÓÚÑ]{4,}\b)/)[0].replace(/ Sale de estudiar[^.]*\./, '').replace(/^(\S+(?: \S+){0,3}) llevaría a la planta más o menos/, '$1 llevarías a la planta unos').replace(/\s+/g, ' ').trim()); if (r.voz || !/\d/.test(String(r.n)) || !r.t) return ''; const l = (r.L || []).find(x => /te deja de verdad/.test(x[0])); let m;
  if (m = /^(.+) te paga por kilo$/.exec(r.t)) return `${nomb166(m[1])} te paga ${r.n} por kilo.${l ? ` Contando lo que pesan ellos y la caja, te quedan ${l[1]}.` : ''}`; if (m = /^Le pagas a (.+) por kilo$/.exec(r.t)) return `A ${cor153(m[1])} le pagas ${r.n} por kilo.`;
  if (/^La que más anuncia/.test(r.t)) return `${(r.L || []).map(([a, b]) => { const y = /^(.+), te deja (.+)$/.exec(a); return y ? `${nomb166(y[1])} te paga ${b} por kilo, y de verdad te quedan ${y[2]}` : ''; }).filter(Boolean).join('. ')}.`;
  return `${r.t}: ${r.n}.`;
}
ronda146 = (_r => function (R, T, fin) {
  const r = R?.cta?.r, t = T?.[0]; if (!fin && r && R.tipo === 'dato' && t && !T.r165 && !T.j164 && !r.partes && !t.dice && t.muestra === 'dato') { const f = frase166(r); if (f) T[0] = { ...t, dice: habla164(f), que: 'Di solo esto', guion: 1, ya157: 1 }; } return _r.apply(this, arguments);
})(ronda146);

// ---------- La pantalla solo si es de lo que preguntó ----------
const PAN166 = { dejan: /deja|gan|perd|conviene|precio/, entregan: /entreg|kilos|quien|trae/, precios: /precio|pag|a cuanto/, comparar: /pag|deja|convien|mejor|precio|pes[ao]|descuent|por ?que|gan|cual|adonde|a donde/, porventa: /pag|deja|gan|venta|vend/, peso: /pes[ao]|kilos de menos|descuent/, asi: /numeros|como (vamos|estamos|va)|negocio|resumen/, cobros: /deb|cobr|pag|plata|banco/, prestamo: /prest|tata|abuelo|deud/, kilosdia: /(kilos|carga|fruta).*(dia|semana|llev|junt|record)|(dia|semana|llev|junt|record).*(kilos|carga|fruta)/, gramos: /caja|gramo|descuent/, resultado: /gan|margen|numeros|de donde/, futuro: /febrero|marzo|futur|adelante|plan|crec|proyec/, camino: /febrero|marzo|futur|adelante|plan|crec|proyec/, kilo0: /por ?que|de donde|explic|kilo/, kilo1: /por ?que|de donde|explic|kilo/, temporada: /temporada|produc|flor|madur|(viene|va a haber|acab).*(fruta|frambuesa)|(fruta|frambuesa).*(viene|baj|acab)/ };
function calza166(m, q) { const t = llano101(q); if (!m || m === 'dato' || m === 'propuesta') return true; if (t.split(' ').length < 3) return false; if (/^noticia/.test(m)) return /notici|diario|novedad|precio|europa|mercado|futur/.test(t); if (/\b(hora|humedad|humed[oa]|clima|lluev\w*|lluvia|mojad\w*)\b/.test(t) && PAN166[m]) return false; return PAN166[m] ? PAN166[m].test(t) : true; }

// ---------- En los chats ----------
const chat166 = r => { const { M, T, p138, volver, falta, ...x } = r; return x; };
pregunta134 = (_p => function (q) {
  const s = String(q || '').trim(); if (!s || esSec() || jun134().some(j => j.run)) return _p.apply(this, arguments); let r = null; try { r = situ166(s, jun134().at(-1)?.q); } catch (e) { console.error('v166', e); } if (!r) return _p.apply(this, arguments);
  guarda166(r); const so = J134.solo, k = so || r.k154, j = { id: id(), fecha: HOY(), q: s.slice(0, 700), uno: k, r153: { ...chat166(r), ...(so ? {} : { partes: r.T }) }, ch: r.T.map(x => x[1]).join(' '), ops: { [k]: { frase: lim134(r.T[0][1], 170), razon: '' } }, lista: true, _mod: new Date().toISOString(), ...(so ? { solo: so } : {}) };
  jun134().push(j); J134.abre = j.id; const i = $('#q134'); if (i) { i.value = ''; i.blur(); } guardar(); if ($('#sala134')) sala134(); try { sonar(); } catch { } ver134(j.id);
})(pregunta134);
preguntar101 = (_p => function (q) {
  const s = String(q || '').trim(); let r = null; if (s && !esSec() && !P101.L.some(y => y.esp)) try { r = situ166(s, P101.L.at(-1)?.q); } catch (e) { console.error('v166', e); } if (!r) return _p.apply(this, arguments);
  guarda166(r); const x = chat166(r); if (r.nota && x.h165) x.h165 += `<p><b>${esc(r.nota)}</b></p>`; P101.L.push({ q: s, r: x, base: s }); if ($('#q101')) $('#q101').value = ''; guarda101(); return pintar101();
})(preguntar101);

// Lo avisado lo sabe todo el equipo
const avisos166 = () => { const f = dia141()?.f || HOY(), X = S.productores.filter(p => fuera166(p.id, HOY()) || fuera166(p.id, f)), E = Object.entries(esp166()).filter(([, e]) => e.f >= HOY()); return X.length || E.length ? `AVISOS YA ANOTADOS Y DESCONTADOS DE TODOS LOS KILOS: ${[...X.map(p => `${p.nombre.trim()} ${fuera166(p.id, HOY()) === 'p' ? 'no tiene fruta hasta nuevo aviso' : `no entrega hasta el ${tNom(aus166()[p.id].h)}`}`), ...E.map(([i, e]) => `${prod(i).nombre.trim()} avisó ${e.cj ? cj165(e.cj) : Math.round(e.kg) + ' kilos'} para el ${tNom(e.f)}`)].join('; ')}.` : ''; };
hechos134 = (_h => function () { const r = _h.apply(this, arguments); if (esSec() || typeof r !== 'string') return r; try { const a = avisos166(); return a ? `${a}\n${r}` : r; } catch { return r; } })(hechos134);
datos101 = (_d => function () { const r = _d.apply(this, arguments); if (esSec() || typeof r !== 'string') return r; try { const a = avisos166(); return a ? `${a}\n${r}` : r; } catch { return r; } })(datos101);
TEMA151.push([/entreg|kilos?|fruta|junt|llev|recib|productor|cosech|caja|vuelta|retir|falta|hoy|manana|semana/, /^AVISOS YA ANOTADOS/]);
document.head.insertAdjacentHTML('beforeend', '<style>.an166 .co164>div:first-child i{background:#B9A6AF!important}.an166 .co164>div:last-child i{background:#A8124A!important}</style>');
render();
