'use strict';
// v155: la videollamada como entre personas. Se miran, asienten y parpadean; saludan según el día; no repiten nombre, números ni muletillas. Y el dólar sale del dato oficial del día.
// ---------- Cómo conversa: se arma en cada turno según lo que ya se dijo ----------
function humano155(R, t) {
  const M = R.acta.filter(x => x.k !== 'yo').slice(-4), u = R.acta[R.acta.length - 1], otro = u && u.k !== 'yo' && u.k !== t.k ? u.k : t.antes ? t.antes.k : '', x = M.slice(-3).map(x => x.t).join(' '), fijo = /^(Di solo esto|Dile solo|Cierra con el total|Parte por el total)/.test(t.que || ''), L = []; if (!M.length) return '';
  if (/sebasti[aá]n/i.test(x)) L.push('No digas su nombre en este turno');
  if (otro && !fijo) L.push(`recién habló ${nom146(otro)}: no repitas sus números ni sus palabras, ni digas que tiene razón o que coincides. Pon algo tuyo: lo que falta mirar, un pero, o qué harías tú`);
  if (!/pregunt/i.test(t.que || '')) L.push('no termines con una pregunta ni ofrezcas revisar algo: di lo que hay que hacer');
  if (/\bpo\b|cach[aá]i/i.test(M[M.length - 1].t)) L.push('sin "po" ni "cachái" esta vez');
  const ini = [...new Set(M.map(x => x.t.split(/\s+/).slice(0, 2).join(' ').replace(/[,.]/g, '')))].slice(-3); if (ini.length) L.push(`no partas con ${ini.map(x => `"${x}"`).join(' ni ')}`);
  return `\nPARA QUE SUENE A CONVERSACIÓN: ${L.filter(Boolean).join('; ')}. Habla como te saldría en persona: que se note en la voz si es buena noticia, si te preocupa o si te da risa, con pausas cortas. Nada de tono de locutor. Le hablas directo a él y de tú: "estás", "llevas", "te creo", "tu tata"; nunca "está", "lleva", "le creo" ni "lo dejó".`;
}
// El saludo sale de la hora, la fecha y lo último que hizo
function hola155() {
  const h = new Date().getHours(), f = HOY(), d = f.slice(5), b = h < 12 ? 'buenos días' : h < 20 ? 'buenas tardes' : 'buenas noches', fi = d === '25-12' || d === '12-25' ? 'Hoy es Navidad: deséale feliz Navidad.' : d === '12-24' ? 'Es Nochebuena: coméntalo.' : d === '12-31' ? 'Es el último día del año: coméntalo.' : d === '01-01' ? 'Es Año Nuevo: deséale feliz año.' : '';
  const C = S.compras.filter(c => enTemporada(c) && c.fecha <= f).sort((a, b) => b.fecha.localeCompare(a.fecha))[0], dd = C ? diasEntre(C.fecha, f) : 99, n = new Set(S.compras.filter(c => C && c.fecha === C.fecha).map(c => c.prodId)).size;
  const nov = typeof saludo161 === 'function' ? saludo161() : ''; if (nov) return `Entró Sebastián a la llamada. Hoy es ${tNom(HOY())}, no digas otro día. Salúdalo como a un conocido, con ${b}. ${fi} Después cuéntale esto, que ya revisaste: ${plata148(nov)} No le preguntes qué quiere ver ni le ofrezcas nada. Sin nombrar al equipo. Máximo 32 palabras.`; const de = fi ? 'Pregúntale cómo lo está pasando y qué quiere ver.' : dd === 0 ? `Hoy ya compró fruta${n > 1 ? ` donde ${n} productores` : ''}: pregúntale cómo estuvo la vuelta.` : dd === 1 ? 'Ayer salió a comprar fruta: pregúntale cómo le fue.' : 'Pregúntale cómo anda y qué quiere ver.';
  return `Entró Sebastián a la llamada. Salúdalo como a un conocido, con ${b}. ${fi} ${de} Háblale de tú, como "cómo lo estás pasando", "qué quieres ver". Una sola pregunta, sin nombrar al equipo ni decir que están todos listos. Máximo 20 palabras.`;
}
// Si está contando algo y no pidió nada, no se le contesta con una cuenta: "anduve todo el día con mi tata" no es preguntar cuánto le debe
const cuenta155 = preg => { const s = String(preg || ''), q = llano101(s); return !/[?¿]/.test(s) && q.split(' ').length > 4 && !/\b(cuant\w+|cual(es)?|quien(es)?|cuando|donde|como|que tan|a que|dime|dame|den|digan\w*|dig\w+|muestr\w+|sac\w+|revis\w+|calcul\w+|anali[zscx]\w*|estudi\w+|quiero|necesito|quisiera|saber|ver|expli\w+|busc\w+|investig\w+|cont[ae]me|cuent[ae]\w*|resum\w+|numeros?|cifras?|total|promedio|aprox\w*|noticias?|tener en cuenta|hay que|precio (de|del|en)|gan(o|ancia))\b/.test(q); };
exacto148 = (_e => function (preg) { return cuenta155(preg) ? null : _e.apply(this, arguments); })(exacto148);
local101 = (_l => function (preg) { return cuenta155(preg) ? null : _l.apply(this, arguments); })(local101);
// El que habla después no repite cifras: ya se dijeron
ronda146 = (_r => function (R, T, fin) { if (T?.length > 1 && !R?.cta?.r?.est) T = T.map((t, i) => i && !/^Di (solo esto|en una frase)/.test(t.que || '') ? { ...t, que: `${String(t.que || '').slice(0, 210)} No repitas los números que ya se dijeron; si tienes uno nuevo de tu tema, dilo. Máximo 28 palabras.` } : t); return _r.call(this, R, T, fin); })(ronda146);
// ---------- Caras vivas ----------
function vive155(R) {
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches; let sg = Date.now() + 1500, mira = {}, ti = 0;
  const pon = (t, x, y) => { const s = t.querySelector('svg'); if (s) { s.style.setProperty('--ex', x.toFixed(1) + 'px'); s.style.setProperty('--ey', y.toFixed(1) + 'px'); } };
  const iv = setInterval(() => {
    if (R !== R146) return clearInterval(iv); const T = [...document.querySelectorAll('#me146 .ti146')]; if (!T.length) return; const h = R.habla && !R.pausa ? R.habla.k : '', a = Date.now(), pos = Object.fromEntries(T.map(t => { const r = t.getBoundingClientRect(); return [t.dataset.k, [r.left + r.width / 2, r.top + r.height / 2]]; }));
    if (a > ti) { ti = a + 1400 + Math.random() * 1800; T.forEach(t => mira[t.dataset.k] = Math.random()); }
    T.forEach(t => {
      const k = t.dataset.k; if (k === 'yo') return; const m = mira[k] || 0; let q = '';
      if (h && h !== k) q = m < .8 ? h : ''; else if (h === k) { const u = R.acta[R.acta.length - 1]; q = m > .75 && u && u.k !== 'yo' && u.k !== k ? u.k : ''; }   // el que habla te mira a ti; de repente mira al que habló antes
      const pensando = !h && (R.espera === k || R.estado === 'piensa' && (R.quien || 'leonidas') === k); t.classList.toggle('at155', !!R.oyendo);
      if (pensando) return pon(t, m < .5 ? -1.6 : 1.6, -1.9); if (!q || !pos[q]) return pon(t, !h && !R.oyendo && m > .82 ? 1.4 : 0, 0);
      const dx = pos[q][0] - pos[k][0], dy = pos[q][1] - pos[k][1], l = Math.hypot(dx, dy) || 1; pon(t, dx / l * 2, dy / l * 1.7);
    });
    if (!quieto && a > sg && (h || R.oyendo)) { sg = a + 1500 + Math.random() * 2600; const C = T.filter(t => t.dataset.k !== h && t.dataset.k !== 'yo'), t = C[Math.floor(Math.random() * C.length)], s = t?.querySelector('svg'); if (s) { s.classList.remove('si155'); void s.getBoundingClientRect(); s.classList.add('si155'); setTimeout(() => s.classList.remove('si155'), 1000); } }   // el que escucha asiente
  }, 220);
}
anima146 = (_a => function (R) { const r = _a.apply(this, arguments); try { document.querySelectorAll('#me146 .ti146').forEach((t, i) => t.style.setProperty('--pa', `-${(i * 1.7).toFixed(1)}s`)); vive155(R); } catch (e) { console.error('v155', e); } return r; })(anima146);
// ---------- Lo que deja cada productor, para contestar los porqués ----------
hechos134 = (_h => function (k) {
  const r = _h.apply(this, arguments); if (esSec() || k && !['raul', 'elena'].includes(k)) return r;
  try { const L = deja154(f => enTemporada({ fecha: f })), P = plantas136(); return L.length ? `${r}\nLO QUE DEJA CADA PRODUCTOR, CUENTA EXACTA de la temporada: ${L.map(x => { const p = prod(x.id); return `${x.nom}: le paga ${clp(hoy133(p))} el kilo, ${kg148(x.kg)} ya vendidos, le han dejado ${clp(Math.round(x.g))}, o sea ${clp(Math.round(x.g / x.kg))} por kilo`; }).join('; ')}. Si pregunta por uno, usa el precio y lo que deja ESE, no el promedio. ${P.length ? `La planta le deja por kilo, ya con caja y pesa: ${P.map(x => `${x.nom} ${clp(Math.round(x.real))}`).join(', ')}.` : ''}` : r; } catch (e) { console.error('v155', e); return r; }
})(hechos134);

TEMA151.push([/gan(o|a|ar|e|ancia\w*|amos)?\b|deja|margen|perd|sale a cuenta|marina|precio/, /^LO QUE DEJA CADA PRODUCTOR/]);
// ---------- Dólar, euro y UF: dato oficial del día, sin IA ----------
const IND155 = {};
async function indica155(k) {
  if (IND155[k] && IND155[k].h === HOY()) return IND155[k]; const c = new AbortController(), t = setTimeout(() => c.abort(), 8000);
  try { const j = await (await fetch(`https://mindicador.cl/api/${k}`, { signal: c.signal })).json(), L = (j.serie || []).map(x => ({ f: String(x.fecha).slice(0, 10), v: +x.valor })).filter(x => x.v > 0 && x.f <= HOY()); if (!L.length) throw new Error('vacia'); return IND155[k] = { h: HOY(), L }; } finally { clearTimeout(t); }
}
busca149 = (_b => async function (q) {
  const t = llano101(q), k = /\bdolar(es)?\b/.test(t) ? 'dolar' : /\beuros?\b/.test(t) && !/europa/.test(t) ? 'euro' : /\buf\b/.test(t) ? 'uf' : ''; if (!k || /\b(va a|ira a|por ?que|conviene|afecta\w*|influye\w*|pronostic\w+|frambuesa|fruta|kilo)\b/.test(t)) return _b.apply(this, arguments);
  let I; try { I = await indica155(k); } catch { return _b.apply(this, arguments); }
  const N = { dolar: 'Dólar observado', euro: 'Euro', uf: 'UF' }[k], u = I.L[0], s = I.L.find(x => diasEntre(x.f, u.f) >= 7), m = I.L.find(x => diasEntre(x.f, u.f) >= 28), c = /\b(\d[\d.]*) ?(dolar|euro|uf)/.exec(t), n = c ? num(c[1].replace(/\./g, '')) : 0, d = s ? u.v - s.v : 0;
  return { titulo: n > 1 ? `${n.toLocaleString('es-CL')} ${k === 'uf' ? 'UF' : k === 'euro' ? 'euros' : 'dólares'} en pesos` : N, numero: clp(Math.round((n > 1 ? n : 1) * u.v)), pesos: '', filas: [...(n > 1 ? [[N, clp(Math.round(u.v))]] : []), ...(s ? [['Hace una semana', clp(Math.round(s.v))]] : []), ...(m ? [['Hace un mes', clp(Math.round(m.v))]] : [])], texto: `Valor del ${tNom(u.f)}.${s && Math.abs(d) >= 1 ? ` ${d > 0 ? 'Subió' : 'Bajó'} ${clp(Math.abs(Math.round(d)))} en una semana.` : ''}`, para: '', fuentes: [{ n: 'mindicador.cl, con datos del Banco Central', u: `https://mindicador.cl/`, f: u.f }], sirve: true, general: false, of155: 1 };
})(busca149);
document.head.insertAdjacentHTML('beforeend', `<style>.ti146 .leo .pup{transition:transform .28s cubic-bezier(.3,.7,.2,1)}.ti146 .leo .ojos{animation-delay:var(--pa,0s)}.ti146 svg{transition:transform .35s}.ti146.at155 svg{transform:scale(1.035);transform-origin:50% 100%}.ti146 svg.si155{animation:si155 .95s ease-in-out}@keyframes si155{0%,100%{translate:0 0}25%{translate:0 4px}50%{translate:0 1px}75%{translate:0 4px}}</style>`);
render();
