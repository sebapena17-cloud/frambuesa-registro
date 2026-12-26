'use strict';
// v165: cuántas cajas dejar para la semana, por persona y en total, con la evidencia en pantalla; Gabriel, que sabe de la planta de
// frambuesa, con la temporada y lo que muestran las entregas; y la hora de cada entrega, sacada de la guía de la planta.

const cap165 = s => String(s).replace(/^./, c => c.toUpperCase()), y165 = L => L.length > 1 ? `${L.slice(0, -1).join(', ')} y ${L[L.length - 1]}` : L[0] || '', cj165 = n => `${n} ${n === 1 ? 'caja' : 'cajas'}`, dia165 = f => `${+f.slice(8)} de ${MES148[+f.slice(5, 7) - 1]}`;
const RE165 = { sem: /\bsemanas?\b/, otra: /\b(otra|proxima|siguiente)\b.{0,12}\bsemana\b|\bsemana (que viene|proxima|siguiente|entrante|que sigue)\b/, caja: /\b(cajas?|bandejas?)\b/ };

// ---------- Cajas para la semana ----------
// Es la misma cuenta que usa la sección Cajas, mirada desde el lunes que viene. Lo que se lleva antes de ese lunes se descuenta de lo que tienen.
function semana165(otra) {
  const h = HOY(), wd = new Date(h + 'T12:00').getDay(), prox = otra || wd === 0 || wd === 6, ini = prox ? masDias(lunes(h), 7) : h, fin = masDias(prox ? ini : lunes(h), 5), v = prox ? plan141() : null, antes = v && v.d.f < ini ? v : null;
  const P = S.productores.map(p => {
    const R = ritmo110(p.id, null, prox); if (!R || diasEntre(R.D[R.D.length - 1].f, h) > 14 || nada166(p.id, ini, fin)) return null;
    const sale = antes?.L.find(x => x.p.id === p.id && !x.hecha), hoy = tiene98(p.id), hay = Math.max(0, hoy - (sale ? sale.cj : 0)), n = prox ? R.veces : R.quedan, vez = Math.max(1, Math.round(R.vez)), dejar = prox ? Math.max(0, R.meta - hay) : pide110(R, hoy, dejo110(p.id));
    return { p, nom: p.nombre.trim(), corto: cor153(p.nombre), R, n, vez, meta: R.meta, hoy, sale: sale ? sale.cj : 0, hay: prox ? hay : hoy, dejar, mas: Math.ceil(R.vez * (n + 1) * (1 + R.reserva) - .001) };
  }).filter(Boolean).sort((a, b) => b.dejar - a.dejar || b.meta - a.meta), casa = stockCajas().n, tot = suma(P, x => x.dejar), cie = [...Array(6)].map((_, i) => masDias(lunes(ini), i)).filter(f => C_IRR.includes(f.slice(5)));
  return { P, prox, ini, fin, casa: casa === null ? null : Math.max(0, casa), tot, meta: suma(P, x => x.meta), hay: suma(P, x => Math.min(x.hay, x.meta)), falta: casa === null ? null : Math.max(0, tot - Math.max(0, casa)), t: prox ? `la semana del lunes ${+ini.slice(8)}` : 'lo que queda de semana', cie, antes: antes ? antes.d.f : '' };
}
const fila165 = (t, s, v, m, txt) => `<div class="f164 f165"><span>${t}<small>${s}</small></span><b>${txt}</b><i><u style="width:${m ? Math.max(v ? 4 : 0, v / m * 100) : 0}%"></u></i></div>`;
function cajas165(pid, otra) {
  const W = semana165(otra), base = { dir: 1, k154: 'raul' }; if (!W.P.length) return null;
  if (pid) {
    const x = W.P.find(y => y.p.id === pid), nom = prod(pid).nombre.trim();
    if (!x) { const C = S.compras.filter(c => c.prodId === pid).length; return { ...base, t: `Cajas para ${nom}`, n: C ? 'Pregúntale primero' : 'Parte con 5', L: [['Tuyas que tiene', tiene98(pid)]], nota: C ? 'Hace más de dos semanas que no te entrega. Llámalo antes de dejarle cajas.' : 'Todavía no te ha entregado fruta, así que es un punto de partida y se ajusta con su primera entrega.', T: [['raul', C ? `${cor153(nom)} lleva más de dos semanas sin entregar. Llámalo primero, y si va a cosechar vemos cuántas dejarle.` : `${cor153(nom)} todavía no te ha entregado. Yo partiría con 5 cajas, y con su primera entrega lo ajustamos.`]] }; }
    const r = x.meta - Math.ceil(x.vez * x.n), D = x.R.D.slice(-6), qu = x.sale ? `Hoy tiene ${x.hoy}, y ${W.antes === HOY() ? 'hoy mismo' : 'el ' + tNom(W.antes)} te llevas unas ${x.sale} con fruta` : '';
    const L = [['Trae por entrega', cj165(x.vez)], ['Le retiras', `${x.n} ${x.n === 1 ? 'vez' : 'veces'}${W.prox ? ' por semana' : ' más'}`], ['Necesita, con reserva', cj165(x.meta)], [x.sale ? 'Le van a quedar' : 'Ya tiene tuyas', cj165(x.hay)]];
    const nota = `${qu ? qu + '. ' : ''}${x.dejar ? `Si cosecha una vez más, llega a ${x.mas}.` : 'Con las que tiene le alcanza.'}`, tiene = x.hay ? `${x.sale ? 'le van a quedar' : 'ya tiene'} ${x.hay}` : x.sale ? 'no le va a quedar ninguna' : 'no tiene ninguna';
    return { ...base, t: `Cajas para ${nom}, ${W.t}`, n: x.dejar ? `Déjale ${x.dejar}` : 'No le dejes más', L, nota, T: [['raul', x.dejar ? `A ${x.corto} déjale ${cj165(x.dejar)} para ${W.t}. Trae unas ${x.vez} por entrega y le retiras ${x.n === 1 ? 'una vez' : x.n + ' veces'}, así que con reserva necesita ${x.meta}, y ${tiene}.` : `A ${x.corto} no le dejes más. Para ${W.t} necesita ${x.meta} y ${tiene}, así que le alcanza.`]],
      h165: `<div data-ojo><strong>${x.dejar ? `Déjale ${cj165(x.dejar)}` : 'Le alcanza con las que tiene'}</strong></div><h4>Cajas que trajo en cada entrega</h4>${cols164(D.map(d => [`${tNom(d.f).slice(0, 3)} ${+d.f.slice(8)}`, d.n, String(d.n)]))}<div>${paso164(`Trae unas ${x.vez}, ${x.n === 1 ? 'una vez' : x.n + ' veces'}`, x.vez * x.n)}${r > 0 ? paso164('Reserva, por si cosecha más', `+${r}`) : ''}${paso164(x.sale ? 'Le van a quedar tuyas' : 'Ya tiene tuyas', `−${x.hay}`)}${paso164(x.dejar ? 'Le dejas' : 'Le sobran', x.dejar || x.hay - x.meta, 'tot ok')}</div>${nota ? `<p>${esc(nota)}</p>` : ''}` };
  }
  const m = Math.max(...W.P.map(x => x.dejar), 1), con = W.P.filter(x => x.dejar), sin = W.P.filter(x => !x.dejar), top = con.slice(0, 3).map(x => `${x.corto} ${x.dejar}`), cie = W.cie.length ? `El ${tNom(W.cie[0])} es feriado y las plantas cierran, así que esa entrega se corre.` : '';
  const T = [['raul', W.tot ? `Para ${W.t} tienes que dejar ${cj165(W.tot)} en total. ${top.length > 1 ? `Las que más van son ${y165(top)}.` : `Son todas para ${con[0].corto}.`} Los seis necesitan ${W.meta} y ya cuentan con ${W.hay}.`.replace('Los seis', W.P.length === 6 ? 'Los seis' : 'Entre todos') : `Para ${W.t} no tienes que dejar más cajas. Necesitan ${W.meta} y con las que tienen les alcanza.`]];
  if (W.tot && W.casa !== null) T.push(['bruno', W.falta ? `Ojo, que en tu casa hay ${W.casa}, así que te faltan ${W.falta}. Hay que conseguirlas antes de repartir, con tu tata o con la planta.${cie ? ' ' + cie : ''}` : `En tu casa hay ${W.casa}, así que alcanza.${cie ? ' ' + cie : ''}`]);
  else if (W.tot) T.push(['bruno', `Cuenta las vacías que tienes en tu casa y anótalas en Inicio. Con eso te digo cuántas faltan.${cie ? ' ' + cie : ''}`]);
  const nota = `${W.antes ? `Ya descuenta la fruta que retiras ${W.antes === HOY() ? 'hoy' : 'el ' + tNom(W.antes)}. ` : ''}${cie}`.trim();
  return { ...base, t: `Cajas que tienes que dejar, ${W.t}`, n: cj165(W.tot), L: [...W.P.map(x => [x.corto, x.dejar]), ...(W.casa === null ? [] : [['En tu casa hay', W.casa], [W.falta ? 'Te faltan' : 'Te sobran', W.falta || W.casa - W.tot]])], nota, T,
    h165: `<div data-ojo><strong>${cj165(W.tot)} en total</strong></div><div>${W.P.map(x => fila165(esc(x.corto), `Necesita ${x.meta}, ${x.sale ? 'le quedan' : 'tiene'} ${x.hay}`, x.dejar, m, x.dejar)).join('')}</div>${W.casa === null ? '' : `<div>${paso164('En tu casa hay', W.casa)}${paso164(W.falta ? 'Te faltan' : 'Te sobran', W.falta || W.casa - W.tot, W.falta ? 'tot mal' : 'tot ok')}</div>`}${nota ? `<p>${esc(nota)}</p>` : ''}` };
}
let C165 = null;   // de qué se venía hablando, para entender "¿y a la Marina?" o "no, la otra semana"
const deQuien165 = t => { const p = prod101(t); return p ? p.id : ''; };
function pideCaja165(t) {
  const n = t.split(' ').length, pid = deQuien165(t), sg = C165 && Date.now() - C165.ts < 240000;
  if (RE165.caja.test(t)) {
    if (/\b(debo|debes?|deben|devolver\w*|deje|dejaste|entregue|entregaron|lleve|trajo|trajeron|recibi|gan\w+|pes(a|an|o)|cuestan?|vale\w*|precio|descuent\w*|descont\w*|gramos|ayer|mes|febrero|marzo|enero|temporada|plata|diarias?|al dia)\b/.test(t) || !/\b(dej\w+|llev\w+|entregar\w*|pasar\w*|necesit\w+|alcan[cz]\w+|subsist\w+|abastec\w+|supl\w+|dur(e|en|ar|arle)|falt\w+|hac\w+ falta|pidan?|repart\w+|para)\b/.test(t)) return null;
    if (/\b(quedan|hay|tengo) en (la|mi) casa\b/.test(t)) return null; const dia = /\b(hoy|manana|(el|este) (lunes|martes|miercoles|jueves|viernes|sabado)|viaje|vuelta|ruta)\b/.test(t) && !RE165.sem.test(t); if (dia) return null;
    const wd = new Date(HOY() + 'T12:00').getDay(); if (!RE165.sem.test(t) && !pid && !/\b(dej\w+|necesit\w+|total|todos|cada uno|alcan[cz]\w+)\b/.test(t)) return null;
    return { pid, otra: RE165.otra.test(t) || !RE165.sem.test(t) && (wd === 0 || wd > 4) };
  }
  if (!sg || n > 12 || /\b(kilos?|precio|pag\w+|plata|gan\w+|deb\w+|clima|lluev\w*|tiempo|fruta|produccion|hora)\b/.test(t)) return null;
  if (/\b(total|todos|cada uno|entre todos)\b/.test(t) && n < 8) return { pid: '', otra: RE165.sem.test(t) ? RE165.otra.test(t) : C165.otra };
  if (RE165.sem.test(t)) return { pid: pid || C165.pid, otra: RE165.otra.test(t) || /\bcompleta\b/.test(t) && C165.otra };
  if (pid && (/^(y|ya y|oye y)\b/.test(t) || n < 5 || /por ?que|cero|\b0\b/.test(t))) return { pid, otra: C165.otra }; return null;
}

// ---------- La temporada, según la planta y según las entregas ----------
function entregas165() {   // kilos por entrega de cada semana: comparar semanas completas engaña cuando hubo menos días de compra
  const W = {}; S.compras.filter(c => enTemporada(c) && c.fecha <= HOY() && kgNeto(c) > 0).forEach(c => { const k = lunes(c.fecha), w = W[k] ||= { k, kg: 0, E: new Set() }; w.kg += kgNeto(c); w.E.add(c.prodId + c.fecha); }); return Object.values(W).sort((a, b) => a.k.localeCompare(b.k)).map(w => ({ k: w.k, kg: w.kg, n: w.E.size, por: w.kg / w.E.size }));
}
function lado165() {   // quiénes vienen subiendo y quiénes bajando
  const G = { sube: [], baja: [], igual: [] }; S.productores.forEach(p => { const R = ritmo110(p.id); if (!R || diasEntre(R.D[R.D.length - 1].f, HOY()) > 14 || R.D.length < 2 || fuera166(p.id, HOY()) === 'p') return; G[R.tend > 0 ? 'sube' : R.tend < 0 ? 'baja' : 'igual'].push(cor153(p.nombre)); }); return G;
}
function clima165() {   // lo que le puede pasar a la fruta con el tiempo de los próximos días
  const D = dias112().slice(0, 5), mm = suma(D, d => suma(d.hr || [], y => y[1])), T = D.map(d => ({ f: d.f, x: Math.max(...(H162?.d?.[d.f] || []).map(y => y?.[0]).filter(Number.isFinite), -99) })).filter(x => x.x > -99), c = T.length ? T.reduce((a, b) => b.x > a.x ? b : a) : null;
  if (mm >= 2) return `Vienen unos ${coma135(Math.round(mm))} milímetros de lluvia: la fruta mojada se ablanda y agarra hongo, así que conviene sacar la madura antes.`; if (c && c.x >= 30) return `El ${tNom(c.f)} llega a ${Math.round(c.x)} grados: con ese calor madura más rápido y se pasa antes, así que hay que retirar cada 2 días.`; return c ? `Vienen días de hasta ${Math.round(c.x)} grados y sin lluvia que preocupe, buenos para la fruta.` : '';
}
function curva165() {
  const E = etapa98(), y = E.y, a = `${y - 1}-12-01`, z = `${y}-05-01`, W = 330, X = f => Math.max(0, Math.min(W, diasEntre(a, f) / diasEntre(a, z) * W)), H = f => { const d = diasEntre(a, f), i = diasEntre(a, E.ini), g = (m, s) => Math.exp(-((d - m) ** 2) / (2 * s * s)); return .5 * g(20, 15) + g(i + 36, 21) + .05; };
  const P = [...Array(56)].map((_, i) => { const f = masDias(a, Math.round(i / 55 * diasEntre(a, z))); return [X(f), 112 - H(f) * 88]; }), l = P.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(''), hy = HOY() >= a && HOY() <= z ? [X(HOY()), 112 - H(HOY()) * 88] : null, x2 = X(masDias(E.ini, 36));
  return `<svg class="cv165" viewBox="0 0 ${W} 150" role="img" aria-label="Forma normal de la temporada: primera cosecha en diciembre y enero, baja a fines de enero y segunda cosecha, la más fuerte, en febrero y marzo"><path d="${l}L${W} 112L0 112Z" fill="#F3D3DD"/><path d="${l}" fill="none" stroke="#A8124A" stroke-width="3" stroke-linejoin="round"/><path d="M0 112H${W}" stroke="#D9C7CF"/>${['Dic', 'Ene', 'Feb', 'Mar', 'Abr'].map((m, i) => `<text x="${X(i ? `${y}-0${i}-01` : a) + 31}" y="131" text-anchor="middle">${m}</text>`).join('')}<text x="${X(masDias(a, 20))}" y="48" text-anchor="middle" class="f">Primera</text><text x="${x2}" y="17" text-anchor="middle" class="f">Segunda</text>${hy ? `<path d="M${hy[0]} ${hy[1]}V112" stroke="#241A20" stroke-width="2" stroke-dasharray="3 3"/><circle cx="${hy[0]}" cy="${hy[1]}" r="6" fill="#241A20"/><text x="${Math.max(18, hy[0])}" y="147" text-anchor="middle" class="h">Hoy</text>` : ''}</svg>`;
}
function tempoVista165() {
  const E = etapa98(), W = entregas165().slice(-4); return `<div data-ojo><strong>${E.e}</strong></div>${curva165()}<p>Forma normal de la frambuesa en la zona. No es una medición de tus productores.</p>${W.length > 1 ? `<h4>Kilos por entrega, según tus compras</h4>${cols164(W.map(w => [`Sem. ${dm98(w.k)}`, w.por, coma135(Math.round(w.por * 10) / 10)]))}` : ''}`;
}
PANT146.temporada = ['La temporada de la frambuesa', tempoVista165]; QUE164.temporada = 'en qué etapa va la frambuesa, cuándo baja y cuándo viene lo más fuerte';
AUTO164.unshift([/temporada|cosecha|\bflor\b|retono|\bplanta de frambuesa|produccion|madur/, ['temporada']]);

function fruta165(t) {
  if (/\b(precios?|pag\w+|plata|gan\w+|perd\w+|vend\w+|cajas?|bandejas?|calidad|iqf|vitafood|huerto|europa|serbia|dolar|noticias?|prestamo|cuant[oa]s? (kilos|fruta))\b/.test(t) || prod101(t)) return null;
  const alta = /\b(temporada (alta|fuerte|buena|mejor)|(mejor|buena) (epoca|temporada)|segund[ao] (flor\w*|cosecha|floracion|vuelta|temporada)|otra flor)\b/.test(t) || /\b(cuando|que mes|en que (mes|fecha|epoca))\b/.test(t) && /\b(mas (fruta|frambuesas?|produccion)|harta (fruta|frambuesa)|lo (fuerte|mejor|bueno)|sub(e|en|ir|ira)|empieza|parte|comienza|viene)\b/.test(t) && /\b(frambuesas?|fruta|produccion|cosecha|flor|temporada|fuerte)\b/.test(t);
  const como = /\b(frambuesas?|frutas?|produccion|cosechas?|carga|flor|flores|temporada|plantas?|matas?)\b/.test(t) && /\b(baj(a|an|ar|ara|ando|e)|sub(e|en|ir|ira|iendo)|acab\w+|termin\w+|se va a|mas o menos|menos|va a haber|habra|viene\w*|vendra\w*|aument\w+|dismin\w+|panorama\w*|sigue|queda|etapa|como (esta|estan|va|van|anda|se ve|ven))\b/.test(t) && !/\b(hoy|manana|mojad\w*|sec[ao]|hora|lluev\w*|lluvia|humedad|poda\w*|rieg\w*|regar|plagas?|hongos?|por ?que|qued[ao]n? bien)\b/.test(t);
  const E = etapa98(), h = HOY(), W = entregas165(), a = W.at(-1), b = W.at(-2), G = lado165(), n1 = x => coma135(Math.round(x * 10) / 10), finP = `${E.y}-01-15`, base = { dir: 1, k154: 'gabriel', h165: tempoVista165() }; if (h > `${E.y}-05-15` && h < `${E.y}-11-01`) return null;
  const flor = E.fl ? `Con la flor que anotaste el ${dia165(E.fl)}, la fruta debiera partir cerca del ${dia165(E.ini)}.` : 'Para afinarlo, mira los retoños: desde la flor abierta hasta la fruta madura pasan 30 a 35 días.';
  if (alta && !(h >= E.fuerte && h < E.baja)) return { ...base, t: 'Temporada alta de la frambuesa', n: `Desde el ${dia165(E.fuerte)}, más o menos`, L: [...(h < finP ? [['Primera flor', 'hasta mediados de enero']] : []), ['Parte la segunda', `cerca del ${dia165(E.ini)}`], ['Lo más fuerte', `${dia165(E.fuerte)} a fines de marzo`], ['Tu tata calcula', '200 a 400 kg al día'], ['Se acaba', 'abril, con el frío']], nota: `Son fechas normales de la zona. ${flor}`,
    T: [['gabriel', `Lo más fuerte viene con la segunda flor: parte cerca del ${dia165(E.ini)} y desde mediados de febrero hasta fines de marzo es lo mejor. Antes, a fines de enero, es normal que baje.`], ['gabriel', flor.replace('Para afinarlo, mira', 'Son fechas normales de la zona. Para saberlo mejor, mira')]] };
  if (!como && !alta) return null;
  const N = { 'Primera cosecha': 'Sigue unas semanas y después baja', 'Pausa entre las dos cosechas': 'Está baja, y es normal', 'Viene la segunda cosecha': 'Está por subir', 'Partiendo la segunda cosecha': 'Va subiendo', 'Segunda cosecha, lo más fuerte': 'Está en lo más fuerte', 'Final de temporada': 'Ya va bajando' }[E.e] || E.e;
  const sem = Math.max(1, Math.round(diasEntre(h, finP) / 7)), plan = E.e === 'Primera cosecha' ? `No se está acabando todavía: a la primera flor le quedan unas ${sem === 1 ? 'una semana' : sem + ' semanas'}, hasta mediados de enero. Después baja, y en febrero vuelve a subir con la segunda.`.replace('le quedan unas una', 'le queda más o menos una') : `${N}. ${E.t.split(/(?<=\.)\s/)[0]}`;
  const dif = a && b ? a.por / b.por - 1 : 0, mide = a && b ? `En tus compras, cada entrega trae ${n1(a.por)} kilos esta semana, y la anterior traía ${n1(b.por)}. ${G.baja.length ? `${y165(G.baja)} ${G.baja.length > 1 ? 'vienen' : 'viene'} bajando` : 'Nadie viene bajando'}${G.sube.length ? ` y ${y165(G.sube)} subiendo` : ''}.` : '', cl = clima165();
  base.h165 += `<div>${[['Vienen bajando', G.baja], ['Vienen subiendo', G.sube]].filter(x => x[1].length).map(x => paso164(x[0], esc(y165(x[1])))).join('')}</div>${cl ? `<p>${esc(cl)}</p>` : ''}`;
  return { ...base, t: 'Cómo viene la fruta', n: N, L: [['Etapa', E.e], ...(a && b ? [['Por entrega, esta semana', kg98(a.por)], ['Por entrega, la anterior', kg98(b.por)]] : []), ...(G.baja.length ? [['Vienen bajando', y165(G.baja)]] : []), ...(G.sube.length ? [['Vienen subiendo', y165(G.sube)]] : []), ...(h < E.ini ? [['Vuelve a subir', `cerca del ${dia165(E.ini)}`]] : [])], nota: `${cl} Las fechas son lo normal de la zona.`.trim(),
    T: [['gabriel', plan], ...(mide ? [['raul', mide]] : []), ...(cl ? [['gabriel', cl]] : [])] };
}
// Lo que sabe de la planta. Sacado de INIA, la Universidad de Concepción, ODEPA, Oregon State, Washington State, Cornell y Utah State
const SABE165 = () => `LA FRAMBUESA, etapas: en Ñuble casi todo es Heritage, que es remontante: da en las cañas del año pasado a fines de primavera y comienzos de verano, y en los retoños nuevos a fines de verano y otoño. ${etapa98().e}. ${etapa98().t} La cosecha de Heritage en la zona centro sur va de diciembre a mayo según ODEPA.
LA FRAMBUESA, flor y madurez: de la flor a la fruta madura pasan 30 a 35 días al aire libre, algo menos con calor. La fruta gana la mayor parte del peso en los últimos 7 a 10 días. Si se ve mucha flor hoy, hay fruta en un mes. Flores secas o caídas quieren decir menos fruta.
LA FRAMBUESA, cosecha: se saca cada 2 o 3 días, y cada 2 en lo más fuerte. Está lista cuando se suelta sola del receptáculo, con color parejo. Si hay que tirarla, falta. Si está oscura, blanda o suelta jugo, se pasó. Se cosecha temprano, ya seca y antes del calor. Una persona saca 3 a 4 kilos por hora. Un fruto Heritage pesa 1,5 a 2,5 gramos, o sea 400 a 650 frutas por kilo.
LA FRAMBUESA, calor y sol: crece mejor entre 21 y 24 grados. Sobre 32 deja de florecer y el sol fuerte deja granitos blancos o secos. Con calor la fruta madura MÁS RÁPIDO, nunca más lento, y se pasa antes: hay que cosechar más seguido. Ayudan el riego al día y la sombra de la tarde.
LA FRAMBUESA, lluvia y hongos: la fruta mojada se ablanda y agarra moho gris, que es Botrytis. Se cuida ventilando las hileras, sacando la fruta pasada de la mata y no cosechando mojado. La mosca de alas manchadas ataca la fruta madura: cosechar seguido y no dejar fruta botada es lo que más ayuda.
LA FRAMBUESA, riego y suelo: necesita 25 a 50 milímetros de agua por semana, más cuando está cargada de fruta, de a poco y seguido. La raíz que toma agua está en los primeros 25 centímetros. Quiere suelo suelto, con materia orgánica y que no se apoce: con agua acumulada se pudre la raíz.
LA FRAMBUESA, poda: al terminar la cosecha se cortan las cañas que ya dieron y se dejan los retoños nuevos, sanos y bien repartidos. Si en invierno se corta todo al suelo se pierde la primera cosecha, y la de otoño sale más grande.
LA FRAMBUESA, cuánto da: un huerto bien manejado da 12 a 15 toneladas por hectárea en la temporada y dura 8 a 10 años. Los huertos chicos de campo suelen dar menos. Sin saber la superficie de cada productor, lo que más sirve son sus entregas.
LA FRAMBUESA, después de cosechada: dura 2 a 5 días. Hay que ponerla a la sombra al tiro, en cajas bajas, y enfriarla rápido.
LA FRAMBUESA, ojo: son datos generales. Lo de sus productores sale de sus entregas y de mirar la mata. Un producto o una dosis lo tiene que ver un agrónomo, INDAP o INIA.`;
const PLA165 = /\b(frambues\w+|matas?|retonos?|canas?|flor\w*|poda\w*|podar|rieg\w+|regar|suelos?|terreno|tierra|abon\w+|fertiliz\w+|plagas?|hongos?|moho|botrytis|drosophila|mosca|heritage|variedad\w*|madur\w+|remontante\w*|produccion|primera cosecha|segunda cosecha|temporada|cultiv\w+|hectareas?|plantar|plantacion)\b/;
TEMA151.push([PLA165, /^LA FRAMBUESA/]);
hechos134 = (_h => function (k) {
  const r = _h.apply(this, arguments); if (esSec()) return r; try { const t = llano101(Q151), pl = k === 'gabriel' || PLA165.test(t), cj = RE165.caja.test(t), X = [];
    if (pl) { X.push(SABE165()); const W = entregas165().slice(-3), G = lado165(); if (W.length) X.push(`CÓMO VIENEN LAS ENTREGAS: ${W.map(w => `semana del ${dm98(w.k)}, ${kg98(w.kg)} en ${w.n} entregas, ${kg98(w.por)} cada una`).join('; ')}. Subiendo: ${G.sube.join(', ') || 'nadie'}. Bajando: ${G.baja.join(', ') || 'nadie'}. Iguales: ${G.igual.join(', ') || 'nadie'}. ${clima165()} Lo que se calcula para un día es solo si ese día entregan todos: no son kilos de todos los días.`); }
    if (cj) [cajas165('', true)].filter(Boolean).forEach(c => X.push(`${c.t.toUpperCase()}: ${c.n}. ${semana165(true).P.map(x => `${x.corto} necesita ${x.meta}, le quedan ${x.hay}, déjale ${x.dejar}`).join('; ')}. ${c.nota}`)); return X.length ? `${X.join('\n')}\n${r}` : r;
  } catch (e) { console.error('v165', e); return r; }
})(hechos134);
area159 = (_a => function (preg) {
  const r = _a.apply(this, arguments), t = llano101(preg); if (esSec() || QUI146.some(k => new RegExp(`\\b${k}\\b`).test(t))) return r;
  return PLA165.test(t) && !/\b(precios?|pag\w+|plata|gan\w+|vend\w+|cajas?|prestamo|mojad\w*|a que hora|europa|viajes?|llover|lluev\w*|petroleo)\b/.test(t) && !(prod101(t) && !/\b(poda\w*|rieg\w+|plagas?|hongos?|flor\w*|matas?|planta)\b/.test(t)) ? 'gabriel' : r;
})(area159);

// Una pregunta sobre la planta la contesta él con lo que sabe, sin salir a internet ni responder con la temperatura de hoy
const CLI165 = /\b(calor|frio|helad\w+|sol|lluvi\w+|llueve|agua|humedad|viento|sequia|sombra)\b/;
const planta165 = d => { const t = llano101(d); return !esSec() && !/\b(busc\w+|internet|google|notici\w+|precios?|pag\w+|plata|gan\w+|vend\w+|cajas?|bandejas?|kilos?(?!.*hectarea)|discut\w+|debat\w+|mensaje|foto|hoy|manana|a que hora|ahora|vitafood|huerto|europa|discutan|preparamos)\b/.test(t) && !pide164(d) && !prod101(t) && t.split(' ').length > 2 && (area159(d) === 'gabriel' || CLI165.test(t) && /\b(planta|mata|fruta|frambuesas?|hojas?|raiz)\b/.test(t)); };
const TEM165 = [[/etapa|temporada|cosecha|remontante|heritage|variedad/, 'etapas'], [/flor|retono|madur|dias|tarda|demora/, 'flor'], [/cosech|sac(ar|an)|lista|pasad|blanda|kilo/, 'cosecha'], [/calor|sol|temperatura|grados|frio|helad|sombra/, 'calor'], [/lluvi|llueve|hongo|moho|plaga|mosca|mojad|humed|botrytis|enferm|bicho/, 'lluvia'], [/rieg|regar|agua|suelo|tierra|terreno|raiz|abon|fertiliz|sequia/, 'riego'], [/pod|cana|cort|invierno/, 'poda'], [/hectarea|rinde|rendim|produc|cuanto da|dura|anos/, 'cuánto da'], [/dura|guard|refriger|enfri/, 'después']];
const sabeDe165 = q => { const t = llano101(q), K = TEM165.filter(x => x[0].test(t)).map(x => x[1]).slice(0, 3), L = SABE165().split('\n'); return L.filter(x => (K.length ? K : ['etapas', 'flor']).some(k => x.startsWith(`LA FRAMBUESA, ${k}`))).map(x => x.replace(/^LA FRAMBUESA, [^:]+: /, '')).join(' '); };
const que165 = q => `${QUE165} LO QUE SABES DE ESTO, úsalo y no lo contradigas: ${sabeDe165(q)}${CLI165.test(llano101(q)) ? ` Hoy el tiempo está así, nómbralo solo si viene al caso: ${clima165()}` : ''}`;
const QUE165 = 'Contesta directo lo que preguntó sobre la planta con lo que sabes de frambuesa. Primero la respuesta, después el porqué o qué mirar en la mata. Si es una cifra general, di que es lo normal y no una medición de sus productores. No digas que estuviste en terreno ni que mediste algo. Nada de ofrecer revisar. Máximo 50 palabras.';
exacto148 = (_e => function (preg) { try { if (planta165(preg) && !sabe165(preg)) return false; } catch (e) { console.error('v165', e); } return _e.apply(this, arguments); })(exacto148);
fuera149 = (_f => q => { try { if (planta165(q)) return false; } catch { } return _f(q); })(fuera149);
area159 = (_a => function (preg) { try { const t = llano101(preg); if (!QUI146.some(k => new RegExp(`\\b${k}\\b`).test(t)) && CLI165.test(t) && /\b(planta|mata|hojas?|raiz)\b/.test(t) && !/vitafood|huerto|recib|\bhoy\b|manana/.test(t)) return 'gabriel'; } catch { } return _a.apply(this, arguments); })(area159);
PANT146.asi165 = ['Lo que la frambuesa necesita', () => `<div data-ojo><strong>21 a 24 grados</strong></div>${[['Crece mejor', '21 a 24°'], ['Deja de florecer', 'sobre 32°'], ['Agua por semana', '25 a 50 mm'], ['Raíz que toma agua', '25 cm'], ['De flor a fruta', '30 a 35 días'], ['Se cosecha', 'cada 2 o 3 días'], ['Dura cosechada', '2 a 5 días']].map(([a, b]) => paso164(a, b)).join('')}<p>Datos generales de INIA y universidades. No son mediciones de tus productores.</p>`];

// ---------- La hora de las entregas, sacada de la guía ----------
function hora165(v) {
  for (const [a, b] of v.leidoGuia?.campos || []) { const m = /\b([01]?\d|2[0-3]):([0-5]\d)(?::\d\d)?\b/.exec(String(b ?? '')); if (m) return { h: `${+m[1]}:${m[2]}`, g: 1 }; }
  const c = v._creado && new Date(v._creado); return c && !isNaN(c) && new Date(c - c.getTimezoneOffset() * 6e4).toISOString().slice(0, 10) === v.fecha ? { h: `${c.getHours()}:${String(c.getMinutes()).padStart(2, '0')}`, g: 0 } : null;
}
function cuandoFui165(t) {
  if (!/\b(hora|horas|horario)\b/.test(t) || !/\b(fui|fuimos|deje|dejamos|entregue|entregamos|llegue|llegamos|lleve|guias?|ido|he ido|dejado|entregado|pasad[ao]|la ultima vez|recibieron|recibio)\b/.test(t) || /\b(cosech\w+|retir\w+|manana|salgo|salir)\b/.test(t)) return null;
  const pl = planta148(t), f = typeof fecha159 === 'function' ? fecha159(t) : '', V = S.ventas.filter(v => enTemporada(v) && (!pl || v.compId === pl.id)).sort((a, b) => b.fecha.localeCompare(a.fecha) || num(b.folio) - num(a.folio)).map(v => ({ v, h: hora165(v) })), i = T_DIA.findIndex(d => new RegExp(`\\b${llano101(d)}\\b`).test(t)), dd = x => new Date(x + 'T12:00:00Z').getUTCDay();
  let X = V.find(x => f && x.v.fecha === f), av = ''; if (!X && (f || i >= 0)) { const d = i >= 0 ? i : dd(f); X = V.find(x => dd(x.v.fecha) === d); av = X ? '' : `No tienes ninguna entrega un ${T_DIA[d]}${pl ? ' a ' + nom148(pl) : ''}.`; } if (!X || !X.h) { const y = V.find(x => x.h); if (X && !X.h) av = `La guía del ${tNom(X.v.fecha)} no trae la hora.`; X = y; } if (!X) return null;
  const O = V.filter(x => x.h?.g && x !== X).slice(0, 4), de = x => x.h.g ? 'según la guía' : 'cuando la anotaste', d = `${tNom(X.v.fecha)} de ${MES148[+X.v.fecha.slice(5, 7) - 1]}`;
  return { dir: 1, k154: 'bruno', t: `Hora en que entregaste, ${d}`, n: X.h.h, L: [['Planta', planta159(X.v)], ['La hora sale', X.h.g ? 'de la guía' : 'de cuando la anotaste'], ...O.map(x => [`${cap165(tNom(x.v.fecha))}, ${planta159(x.v)}`, x.h.h])], nota: av, T: [['bruno', `${av ? av + ' La más cercana que tengo es' : 'Entregaste'} ${av ? '' : 'a las ' + X.h.h + ' '}${av ? `la del ${d}, a las ${X.h.h}` : `el ${d}`}, en ${planta159(X.v)}, ${de(X)}.${O[0] ? ` La otra fue el ${tNom(O[0].v.fecha)} a las ${O[0].h.h}.` : ''}`.replace(/\s+/g, ' ')]] };
}

// ---------- Contestan directo, en la llamada y en los chats ----------
function sabe165(preg) {
  if (esSec()) return null; const t = llano101(preg).replace(/\b(leonidas|elena|raul|victoria|bruno|gabriel)\b/g, ' ').replace(/\s+/g, ' ').trim();
  if (/\b(discut\w+|debat\w+|entre ustedes)\b/.test(t)) return null; const c = pideCaja165(t); if (c) { const r = cajas165(c.pid, c.otra); if (r) { C165 = { ...c, ts: Date.now() }; return r; } }
  return cuandoFui165(t) || fruta165(t);
}
exacto148 = (_e => function (preg) { try { const r = sabe165(preg); if (r) return r; } catch (e) { console.error('v165', e); } return _e.apply(this, arguments); })(exacto148);
PANT146.dato[1] = (_p => o => o?.r?.h165 || _p(o))(PANT146.dato[1]);
mesa146 = (_m => async function (R, o) {
  const da = (m, d) => { let r = null; try { r = R.comp?.s ? null : sabe165(d); } catch (e) { console.error('v165', e); } if (!r?.T) return null; const T = r.T.map(([k, x]) => ({ k, muestra: 'dato', dice: habla164(x), que: 'Di solo esto', guion: 1, ya157: 1 })); T.r165 = { r, L: [...T] }; return { ...(m || { fin: false, medias: false, mira: false }), dijo: d, preg: d, tipo: 'dato', busca: '', cta: null, T }; };
  const pl = (m, d) => { if (R.comp?.s || !planta165(d)) return null; const x = { k: 'gabriel', muestra: /calor|lluvi|riego|regar|plaga|hongo|suelo/.test(llano101(d)) ? 'asi165' : 'temporada', ap: 1, que: que165(d) }, T = [x]; T.x165 = x; return { ...(m || { fin: false, medias: false, mira: false }), dijo: d, preg: d, tipo: 'dato', busca: '', cta: null, T }; };
  if (o?.texto) { const j = da(null, o.texto) || pl(null, o.texto); if (j) return j; } const m = await _m.apply(this, arguments); return !m?.dijo || m.fin || m.medias || o?.texto || m.mira ? m : da(m, m.dijo) || pl(m, m.dijo) || m;
})(mesa146);
ronda146 = (_r => function (R, T, fin) { const x = T?.r165; if (!x || fin) return _r.apply(this, arguments); R.cta = { r: x.r }; R.tipo = 'dato'; R.nota = ''; return _r.call(this, R, x.L.map(t => ({ ...t, muestra: 'dato' })), fin); })(ronda146);
ronda146 = (_r => function (R, T, fin) { if (T?.x165 && !fin) { R.cta = null; R.tipo = 'dato'; T = [{ ...T.x165 }]; } return _r.call(this, R, T, fin); })(ronda146);
// Por escrito, la misma evidencia va dentro del globo
const _gl165 = globo153;
hila134 = (_h => function (j) { const h = _h.apply(this, arguments); return j.r153?.h165 && /class="n101/.test(h) ? h.replace(/<div class="l101">[\s\S]*?<\/p>/, `<div class="gr164 e165"><div class="cu146">${j.r153.h165}</div></div>`) : h; })(hila134);
resp101 = (_r => function (x) { const h = _r.apply(this, arguments); return x.r?.h165 && /class="n101/.test(h) ? h.replace(/<div class="l101">[\s\S]*?<\/p>/, `<div class="gr164 e165"><div class="cu146">${x.r.h165}</div></div>`) : h; })(resp101);
TEMAS146.splice(0, TEMAS146.length, '¿Cuántas cajas dejo para la otra semana?', '¿Cómo viene la fruta y cuándo es la temporada alta?', 'Discutan cómo vamos y tráiganme un plan', '¿De dónde sale mi ganancia?', '¿Cómo nos preparamos para febrero?');
SUG134.splice(0, SUG134.length, '¿Cuántas cajas dejo para la otra semana?', '¿Cómo viene la fruta?', '¿Cómo gano más sin perder productores?', '¿Por qué la planta me pesa menos?');

document.head.insertAdjacentHTML('beforeend', `<style>
#me146{grid-template-columns:repeat(6,1fr)!important}#me146 .ti146{grid-column:span 2}#me146 .ti146:nth-child(n+4){grid-column:span 3}
.con #me146{grid-template-columns:repeat(7,1fr)!important;gap:4px!important}.con #me146 .ti146,.con #me146 .ti146:nth-child(n+4){grid-column:auto}.con #me146 .ti146>b{font-size:12px!important;padding:1px 3px!important;left:1px!important}.con #me146 .ti146[data-k=leonidas]>b{font-size:11px!important;letter-spacing:-.02em;padding:2px 1px!important}
.f165>span small{display:block;font-size:14px;color:#6B5D65;margin-top:1px}.f165 u{background:#A8124A}.cu146 h4{margin:12px 0 2px}
.e165 [data-ojo]>strong{display:none}.cv165{display:block;width:100%;height:auto;margin:6px 0 2px}.cv165 text{font-size:13px;fill:#6B5D65}.cv165 .f{font-weight:600;fill:#7A1238}.cv165 .h{font-weight:700;fill:#241A20}
@media(min-width:700px){#me146{grid-template-columns:repeat(4,1fr)!important}#me146 .ti146,#me146 .ti146:nth-child(n+4){grid-column:auto}}
</style>`);
render();
