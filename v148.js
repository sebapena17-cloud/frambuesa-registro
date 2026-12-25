'use strict';
// v148: la respuesta justa. Cada pregunta de un dato tiene su propia cuenta, y si la app no la sabe no contesta otra cosa parecida.
// La usan Leonidas, el equipo en el chat y la reunión por voz, así que los tres dicen el mismo número.
const planta148 = q => S.compradores.find(c => llano101(c.nombre).split(' ').some(w => w.length > 4 && w !== 'agricola' && q.includes(w))) || (/\bvita\b/.test(q) ? S.compradores.find(esTata115) : null);
const nom148 = c => c.nombre.trim(), kg148 = k => coma135(Math.round(k * 10) / 10) + ' kg', pesos148 = n => sg133(Math.round(n));
// Devuelve la respuesta, false si es mejor no contestar con una cuenta fija, o null si esto no lo ve
function exacto148(preg) {
  const q = llano101(preg), { ff, t } = per101(q), p = prod101(q), pl = planta148(q), tiene = r => r.test(q);
  if (tiene(/por que|porque|conviene|deberia|recomiend|consejo|aconsej|que pasa si|como puedo|como hago|compar|mejorar|opinas|explica/)) return null;
  const caja = tiene(/\b(cajas?|bandejas?)\b/) && !tiene(/en (la )?caja\b.*(plata|efectivo)|(plata|efectivo).*en (la )?caja\b/), gana = tiene(/gan(o|e|ar|ando|ado|ancia|ancias|amos|aria)\b|me (quedo|queda|quedaria|deja|dejan|dejaria)\b|utilidad|perdi\b|pierdo|perdiendo/), V = S.ventas.filter(v => ff(v.fecha) && (!pl || v.compId === pl.id)), F = () => finanzas();
  const cant = /(\d[\d.]*) ?(kilos?|kg)\b/.exec(q), kilos = cant ? num(cant[1].replace(/\./g, '')) : 0;
  // ---- Cajas ----
  if (caja) {
    if (!p && tiene(/\bdebo\b|devolver|(falta|faltan) (por )?(entregar|devolver)/) && !tiene(/me (debe|deben)/)) { const x = tata115(); return x ? { t: 'Cajas que le debes a tu tata', n: String(suma(x.debo, y => y[1])), L: x.debo.map(([k, n]) => [pl_148(k), n]), nota: x.debo.length ? '' : 'No le debes ninguna.' } : false; }
    if (tiene(/me (debe|deben)/)) { const L = plantas113().filter(x => x.deben.length && (!pl || x.c.id === pl.id)); return p ? { t: `Cajas tuyas que tiene ${p.nombre.trim()}`, n: String(tiene98(p.id)), L: [] } : { t: pl ? `Cajas que te debe ${nom148(pl)}` : 'Cajas que te deben las plantas', n: String(suma(L, x => suma(x.deben, y => y[1]))), L: L.map(x => [nom148(x.c), cx113(x.deben)]), nota: L.length ? '' : 'Ninguna planta te debe cajas.' }; }
    if (tiene(/necesit|(llevar|subir|dejar|dejarle|dejo|dejarles|entregar|entregarle|pasar|pasarle|cargar)\b/) && !gana) { const x = plan141(); if (!x || !x.L.length) return false; const L = p ? x.L.filter(y => y.p.id === p.id) : x.L; return L.length ? { t: p ? `Cajas vacías para ${p.nombre.trim()}, ${tNom(x.d.f)}` : `Cajas vacías que tienes que llevar el ${tNom(x.d.f)}`, n: String(suma(L, y => y.deja)), L: p ? [['Ya tiene tuyas', tiene98(p.id)]] : L.map(y => [y.p.nombre.trim(), y.deja]), nota: 'Es una estimación según lo que entrega cada uno.' } : false; }
    if (tiene(/\bpes(a|an|o)\b/) && !gana && tiene(/(cuanto|que) pesan? (la|una|cada|las)|peso de (la|una|cada) caja (azul|verde|vacia)/)) { const k = tiene(/verde/) ? 'Verde' : 'Azul', w = pesoReal(k); return { t: w ? `Tu caja ${k.toLowerCase()} vacía pesa` : 'Lo que se descuenta por caja', n: g147(w || S.cfg.taraBandeja), L: [['Tú al productor', g147(S.cfg.taraBandeja)], ['La planta, caja azul', g147(azul135())], ['La planta, caja verde', g147(VERDE135)]], nota: w ? '' : 'Todavía no pesas una caja vacía tuya.' }; }
    if (gana && !cant && !tiene(/(por|cada|una) (caja|kilo)\b/)) { const r = peso100(S.compras.filter(c => ff(c.fecha) && (!p || c.prodId === p.id))); return { t: `${verbo100(r)} con el descuento de cajas${p ? ' de ' + p.nombre.trim() : ''}, ${t}`, n: clp(Math.abs(r.p)), L: [['Cajas', r.n], ['Kilos a tu favor', kg148(r.kg)], ['Tú descuentas', g147(S.cfg.taraBandeja)], ['La planta descuenta, azul', g147(azul135())]], nota: '' }; }
    if (tiene(/me quedan|tengo en (la|mi) casa|hay en (la|mi) casa/)) { const s = stockCajas(); return { t: 'Cajas en tu casa', n: s.n === null ? 'Sin contar' : String(s.n), L: [], nota: s.n === null ? 'Cuéntalas una vez en Inicio y la app las va descontando.' : '' }; }
    if (!p && !gana && tiene(/entregue|he entregado|lleve|he llevado|vend/)) return { t: `Cajas con fruta que entregaste${pl ? ' a ' + nom148(pl) : ''}, ${t}`, n: String(suma(V, v => num(v.cajas))), L: [['Entregas', V.length], ['Kilos', kg148(suma(V, v => quedo84(v).kg))]], nota: '' };
    if (p && tiene(/\bdebo\b|devolver/)) { const n = suyas98(p.id); return { t: `Cajas de ${p.nombre.trim()} que tienes tú`, n: String(n), L: [['Tuyas que tiene', tiene98(p.id)]], nota: n ? 'Se las devuelves al cerrar la temporada.' : 'No le debes cajas.' }; }
    return tiene(/prest/) ? false : null;
  }
  // ---- Clima y cosecha ----
  if (tiene(/cosech|sacar fruta|\bllueve|llover|lluvia|\bclima\b|(como|que) (esta|estara|va a estar) el (tiempo|dia)/)) {
    const D = dias112(); if (!D.length) return false; const h = HOY(), i = T_DIA.findIndex(x => q.includes(llano101(x))), f = tiene(/pasado manana/) ? tMas(h, 2) : tiene(/manana/) ? tMas(h, 1) : tiene(/\bhoy\b/) ? h : i >= 0 ? (D.find(d => new Date(d.f + 'T12:00:00Z').getUTCDay() === i) || {}).f : null, d = f ? D.find(x => x.f === f) : D.find(x => x.v === 'si'); if (!d) return false; const x = tTexto(d, D, h);
    if (tiene(/llueve|llover|lluvia/)) { const mm = suma(d.hr || [], y => y[1]), H = (d.hr || []).map((y, k) => [k, y[1], y[0]]).filter(y => y[1] >= .1); return { t: `Lluvia ${f === h ? 'hoy' : tNom(d.f)}`, n: mm < .2 ? 'Casi nada' : coma135(Math.round(mm * 10) / 10) + ' mm', L: H.length ? [['Entre las', `${H[0][0]} y las ${H[H.length - 1][0] + 1}`]] : [], nota: x.t + '. ' + x.c }; }
    return { t: f ? x.t : 'Próximo día para cosechar', n: f ? DIC112[d.vc ? 'duda' : d.v] || 'Ojo' : tNom(d.f).replace(/^./, c => c.toUpperCase()), L: [], nota: x.c };
  }
  // ---- Préstamos y cuentas ----
  if (tiene(/\b(tata|abuelo|prestamo|presto|prestaron|prestado|capital)\b/) && !p) {
    if (tiene(/brasco|mati\b/)) return false;
    if (tiene(/me debe/)) { const x = cuentas().find(c => c.de === 'agricola' && c.a === 'frambuesa'); return { t: 'Te debe tu tata', n: clp(x ? Math.max(0, x.saldo) : 0), L: x ? [['Pusiste tú', clp(x.debe)], ['Ya te devolvió', clp(x.pagado)]] : [], nota: x && x.saldo > .5 ? '' : 'Está al día.' }; }
    if (gana || tiene(/petroleo|combustible|diesel/)) return null;
    const c = capitalResumen(), x = c.L.find(y => y.prestamo); if (!x) return false; return { t: 'Le debes a tu tata del préstamo', n: clp(Math.max(0, x.prest - x.devuelto)), L: [['Te prestó', clp(x.prest)], ['Le devolviste', clp(x.devuelto)], ...(x.puso - x.prest > .5 ? [['Puso como inversión', clp(x.puso - x.prest)]] : []), ['Tú pusiste', clp((c.L.find(y => y.quien === 'Yo') || {}).puso || 0)]], nota: '' };
  }
  if (tiene(/brasco/)) return false;
  // ---- Cuándo pagan y cuándo paga ----
  if (tiene(/\bcuando\b|que dia|que fecha/) && tiene(/\bpag/)) {
    if (tiene(/me (paga|pagan|van a pagar)|paga(n)? (la|las) planta/) || pl) { const L = F().cobrar.filter(x => !pl || x.v.compId === pl.id).sort((a, b) => a.vence.localeCompare(b.vence)); return L.length ? { t: `${pl ? nom148(pl) : 'La primera planta'} te paga desde el`, n: tNom(L[0].vence).replace(/^./, c => c.toUpperCase()) + ' de ' + MES148[+L[0].vence.slice(5, 7) - 1], L: L.slice(0, 6).map(x => [dm98(x.vence) + (pl ? '' : ', ' + nom148(comp(x.v.compId))), clp(x.monto)]), nota: pl && !num(pl.diasPago) ? 'El plazo de esta planta no está anotado: se cuentan 30 días.' : '' } : { t: 'Pagos de plantas', n: 'Nada pendiente', L: [] }; }
    const f = F(), L = f.pagar.filter(x => !p || x.pid === p.id); return { t: 'Te toca pagar el', n: tNom(f.pp).replace(/^./, c => c.toUpperCase()), L: L.map(x => [prod(x.pid).nombre.trim(), clp(x.monto)]), nota: L.length ? '' : 'Hoy no le debes a nadie.' };
  }
  if (tiene(/me (han|ha) pagado|me (pagaron|pago)\b|ya (cobre|pagaron)/) && !p) { const s = suma(V, v => suma((v.cobros || []).filter(c => c.medio !== 'retencion'), c => num(c.monto))), d = suma(F().cobrar.filter(x => !pl || x.v.compId === pl.id), x => x.monto); return { t: `Te ha pagado ${pl ? nom148(pl) : 'la planta'}, ${t}`, n: clp(s), L: [['Falta que te paguen', clp(d)]], nota: '' }; }
  if (tiene(/(necesito|tengo que|tener que|hay que|me toca|voy a) .*pag|(necesito|pago|pagar) .*(lunes|semana)/) && !gana && !tiene(/\biva\b|cosech/)) { const f = F(), L = f.pagar.filter(x => !p || x.pid === p.id); return { t: `Tienes que pagar el ${tNom(f.pp)}`, n: clp(suma(L, x => x.monto)), L: [...L.map(x => [prod(x.pid).nombre.trim(), clp(x.monto)]), ['Tienes hoy', clp(f.plata)]], nota: L.length ? 'Se suma lo que compres antes de ese día.' : 'Hoy no le debes a nadie.' }; }
  if (!p && !pl && tiene(/pag(ue|ado)\b/) && tiene(/productor|a todos|les (he|pague)/)) { const C = S.compras.filter(c => ff(c.fecha)), d = suma(C, c => Math.max(0, debeCompra(c))); return { t: `Le has pagado a los productores, ${t}`, n: clp(suma(C, totalCompra) - d), L: [['Falta pagar', clp(d)]], nota: '' }; }
  if (tiene(/cuanto (llevo|he|va) vendido|cuanto vendi\b|(plata|total) (en|de) ventas/) && !tiene(/kilo/)) return { t: `Vendido${pl ? ' a ' + nom148(pl) : ''} sin IVA, ${t}`, n: clp(suma(V, netoReal)), L: [['Kilos', kg148(suma(V, v => quedo84(v).kg))], ['Entregas', V.length]], nota: '' };
  if (p && tiene(/le (he pagado|pague)|ya (le )?pague/)) { const C = S.compras.filter(c => c.prodId === p.id && ff(c.fecha)); return { t: `Le has pagado a ${p.nombre.trim()}, ${t}`, n: clp(suma(C, c => totalCompra(c) - Math.max(0, debeCompra(c)))), L: [['Le debes', clp(Math.max(0, suma(C, debeCompra)))]], nota: '' }; }
  // ---- Peso ----
  if (tiene(/pesan?|pesaron|cuentan|contaron/) && tiene(/menos|diferencia|distinto/)) { const T = temp137().filter(x => !pl || x.i === pl.id); if (!T.length) return false; const d = suma(T, x => x.dif), m = suma(T, x => x.plata); return { t: `${pl ? nom148(pl) : 'Las plantas'} te ${pl ? 'cuenta' : 'cuentan'} de ${d < 0 ? 'menos' : 'más'}, esta temporada`, n: kg148(Math.abs(d)), L: [['En plata, sin IVA', clp(Math.abs(m))], ...T.map(x => [`${x.n}, ${x.L.length} ${x.L.length === 1 ? 'carga' : 'cargas'}`, mas135(x.dif) + ' kg'])], nota: '' }; }
  if (tiene(/rechaz|\bblock\b|\bjugo\b|descart|analisis|calidad/)) return false;
  // ---- Billetes, sobres y combustible ----
  if (tiene(/billete|moneda/)) { const b = stockBill(), K = [20000, 10000, 5000, 2000, 1000, 500, 100, 50, 10], w = K.find(k => new RegExp(`\\b${k}\\b|\\b${k.toLocaleString('es-CL').replace('.', ' ')}\\b`).test(q)); return w ? { t: `${w >= 1000 ? 'Billetes' : 'Monedas'} de ${clp(w)}`, n: String(num(b[w])), L: [['Suman', clp(num(b[w]) * w)]], nota: '' } : { t: 'Tu efectivo contado', n: clp(suma(K, k => k * num(b[k])) + num(b.mon)), L: K.filter(k => num(b[k])).map(k => [`${num(b[k])} de ${clp(k)}`, clp(k * num(b[k]))]), nota: '' }; }
  if (tiene(/\bsobres?\b/)) { const L = (S.cfg.sobres || []).filter(x => x.estado === 'listo'); return { t: 'Sobres listos por entregar', n: String(L.length), L: L.map(x => [String(x.nombre).trim(), clp(x.monto)]), nota: '' }; }
  if (tiene(/petroleo|diesel|bencina|combustible/) && tiene(/precio|litro|(cuanto|a cuanto|a como) (esta|cuesta|vale|sale)/)) { const b = tiene(/bencina/) ? 'b' : 'd', L = est140(b); return L.length ? { t: `${b === 'b' ? 'Bencina 93' : 'Diésel'} en Coihueco, el litro`, n: clp(Math.min(...L.map(e => e[b]))), L: L.map(e => [e.n, clp(e[b])]), nota: b === 'd' ? `La app calcula tus viajes con ${clp(S.cfg.combustible)}.` : '' } : { t: 'La app calcula con', n: clp(S.cfg.combustible), L: [], nota: '' }; }
  if (tiene(/kilometro|\bkms?\b/) && !cant) { const X = viajes80().filter(x => ff(x.f)); return { t: `Kilómetros, ${t}`, n: Math.round(suma(X, x => x.km)).toLocaleString('es-CL'), L: [['Viajes', X.length], ['Petróleo', clp(suma(X, x => x.full))], ['De eso pusiste tú', clp(suma(X, x => x.paga))]], nota: '' }; }
  // ---- Ganancia ----
  if (tiene(/(mejor|peor) (venta|carga|entrega|viaje)/)) { const R = V.map(v => ({ v, g: gano133(v).g })).sort((a, b) => b.g - a.g); if (!R.length) return false; const x = tiene(/peor/) ? R[R.length - 1] : R[0]; return { t: `Tu ${tiene(/peor/) ? 'peor' : 'mejor'} venta, ${t}`, n: pesos148(x.g), mal: x.g < 0, L: [['Fecha', dm98(x.v.fecha)], ['Planta', nom148(comp(x.v.compId))], ['Kilos', kg148(gano133(x.v).kg)]], nota: '' }; }
  if (gana && tiene(/febrero|marzo|futuro|temporada fuerte/)) { const f = futuro146(); if (!f) return false; const i = pl ? Math.max(0, f.P.findIndex(x => x.n === nom148(pl))) : f.P[1] && f.P[1].kg > f.P[0].kg ? 1 : 0; return { t: `Febrero y marzo con 200 kilos al día, ${f.P[i].n}`, n: pesos148(f.E[1].gana[i]), mal: f.E[1].gana[i] < 0, L: f.E.map(e => [e.t, pesos148(e.gana[i])]), nota: `Es una estimación con los precios de hoy${f.P[i].cargas < 3 ? ' y pocas cargas probadas' : ''}, no una promesa.` }; }
  if (gana && cant && kilos && !caja) { const c = cuenta147({ kilos, planta: q }); return c ? { t: `Por ${kg98(c.K)} en ${c.p.nom} te ${c.gana < 0 ? 'faltan' : 'quedan'}`, n: pesos148(c.gana), mal: c.gana < 0, L: [['Te pagan', clp(c.total)], ['La fruta te cuesta', clp(c.fruta)]], nota: `Sin contar petróleo.${c.p.n < 3 ? ' Ahí llevas pocas cargas pesadas.' : ''}` } : false; }
  if (gana && !p && tiene(/(por|cada|un) kilo\b/)) { const g = ganancia101(ff), P = plantas136(), pr = grupo133()?.prom || 0; if (!g.n || !g.kg) return false; return { t: `Te ${g.tot < 0 ? 'faltan' : 'quedan'} por kilo, ${t}`, n: pesos148(g.tot / g.kg), mal: g.tot < 0, L: P.map(x => [`Hoy en ${x.nom}`, pesos148(x.real - pr)]), nota: 'Con lo que ya pasó y con los precios de hoy. Sin el petróleo que pone tu tata.' }; }
  if (gana && pl && !p) { const s = suma(V, v => gano133(v).g); return { t: `${s < 0 ? 'Perdiste' : 'Te quedó'} en ${nom148(pl)}, ${t}`, n: clp(Math.abs(Math.round(s))), mal: s < 0, L: V.map(v => [dm98(v.fecha), pesos148(gano133(v).g)]), nota: 'Va con el peso más bajo entre tu guía y la planta.' }; }
  if (gana && !p && tiene(/voy a|manana|proxim|si (llevo|vendo|compro|entrego)|\d/)) return false;
  // ---- Precios ----
  if (tiene(/precio|pag(o|a|an|ando)\b|a cuanto|a como/) && !tiene(/\bdebo\b|\bdebe/)) {
    if (p) return { t: `Le pagas a ${p.nombre.trim()} por kilo`, n: clp(p.precio), L: [['Tu promedio', clp(Math.round(grupo133()?.prom || 0))]], nota: '' };
    if (pl || tiene(/me (paga|pagan|estan pagando)|(paga|pagan) (la|las) planta/)) { const L = plantas136().filter(x => !pl || x.c.id === pl.id); if (L.length === 1) return { t: `${L[0].nom} te paga por kilo`, n: clp(L[0].precio), L: [['Lo que te deja de verdad', clp(Math.round(L[0].real))], ['Paga', dia136(L[0].c) || 'plazo sin anotar']], nota: 'Lo que te deja cuenta los kilos que pesan ellos y la caja.' }; if (L.length) { const m = L.reduce((a, b) => b.precio > a.precio ? b : a); return { t: 'La que más anuncia por kilo', n: clp(m.precio), L: L.map(x => [`${x.nom}, te deja ${clp(Math.round(x.real))}`, clp(x.precio)]), nota: '' }; } return false; }
    if (tiene(/productor|les pago|estoy pagando|pago (el|por) kilo|a cuanto (compro|pago)/)) { const g = grupo133(); return g ? { t: 'Pagas en promedio por kilo', n: clp(Math.round(g.prom)), L: [...g.L].sort((a, b) => b.x - a.x).map(d => [d.p.nombre.trim(), clp(d.x)]), nota: `Tu tope es ${clp(Math.floor(g.tope))}.` } : false; }
  }
  // ---- Kilos ----
  if (tiene(/quien.*menos|menos (fruta|kilos)/) && !p) { const L = S.productores.map(a => [a.nombre.trim(), suma(S.compras.filter(c => ff(c.fecha) && c.prodId === a.id), kgNeto)]).filter(x => x[1]).sort((a, b) => a[1] - b[1]); return L.length ? { t: `Quién te entrega menos, ${t}`, n: L[0][0], L: L.map(x => [x[0], kg148(x[1])]), nota: '' } : false; }
  if (!p && tiene(/kilo|cuanta fruta/) && tiene(/vend|lleve|he llevado|entregue|he entregado/)) { const g = suma(V, v => quedo84(v).kg); return { t: `Kilos vendidos${pl ? ' a ' + nom148(pl) : ''}, ${t}`, n: kg148(g), L: [['Entregas', V.length], ['Cajas', suma(V, v => num(v.cajas))], ['Te pagan, sin IVA', clp(suma(V, netoReal))]], nota: '' }; }
  if (!p && tiene(/banco|efectivo/) && !tiene(/(banco.*efectivo|efectivo.*banco)/) && tiene(/cuant|tengo|hay|queda/)) { const s = saldos(), b = tiene(/banco/); return { t: b ? 'Tienes en el banco' : 'Tienes en efectivo', n: clp(b ? s.banco : s.efectivo), L: [[b ? 'En efectivo' : 'En el banco', clp(b ? s.efectivo : s.banco)], ['Total', clp(s.banco + s.efectivo)]], nota: '' }; }
  return null;
}
const MES148 = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], pl_148 = k => pl(k).replace(/^./, c => c.toUpperCase());
// Lo que contestaba antes por parecido: solo pasa si de verdad es de lo que se preguntó
const sirve148 = (r, q) => /^Tu plata ahora/.test(r.t) ? /efectivo|banco|cuanta plata (tengo|hay|me queda)|plata tengo|cuanto dinero|tengo (de )?plata|en (la )?caja/.test(q) : /^Kilos comprados/.test(r.t) ? /kilo|cuanta fruta|cuantas cajas|\bcompr(e|o|as|aste|amos|ado|ando|as?te)\b/.test(q) && !/rechaz|kilometro/.test(q) : /^Te deben las plantas/.test(r.t) ? !/brasco|tata|abuelo/.test(q) : true;
local101 = (_l => function (preg) {
  { const m = /^(.*\bcu[aá]nt[oa]s?\b.{6,}?)[\s,.]+porque\b/i.exec(String(preg)); if (m) preg = m[1]; }   // "cuánto gano por las cajas, porque yo descuento más": lo que sigue es la explicación
  if (esSec()) { const q = llano101(preg); return /\b(cajas?|bandejas?)\b/.test(q) && /debe|debo|deben/.test(q) ? null : _l.apply(this, arguments); }
  let e = null; try { e = exacto148(preg); } catch (x) { console.error('v148', x); } if (e) return e; if (e === false) return null;
  const r = _l.call(this, preg); return r && sirve148(r, llano101(preg)) ? r : null;
})(local101);
// La misma ganancia en todas las pantallas
resumen = (_r => function (f) { const r = _r.apply(this, arguments); try { const g = ganancia101(x => f({ fecha: x })); r.$V = g.neto; r.gan = g.tot; } catch (e) { console.error('v148', e); } return r; })(resumen);
// Para decirlo en voz alta, con los montos ya redondeados
const plata148 = s => String(s).replace(/([−-])?\s?\$\s?(\d[\d.]*)/g, (_, m, x) => `${m ? 'menos ' : ''}${voz147(num(x.replace(/\./g, '')))}`);
const vozDato148 = r => r.voz || plata148(`NÚMERO QUE PIDE: ${r.t}: ${r.n}.${r.L.length ? ` DETALLE, no lo digas ahora, es por si después lo pide: ${r.L.slice(0, 6).map(x => x.join(' ')).join('; ')}.` : ''}${r.nota ? ` ${r.nota}` : ''}`);
PANT146.dato = ['Lo que preguntaste', o => { const r = o?.r; return r ? `<div data-ojo><strong class="${r.mal ? 'mal' : ''}">${esc(r.n)}</strong></div>${r.L.slice(0, 7).map(([a, b]) => fi147(esc(a), esc(b))).join('')}${r.nota ? `<p>${esc(r.nota)}</p>` : ''}` : ''; }];
// Qué cuenta va con la pregunta de la reunión: primero como la entendió Leonidas, después como la dijo él
// Sus palabras mandan si se entienden solas; si es "¿y cuánto de plata?", sirve la versión completa de Leonidas
const yo148 = q => { const t = llano101(q); return /\bdebe\b/.test(t) && !/me debe/.test(t) ? planta148(t) && !/debe (a|en)\b/.test(t) ? t.replace(/(le |se le )?\bdebe\b/, 'me debe') : t.replace(/\bdebe\b/, 'debo') : t; };
function dato148(m) {
  const S1 = [m.dijo, yo148(m.preg || '')].filter(Boolean); for (const q of S1) { const e = exacto148(q); if (e) return e; if (e === false && q !== m.dijo) return null; }
  for (const q of S1.reverse()) { const r = local101(q); if (r && !r.G) return r; } return null;
}
render();
