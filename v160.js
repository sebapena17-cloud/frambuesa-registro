'use strict';
// v160: el equipo contesta aunque se acabe el cupo gratis de la IA de texto. Cada opinión la da la IA de las voces, que tiene cupo aparte, y el clima sale al tiro de los pronósticos.
const oraciones160 = t => String(t || '').replace(/[*#"“”{}\[\]]/g, '').replace(/`+\s*(json)?/gi, '').replace(/^\s*(json\s+)?(respuesta|response|frase|decisi[oó]n)\s*:\s*/i, '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡$\d])/).filter(Boolean);
const TIPO160 = [
  ['op', /\nJSON: \{"postura"[\s\S]*$/, 'RESPONDE ASÍ, hablado y sin títulos: primero una sola frase corta con tu respuesta, máximo 16 palabras. Después una o dos frases con el porqué y un dato real de los DATOS. Nada más.'],
  ['fin', /\nJSON: \{"caminos"[\s\S]*$/, 'RESPONDE ASÍ, hablado y sin títulos: primero una sola frase con la decisión o la respuesta, máximo 22 palabras. Después dos frases cortas con las razones, cada una con un dato. Termina con una frase que parta con las palabras: Lo primero es. Nada más.']];
// Con el respaldo cada uno se queda en lo suyo; si no, los cuatro repiten lo mismo
const SOLO160 = { Elena: 'la plata: cuánto entra, cuánto sale, qué deja ganancia y qué la baja. No hables de qué día cosechar ni de a qué planta ir', 'Raúl': 'los productores: a quién comprarle, a qué precio, quién entrega más, las cajas y el trato con la gente. No hables de a qué planta vender', Victoria: 'las plantas: a cuál vender, qué paga cada una y qué día recibe. No hables de los productores', Bruno: 'el terreno: el clima, qué día cosechar, el viaje, el petróleo y el peso de la fruta. No hables de precios', Gabriel: 'la planta de frambuesa: en qué etapa va, la flor, cuánta fruta viene, el riego y las plagas. No hables de precios ni de viajes' };
let COLA160 = 0;
async function voz160(texto) {
  const c = TIPO160.find(x => x[1].test(texto)); if (!c) throw new Error('limite');
  while (COLA160 >= 4) await new Promise(r => setTimeout(r, 200)); COLA160++;
  try {
    let O = []; const n0 = (/^Eres ([A-ZÁÉÍÓÚ][a-záéíóú]+)/.exec(texto) || [])[1], t = texto.replace(c[1], `\nRecuerda: él le COMPRA fruta a los productores y se la VENDE a las plantas. La frambuesa no aguanta guardada: se retira y se entrega el mismo día, nunca propongas retirarla un día y venderla otro.${num(S.cfg.taraBandeja) > azul135() ? ` Cajas: él le descuenta ${g147(S.cfg.taraBandeja)} por caja al productor y la planta le descuenta a él solo ${g147(azul135())}. Eso juega a favor de él, nunca es la causa de que la planta le cuente menos kilos.` : ''}${c[0] === 'op' && SOLO160[n0] ? ` Tú hablas solo de ${SOLO160[n0]}. Si la pregunta no toca lo tuyo, di qué aporta lo tuyo a esa pregunta.` : c[0] === 'fin' ? ' Junta lo mejor de cada uno y descarta lo que no calce con los DATOS.' : ''}\n${c[2]}`);
    for (let n = 0; n < 2 && O.length < 2; n++) try { O = oraciones160(await vivo150({ texto: t })); } catch (e) { if (e.message === 'sin_senal' || n) throw e; }
    if (!O.length) throw new Error('limite'); const [a, ...r] = O;
    if (c[0] === 'op') return { postura: '', frase: a, razon: r.slice(0, 3).join(' '), duda: '' };
    const i = r.findIndex(x => /^lo primero/i.test(x)), paso = i < 0 ? '' : r[i].replace(/^lo primero (que tienes que hacer )?es:?,? /i, '').replace(/^./, x => x.toUpperCase());
    return { caminos: [], decision: a, porque: r.filter((x, k) => k !== i).slice(0, 3), discrepa: null, paso, cambiaria: '', seguridad: '', se_puede_deshacer: '', hay_que_aprobar: !!paso, _m: 'voces' };
  } finally { COLA160--; }
}
ia134 = (_i => async function (texto) {
  if (!iaKey() && Date.now() - TOPE150 < 6e5 && /\nJSON: \{"veredicto"/.test(texto)) throw new Error('limite');   // con el respaldo, la revisión se salta: demora y se equivoca más
  const sirve = !iaKey() && TIPO160.some(x => x[1].test(texto)), topada = Date.now() - TOPE150 < 6e5;
  if (sirve && topada) try { return await voz160(texto); } catch (e) { if (e.message === 'sin_senal') throw e; console.error('v160', e); }
  try { return await _i.apply(this, arguments); }
  catch (e) { if (!sirve || topada || e.message === 'sin_senal') throw e; return voz160(texto); }
})(ia134);

// ---------- El clima, sin IA ----------
exacto148 = (_e => function (preg) {
  const r = _e.apply(this, arguments), q = llano101(preg);
  if (!r || r.dir || r.partes || !/\b(clima|lluev\w*|llov\w*|lluvia|tiempo|cosech\w*|sacar fruta)\b/.test(q) || !/^(Lluvia |Próximo día para cosechar)|cosechar|cosecha/.test(r.t)) return r;
  if (/\b(por ?que|conviene|deberia|precio|debo|plaga|hongo|cuantos? (kilos|cajas))\b/.test(q)) return r;
  try {
    const D = dias112(), h = HOY(), i = T_DIA.findIndex(x => q.includes(llano101(x))), f = /pasado manana/.test(q) ? tMas(h, 2) : /manana/.test(q) ? tMas(h, 1) : /\bhoy\b/.test(q) ? h : i >= 0 ? (D.find(d => new Date(d.f + 'T12:00:00Z').getUTCDay() === i) || {}).f : null, d = f && D.find(x => x.f === f), g = d && typeof max122 === 'object' && max122 && max122[f];
    if (/\bclima\b|\btiempo\b/.test(q) && d) {
      const mm = suma(d.hr || [], y => y[1]), H = (d.hr || []).map((y, k) => [k, y[1]]).filter(y => y[1] >= .1), x = tTexto(d, D, h);
      return { t: `Clima ${f === h ? 'hoy' : 'el ' + tNom(f)}`, n: mm < .2 ? 'Sin lluvia' : `${coma135(Math.round(mm * 10) / 10)} mm de lluvia`, L: [...(H.length && mm >= .2 ? [['Llueve entre', `${H[0][0]} y ${H[H.length - 1][0] + 1} horas`]] : []), ...(g ? [['Máxima', `${Math.round(g)}°`]] : []), ['Cosechar', DIC112[d.vc ? 'duda' : d.v] || 'Ojo']], nota: `${x.t}. ${x.c}`, dir: 1, k154: 'bruno' };
    }
  } catch (e) { console.error('v160', e); }
  return { ...r, dir: 1, k154: 'bruno' };
})(exacto148);

// Si se corta, un solo aviso en vez de una lista de gente que no contestó
hila134 = (_h => function (j) {
  const o = j.ops; if (j.uno || !o || j.run || !Object.values(o).some(x => x.err)) return _h.apply(this, arguments);
  j.ops = Object.fromEntries(Object.entries(o).filter(([, x]) => !x.err)); const q = j.quienes; if (!Object.keys(j.ops).length) j.quienes = null;
  try { return _h.apply(this, arguments); } finally { j.ops = o; j.quienes = q; }
})(hila134);
hila134 = (_h => function (j) {
  if (!j.rev?.err || j.fin?.mod !== 'voces' && !(j.run && Date.now() - TOPE150 < 6e5)) return _h.apply(this, arguments);
  const v = j.rev; j.rev = null; try { return _h.apply(this, arguments).replace('<p class="sub"></p>', '<p class="sub">Se acabó la IA principal por hoy y contestó la de respaldo. Confírmalo antes de decidir.</p>'); } finally { j.rev = v; }
})(hila134);
