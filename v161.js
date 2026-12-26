'use strict';
// v161: el equipo trabaja solo. No pide permiso: llega con lo revisado y con lo que hay que hacer. Contesta el que ve el tema y otro suma lo suyo, con un dato que saca la app.
const lis161 = L => L.join(', ').replace(/, ([^,]+)$/, ' y $1');
// ---------- La hora de salir a retirar ----------
let RU161 = null;
async function ruta161() { try { const p = plan141(); if (p?.L.length) { const r = await ruta141(p); RU161 = r && { f: p.d.f, n: p.L.map(x => x.p.id).join(), c: p.planta?.c.id, r }; } } catch (e) { console.error('v161', e); } }
function salida161() {
  const p = plan141(); if (!p || !p.L.length || p.L.every(x => x.hecha)) return null; const van = p.d.va ? p.d.va[1] * 60 : 14 * 60; let h = null, tope = 17 * 60;
  try { const g = RU161; if (g && g.f === p.d.f && g.n === p.L.map(x => x.p.id).join() && g.c === p.planta?.c.id) { h = horas141(p, g.r); const ult = p.L.filter(x => x.u).map(x => h.g['p:' + x.p.id]).pop() || 0, l = p.planta ? h.g['e:' + p.planta.c.id] : 0; tope = Math.min(h.cie === null ? 1e9 : h.cie - l, 18 * 60 - ult); } } catch (e) { console.error('v161', e); h = null; }
  return { p, h, tope, sal: h ? h.sal : Math.min(van, tope), va: p.d.va, dia: p.d.f, cu: p.d.f === HOY() ? 'hoy' : p.d.f === tMas(HOY(), 1) ? 'mañana' : `el ${tNom(p.d.f)}` };
}
function hora161(preg) {
  const q = llano101(preg), dicha = /\ba las? (\d{1,2})(?:[: ](\d\d))?( y media)?( de la (manana|tarde))?/.exec(q.replace(/:/g, ' ')), hr = /\b(a que hora|que hora|desde que hora|hasta que hora|a las? \d{1,2})\b/.test(q);
  if (!hr || !/\b(retir\w*|pas(o|ar|amos)|busc\w+|recog\w+|recoj\w+|salgo|salir|parto|partir|voy|ir|vamos)\b/.test(q) || /\b(llueve|llover|lluvia|abre\w*|cierr\w*|cosech\w+|atiend\w*|pag\w+)\b/.test(q)) return null;
  const s = salida161(); if (!s) return null; const f = dia152(q); if (f && f !== s.dia) return null;
  const hh = m => hhmm141(m), l = s.h && s.p.planta ? s.h.g['e:' + s.p.planta.c.id] : 0, pl = s.p.planta, ab = pl && pl.est === 'duda' ? ` Antes de salir, llama a ${pl.nom} para confirmar que recibe y hasta qué hora.` : pl && pl.hasta ? ` Recibe hasta las ${pl.hasta}.` : '';
  const L = (m) => [...(s.va ? [['Ellos cosechan', `de ${s.va[0]}:00 a ${s.va[1]}:00`]] : []), ...(l ? [[`Llegas a ${pl.nom}`, 'como a las ' + hh(m + l)]] : []), ['Lo más tarde para salir', hh(Math.max(s.tope, s.sal))]];
  if (dicha) {
    let m = +dicha[1] * 60 + (dicha[3] ? 30 : +(dicha[2] || 0)); if (+dicha[1] < 8 && dicha[5] !== 'manana' || dicha[5] === 'tarde' && +dicha[1] < 12) m += 720; const ant = m < s.sal - 40, tar = m > Math.max(s.tope, s.sal) + 5;
    return { t: `Salir a retirar ${s.cu} a las ${hh(m)}`, n: ant ? 'Muy temprano' : tar ? 'Muy tarde' : 'Sí, alcanzas', mal: ant || tar ? 1 : 0, L: L(m), nota: (ant ? `A esa hora todavía están cosechando. Sal a las ${hh(s.sal)}.` : tar ? `Sal a más tardar a las ${hh(Math.max(s.tope, s.sal))}.` : `Pasas donde ${s.p.L.length} y llegas con la fruta del día.`) + ab, dir: 1, k154: 'bruno' };
  }
  const ya = s.dia === HOY() && new Date().getHours() * 60 + new Date().getMinutes() > s.sal; return { t: `Hora para salir a retirar ${s.cu}`, n: ya ? 'Sal ahora' : hh(s.sal), L: L(ya ? new Date().getHours() * 60 + new Date().getMinutes() : s.sal), nota: (s.h?.antes ? 'Es antes de que terminen, para alcanzar a llegar. Avísales.' : 'A esa hora ya terminaron de cosechar.') + ab, dir: 1, k154: 'bruno' };
}
exacto148 = (_e => function (preg) { if (!esSec()) try { const r = hora161(preg); if (r) return r; } catch (e) { console.error('v161', e); } return _e.apply(this, arguments); })(exacto148);
// ---------- Lo que cada uno ya revisó, con cuentas de la app ----------
function revisado161() {
  const L = [], mete = (k, i, t, n) => t && L.push({ k, i, t, n: String(n || '') }); try {
    const f = finanzas(), d = dia141(), J = d && junta152(d.f), P = plantas136().filter(p => p.real > 0).sort((a, b) => b.real - a.real), s = salida161(), C = cal137(), cu = d && (d.f === HOY() ? 'hoy' : `el ${tNom(d.f)}`);
    if (f.pagar.length) mete('raul', 'pago', `Lo que viene es pagarles el ${tNom(f.pp)}: van ${clp(suma(f.pagar, x => x.monto))} entre ${f.pagar.length}.`, clp(suma(f.pagar, x => x.monto)));
    if (J?.L.length && !J.L.every(x => x.ya)) { mete('raul', 'junta', `Pasando donde los ${J.L.length} que tocan, ${cu} juntas unos ${Math.round(J.kg)} kilos.`, `${Math.round(J.kg)} k`); const b = J.L.filter(x => x.te === 'bajando').map(x => cor153(x.nom)); if (b.length) mete('raul', 'baja', `${lis161(b.slice(0, 2))} ${b.length > 1 ? 'vienen' : 'viene'} entregando menos: hay que ${b.length > 1 ? 'llamarlos' : 'llamar'} antes de salir.`); }
    if (d && f.pp > d.f && f.pagar.length) { const V = plan141(); if (V?.pago > 0 && !V.L.every(x => x.ya || x.hecha)) mete('raul', 'suma', `A lo del ${tNom(f.pp)} hay que sumarle la fruta de ${cu === 'hoy' ? 'hoy' : 'ese retiro'}: serían unos ${clp(Math.round(V.pago / 1000) * 1000)} más.`); }
    if (P.length > 1) mete('victoria', 'planta', `Por kilo te deja más ${P[0].nom}: ${Math.round(P[0].real).toLocaleString('es-CL')} pesos, contra ${Math.round(P[1].real).toLocaleString('es-CL')} de ${P[1].nom}.`, clp(Math.round(P[0].real)));
    if (d) { const du = plantas136().filter(p => cPlanta(C[p.c.id] || {}, d.f) === 'duda').map(p => p.nom); if (du.length) mete('victoria', 'abre', `Falta confirmar si ${lis161(du)} ${du.length > 1 ? 'reciben' : 'recibe'} ${cu}: hay que llamar antes de juntar la fruta.`); }
    const de = (mas154('como vamos')?.L.find(x => x[0] === 'Te deben las plantas') || [])[1]; if (de && de !== '$0') mete('elena', 'deben', `De lo que ya entregaste, las plantas todavía te deben ${de}.`, de);
    if (d) { const x = tTexto(d, dias112(), HOY()); mete('bruno', 'cosecha', `${x.t}. ${String(x.c).split(/(?<=\.)\s/)[0]}`); }
    if (s) mete('bruno', 'hora', `${s.cu.replace(/^./, c => c.toUpperCase())} hay que salir a retirar como a las ${hhmm141(s.sal)}, cuando ya terminaron de cosechar.`, hhmm141(s.sal));
  } catch (e) { console.error('v161', e); } return L;
}
const VA161 = [[/lluev|lluvia|clima|tiempo|cosech/, ['junta', 'abre', 'baja']], [/\bhora\b|retir|salgo|salir/, ['abre', 'junta', 'baja']], [/llev|junt|kilos|fruta|compr|entreg/, ['cosecha', 'abre', 'hora', 'deben']], [/prest|tata|abuelo/, ['deben', 'pago']], [/pag[aoué]|deb[eo]|efectivo|banco|plata|tengo|caja\b/, ['pago', 'suma', 'deben']], [/gan[aoeé]|qued|margen|perd/, ['planta', 'pago', 'junta']], [/planta|vitafood|huerto|vend|precio/, ['deben', 'hora', 'junta', 'planta']], [/productor|marina|quien|confian/, ['baja', 'cosecha', 'pago']]];
function aporta161(q, r, k, usados) {
  const t = llano101(q), V = VA161.find(([x]) => x.test(t)); if (!V) return null; const R = revisado161(), dicho = r ? `${r.t} ${r.n} ${(r.L || []).flat().join(' ')} ${r.nota || ''}` : '', ab = r && /pregunta antes si|confirmar (que|si)|llama a/i.test(dicho);
  const otro = /\b(mañana|ayer)\b|\bel (lunes|martes|miércoles|jueves|viernes|sábado|domingo)\b/i.test(r ? r.t : '') || /\b(ayer|anoche|lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b|(?<!la )\bmanana\b/.test(t);   // si pregunta por otro día, no se mezcla con lo de hoy
  return V[1].map(i => R.find(x => x.i === i)).find(x => x && !(otro && /\bhoy\b/i.test(x.t)) && x.k !== k && !usados.includes(x.i) && !(x.n && dicho.includes(x.n)) && !(x.i === 'abre' && ab) && !(x.i === 'pago' && /te toca pagar/i.test(r?.nota || ''))) || null;
}
const sigue161 = () => { const s = salida161(); return s ? ` Antes de eso, ${s.cu} toca salir a retirar como a las ${hhmm141(s.sal)}.` : ''; };
function saludo161() {
  const s = salida161(), R = revisado161(), a = i => R.find(x => x.i === i)?.t || ''; return s ? `${s.cu.replace(/^./, c => c.toUpperCase())} toca retirar donde ${s.p.L.length} productores, saliendo como a las ${hhmm141(s.sal)}, y serían unos ${Math.round(s.p.kg)} kilos.` : a('pago') || a('cosecha');
}
// ---------- En la llamada: quién más habla ----------
const PIDE161 = /\b(explica\w*|significa|que es|como se|donde (veo|esta|anoto|pongo)|tramite|universidad|estudi\w+|mensaje|escrib\w+)\b/;
const dias161 = () => { try { const f = finanzas(), d = dia141(); return ` Fechas, no las confundas: hoy es ${tNom(HOY())}.${d ? ` La fruta se retira y se entrega ${d.f === HOY() ? 'hoy' : 'el ' + tNom(d.f)}.` : ''}${f.pagar.length ? ` El ${tNom(f.pp)} es solo el pago a los productores.` : ''}`; } catch { return ''; } };
function suma161(R, T, fin) {
  try {
    if (fin || !T?.length || T.some(t => t.ap || t.dice || /^Dile solo|Entró Sebastián|encontraste|internet/.test(t.que || '')) || R.cta?.r?.web || R.cta?.r?.partes || R.cta?.r?.news || R.nota) return T;
    const d = R.dijo || '', q = llano101(d), pg = `${d} ${R.preg || ''}`; if (!d || PENA150.test(q) || PIDE161.test(q) || q.split(' ').length < 3 && !/\b(aprox|clima|kilos)\b/.test(q)) return T;
    const U = R.ap161 ||= [], r = R.cta?.r, vox = x => ({ k: x.k, muestra: '', ap: 1, dice: plata148(x.t), que: 'Di solo esto' });
    if (!/\b(conviene|debo|deberia|hago|hacemos)\b/.test(q) && /\bpor ?que\b|afecta|hace mal|perjudica/.test(q) && /humed|lluvi|mojad|calor|viento|rocio|hongo|moho|fruta|frambuesa|cosech/.test(q) && !/plata|gan|pag|precio|planta|vitafood/.test(q)) return T.slice(0, 2).filter((t, i) => !i || t.k !== 'leonidas');   // una explicación no es una junta
    if (decide151(d) || R.tipo === 'fondo') {   // hay que decidir: opinan los que lo ven, cada uno con lo que revisó, y Leonidas cierra
      const F = T.filter(t => t.k !== 'leonidas'), orden = [area159(d), area159(R.preg || ''), 'elena', 'raul', 'victoria', 'bruno'].filter((k, i, A) => k && k !== 'leonidas' && A.indexOf(k) === i), X = revisado161(), W = VA161.find(([x]) => x.test(q))?.[1] || [];
      for (const k of orden) { if (F.length >= 3) break; if (F.some(t => t.k === k)) continue; const h = W.map(i => X.find(x => x.i === i && x.k === k)).find(Boolean) || (F.length < 2 ? X.find(x => x.k === k) : null); if (!h && F.length >= 2) continue; F.push({ k, muestra: '', ap: 1, que: F.length ? `Da tu opinión sobre lo que preguntó, desde lo tuyo, y di si lo harías o no.${h ? ` Dato que ya revisaste, úsalo solo si viene al caso: ${plata148(h.t)}` : ''} Máximo 25 palabras.` : 'Dale tu opinión clara, sí o no, con la razón que más pesa.' + dias161() }); }
      F.push({ k: 'leonidas', muestra: '', ap: 1, que: 'Cierra tú. Di qué se hace y cuándo, en una o dos frases, tomando lo mejor de lo que dijeron. Las llamadas, los viajes y los pagos los hace Sebastián: nunca se los encargues a alguien del equipo. Es una decisión, no una pregunta.' + dias161() }); return F;
    }
    if (T.length > 1 && T.some(t => t.k !== T[0].k)) return T;
    const y = /^y\b/.test(q) && q.split(' ').length < 6, x = y ? null : aporta161(pg, r, T[0].k, U); if (!x) return T; U.push(x.i); return [T[0], vox(x)];
  } catch (e) { console.error('v161', e); return T; }
}
// ---------- Si igual se le sale "¿quieres que lo revise?", se corta antes de que suene ----------
const PERMISO161 = /\s*[¿]?\s*(quier[eé]s que|quer[ií]s que|quieres (ver|revisar)|quer[ií]s (ver|revisar)|te (tinca|parece|sirve|late|gustar[ií]a) (que|si)|prefer[ií]s que|prefieres que|(lo |las |los |la )?(revisamos|vemos|miramos)|qu[eé] (dec[ií]s|dices|te parece) si|si (quieres|quer[ií]s),? (lo |te )?(busco|reviso|veo|miro))[^.!?]*\?\s*$/i;
function permiso161(t) {
  if (t.v161 || !t.hecho || t.dice) return; t.v161 = 1; const s = t.txt.replace(/\s+/g, ' ').trim(), m = PERMISO161.exec(s); if (!m) return; const i = Math.max(s.lastIndexOf('¿', m.index + 2), s.slice(0, m.index).search(/[.!?…]\s*[^.!?…]*$/) + 1), lim = s.slice(0, i).trim(); if (lim.length < 25) return;
  const tot = t.pcm.reduce((a, b) => a + b.length, 0), P = []; let n = 0; t.pcm.forEach((d, j) => { for (let o = 0; o + 1200 <= d.length; o += 1200) { let q = 0; for (let k = o; k < o + 1200; k++) q += d[k] * d[k]; P.push({ a: n + o, r: Math.sqrt(q / 1200) }); } n += d.length; });
  const c = tot * i / s.length; let mejor = null; for (let j = 0; j < P.length; j++) { let k = j; while (k < P.length && P[k].r < .012) k++; if (k - j >= 3) { const mid = P[j].a + 1200, dis = Math.abs(P[j].a - c); if (dis < 24000 * 1.6 && (!mejor || dis - (k - j) * 2400 < mejor.v)) mejor = { v: dis - (k - j) * 2400, x: mid }; } j = Math.max(j, k); }
  if (!mejor) return; let u = 0; const Q = []; for (const d of t.pcm) { if (u + d.length <= mejor.x) Q.push(d); else { if (mejor.x > u) Q.push(d.slice(0, mejor.x - u)); break; } u += d.length; }
  if (Q.length <= t.pos) return; t.pcm = Q; t.txt = lim;
}
nivela158 = (_n => function (t) { permiso161(t); return _n.apply(this, arguments); })(nivela158);
// ---------- En el chat también suma otro ----------
charla150 = (_c => async function (j, k) { await _c.apply(this, arguments); anexa161(j); })(charla150);
function anexa161(j) {
  try { if (!j.lista || j.ap || j.solo || !j.uno || j.inv || j.r153?.partes || j.r153?.est || j.r153?.news || nota150(j.q) || PIDE161.test(llano101(j.q)) || llano101(j.q).split(' ').length < 3 || /^y\b/.test(llano101(j.q))) return;
    const U = jun134().filter(x => x !== j && x.fecha === j.fecha).slice(-4).map(x => x.ap?.i).filter(Boolean), x = aporta161(j.q, j.r153 || { t: '', n: j.ch || '', nota: j.ch || '' }, j.uno, U); if (!x) return; j.ap = { k: x.k, i: x.i, t: x.t }; j._mod = new Date().toISOString(); guardar(); if ($('#sala134')) { sala134(); ver134(j.id); } } catch (e) { console.error('v161', e); }
}
junta134 = (_j => async function (j) { const r = await _j.apply(this, arguments); if (j.r153 && !j.ap) anexa161(j); return r; })(junta134);
hila134 = (_h => function (j) {
  const h = _h.apply(this, arguments), a = j.ap; if (!a || !j.lista || /class="vj134"/.test(h.slice(0, 60))) return h; const f = h.lastIndexOf('<div class="s101">'), i = f < 0 ? h.length : f;
  return h.slice(0, i) + dice134(a.k, `<div class="ch150"><span class="no134">${nom150(a.k)}<small>${car146(a.k)}</small></span><p>${esc(a.t)}</p></div>`) + h.slice(i);
})(hila134);
hojaReunion = (_h => function () { ruta161(); return _h.apply(this, arguments); })(hojaReunion);
hojaEquipo = (_h => function () { ruta161(); return _h.apply(this, arguments); })(hojaEquipo);
