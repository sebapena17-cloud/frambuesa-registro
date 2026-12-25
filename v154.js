'use strict';
// v154: preguntas de todos los días que antes contestaban otra cosa o se iban a la IA: cómo vamos, cuánto le debo a cada uno, qué planta conviene, quién deja más, cuánto descuenta la planta.
const cap154 = s => String(s).replace(/^./, c => c.toUpperCase());
// Lo que dejó la fruta de cada productor en las ventas ya hechas: su parte de lo que paga la planta menos lo que le pagaste
function deja154(ff) {
  const M = {}; S.ventas.filter(v => ff(v.fecha)).forEach(v => { const E = Object.entries(v.lotes || {}).map(([i, k]) => [S.compras.find(c => c.id === i), num(k)]).filter(x => x[0] && x[1]), K = suma(E, x => x[1]), P = netoReal(v); if (!K) return; const co = ([c, k]) => { const kn = kgNeto(c); return kn ? totalCompra(c) * Math.min(1, k / kn) : 0; }, T = suma(E, co), fr = quedo84(v).fruta || T; E.forEach(x => { const [c, k] = x, m = M[c.prodId] ||= { kg: 0, g: 0 }; m.kg += k; m.g += P * k / K - (T ? co(x) * fr / T : 0); }); });
  return Object.entries(M).map(([id, m]) => ({ id, nom: (prod(id).nombre || '').trim(), ...m })).filter(x => x.nom).sort((a, b) => b.g - a.g);
}
function mas154(preg) {
  const q = llano101(preg), tiene = r => r.test(q); if (tiene(/\bpor ?que\b|\bsi (le )?(subo|bajo|pago|vendo)\b/)) return null;
  const { ff, t } = per101(q), p = prod101(q), pl = planta148(q), gana = tiene(/\bgan(o|e|ar|ando|ado|ancia|ancias|amos)\b|\bme (queda|quedaria|deja|dejan|dejaria)\b|utilidad/);
  // Cómo vamos
  if (!p && !pl && q.split(' ').length <= 12 && tiene(/\bcomo (vamos|voy|vas?|estamos|ando|andamos|anda|esta|estoy|viene|va)\b/) && (tiene(/\b(empresa|negocio|numeros|temporada|cuentas|plata)\b/) || tiene(/\bcomo (vamos|voy|andamos)\b/)) && !tiene(/\b(caja|cajas|clima|tiempo|precio|dolar|fruta|calidad|clases?|llegar|cosecha|a (la|el|al))\b/)) {
    const g = ganancia101(ff), s = saldos(), f = finanzas(), C = S.compras.filter(c => ff(c.fecha)), V = S.ventas.filter(v => ff(v.fecha)), c = capitalResumen().L.find(y => y.prestamo), cp = capitalResumen(), dt = c ? Math.max(0, cp.prest - cp.devuelto) : 0;
    return { t: `Así va tu negocio, ${t}`, n: `${g.tot < 0 ? 'Vas perdiendo' : 'Vas ganando'} ${clp(Math.abs(Math.round(g.tot)))}`, mal: g.tot < 0, L: [['Kilos comprados', kg148(suma(C, kgNeto))], ['Kilos vendidos', kg148(suma(V, v => quedo84(v).kg))], ['Te deben las plantas', clp(suma(f.cobrar, x => x.monto))], ['Debes a productores', clp(suma(f.pagar, x => x.monto))], ['Tienes en banco y efectivo', clp(s.banco + s.efectivo)], ...(dt > .5 ? [['Le debes a tu tata', clp(dt)]] : [])], nota: 'El petróleo que puso tu tata no está descontado.', voz: plata148(`CÓMO VA, cuéntaselo conversado y sin leer títulos: ${t} ${g.tot < 0 ? 'vas perdiendo' : 'llevas ganados'} ${clp(Math.abs(Math.round(g.tot)))}, y las plantas todavía te deben ${clp(suma(f.cobrar, x => x.monto))}. Di esas dos cosas y nada más. Es poca ganancia para los kilos que mueve, pero está recién partiendo.`) };
  }
  // Cómo viene un productor
  if (p && !gana && tiene(/\bcomo (viene|va|anda|esta|ha estado|sigue)\b|(entregando|trayendo|bajando|subiendo)\b/) && !tiene(/caja|bandeja|debo|paga|precio|llam|calidad/)) {
    const H = hist153(p.id, tMas(HOY(), 1)); if (!H.length) return null; const u = H[H.length - 1], an = H.slice(0, -1), m = an.length ? suma(an, x => x.kg) / an.length : 0, e = !an.length ? 'Una sola entrega' : u.kg < m * .75 ? 'Viene bajando' : u.kg > m * 1.25 ? 'Viene subiendo' : 'Viene estable';
    return { t: p.nombre.trim(), n: e, mal: /baj/.test(e), L: H.slice(-6).reverse().map(x => [cap154(tNom(x.f)), kg148(x.kg)]), nota: an.length ? `Antes promediaba ${kg148(m)} por entrega y la última fue de ${kg148(u.kg)}.` : '' };
  }
  // Cuánto le debo a cada uno
  if (!p && !pl && tiene(/\b(les?|yo) debo\b|\bdebo a\b|\bdebiendo\b|falta (por )?pagar(les?)?\b/) && tiene(/productor|cada uno|a todos|a la gente|a ellos|les debo/) && !tiene(/caja|bandeja|tata|abuelo|brasco/)) {
    const f = finanzas(), L = f.pagar; return { t: 'Le debes a tus productores', n: clp(suma(L, x => x.monto)), L: L.map(x => [prod(x.pid).nombre.trim(), clp(x.monto)]), nota: L.length ? `Te toca pagar el ${tNom(f.pp)}.` : 'No le debes a nadie.', ...(L.length ? { voz: plata148(`NÚMERO QUE PIDE: les debes ${clp(suma(L, x => x.monto))} en total y pagas el ${tNom(f.pp)}. DE CADA UNO, nómbralos a todos aunque sea más largo: ${L.map(x => `${cor153(prod(x.pid).nombre)} ${clp(x.monto)}`).join('; ')}.`) } : {}) };
  }
  // Cuánto le gano a una persona
  if (p && gana && !pl && !tiene(/caja|bandeja|gramos|\d/)) {
    const x = deja154(ff).find(y => y.id === p.id), P = plantas136(); if (!x) return null; const m = x.g / x.kg;
    return { t: `${x.g < 0 ? 'Vas perdiendo' : 'Te ha dejado'} con ${p.nombre.trim()}, ${t}`, n: clp(Math.abs(Math.round(x.g))), mal: x.g < 0, L: [['Kilos ya vendidos', kg148(x.kg)], ['Por kilo', pesos148(m)], ['Le pagas', clp(hoy133(p))], ...P.map(y => [`Hoy, por kilo en ${y.nom}`, pesos148(y.real - hoy133(p))])], nota: 'Lo que pagó la planta por su fruta menos lo que le pagaste, sin petróleo ni otros gastos.' };
  }
  // Qué planta conviene
  if (!p && !gana && tiene(/conviene|mejor|(a|en) (cual|que) planta|donde (la )?(llevo|vendo|entrego)|(cual|que|quien) (planta )?(me )?paga mas/) && (tiene(/paga mas/) || tiene(/\bplantas?\b|donde (la )?(llevo|vendo|entrego)/) || pl && tiene(/conviene/) && tiene(/\b(llev|vend|entreg)\w*/) || S.compradores.filter(c => planta148(llano101(c.nombre)) && q.includes(llano101(c.nombre).split(' ').pop())).length > 1) && !tiene(/precio.*(subir|pedir)|variedad|cosech/)) {
    const x = compara136(); if (!x) return null; const A = [x.a, x.b].sort((a, b) => b.real - a.real);
    return { t: `A qué planta llevar ${kg98(x.kg)}`, n: x.justo ? 'Casi empatan' : x.gana.nom, L: [...A.map(y => [`${y.nom}, el kilo te queda en`, clp(Math.round(y.real))]), ['Diferencia en la carga', clp(Math.abs(x.dif))], ...A.filter(y => y.km != null).map(y => [`Distancia a ${y.nom}`, `${coma135(y.km)} km`])], nota: `${x.justo ? `${x.a.nom} te queda más cerca. ` : ''}Va con los kilos que pesan ellos y el descuento de caja.${A.some(y => y.n < 3) ? ' Hay pocas cargas pesadas todavía.' : ''}` };
  }
  // A cuánto le pago a cada uno
  if (!p && !pl && tiene(/\b(les?|yo) pago\b|estoy pagando/) && tiene(/cada (uno|productor|persona)|a todos/) && tiene(/a cuanto|a como|cuanto|precio/) && !tiene(/lunes|semana|viernes|hoy|manana/)) return _antes154('a cuanto pago el kilo a cada productor');
  // Quién deja más
  if (gana && !p && tiene(/\b(que|cual|quien)\b.*(productor|persona|me deja|gano (mas|menos)|deja (mas|menos))/) && tiene(/\bmas\b|\bmenos\b|mejor|peor/) && !tiene(/caja|planta/)) {
    const L = deja154(ff); if (!L.length) return null; const men = tiene(/\bmenos\b|peor/), x = men ? L[L.length - 1] : L[0];
    return { t: `Quién te deja ${men ? 'menos' : 'más'} plata, ${t}`, n: x.nom, L: L.map(y => [`${y.nom}, ${kg148(y.kg)}`, pesos148(y.g)]), nota: 'Lo que pagó la planta por su fruta menos lo que le pagaste a cada uno, sin petróleo ni otros gastos.' };
  }
  // Cuánto descuenta o quita la planta en el peso
  if (!p && !tiene(/caja|bandeja|calidad|productor/) && (tiene(/(descont\w+|descuent\w+|quit\w+|rob\w+)/) && (pl || tiene(/planta|empresa/)) || tiene(/(pierdo|perdido|perdi|perdiendo)/) && tiene(/\b(pesa|pesas|peso|pesaje|romana)\b/)) && !tiene(/\biva\b/)) return _antes154(`cuanto me pesan de menos ${pl ? nom148(pl) : 'las plantas'}`);
  // Lo que queda por kilo en una planta, con todo
  if (gana && pl && !p && tiene(/(por|cada|un) kilo\b/) && !tiene(/\d/)) {
    const x = plantas136().find(y => y.c.id === pl.id), g = grupo133(); if (!x || !g) return null; const d = x.real - g.prom;
    return { t: `Por kilo en ${x.nom} te ${d < 0 ? 'faltan' : 'quedan'}`, n: pesos148(d), mal: d < 0, L: [['Te paga', clp(x.precio)], ['Con el descuento de caja y su pesa', clp(Math.round(x.real))], ['Pagas en promedio', clp(Math.round(g.prom))]], nota: `Sin contar petróleo.${x.n < 3 ? ' Ahí llevas pocas cargas pesadas.' : ''}` };
  }
  // Conviene cosechar
  if (tiene(/cosech|sacar fruta/) && tiene(/conviene|deberia|recomiend/) && !tiene(/precio|productor/)) return _antes154(q.replace(/conviene|deberian?|recomiendas?|recomiendan/g, 'puede'));
  return null;
}
// Lo que se pregunta a continuación: "¿y con ella gano plata?", "¿y la Marina?", "¿y en Vitafood?", "¿y la semana pasada?" hablan de lo de recién
function seguir154(preg, antes) {
  const q = llano101(preg), a = llano101(antes), n = q.split(' ').length, p = prod101(q), p0 = prod101(a), nom = x => cor153(x.nombre), lim = String(antes).trim(); if (n > 12) return '';
  if (!p && p0) { const r = String(preg).replace(/(^|[\s¿])(con|a|de|para|por) (ella|él|el)(?=\s+(me|le|gan|pierd|cu[aá]nt|qu[eé]|voy|deb)|\s*[?.,!]|\s*$)/i, (m, i, c) => `${i}${c} ${nom(p0)}`).replace(/(^|[\s¿])(ella|él|ese productor|esa productora|esa señora|ese caballero)(?=[\s?.,!]|$)/i, (m, i) => `${i}${nom(p0)}`); if (r !== String(preg)) return r; }
  if (!/^(y|ya y|ahora|e)\b/.test(q) || n > 6 || /\b(cuant\w+|como|que|cual|quien|por|donde|cuando)\b/.test(q)) return '';
  if (p && p0) { let ya = 0; return p.id === p0.id ? '' : lim.split(/\s+/).map(w => { if (!llano101(p0.nombre).split(' ').filter(x => x.length > 2).includes(llano101(w))) return w; const z = w.replace(/[\p{L}]+/u, ya ? '' : nom(p)); ya = 1; return z; }).filter(Boolean).join(' ').replace(/\b(con|a|de) (la|el) (?=\p{Lu})/u, '$1 ').replace(/ (?=[?.,!]+$)/, ''); }
  const pl = !p && planta148(q), l0 = pl && planta148(a); if (pl) return l0 && l0.id === pl.id ? '' : l0 ? lim.replace(/(agr[ií]cola )?(el )?huerto|vita ?food/i, nom148(pl)) : `${lim.replace(/[?.\s]+$/, '')} en ${nom148(pl)}?`;
  const T = /\b(esta semana|(la )?semana pasada|este mes|(el )?mes pasado|ayer|hoy|(en )?(toda )?la temporada|manana|pasado manana|(el )?(lunes|martes|miercoles|jueves|viernes|sabado|domingo))\b/.exec(q); if (!T || n > 5) return '';
  return `${lim.replace(/\s*(el (día )?)?(esta semana|la semana pasada|este mes|el mes pasado|ayer|hoy|en la temporada|pasado mañana|mañana|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)(?=[\s?.,]|$)/gi, '').replace(/[?.\s]+$/, '')} ${T[0].replace('manana', 'mañana').replace('miercoles', 'miércoles').replace('sabado', 'sábado')}?`;
}
let _antes154 = () => null;
exacto148 = (_e => { _antes154 = x => _e(x); return function (preg) { if (!esSec()) try { const r = mas154(preg); if (r) { if (/^(Así va|Le debes a tus|A qué planta|Quién te deja|Te ha dejado con|Vas perdiendo con|Por kilo en)/.test(r.t) || /^Viene |^Una sola/.test(r.n)) { r.dir = 1; r.k154 = /^Así va/.test(r.t) ? 'leonidas' : /^(Quién te|Te ha|Vas perd|Por kilo)/.test(r.t) ? 'elena' : 'raul'; } return r; } } catch (e) { console.error('v154', e); } return _e.apply(this, arguments); }; })(exacto148);
// Al comparar las dos plantas, la reunión muestra lo que deja cada una
ronda146 = (_r => function (R, T, fin) { try { if (T?.length && !T.some(t => t.muestra) && /^A qué planta/.test(mas154(R.dijo || '')?.t || '')) T[0].muestra = 'plantas'; } catch (e) { console.error('v154', e); } return _r.apply(this, arguments); })(ronda146);
render();
