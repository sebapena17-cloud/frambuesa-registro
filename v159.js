'use strict';
// v159: el equipo sabe todo lo que está anotado (pagos, compras, ventas, gastos, plata y cajas), contesta el que ve cada tema, y se ve qué hace cada uno.
// ---------- De quién es cada tema ----------
function area159(preg) {
  const t = llano101(preg).replace(/\bleonidas pena\b/g, ''), n = QUI146.find(k => new RegExp(`\\b${k}\\b`).test(t)); if (n) return n; const h = r => r.test(t), p = (S.productores || []).some(x => { const a = llano101(x.nombre).split(' ')[0]; return a.length > 2 && new RegExp(`\\b${a}\\b`).test(t); });
  if (h(/\b(app|aplicacion|boton|pantalla|respaldo)\b|\b(donde|como) (se )?(anot|registr|pongo|coloco|borr|edit)/)) return 'leonidas';
  const caja = h(/\b(cajas?|bandejas?)\b/) && !h(/\ben (la )?caja\b/), plata = h(/\b(plata|deud\w+|deb(o|e|en|emos|iendo)|prest\w+|iva|sii|banco|efectivo|billetes?|monedas?|sobres?|saldo|gan(o|a|ar|amos|ando|ado|ancias?)|gast\w+|factura|boleta|pagos?|pague|pagado|pagar|pagarles?|retir(e|os?|ar) plata|ahorr\w+|invers\w+|invertir|utilidad|quedo|margen)\b/);
  if (h(/\b(clima|lluvi\w*|lluev\w*|llov\w*|helada|calor|cosech\w+|viajes?|viaje|kilometros?|km|petroleo|diesel|bencina|combustible|pesa|pesan|peso|pesaje|romana|pallets?|calidad|iqf|block|hongos?|plagas?|riego|variedad\w*|camion\w*|furgon|vehiculo)\b/) && !h(/\b(gast\w+|deb(o|e|en))\b/) && !(caja && plata)) return 'bruno';
  if (h(/\bme (paga|pagan|deben?)\b/) && h(/planta|vitafood|huerto/)) return 'victoria';
  if (h(/\b(precio|el kilo|por kilo|a como|a cuanto)\b/) && (p || h(/\b(productor\w*|les? pago|pagarle|compro)\b/))) return 'raul';
  if (caja && !h(/\bgan(o|a|ar|ancia)\b/)) return 'raul';
  if (plata && !(h(/\bpagan?\b/) && h(/planta|vitafood|huerto/))) return 'elena';
  if (h(/\b(plantas?|vitafood|huerto|vend\w+|ventas?|europa|extranjero|afuera|mercado|dolar|exporta\w*|guias?|noticias?)\b/)) return 'victoria';
  if (p || h(/\b(productor\w*|compr\w+|proveedor\w*|entreg\w+|kilos|fruta)\b/)) return 'raul';
  return plata ? 'elena' : '';
}
// ---------- Fechas como las dice él ----------
const MESN159 = f => `${tNom(f)} de ${MES148[+f.slice(5, 7) - 1]}`, dia159 = f => f === HOY() ? 'hoy' : f === masDias(HOY(), -1) ? 'ayer' : 'el ' + MESN159(f);
const rango159 = q => { const m = /\b(?:entre|desde|del|de) (?:el )?(?:(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo) )?(\d{1,2})(?: de (\w+))? (?:y|al|a|hasta) (?:el )?(?:(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo) )?(\d{1,2})\b(?: de (\w+))?/.exec(q); if (!m || +m[1] > 31 || +m[3] > 31 || !+m[1] || !+m[3]) return null; const b = fecha159(`el ${m[3]}${m[4] && MES148.includes(m[4]) ? ' de ' + m[4] : ''}`); if (!b) return null; let a = b; for (let k = 0; k < 62 && +a.slice(8) !== +m[1]; k++) a = masDias(a, -1); return { a, b, t: `del ${+m[1]} al ${+m[3]} de ${MES148[+b.slice(5, 7) - 1]}` }; };
function fecha159(q) {   // "el lunes", "el 21", "ayer": el día que ya pasó
  const h = HOY(), m = /\b(?:el|del|dia) (?:(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo) )?(\d{1,2})(?: de (\w+))?\b/.exec(q); if (/\bantes de ayer\b|\banteayer\b/.test(q)) return masDias(h, -2); if (/\bayer\b/.test(q)) return masDias(h, -1); if (/\bhoy( dia)?\b/.test(q)) return h;
  if (m && +m[1] >= 1 && +m[1] <= 31) { const i = m[2] ? MES148.indexOf(m[2]) : -1; for (let k = 0; k < 370; k++) { const f = masDias(h, -k); if (+f.slice(8) === +m[1] && (i < 0 || +f.slice(5, 7) === i + 1)) return f; } }
  const d = T_DIA.findIndex(x => new RegExp(`\\b(el|del|este|dia) ${llano101(x)}\\b`).test(q)); if (d >= 0 && !/proxim|que viene|manana/.test(q)) for (let k = 1; k < 8; k++) { const f = masDias(h, -k); if (new Date(f + 'T12:00:00Z').getUTCDay() === d) return f; } return '';
}
const nomp159 = id => (prod(id)?.nombre || '').trim(), medio159 = m => m === 'transferencia' ? 'transferencia' : m === 'plata de BRASCO' ? 'plata de Brasco' : 'efectivo', y159 = L => L.length > 1 ? `${L.slice(0, -1).join(', ')} y ${L[L.length - 1]}` : L[0] || '';
const planta159 = v => nom148(comp(v.compId)), cat159 = g => `${g.cat || 'Gasto'}${g.nota ? `, ${limpio157(g.nota)}` : ''}`;
// Entradas y salidas de plata que no son compras, ventas ni gastos
function plata159() {
  const L = []; S.ventas.forEach(v => (v.cobros || []).filter(c => c.medio !== 'retencion').forEach(c => L.push({ f: c.fecha, s: 1, n: num(c.monto), q: `Te pagó ${planta159(v)}`, m: medio159(c.medio) })));
  S.movs.forEach(m => { if (m.tipo === 'aporte' || m.tipo === 'retiro') L.push({ f: m.fecha, s: m.tipo === 'aporte' ? 1 : -1, n: num(m.monto), q: limpio157(m.nota || m.motivo || (m.tipo === 'aporte' ? 'Entró plata' : 'Sacaste plata')).replace(/ → tu frambuesa:?/, ':').replace(/La Agrícola de tu tata/, 'Tu tata'), m: medio159(m.medio) }); });
  return L.filter(x => x.n && x.f).sort((a, b) => b.f.localeCompare(a.f));
}
function cajas159() {   // cajas vacías que entregó o recibió
  const L = []; (S.cajas || []).forEach(c => { const [t, i] = String(c.quien || '').split(':'); L.push({ f: c.fecha, s: c.mov === 'entregue' ? -1 : 1, n: num(c.n), t: c.tipo || '', id: i, q: t === 'p' ? nomp159(i) : (comp(i)?.nombre ? nom148(comp(i)) : '') }); });
  S.compras.forEach(c => { if (num(c.bDejadas)) L.push({ f: c.fecha, s: -1, n: num(c.bDejadas), t: c.tipoDej || '', id: c.prodId, q: nomp159(c.prodId) }); }); return L.filter(x => x.n && x.f).sort((a, b) => b.f.localeCompare(a.f));
}
// "Cuánto compré el viernes", "cuánto gané entre el 14 y el 18": todas las cuentas aceptan un día o un rango, si habla de algo que ya pasó
per101 = (_p => function (q) {
  const g = rango159(q); if (g) return { ff: f => f >= g.a && f <= g.b, t: g.t };
  if (/\b(compr(e|amos)|vend(i|imos)|pague|gast(e|amos)|entreg(o|aron|ue)|traj(o|eron)|gan(e|amos)|perd(i|imos)|quedo|hice|hicimos|fue|lleve|pesaron|recibi|descontaron|debia)\b/.test(q) && !/\b(semana|mes|temporada|proxim\w*|manana|que viene|tengo que|voy)\b/.test(q)) { const f = fecha159(q); if (f) return { ff: x => x === f, t: dia159(f) }; } return _p.apply(this, arguments);
})(per101);
// ---------- Lo último que hizo, y lo que hizo un día ----------
function ult159(preg) {
  const q = llano101(preg), tiene = r => r.test(q); if (tiene(/\bpor ?que\b|conviene|deberia|recomiend|\bsi (le )?(subo|bajo|pago|vendo)\b|como (se |le )?(hago|anot|registr|pongo|borr|corrij|edit)|donde (se |lo |la )?(anot|pongo|veo|registr)|equivoqu/)) return null;
  const p = prod101(q), pl = planta148(q), ult = tiene(/\b(ultim[oa]s?|mas reciente|penultim[oa]|anterior|recien)\b|\bcuando (fue|le|les|compre|vendi|pague|entregue|gaste|me (pago|pagaron|paso|pasaron|entrego))\b/), i = tiene(/penultim|\banterior\b/) && !tiene(/semana anterior|mes anterior/) ? 1 : 0, fx = rango159(q) ? '' : fecha159(q), per = fx ? { ff: f => f === fx, t: dia159(fx) } : per101(q), R = (t, n, L, nota, k) => ({ t, n: String(n), L: L || [], nota: nota || '', dir: 1, k154: k }), nada = (t, k) => R(t, 'Nada anotado', [], 'En la app no hay ninguno registrado.', k), aqui = i ? 'Tu penúltimo' : 'Tu último', aquia = i ? 'Tu penúltima' : 'Tu última';
  const mia = !tiene(/\bme (paga|pagan|pago|pagaron|ha pagado|han pagado|paso|pasaron|deposit\w+|transfir\w+|devolv\w+|presto|prestaron|abon\w+)\b/), fut = tiene(/proxim|tengo que|me toca|falta|voy a|hay que|manana|\bpago (el|por) (el )?kilo|precio|\ba cuanto|\ba como\b/);
  // Todo lo de un día
  if (fx && !p && tiene(/\bque (hice|hicimos|paso|anote|movimientos)\b|resumen|como (me fue|estuvo|nos fue)/)) {
    const C = S.compras.filter(c => c.fecha === fx), V = S.ventas.filter(v => v.fecha === fx), G = gruposPagos().filter(g => g.fecha === fx), g = S.gastos.filter(x => x.fecha === fx), P = plata159().filter(x => x.f === fx), J = cajas159().filter(x => x.f === fx && x.s < 0), L = [];
    if (C.length) L.push([`Compraste, ${C.length} ${C.length === 1 ? 'vale' : 'vales'}`, kg148(suma(C, kgNeto))]); V.forEach(v => L.push([`Vendiste a ${planta159(v)}`, kg148(quedo84(v).kg)])); if (G.length) L.push(['Pagaste a productores', clp(suma(G, x => x.efe + x.tra))]); g.forEach(x => L.push([`Gasto: ${cat159(x)}`, clp(num(x.monto))])); P.forEach(x => L.push([x.q, clp(x.s * x.n)])); if (J.length) L.push(['Cajas vacías que dejaste', suma(J, x => x.n)]);
    return R(`Lo que hiciste ${dia159(fx)}`, L.length ? (C.length ? kg148(suma(C, kgNeto)) + ' comprados' : L[0][1]) : 'Nada anotado', L, '', C.length || !G.length ? 'raul' : 'elena');
  }
  // Pagos a productores
  if (mia && !fut && !pl && !tiene(/caja|bandeja|compr|vent|vend|factura|tata|abuelo|prestamo|iva\b|gast/) && (ult && tiene(/\b(pago|pagos|pague|pagado|pagamos|transfer\w+)\b/) || tiene(/\b(pague|he pagado|hemos pagado|hice (un |el |los )?pagos?|pagos? (que )?(hice|he hecho|hechos?|hicimos)|mis pagos|que pagos)\b/))) {
    const G = gruposPagos().filter(g => !p || g.pid === p.id), D = [...new Set(G.map(g => g.fecha))].sort().reverse(), n = p ? p.nombre.trim() : '', det = X => { const kg = suma(X, g => suma([...g.cs], kgNeto)), e = suma(X, g => g.efe), t = suma(X, g => g.tra); return `Por ${kg148(kg)} de fruta. ${e && t ? `En efectivo ${clp(e)} y por transferencia ${clp(t)}.` : e ? 'Todo en efectivo.' : 'Todo por transferencia.'}`; };
    if (ult || !fx && tiene(/efectivo/) && tiene(/transfer/) || p && !fx && !tiene(/semana|mes|total|temporada|cuanto (le )?(he|llevo)/)) {
      const f = D[i]; if (!f && D[0]) return R(`${aqui} pago${p ? ` a ${n}` : ''}`, 'No hay otro', [[`El único anotado es ${dia159(D[0])}`, clp(suma(G.filter(g => g.fecha === D[0]), g => g.efe + g.tra))]], '', 'elena'); if (!f) return nada(p ? `Pagos a ${n}` : 'Pagos a productores', 'elena'); const X = G.filter(g => g.fecha === f).sort((a, b) => b.efe + b.tra - a.efe - a.tra), g0 = !p && !i && !tiene(/productor|a quien/) && S.gastos.filter(g => g.fecha >= f && num(g.monto)).sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
      return R(p ? `${aqui} pago a ${n}, ${dia159(f)}` : `${aqui} pago a productores, ${dia159(f)}`, clp(suma(X, g => g.efe + g.tra)), p ? [['En efectivo', clp(suma(X, g => g.efe))], ['Por transferencia', clp(suma(X, g => g.tra))], ['Vales pagados', suma(X, g => g.cs.size)]].filter(x => x[1] !== clp(0)) : X.map(g => [`${nomp159(g.pid)}, ${g.efe && g.tra ? 'mixto' : g.efe ? 'efectivo' : 'transferencia'}`, clp(g.efe + g.tra)]), det(X) + (g0 ? ` Aparte, tu último gasto anotado es ${cat159(g0).toLowerCase()}, ${clp(num(g0.monto))}, ${dia159(g0.fecha)}.` : ''), 'elena');
    }
    const X = G.filter(g => per.ff(g.fecha)); if (!X.length) return R(`Pagaste a ${n || 'los productores'}, ${per.t}`, clp(0), D[0] ? [[`Tu último pago fue ${dia159(D[0])}`, clp(suma(G.filter(g => g.fecha === D[0]), g => g.efe + g.tra))]] : [], '', 'elena');
    const M = {}; X.forEach(g => { const k = p ? `${tNom(g.fecha)}` : nomp159(g.pid); M[k] = (M[k] || 0) + g.efe + g.tra; }); return R(`Pagaste a ${n || 'los productores'}, ${per.t}`, clp(suma(X, g => g.efe + g.tra)), Object.entries(M).sort((a, b) => b[1] - a[1]).map(([a, b]) => [a.replace(/^./, c => c.toUpperCase()), clp(b)]), det(X), 'elena');
  }
  // Plata que le entró
  if (!mia && (ult || fx || tiene(/cuanto me (pago|pagaron|paso|pasaron|deposit|transfir|devolv)/)) && !tiene(/\bpor kilo|el kilo|precio|cuando me (paga|pagan)\b/)) {
    const X = plata159().filter(x => x.s > 0 && (!pl || x.q.includes(nom148(pl))) && (!tiene(/tata|abuelo|agricola/) || /tata/i.test(x.q)) && (!fx || x.f === fx)), x = X[i];
    if (!x) { const c = finanzas().cobrar.filter(y => !pl || y.v.compId === pl.id).sort((a, b) => a.vence.localeCompare(b.vence))[0]; return R(pl ? `${nom148(pl)} todavía no te paga` : 'Plata que te entró', pl ? 'Nada todavía' : 'Nada anotado', c ? [[`Lo primero vence ${dia159(c.vence)}`, clp(c.monto)]] : [], '', pl ? 'victoria' : 'elena'); }
    return R(`${i ? 'La penúltima' : 'La última'} plata que te entró, ${dia159(x.f)}`, clp(x.n), [[x.q, x.m], ...X.slice(i + 1, i + 4).map(y => [`${y.q}, ${tNom(y.f)}`, clp(y.n)])], '', 'elena');
  }
  if (ult && tiene(/\b(saque|sacado|retir\w+)\b/) && tiene(/plata|dinero|efectivo|retir/)) { const x = plata159().filter(x => x.s < 0)[i]; return x ? R(`${aquia} salida de plata, ${dia159(x.f)}`, clp(x.n), [[x.q, x.m]], '', 'elena') : nada('Plata que sacaste para ti', 'elena'); }
  // Gastos
  if (tiene(/\b(gast\w+|boletas?|facturas?)\b/) && !p && !pl && !tiene(/gano|ganancia|kilometr/)) {
    const G = S.gastos.filter(g => num(g.monto) && (!tiene(/petroleo|diesel|combustible|bencina/) || g.cat === 'Combustible')).sort((a, b) => b.fecha.localeCompare(a.fecha)), de = g => paraDe(g) === 'agricola' ? 'de la agrícola de tu tata' : paraDe(g) === 'frambuesa' ? 'de tu negocio' : `de ${paraDe(g)}`;
    if (ult) { const g = G[i]; return g ? R(`${aqui} gasto, ${dia159(g.fecha)}`, clp(num(g.monto)), [['En qué', cat159(g)], ['Cómo pagaste', medio159(g.medio)], ['Es un gasto', de(g)]], '', 'elena') : nada('Gastos', 'elena'); }
    if (tiene(/cuanto (he |llevo |hemos )?gast|(en )?que (he |hemos )?gast|(mis|los|que|cuales) (son )?(mis |los )?gastos|gastos (de|que|anotados)/)) { const X = G.filter(g => per.ff(g.fecha)), a = X.filter(g => paraDe(g) === 'agricola'); return R(`Gastos anotados, ${per.t}`, clp(suma(X, g => num(g.monto))), X.slice(0, 7).map(g => [`${cat159(g)}, ${tNom(g.fecha)}`, clp(num(g.monto))]), a.length ? `De eso, ${clp(suma(a, g => num(g.monto)))} son de la agrícola de tu tata.` : '', 'elena'); }
  }
  if (!ult && !(fx && !tiene(/gan|deb|lluev|clima|cosech|proxim|voy|llevar|tengo que/))) return null;
  // Cajas vacías
  if (tiene(/\b(cajas?|bandejas?)\b/) && !tiene(/plata|efectivo|gan/)) {
    const s = tiene(/recib|me (entreg|dio|dieron|paso|pasaron|devolv)/) || pl && !tiene(/entregue|deje/) ? 1 : -1, X = cajas159().filter(x => x.s === s && (!p || x.id === p.id) && (!pl || x.id === pl.id) && (!fx || x.f === fx)); if (!X.length) return p || ult || fx && tiene(/deje|entregue|recibi/) ? nada(s > 0 ? 'Cajas que recibiste' : 'Cajas vacías que dejaste', 'raul') : null; const f = [...new Set(X.map(x => x.f))][fx ? 0 : i], Y = X.filter(x => x.f === f); if (!Y.length) return null;
    return R(`${s > 0 ? 'Cajas que recibiste' : 'Cajas vacías que dejaste'}${p ? ` donde ${p.nombre.trim()}` : ''}, ${dia159(f)}`, suma(Y, x => x.n), Y.map(x => [x.q || 'Sin nombre', `${x.n} ${pl_148(x.t).toLowerCase()}`]), '', 'raul');
  }
  // Ventas
  if (tiene(/\b(ventas?|vendi|vendimos|vend\w+|guias?|despachos?|cargas?|lleve|entregue|entregas?)\b/) && !p && (pl || !tiene(/productor|me entreg/))) {
    const V = S.ventas.filter(v => (!pl || v.compId === pl.id) && (!fx || v.fecha === fx)).sort((a, b) => b.fecha.localeCompare(a.fecha) || num(b.folio) - num(a.folio)), v = V[fx ? 0 : i]; if (!v) return ult || pl ? nada('Ventas', 'victoria') : null; const g = gano133(v);
    return R(`${fx ? 'Tu' : aquia} venta, ${dia159(v.fecha)}`, `${kg148(quedo84(v).kg)} a ${planta159(v)}`, [['Te pagan, sin IVA', clp(Math.round(netoReal(v)))], [g.g < 0 ? 'Perdiste' : 'Te quedó', clp(Math.abs(Math.round(g.g)))], ['Cajas', num(v.cajas)], ...(v.guia ? [['Guía', v.guia]] : [])], (v.cobros || []).some(c => c.medio !== 'retencion' && num(c.monto)) ? 'Ya tiene pagos anotados.' : 'Todavía no te la pagan.', 'victoria');
  }
  // Compras
  if (tiene(/\b(compras?|compre|compramos|recib\w+|recepcion|entrego|entregaron|trajo|trajeron|entregas?|vales?|fruta|kilos)\b/) || p && ult) {
    const C = S.compras.filter(c => (!p || c.prodId === p.id) && (!fx || c.fecha === fx)), D = [...new Set(C.map(c => c.fecha))].sort().reverse(), f = D[fx ? 0 : i]; if (!f) return ult || p ? nada(p ? `Fruta de ${p.nombre.trim()}` : 'Compras', 'raul') : null; const X = C.filter(c => c.fecha === f), deb = suma(X, c => Math.max(0, debeCompra(c)));
    return R(p ? `${fx ? 'Fruta de' : 'Última entrega de'} ${p.nombre.trim()}, ${dia159(f)}` : `${fx ? 'Tu' : aquia} compra, ${dia159(f)}`, !p && X.length > 1 && tiene(/\bquien\b/) && !tiene(/menos/) ? nomp159([...X].sort((a, b) => kgNeto(b) - kgNeto(a))[0].prodId) : kg148(suma(X, kgNeto)), p ? [['Cajas', suma(X, c => num(c.bandejas))], ['Precio', clp(num(X[0].precio))], ['Total', clp(suma(X, totalCompra))]] : [...X.sort((a, b) => kgNeto(b) - kgNeto(a)).map(c => [nomp159(c.prodId), kg148(kgNeto(c))]), ['Costó', clp(suma(X, totalCompra))]], deb > 20 ? `De eso debes ${clp(deb)}.` : 'Ya está pagada.', 'raul');
  }
  return null;
}
// ---------- Preguntas que tocan a varios: cada uno contesta su parte ----------
const TODOS159 = /\b(como vamos|como (va|anda|esta) (todo|el negocio|la empresa)|pongan?me al dia|(que )?novedades|(un |el )?(resumen|reporte|informe) (de todo|del negocio|general|del equipo)|resumen(me)? (todo|el negocio)|(cada uno|todos|uno por uno) (de ustedes |me )*(diga\w*|cuent\w*|expli\w*|su parte)|que me (cuentan|tienen))\b/, ROLES159 = /\b(presentense|(cual|que) (es|son) (el |su |sus |los )?(rol|roles|puestos?|cargos?|funcion\w*)|que (hace|ve) cada uno|quien (es quien|hace que|ve que|ve cada)|en que me (ayudan|ayuda cada uno))\b/;
function equipo159(preg) {
  const q = llano101(preg); if (ROLES159.test(q)) { const P = [['elena', 'Yo veo tu plata: pagos, deudas, ganancia e IVA.'], ['raul', 'Yo veo las compras: productores, precios y cajas.'], ['victoria', 'Yo veo las ventas: plantas, guías y precios de afuera.'], ['bruno', 'Yo veo el terreno: clima, viajes, peso y calidad.'], ['gabriel', 'Yo veo la planta: la flor, las etapas y cuánta fruta viene.'], ['leonidas', 'Yo dirijo al equipo y junto todo para que decidas tú.']]; return { t: 'Tu equipo', n: 'Quién ve qué', L: P.map(([k]) => [nom146(k), car146(k)]), nota: '', dir: 1, k154: 'elena', partes: P }; }
  if (!TODOS159.test(q) || prod101(q) || planta148(q)) return null; const r = mas154('como vamos ' + (/semana pasada|semana|mes|hoy|ayer/.exec(q) || [''])[0]); if (!r) return null;
  const f = finanzas(), s = saldos(), l = k => (r.L.find(x => x[0] === k) || [])[1], D = dias112(), m = D.find(x => x.f === masDias(HOY(), 1)), x = m && tTexto(m, D, HOY()), v = S.ventas.filter(enTemporada).length, np = f.pagar.length;
  const P = [['elena', `${r.n} esta temporada, y tienes ${clp(s.banco + s.efectivo)} entre banco y efectivo.`], ['raul', `Llevas comprados ${l('Kilos comprados')}. ${np ? `A los productores les debes ${clp(suma(f.pagar, y => y.monto))}.` : 'No les debes nada a los productores.'}`], ['victoria', `Vendiste ${l('Kilos vendidos')} en ${v} entregas y las plantas te deben ${l('Te deben las plantas')}.`], ...(x ? [['bruno', `${x.t}. ${String(x.c || '').split(/(?<=\.)\s/)[0]}`.trim()]] : []), ['leonidas', np ? `Lo que viene es pagar el ${tNom(f.pp)}.${typeof sigue161 === 'function' ? sigue161() : ''}` : `Vamos ordenados.${typeof sigue161 === 'function' ? sigue161() : ''}`]];
  if (/semana|mes|hoy|ayer/.test(q)) P[0][1] = `${r.t.replace('Así va tu negocio, ', '').replace(/^./, c => c.toUpperCase())}: ${r.n.toLowerCase()}.`; return { ...r, dir: 1, k154: 'elena', partes: P, voz: '' };
}
// "Cuánto debo y cuándo llueve": son dos preguntas, contesta cada una el que la ve
function varias159(preg, uno) {
  const P = String(preg).split(/[?;.]+\s+|\s+(?:y|e|también|ademas|además)\s+(?=(?:de |a |en |por )?(?:cu[aá]nt|cu[aá]l|cu[aá]ndo|qui[eé]n|qu[eé]\s|c[oó]mo\s|d[oó]nde))/i).map(x => x.replace(/^\s*(y|oye|ya)\s+/i, '').trim()).filter(x => x.split(/\s+/).length > 1); if (P.length < 2 || P.length > 3) return null;
  const A = []; for (const x of P) { let r = uno(x); if (!r && area159(x)) { r = local101(x); if (r?.G) r = null; } if (!r || r.est || r.news || r.partes) return null; const k = r.k154 || area159(x) || 'leonidas'; if (A.some(y => y.r.t === r.t)) return null; A.push({ k, r, x }); }
  const [a, ...o] = A; return { ...a.r, L: [...a.r.L.slice(0, 5), ...o.map(x => [x.r.t, x.r.n])], dir: 1, k154: a.k, voz: vozDato148(a.r), partes: A.map(x => [x.k, `${x.r.t}: ${x.r.n}.${/\d/.test(x.r.n) || !x.r.nota ? '' : ' ' + x.r.nota.split(/(?<=\.)\s/)[0]}`]) };
}
exacto148 = (_e => { const uno = x => { let r = null; try { r = ult159(x); } catch (e) { console.error('v159', e); } return r || _e(x); };
  return function (preg) {
    if (esSec() || cuenta155(preg) && !TODOS159.test(llano101(preg))) return _e.apply(this, arguments); let r = null, q = String(preg || '');
    try { const c = / en cajas\??$/.test(q) && _e(q.replace(/,? en cajas\??$/, '')); if (c && c.est) return { t: `Cajas con fruta, ${c.t.replace(/^./, x => x.toLowerCase())}`, n: `${c.est.cj} cajas`, L: [['Kilos', c.n]], nota: '', dir: 1, k154: 'raul' }; r = equipo159(q) || (/efectivo/i.test(q) && /transfer/i.test(q) ? null : varias159(q, uno)); } catch (e) { console.error('v159', e); }
    r = r || uno(q); if (r && r.dir && !r.est && !r.news && !r.partes) { const k = area159(q); r.k154 = /^Así va/.test(r.t) ? 'leonidas' : /^Le debes a tus/.test(r.t) ? 'elena' : r.k154 || k || 'raul'; } return r;
  }; })(exacto148);
seguir154 = (_s => function (preg, antes) { if (/^(y )?(en |cuantas )cajas( serian| son)?$/.test(llano101(preg)) && antes) { let e = null; try { e = exacto148(antes); } catch { } if (e?.est) return `${String(antes).replace(/[?.\s]+$/, '')} en cajas`; }
  if (antes && /^y\b/.test(llano101(preg)) && llano101(preg).split(' ').length < 6) { const p = prod101(llano101(preg)); if (p && !prod101(llano101(antes))) { const n = `${String(antes).replace(/[?.\s]+$/, '')} a ${cor153(p.nombre)}`; try { const e = exacto148(n); if (e && e.t.includes(p.nombre.trim())) return n; } catch { } } }
  return _s.apply(this, arguments); })(seguir154);
// Quién habla en la reunión: el que ve el tema. Leonidas queda para la app, lo personal, dirigir y cerrar
mesa146 = (_m => async function (R, o) {
  const m = await _m.apply(this, arguments), T = m?.T || [], d = m?.dijo || o.texto || '', q = llano101(d); if (!T.length || m.fin || PENA150.test(q) || /\bleonidas\b/.test(q)) return m;
  const k = area159(d) || (q.split(' ').length < 6 ? area159(m.preg || '') : ''); if (!k || k === 'leonidas' || T[0].k === k) return m;
  if (T[0].k === 'leonidas' || m.tipo === 'dato') { T[0] = { ...T[0], k }; if (T[1]?.k === k) T[1] = { ...T[1], k: 'leonidas' }; } return m;
})(mesa146);
ronda146 = (_r => function (R, T, fin) {
  const r = R?.cta?.r; if (r?.partes && T?.length && R.tipo === 'dato') { const C = r.partes.some(p => p[0] !== r.partes[0][0]) ? r.partes : r.partes.slice(0, 3), J = []; C.forEach(([k, t]) => { const u = J[J.length - 1]; u && u[0] === k ? u[1] += ' ' + t : J.push([k, t]); }); R.cta = { r: { ...r, voz: plata148(J[0][1]) } }; T = J.map(([k, t], i) => ({ k, muestra: i ? '' : 'dato', dice: plata148(t), que: 'Di solo esto' })); }
  else if (r && T?.length === 1 && T[0].k !== 'x' && !new RegExp(`\\b${T[0].k}\\b`).test(llano101(R.dijo || ''))) { const k = r.k154 || area159(R.dijo || ''); if (k && k !== 'leonidas' && !r.web && !r.news && !r.bru) T = [{ ...T[0], k }]; }
  return _r.call(this, R, T, fin);
})(ronda146);
quien150 = (_q => async function (j) { const k = await _q.apply(this, arguments); return k === 'leonidas' && llano101(j.q).split(' ').length > 2 ? area159(j.q) || k : k; })(quien150);
hila134 = (_h => function (j) {
  const h = _h.apply(this, arguments), P = j.r153?.partes; if (!P || !j.lista) return h; const f = h.lastIndexOf('<div class="s101">'), i = f < 0 ? h.length : f;
  return h.slice(0, i) + P.map(([k, t], n) => !n && k === j.uno ? '' : dice134(k, `<div class="ch150"><span class="no134">${nom150(k)}<small>${car146(k)}</small></span><p>${esc(t)}</p></div>`)).join('') + h.slice(i);
})(hila134);
// ---------- El libro: lo anotado, para que la IA conteste lo que ninguna cuenta fija ve ----------
const LIB159 = [
  ['PAGOS YA HECHOS A PRODUCTORES, fecha, persona, monto, kilos que se pagaron', /\bpag\w*|transfer|sobre|efectivo|ultim/, () => gruposPagos().slice(0, 16).map(g => `${dm98(g.fecha)} ${nomp159(g.pid)} ${clp(g.efe + g.tra)} ${g.efe && g.tra ? 'mixto' : g.efe ? 'efectivo' : 'transferencia'} por ${kg98(suma([...g.cs], kgNeto))}`)],
  ['COMPRAS ANOTADAS, fecha, productor, kilos netos, precio, cajas', /compr|productor|kilos?|fruta|entreg|traj|vale|ultim|precio|marina/, () => [...S.compras].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 18).map(c => `${dm98(c.fecha)} ${nomp159(c.prodId)} ${kg98(kgNeto(c))} a ${clp(num(c.precio))} ${num(c.bandejas)} cajas`)],
  ['VENTAS ANOTADAS, fecha, planta, kilos, lo que le pagan sin IVA', /vent|vend|planta|vitafood|huerto|guia|carga|llev|entreg|ultim/, () => [...S.ventas].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 12).map(v => `${dm98(v.fecha)} ${planta159(v)} ${kg98(quedo84(v).kg)} ${clp(Math.round(netoReal(v)))}`)],
  ['GASTOS ANOTADOS', /gast|boleta|factura|petrole|diesel|combustible|plata|ultim/, () => [...S.gastos].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 10).map(g => `${dm98(g.fecha)} ${cat159(g)} ${clp(num(g.monto))} ${medio159(g.medio)}${paraDe(g) === 'agricola' ? ', de la agrícola del tata' : ''}`)],
  ['PLATA QUE ENTRÓ O SALIÓ APARTE', /plata|banco|efectivo|pas[oó]|prest|tata|abuelo|entr[oó]|sac|retir|deposit|transfer|ultim/, () => esSec() ? [] : plata159().slice(0, 10).map(x => `${dm98(x.f)} ${x.q} ${x.s < 0 ? 'salió ' : ''}${clp(x.n)} ${x.m}`)],
  ['CAJAS VACÍAS MOVIDAS', /caja|bandeja/, () => cajas159().slice(0, 14).map(x => `${dm98(x.f)} ${x.s < 0 ? 'dejó' : 'recibió'} ${x.n} ${x.t.toLowerCase()} ${x.q}`)]];
function libro159() { const t = llano101(Q151); if (!t) return ''; return LIB159.filter(x => x[1].test(t)).map(([n, , f]) => { let L = []; try { L = f(); } catch (e) { console.error('v159', e); } return L.length ? `${n}: ${L.join('; ')}.`.slice(0, 1150) : ''; }).filter(Boolean).slice(0, 4).join('\n'); }
hechos134 = (_h => function () { const r = _h.apply(this, arguments), l = libro159(); return l ? `${l}\n${r}` : r; })(hechos134);
datos101 = (_d => function () { const r = _d.apply(this, arguments), l = libro159(); return typeof r === 'string' && l ? `${l.slice(0, 1900)}\n${r}` : r; })(datos101);
LIB159.forEach(([n, r]) => TEMA151.push([r, new RegExp('^' + n.split(',')[0])]));
document.head.insertAdjacentHTML('beforeend', `<style>.ti146>b{left:0!important;right:0;bottom:0!important;padding:20px 10px 7px!important;border-radius:0!important;background:linear-gradient(transparent,rgba(12,10,14,.72))!important;text-align:left;white-space:nowrap;text-shadow:0 1px 2px rgba(0,0,0,.6)}.ti146>b i{font-style:normal;font-size:12.5px;font-weight:400;margin-left:6px;opacity:.78}.con .ti146>b{padding:12px 4px 3px!important;left:0!important;bottom:0!important;max-width:none!important;text-align:center}.con .ti146>b i,.mini157 .ti146>b i{display:none}#le146 p>b i{font-style:normal;font-weight:500;font-size:13px;opacity:.6;margin-left:6px}</style>`);
render();
