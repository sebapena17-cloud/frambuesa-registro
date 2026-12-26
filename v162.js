'use strict';
// v162: el tiempo completo de Coihueco, hora por hora: humedad, temperatura, viento, nubes y sol. El equipo lo revisa solo y contesta con eso.
// También: "búscalo tú" se cumple, quién deja pérdida, y la app se actualiza sola al abrirla.
let H162 = null; try { H162 = JSON.parse(localStorage.getItem('fr-hora') || 'null'); if (H162?.v !== 2) H162 = null; } catch { }
// Temperatura: promedio de los tres pronósticos que menos fallan aquí (Europa, Alemania y Reino Unido). Medido contra San Ignacio y el aeropuerto de Chillán, 3.000 horas entre dic 2025 y dic 2026: de un día para otro falla 1,1° en promedio; con uno solo, 1,3°.
const MO162 = ['ecmwf_ifs', 'icon_seamless', 'ukmo_seamless'], ME162 = [['may', 'San Ignacio'], ['air', 'Chillán']];
const U162 = 'https://api.open-meteo.com/v1/forecast?latitude=-36.63,-36.82806,-36.5825&longitude=-71.83,-71.86694,-72.0314&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,wind_speed_10m,wind_gusts_10m,cloud_cover,uv_index&daily=sunrise,sunset&timezone=America%2FSantiago&past_days=1&forecast_days=7&models=best_match,' + MO162.join(',');
// Lo que los tres se equivocan siempre a esa hora: de madrugada dan de más y al atardecer de menos
const SES162 = [.2, .3, .4, .4, .5, .6, .6, .5, .3, .1, .2, .3, .3, .4, .5, .3, .1, -.1, -.3, -.6, -.6, -.5, -.2, 0], vap162 = t => Math.exp(17.625 * t / (243.04 + t)), r162 = x => x === null || x === undefined || !Number.isFinite(x) ? null : Math.round(x * 10) / 10;
let VA162 = null;
function pro162(H, n, i, M = MO162) { const L = M.map(m => H[`${n}_${m}`]?.[i]).filter(Number.isFinite); return L.length ? L.reduce((a, b) => a + b, 0) / L.length : H[n + '_best_match']?.[i] ?? H[n]?.[i] ?? null; }
// d[fecha][hora] = [grados, humedad, mm de esa hora, viento, ráfaga, nubes, uv, sensación térmica]
function lee162(j) {
  const J = Array.isArray(j) ? j : [j], casa = J.length > 1, H = J[0].hourly, T = H.time, d = {}, b = {}, s = {}, e = {}, ms = t => Date.parse(t + ':00Z') - (J[0].utc_offset_seconds || 0) * 1000, hoy = new Date().toLocaleDateString('sv-SE'), una = (n, i) => H[n + '_best_match']?.[i] ?? H[n]?.[i];
  T.forEach((t, i) => {
    const f = t.slice(0, 10), h = +t.slice(11, 13), m = pro162(H, 'temperature_2m', i); if (m === null) return; const g = m - (casa ? SES162[h] : 0), m2 = pro162(H, 'temperature_2m', i, MO162.slice(0, 2)), u = pro162(H, 'relative_humidity_2m', i, MO162.slice(0, 2)), se = pro162(H, 'apparent_temperature', i), hu = u === null ? null : Math.min(100, u * vap162(m2) / vap162(g)), si = se === null ? null : se + g - m;
    (d[f] ||= [])[h] = [r162(g), r162(hu), r162(una('precipitation', i + 1 < T.length ? i + 1 : i)), r162(pro162(H, 'wind_speed_10m', i)), r162(pro162(H, 'wind_gusts_10m', i)), r162(pro162(H, 'cloud_cover', i)), r162(una('uv_index', i)), r162(si)];
    if (f >= hoy) (b[f] ||= [])[h] = [g, hu, si, ms(t)];
  });
  Object.keys(b).sort().slice(2).forEach(f => delete b[f]);
  const D = J[0].daily || {}, S = D.sunrise_best_match || D.sunrise || [], P = D.sunset_best_match || D.sunset || []; (D.time || []).forEach((f, i) => { if (S[i]) s[f] = [S[i].slice(11), P[i].slice(11)]; });
  if (casa) ME162.forEach(([k], n) => { const G = J[n + 1]?.hourly; if (G) { e[k] = {}; G.time.forEach((t, i) => { const x = ms(t), m = pro162(G, 'temperature_2m', i); if (m !== null && Math.abs(x - Date.now()) < 12 * 36e5) e[k][x] = r162(m - SES162[+t.slice(11, 13)]); }); } });
  const x = { v: 2, h: Date.now(), d, b, s, e, c: [] }; ahora162(x); return x;
}
// Corrige las próximas horas con lo que marcan los termómetros: la mitad de la diferencia ahora, y cada hora pesa menos. Medido entre las dos estaciones: baja el error de 1,0° a 0,9°.
function ahora162(H) {
  if (!H?.b) return; const n = Date.now(), M = typeof M123 !== 'undefined' && M123?.e || {}, L = [];
  if (H.e) ME162.forEach(([k, nom]) => { const u = (M[k] || []).filter(x => n - x[0] < 3.2 * 36e5 && x[0] <= n + 6e5 && Number.isFinite(x[1]) && Number.isFinite(H.e[k]?.[x[0]])).at(-1); if (u && Math.abs(u[1] - H.e[k][u[0]]) <= 6) L.push([nom, u[1], u[0], u[1] - H.e[k][u[0]]]); });
  const R = L.length ? L.reduce((a, x) => a + x[3], 0) / L.length : 0, t0 = L.length ? L.reduce((a, x) => a + x[2], 0) / L.length : n, A = [];
  Object.entries(H.b).forEach(([f, B]) => B.forEach((x, h) => { if (!x || !H.d[f]?.[h]) return; const k = R * .5 * Math.exp(-Math.abs(x[3] - t0) / 36e5 / 3), g = x[0] + k, hu = x[1] === null ? null : Math.min(100, x[1] * vap162(x[0]) / vap162(g)), si = x[2] === null ? null : x[2] + k; H.d[f][h][0] = r162(g); H.d[f][h][1] = r162(hu); H.d[f][h][7] = r162(si); A.push([x[3], [g, hu, null, H.d[f][h][3], H.d[f][h][4], H.d[f][h][5], si], H.d[f][h][2]]); }));
  const a = A.filter(x => x[0] <= n).at(-1), z = A.find(x => x[0] > n); if (a) { const p = z ? Math.min(1, (n - a[0]) / 36e5) : 0; H.c = a[1].map((v, i) => i === 2 ? a[2] : v === null ? null : r162(z && z[1][i] !== null ? v + (z[1][i] - v) * p : v)); }
  H.m = L.map(x => x.slice(0, 3)); H.a = n;
}
function trae162(min = 20) {
  if (VA162) return VA162; if (H162 && Date.now() - H162.h < min * 6e4) return Promise.resolve();
  return VA162 = (async () => { try { const r = await fetch(U162, { cache: 'no-store', signal: AbortSignal.timeout(8000) }); if (r.ok) { const x = lee162(await r.json()); if (Object.keys(x.d).length > 3) { H162 = x; localStorage.setItem('fr-hora', JSON.stringify(x)); } } } catch { } finally { VA162 = null; } })();
}
const TI162 = /\b(clima|tiempo|pronostico|humed\w*|rocio|mojad\w*|sec[ao]s?|secar\w*|niebla|neblina|viento\w*|sensacion(?:es)?|termicas?|cuantos? (?:grados )?se (?:sienten?|sentira|va a sentir)|se (?:siente|sentira|va a sentir)(?= (?:afuera|el (?:calor|frio)|la temperatura|ahora|hoy|manana|a las?|en coihueco|a esta hora))|ventoso|ventolera|rafagas?|temperaturas?|grados|calor|caluroso|frio|heladas?|helar|maxima|minima|nublado|nubes|despejado|sol|soleado|uv|lluev\w*|llov\w*|lluvias?|llovizna\w*|chispe\w*|agua|cosech\w*|como (viene|va a estar|estara|esta) (la semana|el dia)|sacar (la )?fruta|sac(an|a|en|ar|aran) (la )?(fruta|frambuesa))\b/;
const NO162 = /\b(cuanto tiempo|hace tiempo|mucho tiempo|poco tiempo|harto tiempo|a tiempo|con el tiempo|tiempo libre|perd\w+ (el )?tiempo|ahorr\w+ tiempo|tiempo (que )?(llevo|lleva|falta|demora|tengo)|por ?que|significa|afecta\w*|influye|dan[ao]|perjudica|que pasa si|precio|cuantos? (kilos|cajas)|kilos|cajas?|plaga|hongos?|variedad\w*|segunda|temporada|febrero|marzo|enero|conviene|plata|gan\w+|pag\w+)\b/;
const FUERA162 = /\b(chillan|santiago|concepcion|temuco|los angeles|san carlos|pinto|polonia|serbia|europa|mexico|estados unidos|argentina|brasil|espana|peru)\b/;
const cap162 = s => s.replace(/^./, c => c.toUpperCase()), hh162 = h => `las ${h}`, viva162 = () => H162 && Date.now() - H162.h < 6 * 36e5;
const cuando162 = f => f === HOY() ? 'hoy' : f === tMas(HOY(), 1) ? 'mañana' : f === tMas(HOY(), -1) ? 'ayer' : 'el ' + tNom(f);
function dia162(q) {
  const t = q.replace(/\b(en|por|de|a) la manana\b/g, ' temprano ').replace(/\b(esta|toda la) manana\b/g, ' hoy '), i = T_DIA.findIndex(x => new RegExp(`\\b${llano101(x)}\\b`).test(t));
  if (/\bayer\b|\banoche\b/.test(t)) return tMas(HOY(), -1); if (/pasado manana/.test(t)) return tMas(HOY(), 2); if (/\bmanana\b/.test(t)) return tMas(HOY(), 1); if (/\b(hoy|ahora|ahorita|esta (tarde|noche)|en este momento|actual)\b/.test(t)) return HOY();
  if (i >= 0) return tMas(HOY(), (i - new Date(HOY() + 'T12:00:00Z').getUTCDay() + 7) % 7); return '';
}
const de162 = (f, i, a = 0, b = 23) => (H162.d[f] || []).map((x, h) => ({ h, v: x && x[i] })).filter(x => x.h >= a && x.h <= b && x.v !== null && x.v !== undefined);
const max162 = L => L.length ? L.reduce((a, b) => b.v > a.v ? b : a) : null, min162 = L => L.length ? L.reduce((a, b) => b.v < a.v ? b : a) : null;
// Barritas por hora, para verlo sin leer
const tira162 = (f, i, u) => { const L = de162(f, i).filter(x => [7, 9, 11, 13, 15, 17, 19, 21].includes(x.h)); return L.length > 4 ? { u, L: L.map(x => [x.h, Math.round(x.v)]) } : null; };
function seca162(f) {
  const d = dias112().find(x => x.f === f); if (!d) return null; const x = tTexto(d, dias112(), HOY()), va = d.va, no = d.v === 'no' || d.v === 'duda';
  // El pronóstico mira la lluvia; el rocío se ve en la humedad: con 90 % o más la fruta sigue mojada
  let a = va ? va[0] : null; const b = va ? Math.min(va[1], d.v === 'tarde' && d.hora || 15) : null, a0 = a; if (a !== null && H162?.d[f]) { while (a < b - 2 && (H162.d[f][a]?.[1] ?? 0) >= 90) a++; }
  return { d, x, no, va, a, b, roc: a !== null && a > a0 };
}
// Qué hacer con la cosecha ese día, en una frase
function manda162(f) {
  const s = seca162(f), ho = new Date().getHours(), cu = cap162(cuando162(f)); if (!s) return ''; if (s.no || !s.va) return `${s.x.t}. ${s.x.c}`;
  if (f === HOY() && ho >= s.b) return 'Por hoy ya terminó la hora de cosecha.'; if (f === HOY() && ho >= s.a) return `La fruta ya debiera estar seca: pueden cosechar hasta las ${s.b}.`; return `${cu} que cosechen de ${s.a} a ${s.b}. ${s.roc || s.a > 8 ? `Antes de las ${s.a} la fruta sigue mojada${s.roc ? ' por el rocío' : ''}.` : 'La fruta está seca desde temprano.'}`;
}
const SEN162 = /\b(sensacion(es)?|termicas?|sienten?|sentira|sentir)\b/;
// Sensación térmica: lo que siente el cuerpo afuera con el viento, la humedad y el sol
function siente162(base, f, ah) {
  const cu = cuando162(f), c = H162.c, x = max162(de162(f, 7)), n = min162(de162(f, 7)); if (!x) return null; const a = ah && Number.isFinite(c[6]), d = a ? Math.round(c[6]) - Math.round(c[0]) : 0, G = de162(f, 0).find(y => y.h === x.h);
  const por = d < 0 ? (c[3] >= 12 ? 'El viento la baja.' : 'El aire seco la baja.') : d > 0 ? 'El sol y la humedad la suben.' : 'Se siente igual a lo que marca el termómetro.';
  return { ...base, t: a ? 'Sensación térmica ahora en Coihueco' : `Sensación térmica ${cu}`, n: a ? `${Math.round(c[6])}°` : `${Math.round(n.v)}° a ${Math.round(x.v)}°`, L: [...(a ? [['Temperatura', `${Math.round(c[0])}°`], ['Viento', `${Math.round(c[3])} km/h`], ['Humedad', `${Math.round(c[1])}%`]] : []), [`La más alta, a ${hh162(x.h)}`, `${Math.round(x.v)}°`], [`La más baja, a ${hh162(n.h)}`, `${Math.round(n.v)}°`]], nota: a ? por : '', tira: tira162(f, 7, '°'), tiT: 'Se siente',
    voz: `NÚMERO QUE PIDE: ${a ? `ahora en Coihueco se siente como ${Math.round(c[6])} grados y el termómetro marca ${Math.round(c[0])}. ${por} Lo más alto se siente a ${hh162(x.h)}, como ${Math.round(x.v)}.` : `${cu} en Coihueco lo más caluroso se siente a ${hh162(x.h)}, como ${Math.round(x.v)} grados${G ? `, con ${Math.round(G.v)} en el termómetro` : ''}. Lo más frío, a ${hh162(n.h)}, como ${Math.round(n.v)}.`}` };
}
function tiempo162(preg) {
  const q = llano101(preg); if (!TI162.test(q) || NO162.test(q) || !viva162()) return null; if (FUERA162.test(q)) return false; const si = r => r.test(q);
  if (si(/\bagua\b/) && !si(/\b(cae|caer|cayo|va a)\b/) || si(/\bsol\b/) && !si(/\b(hay|habra|va a|sale|saldra|pega|fuerte|hora)\b/) || si(/\bsec[ao]s?\b/) && !si(/\bfruta|frambuesa|esta|estara\b/)) return null;
  const ho = new Date().getHours(), c = H162.c, fe = dia162(q), sem = si(/\b(semana|proximos dias|estos dias|los dias)\b/) && !fe, ah = si(/\b(ahora|ahorita|en este momento|actual)\b/) || !fe && !si(/\b(va a|va|habra|hara|estara|maxima|minima|tarde|noche)\b/), base = { dir: 1, k154: 'bruno', nota: '', L: [], tp: 1 };
  const f = fe || HOY(), cu = cuando162(f), hoy = f === HOY(), D = H162.d[f]; if (!D) return null;
  // Lo que ya pasó: medido
  if (si(/\b(llovio|cayo|chispeo|llovido|llovia)\b/) || (f < HOY() && si(/lluv|llov|agua|clima|tiempo/))) {
    const k = M123?.k, ok = k && k.viva && k.f === tMas(HOY(), -1) && k.ayer !== null, mm = f < HOY() ? (ok ? k.ayer : suma(de162(f, 2), x => x.v)) : ok && k.hoy !== null ? k.hoy : suma(de162(f, 2, 0, Math.max(0, ho - 1)), x => x.v);
    return { ...base, t: `Lluvia que cayó ${cu}`, n: mm < .1 ? 'Nada' : `${coma135(Math.round(mm * 10) / 10)} mm`, L: ok ? [['Ayer', `${coma135(k.ayer)} mm`], ...(k.hoy !== null ? [['Hoy', `${coma135(k.hoy)} mm`]] : [])] : [], nota: `${ok ? 'Medido en Coihueco, estación El Kayser.' : 'Calculado por el pronóstico, la estación de Coihueco no ha contestado.'} ${manda162(HOY())}` };
  }
  // Semana completa
  if (sem) {
    const L = dias112().filter(d => d.f >= HOY()).slice(0, 6), y = L.filter(d => d.v === 'si' || d.v === 'tarde'), llu = i => suma(de162(i, 2), x => x.v); if (!L.length) return null;
    return { ...base, t: 'El tiempo de estos días en Coihueco', n: y.length === L.length ? 'Todos sirven' : `${y.length} de ${L.length} sirven`, L: L.map(d => { const m = max162(de162(d.f, 0)), a = llu(d.f); return [cap162(cuando162(d.f).replace(/^el /, '')), `${m ? Math.round(m.v) + '°, ' : ''}${a >= .3 ? coma135(Math.round(a * 10) / 10) + ' mm' : 'sin lluvia'}, ${d.v === 'no' ? 'no' : 'sí'}`]; }), nota: 'Sí o no es si se puede cosechar.', voz: `NÚMERO QUE PIDE: ${y.length} de los próximos ${L.length} días sirven para cosechar. ${L.some(d => d.v === 'no') ? `No sirven: ${lis161(L.filter(d => d.v === 'no').map(d => tNom(d.f)))}.` : 'No se ve lluvia que estorbe.'} ${manda162(HOY())}` };
  }
  // A qué hora sacan la fruta, y si va a estar seca
  if (si(/\b(cosech\w*|sac(ar|an|a|en|aran) (la )?(fruta|frambuesa)|mojad\w*|sec[ao]s?|secar\w*|rocio)\b/) && !si(/humed|viento|grados|temperatura/)) {
    const pas = hoy && !fe && ho >= 15, g = pas ? tMas(HOY(), 1) : f, s = seca162(g), cg = cuando162(g); if (!s) return null; if (s.no || !s.va) return { ...base, t: `Cosechar ${cg}`, n: 'No', mal: 1, L: [['Humedad más alta', `${Math.round(max162(de162(g, 1)).v)}%`]], nota: s.x.c };
    const ya = g === HOY() && ho >= s.a && ho < s.b, ha = de162(g, 1).find(x => x.h === s.a), am = de162(g, 1).find(x => x.h === Math.min(7, s.a)), moj = si(/mojad|sec|rocio/) && !si(/hora|cosech/);
    return { ...base, t: moj ? `¿Está seca la fruta ${cg}?` : `Hora de cosechar ${cg}`, n: moj ? (ya ? 'Ya debiera' : `Desde las ${s.a}`) : `De ${s.a} a ${s.b}`, L: [...(am && ha && am.h !== ha.h ? [[`Humedad a las ${am.h}`, `${Math.round(am.v)}%`]] : []), ...(ha ? [[`Humedad a las ${ha.h}`, `${Math.round(ha.v)}%`]] : [])], nota: `${s.roc || s.a > 8 ? `Más temprano está mojada${s.roc ? ' por el rocío' : ''} y se echa a perder en la caja.` : 'La fruta está seca desde temprano.'}${s.d.viene ? ' Viene de lluvia: que aparten la blanda o con moho.' : ''} Que la toquen antes de partir.`, tira: tira162(g, 1, '%'),
      voz: `NÚMERO QUE PIDE: ${cg} la gente tiene que sacar la fruta de ${s.a} a ${s.b}. ${ya ? 'A esta hora ya debiera estar seca.' : s.roc || s.a > 8 ? `Antes de las ${s.a} está mojada y se echa a perder.` : 'La fruta está seca desde temprano.'}${ha ? ` A las ${ha.h} la humedad ${ya ? 'era' : 'es'} de ${Math.round(ha.v)}%.` : ''} Que la toquen antes de partir.` };
  }
  const rango = (i, u, a = 7, b = 21) => { const L = de162(f, i, hoy && ho > a ? Math.min(ho, 21) : a, b), x = max162(L), n = min162(L); return { x, n, u }; };
  if (si(/humed|niebla|neblina/)) {
    const now = c[1], R = rango(1), s = seca162(f), av = M123?.k && M123.k.hum && M123.k.viva ? Math.round(M123.k.hum) : null, est = now >= 90 ? 'muy alta, la fruta está mojada' : now >= 78 ? 'alta, puede quedar rocío' : now >= 60 ? 'normal' : 'baja, buena para que se seque';
    if (hoy && ah) return { ...base, t: 'Humedad ahora en Coihueco', n: `${Math.round(now)}%`, L: [...(R.n && R.n.h > ho ? [[`La más baja, a ${hh162(R.n.h)}`, `${Math.round(R.n.v)}%`]] : []), ...(de162(f, 1, 21, 21)[0] && ho < 20 ? [['En la noche', `${Math.round(de162(f, 1, 21, 21)[0].v)}%`]] : [])], nota: `Está ${est}. ${manda162(f)}`, tira: tira162(f, 1, '%'), voz: `NÚMERO QUE PIDE: la humedad ahora en Coihueco está en ${Math.round(now)}%, ${est}.${R.n && R.n.h > ho ? ` A ${hh162(R.n.h)} baja a ${Math.round(R.n.v)}%.` : ''} ${manda162(f)}` };
    const m = de162(f, 1, 7, 7)[0], t = min162(de162(f, 1, 10, 20)); return { ...base, t: `Humedad ${cu}`, n: `${Math.round(t.v)} a ${Math.round(m.v)}%`, L: [['A las 7', `${Math.round(m.v)}%`], [`La más baja, a ${hh162(t.h)}`, `${Math.round(t.v)}%`]], nota: manda162(f), tira: tira162(f, 1, '%'), voz: `NÚMERO QUE PIDE: ${cu} la humedad parte en ${Math.round(m.v)}% a las 7 y baja a ${Math.round(t.v)}% a ${hh162(t.h)}. ${manda162(f)}` };
  }
  if (si(/viento|ventos|ventoler|rafaga/)) {
    const R = rango(4), w = hoy && ah ? c[3] : max162(de162(f, 3, 7, 21)).v, g = R.x; return { ...base, t: hoy && ah ? 'Viento ahora en Coihueco' : `Viento ${cu}`, n: `${Math.round(w)} km/h`, L: g ? [[`Ráfaga más fuerte, a ${hh162(g.h)}`, `${Math.round(g.v)} km/h`]] : [], nota: g && g.v >= 50 ? 'Es harto viento: afirma bien las cajas en la camioneta y tapa la fruta.' : 'No es viento que estorbe.', tira: tira162(f, 3, ''), voz: `NÚMERO QUE PIDE: el viento ${hoy && ah ? 'ahora está en' : `${cu} llega a`} ${Math.round(w)} kilómetros por hora.${g ? ` La ráfaga más fuerte, de ${Math.round(g.v)}, a ${hh162(g.h)}.` : ''} ${g && g.v >= 50 ? 'Hay que afirmar bien las cajas y tapar la fruta.' : 'No estorba.'}` };
  }
  if (si(SEN162) && hoy && !si(/helad|helar/)) return siente162(base, f, ah);
  if (si(SEN162)) return siente162(base, f, 0);
  if (si(/temperatura|grados|calor|frio|helad|helar|maxima|minima/)) {
    const x = max162(de162(f, 0)), n = min162(de162(f, 0)), he = si(/helad|helar/), hot = x.v >= 32; if (he) return { ...base, t: `Helada ${cu}`, n: n.v <= 0 ? 'Sí' : n.v <= 3 ? 'Puede ser' : 'No', mal: n.v <= 3 ? 1 : 0, L: [['La mínima', `${Math.round(n.v)}° a ${hh162(n.h)}`]], nota: '' };
    return { ...base, t: hoy && ah ? 'Temperatura ahora en Coihueco' : `Temperatura ${cu}`, n: hoy && ah ? `${Math.round(c[0])}°` : `${Math.round(x.v)}°`, L: [[`Máxima, a ${hh162(x.h)}`, `${Math.round(x.v)}°`], [`Mínima, a ${hh162(n.h)}`, `${Math.round(n.v)}°`], ...(hoy && ah && Number.isFinite(c[6]) ? [['Se siente', `${Math.round(c[6])}°`]] : [])], voz: `NÚMERO QUE PIDE: ${hoy && ah ? `ahora en Coihueco hay ${Math.round(c[0])} grados${Number.isFinite(c[6]) && Math.round(c[6]) !== Math.round(c[0]) ? ` y se siente como ${Math.round(c[6])}` : ''}. La máxima es de ${Math.round(x.v)} a ${hh162(x.h)}.` : `${cu} en Coihueco llega a ${Math.round(x.v)} grados a ${hh162(x.h)} y baja a ${Math.round(n.v)} a ${hh162(n.h)}.`}${hot ? ' Con ese calor la fruta se ablanda: que terminen temprano.' : ''}`, nota: hot ? 'Con ese calor la fruta se ablanda: que terminen temprano, déjala a la sombra y no te demores en el camino.' : 'No es calor que dañe la fruta. Igual tenla a la sombra.', tira: tira162(f, 0, '°') };
  }
  if (si(/nublad|nubes|despejad|soleado|\bsol\b|\buv\b/)) { const n = hoy && ah ? c[5] : suma(de162(f, 5, 9, 19), x => x.v) / 11, s = H162.s[f] || []; return { ...base, t: `Cielo ${hoy && ah ? 'ahora' : cu}`, n: n < 25 ? 'Despejado' : n < 70 ? 'Con algunas nubes' : 'Nublado', L: s.length ? [['Sale el sol', s[0]], ['Se esconde', s[1]]] : [], nota: manda162(f) }; }
  // Lluvia o el tiempo en general
  const d = dias112().find(x => x.f === f), hr = d?.hr, ll = (hr ? hr.map((x, h) => ({ h, v: x ? x[1] : 0, p: x ? x[0] / x[2] : 0 })) : de162(f, 2).map(x => ({ ...x, p: 1 }))).filter(x => x.v >= .1 && x.p >= .5 && (!hoy || x.h >= ho)), mm = suma(ll, x => x.v), hs = ll.length ? tramos126(ll.map(x => x.h)) : '', x = max162(de162(f, 0));
  if (si(/lluev|llov|lluvia|chispe|agua/)) return { ...base, t: `Lluvia ${hoy ? 'en lo que queda de hoy' : cu}`, n: ll.length ? `${coma135(Math.round(mm * 10) / 10)} mm` : 'No llueve', L: ll.length ? [['Llueve', hs]] : [['Humedad ' + (hoy ? 'ahora' : 'a las 7'), `${Math.round(hoy ? c[1] : D[7][1])}%`]], nota: manda162(f), voz: `NÚMERO QUE PIDE: ${cu} ${ll.length ? `llueve ${hs}, unos ${coma135(Math.round(mm * 10) / 10)} milímetros` : 'no se ve lluvia'}. ${manda162(f)}` };
  const n0 = ll.length ? `Llueve ${hs}` : 'Sin lluvia', g = max162(de162(f, 4, hoy ? Math.min(ho, 21) : 7, 21));
  return { ...base, t: hoy ? 'El tiempo ahora en Coihueco' : `El tiempo ${cu}`, n: hoy ? `${Math.round(c[0])}°, ${n0.toLowerCase()}` : n0, L: [...(hoy && Number.isFinite(c[6]) ? [['Se siente', `${Math.round(c[6])}°`]] : []), ['Humedad ' + (hoy ? 'ahora' : 'a las 7'), `${Math.round(hoy ? c[1] : D[7][1])}%`], ['Máxima', `${Math.round(x.v)}°`], ...(g ? [['Viento más fuerte', `${Math.round(g.v)} km/h`]] : []), ...(d ? [['Cosechar', DIC112[d.vc ? 'duda' : d.v] || 'Ojo']] : [])], nota: manda162(f), tira: tira162(f, 1, '%'), tiT: 'Humedad',
    voz: `NÚMERO QUE PIDE: ${hoy ? `ahora en Coihueco hay ${Math.round(c[0])} grados, ${Number.isFinite(c[6]) ? `se siente como ${Math.round(c[6])}, ` : ''}con ${Math.round(c[1])}% de humedad, ${ll.length ? `y llueve ${hs}` : 'y no se ve lluvia para hoy'}. La máxima es de ${Math.round(x.v)} grados.` : `${cu} ${ll.length ? `llueve ${hs}` : 'no llueve'}, con máxima de ${Math.round(x.v)} grados y ${Math.round(D[7][1])}% de humedad a las 7.`} ${manda162(f)}` };
}
// ---------- Quién deja pérdida ----------
function pierde162(preg) {
  const q = llano101(preg); if (!/\b(perdid\w*|perdiendo|pierdo|perder)\b/.test(q) || !/\b(productor\w*|quien|quienes|cual|cuales|ellos|persona\w*)\b/.test(q) || planta148(q) || prod101(q) || /\b(pesa|peso|caja|cajas|por ?que)\b/.test(q)) return null;
  const T = deja154(per101(q).ff).filter(x => x.kg > 1), L = T.filter(x => x.g < -.5).sort((a, b) => a.g - b.g), P = plantas136().filter(p => p.real > 0).sort((a, b) => b.real - a.real)[0]; if (!T.length) return null;
  if (!L.length) {   // con lo vendido nadie, pero al precio de hoy sí puede haber
    const E = plantas136().filter(p => p.real > 0).sort((a, b) => a.real - b.real)[0], H = E ? T.map(x => ({ ...x, h: E.real - hoy133(prod(x.id)) })).filter(x => x.h < 0).sort((a, b) => a.h - b.h) : [], u = T.at(-1);
    return { t: 'Productores que te dejan pérdida', n: H.length ? `${lis161(H.map(x => cor153(x.nom)))}, si vendes en ${E.nom}` : 'Ninguno', mal: H.length ? 1 : 0, L: H.length ? H.flatMap(x => [[`${x.nom}, hoy por kilo en ${E.nom}`, pesos148(x.h)], ...(P && P !== E && P.nom !== E.nom ? [[`En ${P.nom}`, pesos148(P.real - hoy133(prod(x.id)))]] : [])]) : T.slice(-3).reverse().map(x => [x.nom, pesos148(x.g)]),
      nota: H.length ? `Con lo que ya vendiste nadie te dejó pérdida; el que menos deja es ${cor153(u.nom)}, ${pesos148(u.g)}. ${P && P.nom !== E.nom ? `Lo que hay que hacer: llevar esa fruta a ${P.nom}.` : ''}` : 'Con la fruta que ya vendiste, todos dejan algo. Estos son los que menos dejan.', dir: 1, k154: 'raul' };
  }
  const nn = L.map(x => cor153(x.nom)), sal = P ? L.filter(x => hoy133(prod(x.id)) < P.real) : [], que = P && sal.length ? `Lo que hay que hacer: llevar esa fruta a ${P.nom}, que te deja ${clp(Math.round(P.real))} por kilo. Con eso ${sal.length === L.length ? (L.length > 1 ? 'todos dejan' : 'deja') : `${lis161(sal.map(x => cor153(x.nom)))} ${sal.length > 1 ? 'dejan' : 'deja'}`} ganancia.` : 'A esos les pagas más de lo que te deja la planta.';
  return { t: 'Productores que te dejan pérdida', n: lis161(nn), mal: 1, L: L.flatMap(x => [[x.nom, `${pesos148(x.g)} en ${kg148(x.kg)}`], [`Le pagas a ${cor153(x.nom)}`, `${clp(hoy133(prod(x.id)))} el kilo`]]), nota: `${que} Con la fruta que ya vendiste, sin petróleo.`, dir: 1, k154: 'raul', voz: plata148(`NÚMERO QUE PIDE: te están dejando pérdida ${lis161(L.map(x => `${cor153(x.nom)}, ${clp(Math.abs(Math.round(x.g)))} menos`))}. ${que}`) };
}
// ---------- Preguntas que quedaban sin cuenta ----------
function varias162(preg) {
  const q = llano101(preg), si = r => r.test(q), pl = planta148(q), kg = +(/\b(\d{1,4}) ?(kg|kilos?|kilogramos?)\b/.exec(q) || [])[1] || (/\bcien kilos\b/.test(q) ? 100 : 0), P = plantas136().filter(p => p.real > 0).sort((a, b) => b.real - a.real);
  // Cuánto deja vender tantos kilos en una planta, o entre las dos
  if (kg && kg >= 5 && !prod101(q) && si(/\b(vend\w*|llev\w*|entreg\w*|gan\w*|deja\w*|queda\w*)\b/) && (pl || si(/plantas?|comparacion|diferencia/)) && !si(/caja|descuent|gramos|pesa/)) {
    const g = grupo133(); if (!g || !P.length) return null; const dos = P.length > 1 && (si(/comparacion|diferencia|otra planta|versus|o en|que (en|a)\b/) || !pl), x = pl && P.find(p => p.c.id === pl.id), y = dos ? P : x ? [x] : null; if (!y) return null; const de = p => Math.round(kg * (p.real - g.prom) / 100) * 100, a = y[0], b = y[1];
    return { t: dos ? `Si vendes ${kg} kilos` : `Si vendes ${kg} kilos en ${a.nom}`, n: dos ? `${a.nom} te deja ${clp(de(a) - de(b))} más` : `${de(a) < 0 ? 'Pierdes' : 'Ganas'} ${clp(Math.abs(de(a)))}`, mal: de(a) < 0 ? 1 : 0, L: y.flatMap(p => [[`Ganas en ${p.nom}`, clp(de(p))], [`El kilo te queda en`, clp(Math.round(p.real))]]).concat([['Pagas en promedio', clp(Math.round(g.prom))]]), nota: `Cuenta los kilos que pesan ellos y la caja, sin petróleo.${y.some(p => p.n < 3) ? ` En ${y.find(p => p.n < 3).nom} llevas pocas cargas, así que puede cambiar.` : ''}`, dir: 1, k154: 'victoria' };
  }
  // Hasta qué hora y qué día recibe una planta
  if ((si(/\b(recib\w*|abre\w*|abiert\w*|cierr\w*|atiend\w*|horario)\b/) && (pl || si(/plantas?/)) || si(/\b(puedo|puede|podemos|podre)\b.*\b(dejar|entregar|llevar)(la)?\b( la)?( fruta)?/) && !si(/cajas?|vacias/) && !prod101(q)) && !si(/\b(pago|plata|cuanto|kilos|cajas?)\b/)) {
    const f = dia152(q) || HOY(), C = cal137(), L = plantas136().filter(p => !pl || p.c.id === pl.id), E = L.map(p => ({ p, e: cPlanta(C[p.c.id] || {}, f), h: hasta137(C[p.c.id] || {}, f) })); if (!E.length) return null; const tx = { si: 'Recibe', no: 'No recibe', medio: 'Solo medio día', duda: 'Falta confirmar' }, u = E[0], fal = E.filter(x => x.e === 'duda' || x.e !== 'no' && !x.h);
    return { t: `${E.length === 1 ? u.p.nom : 'Las plantas'}, ${cuando162(f)}`, n: E.length === 1 ? tx[u.e] + (u.h ? ` hasta las ${u.h}` : '') : E.every(x => x.e === u.e) ? (u.e === 'si' ? 'Las dos reciben' : u.e === 'no' ? 'No reciben' : tx[u.e]) : 'Una sí, otra no', mal: u.e === 'no' ? 1 : 0, L: [...(E.length > 1 ? E.map(x => [x.p.nom, tx[x.e] + (x.h ? `, hasta las ${x.h}` : '')]) : []), ...(E.some(x => /vita/i.test(x.p.nom)) ? [['A Vitafood le has entregado', 'entre las 14 y las 22:40']] : [])], nota: fal.length ? `${lis161(fal.map(x => x.p.nom))} no ${fal.length > 1 ? 'publican' : 'publica'} su horario y no está anotado. Llama antes de juntar la fruta, y dime la hora para que quede guardada.` : '', dir: 1, k154: 'victoria' };
  }
  // Cuánto se demora
  if (si(/\b(cuanto (me )?(demoro|tardo|demora)|cuanto tiempo|a cuanto(s km)? (queda|esta)|que tan lejos|cuantos (km|kilometros))\b/) && pl) {
    const x = compara136(), y = x && [x.a, x.b].find(z => planta148(llano101(z.nom))?.id === pl.id); if (!y || y.km == null) return null; const m = Math.round(y.km / VEL141 * 60 / 5) * 5; return { t: `De tu casa a ${y.nom}`, n: `Unos ${m} minutos`, L: [['Distancia', `${coma135(y.km)} km`]], nota: 'A 38 km por hora en promedio, sin parar donde los productores.', dir: 1, k154: 'bruno' };
  }
  // A quién hay que ir a buscar
  if (si(/\b(a quien(es)?|donde quien(es)?|quien(es)? (me )?toca\w*)\b/) && si(/\b(buscar|retir\w*|ir|voy|paso|pasar|toca\w*|visitar|recoger)\b/) && !si(/pag|deb|vend|llam/)) {
    const p = plan141(); if (!p || !p.L.length) return null; const fu = dia152(q); if (fu && fu !== p.d.f) return null; const K = junta152(p.d.f).L, w = salida161(); return { t: `A quién retirar ${cuando162(p.d.f)}`, n: `${p.L.length} productores`, L: p.L.map((x, i) => { const k = K.find(y => y.p.id === x.p.id); return [`${i + 1}. ${x.p.nombre.trim()}`, `${Math.round(k ? k.kg : x.kg)} kg`]; }), nota: `En ese orden haces menos camino.${w ? ` Sal como a las ${hhmm141(w.sal)}.` : ''}`, dir: 1, k154: 'raul' };
  }
  // Lo más que conviene pagar
  if (si(/\b(maximo|tope|lo mas)\b/) && si(/\bpag/) && !prod101(q) && !pl) { const g = grupo133(); return g && g.tope ? { t: 'Lo más que puedes pagar por kilo', n: clp(Math.floor(g.tope)), L: [['Hoy pagas en promedio', clp(Math.round(g.prom))], ...P.map(p => [`Te queda el kilo en ${p.nom}`, clp(Math.round(p.real))])], nota: 'Pagando más que eso, pierdes.', dir: 1, k154: 'raul' } : null; }
  if (si(/\bcuantos productores\b/)) { const A = S.productores.filter(p => S.compras.some(c => c.prodId === p.id && enTemporada(c))); return { t: 'Productores que te han entregado', n: String(A.length), L: A.map(p => [p.nombre.trim(), kg148(suma(S.compras.filter(c => c.prodId === p.id && enTemporada(c)), kgNeto))]), nota: '', dir: 1, k154: 'raul' }; }
  // Lo que va a entrar
  if (si(/\b(va a entrar|van a entrar|por cobrar|me va a llegar)\b/) && !si(/fruta|kilos/)) { const L = finanzas().cobrar.sort((a, b) => a.vence.localeCompare(b.vence)); return L.length ? { t: 'Lo que te va a entrar de las plantas', n: clp(suma(L, x => x.monto)), L: L.slice(0, 6).map(x => [`${cap162(tNom(x.vence))}, ${comp(x.v.compId).nombre.trim()}`, clp(x.monto)]), nota: `Lo primero entra el ${tNom(L[0].vence)}.`, dir: 1, k154: 'elena' } : null; }
  // Cuánta plata le ha vendido a una planta
  if (pl && si(/\bcuanto\b/) && si(/\b(vendi|he vendido|vendido|llevo vendido)\b/) && !si(/kilos|cajas/)) { const { ff, t } = per101(q), V = S.ventas.filter(v => v.compId === pl.id && ff(v.fecha)); return V.length ? { t: `Le has vendido a ${pl.nombre.trim()}, ${t}`, n: clp(suma(V, netoReal)), L: [['Kilos', kg148(suma(V, v => quedo84(v).kg))], ['Entregas', String(V.length)]], nota: 'Sin IVA.', dir: 1, k154: 'victoria' } : null; }
  // Si alcanza para pagar
  if (si(/\b(alcanza|falta|faltan)\b/) && si(/\bpag/) && !prod101(q) && !si(/planta|vitafood|huerto|iva|tata/)) {
    const f = finanzas(), t = suma(f.pagar, x => x.monto), d = f.plata - t, s = revisado161().find(x => x.i === 'suma'); if (!t) return null; return { t: `Para pagar el ${tNom(f.pp)}`, n: d >= 0 ? 'Te alcanza' : `Te faltan ${clp(-d)}`, mal: d < 0 ? 1 : 0, L: [['Tienes que pagar', clp(t)], ['Tienes hoy', clp(f.plata)], [d >= 0 ? 'Te sobran' : 'Te faltan', clp(Math.abs(d))]], nota: s ? s.t : 'Se suma lo que compres antes de ese día.', dir: 1, k154: 'elena' };
  }
  return null;
}
exacto148 = (_e => function (preg) {
  if (!esSec()) try { const q = llano101(preg), w = tiempo162(preg); if (w === false) return false; const r = w || pierde162(preg) || varias162(preg) || (/\bcomo (estan|van|andan) (nuestros|mis|los) numeros\b|\bnuestros numeros\b/.test(q) && equipo159('como vamos')); if (r) return r; } catch (e) { console.error('v162', e); } return _e.apply(this, arguments);
})(exacto148);
local101 = (_e => function (preg) {
  const o = _e.apply(this, arguments);
  if (o && /^Combustible/.test(o.t) && /\b(un|cada|por) viaje\b/.test(llano101(preg))) { const v = num((o.L.find(x => x[0] === 'Viajes') || [])[1]), k = num(String((o.L.find(x => x[0] === 'Kilómetros') || [])[1] || '').replace(/\./g, '')), t = num(String(o.n).replace(/\D/g, '')); if (v) return { t: 'Petróleo por viaje, en promedio', n: clp(Math.round(t / v)), L: [['Kilómetros por viaje', String(Math.round(k / v))], ['Viajes', String(v)], ...o.L.filter(x => /Pagaste|Puso/.test(x[0]))], nota: '', dir: 1, k154: 'bruno' }; }
  return o;
})(local101);
area159 = (_a => function (preg) { const q = llano101(preg); return !esSec() && TI162.test(q) && !NO162.test(q) && !/\bsec[ao]s?\b|\bagua\b/.test(q) ? 'bruno' : _a.apply(this, arguments); })(area159);
VA161.unshift([/humed|viento|calor|\bfrio|helad|mojad|niebla|rocio|temperatura|\bseca\b/, ['junta', 'abre', 'baja']]);
// ---------- Para lo que no tiene cuenta hecha, la IA recibe el tiempo entero ----------
TEMA151.push([/humed|viento|calor|frio|helad|mojad|niebla|rocio|temperatura|grados|nubl|\bsol\b|clima|tiempo|cosech|lluev|lluvia|sacar/, /^TIEMPO HORA POR HORA/]);
function datos162() {
  if (!viva162()) return ''; const c = H162.c, f = HOY(), p = (g, L) => L.map(h => { const x = (H162.d[g] || [])[h]; return x ? `${h}h ${Math.round(x[0])}° ${Math.round(x[1])}% de humedad viento ${Math.round(x[3])}${x[2] >= .1 ? ` lluvia ${coma135(x[2])} mm` : ''}` : ''; }).filter(Boolean).join('; '), k = M123?.k;
  return `TIEMPO HORA POR HORA en Coihueco, ya revisado. Ahora: ${Math.round(c[0])}°, humedad ${Math.round(c[1])}%, viento ${Math.round(c[3])} km/h, nubes ${Math.round(c[5])}%. Hoy: ${p(f, [7, 10, 13, 16, 19, 22])}. Mañana: ${p(tMas(f, 1), [7, 10, 13, 16, 19])}. ${manda162(f)} ${manda162(tMas(f, 1))}${k && k.viva && k.ayer !== null ? ` Lluvia medida en Coihueco: ayer ${coma135(k.ayer)} mm${k.hoy !== null ? `, hoy ${coma135(k.hoy)} mm` : ''}.` : ''}`;
}
hechos134 = (_h => function () { const r = _h.apply(this, arguments); try { const d = datos162(); return typeof r === 'string' && d ? `${r}\n${d}` : r; } catch { return r; } })(hechos134);
datos101 = (_d => function () { const r = _d.apply(this, arguments); try { const d = datos162(); return typeof r === 'string' && d && !esSec() ? `${r}\n${d}` : r; } catch { return r; } })(datos101);
// ---------- "Búscalo tú", "sí, dale", "revísalo": siguen con lo que venían hablando ----------
const DALE162 = /^(oye |ya |pero |no |si |bueno |entonces |leonidas |elena |raul |victoria |bruno )*((busc|busqu|hazlo|revis|analic|analiz|averigu|vea|mir|hag|proced)\w*( tu| ustedes| usted)?( en (los|sus) (registros|datos)| al tiro| altiro| por favor| ahora| bien)*|dale|si|ya|proceda|sigue|sigan|manda a alguien( del equipo)?( que lo busque)?)( tu| ustedes)?$/;
// "¿y mañana?" después de hablar del tiempo sigue siendo el tiempo, no los kilos
const DIAS162 = /\b(hoy|ahora|ahorita|ayer|anoche|pasado manana|manana|(el )?(proximo )?(lunes|martes|miercoles|jueves|viernes|sabado|domingo)|en la (manana|tarde|noche)|esta (tarde|noche|semana))\b/g;
function sigue162(q, antes) {
  const t = llano101(q).replace(/^(oye |ya |pero |bueno )*y /, ''), a = llano101(antes || ''); if (t === llano101(q) || t.replace(DIAS162, '').replace(/\b(para|como|esta|estara|va a estar|el|la|pasado)\b/g, '').trim()) return ''; if (!TI162.test(a) || NO162.test(a)) return '';
  return `${a.replace(DIAS162, '').replace(/\s+/g, ' ').trim()} ${t.replace(/^(para|como (esta|estara|va a estar)) /, '')}`;
}
mesa146 = (_m => async function (R, o) {
  const m = await _m.apply(this, arguments); try {
    if (o?.texto && m?.T?.length && !m.fin && !decide151(o.texto)) { let r = null; try { r = exacto148(o.texto); } catch { } if (r) { R.ti162 = ''; return { ...m, dijo: o.texto, preg: o.texto, tipo: 'dato', busca: '', cta: null, T: [{ k: r.k154 || m.T[0].k, muestra: '', que: 'Contesta directo lo que te preguntó y nada más.' }] }; } }   // la app ya tiene la respuesta: no se vuelve a interpretar
    const ay = m?.dijo && [...R.acta].reverse().find(x => x.k === 'yo'), sg = ay && !m.fin ? sigue162(m.dijo, R.ti162 || ay.t) : ''; R.ti162 = sg || '';
    if (sg) return { ...m, tipo: 'dato', busca: '', preg: sg, cta: null, T: [{ k: 'bruno', muestra: '', que: 'Contesta directo lo que te preguntó y nada más.' }] };
    const q = llano101(m?.dijo || ''); if (!q || m.fin || !DALE162.test(q) || !R.acta.length) return m; const A = [...R.acta].reverse().find(x => x.k === 'yo' && !DALE162.test(llano101(x.t)) && llano101(x.t).split(' ').length > 2); if (!A) return m;
    let r = null; try { r = exacto148(A.t); } catch { } const k = r?.k154 || quien151(A.t), an = R.acta.at(-1);
    return { ...m, tipo: 'dato', busca: '', preg: A.t, cta: null, T: [{ k, muestra: '', que: `Te mandó a revisarlo tú: "${A.t}". Ya lo revisaste en los DATOS. Da el resultado con sus números y di qué hay que hacer.${an && an.k !== 'yo' ? ` No repitas esto que ya se dijo: "${an.t.slice(0, 160)}".` : ''} No preguntes nada.` }] };
  } catch (e) { console.error('v162', e); return m; }
})(mesa146);
// La voz a veces escribe apuntes entre signos: no van en la pantalla
nivela158 = (_n => function (t) { if (t?.txt && t.hecho && /<\/?[A-Za-z]+>|###|\*\*/.test(t.txt)) { const c = t.txt.split(/<\/?[A-Za-z]+>|###/)[0].replace(/\*/g, '').trim(); if (c.length > 15) t.txt = c; } return _n.apply(this, arguments); })(nivela158);
// ---------- Se revisa el tiempo antes de contestar ----------
oye146 = (_o => async function (R, o) { if (o?.texto && TI162.test(llano101(o.texto))) await Promise.race([trae162(10), new Promise(r => setTimeout(r, 2500))]); return _o.apply(this, arguments); })(oye146);
hojaReunion = (_h => function () { trae162(10); return _h.apply(this, arguments); })(hojaReunion);
hojaEquipo = (_h => function () { trae162(10); return _h.apply(this, arguments); })(hojaEquipo);
trae112 = (_t => async function () { trae162(); return _t.apply(this, arguments); })(trae112);
// ---------- Las barritas ----------
const pinta162 = t => { if (t?.todo) return typeof fila163 === 'function' ? fila163(...t.todo) : ''; if (!t?.L?.length) return ''; const V = t.L.map(x => x[1]), a = Math.max(...V, 1); return `<div class="ti162" role="img" aria-label="Por hora">${t.L.map(([h, v]) => `<span><em>${v}${esc(t.u)}</em><i style="height:${Math.max(4, Math.round(v / a * 46))}px"></i><small>${h}h</small></span>`).join('')}</div>`; };
PANT146.dato = (([n, f]) => [n, o => { const h = f(o), t = pinta162(o?.r?.tira); return t ? h.replace(/(<p>[^]*)?$/, m => t + m) : h; }])(PANT146.dato);
hila134 = (_h => function (j) { const h = _h.apply(this, arguments), t = j.lista && j.r153?.tira; return t ? h.replace('<p class="p101">', m => pinta162(t) + m) : h; })(hila134);
document.head.insertAdjacentHTML('beforeend', `<style>.ti162{display:flex;align-items:flex-end;gap:5px;margin:14px 0 6px}.ti162 span{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;min-width:0}.ti162 i{display:block;width:100%;border-radius:6px 6px 3px 3px;background:#4A90E2}.ti162 em{font-style:normal;font-size:12.5px;font-weight:700}.ti162 small{font-size:12.5px;opacity:.75}</style>`);
// ---------- La app se actualiza sola al abrirla ----------
const VER162 = '__VER__';
const libre162 = () => !R146 && !F && !$('#sheet')?.classList.contains('on') && !$('#sala134') && !$('#chat101') && !(typeof VIAJE !== 'undefined' && VIAJE) && !NB.sucio && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
async function nueva162() {
  const t = Date.now(); try {
    const x = await (await fetch('sw.js', { cache: 'no-store' })).text(), n = +(/frambuesa-v(\d+)/.exec(x) || [])[1] || 0, y = +VER162 || 0; if (!y || n <= y) return;
    if (sessionStorage.getItem('fr-act') === String(n) || Date.now() - t > 6000 || !libre162()) return; sessionStorage.setItem('fr-act', String(n)); location.reload();
  } catch { }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') nueva162(); }); addEventListener('pageshow', e => { if (e.persisted) nueva162(); }); setTimeout(nueva162, 1500);
trae162();
