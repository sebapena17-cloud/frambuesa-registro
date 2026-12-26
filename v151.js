'use strict';
// v151: la reunión te oye sola. Una sesión que solo escucha pasa tu voz a texto mientras hablas y sabe cuándo terminaste; no hay que apretar nada. Tiene su propio cupo, aparte del de las voces.
// Quién sabe más de lo que está preguntando
const quien151 = q => area159(q) || QUI146.find(k => new RegExp(`\\b${k}\\b`).test(q)) || ((S.productores || []).some(p => { const n = llano101(p.nombre).split(' ')[0]; return n.length > 3 && new RegExp(`\\b${n}\\b`).test(q); }) || /productor/.test(q) ? 'raul' : /plata|deb[oe]|gan|iva|prestamo|banco|sii/.test(q) ? 'elena' : /compr|caja/.test(q) ? 'raul' : /planta|vitafood|huerto|vend|precio/.test(q) ? 'victoria' : /lluev|cosech|clima|viaje|petroleo|peso|pesa/.test(q) ? 'bruno' : 'leonidas');
// ---------- El oído ----------
const MEDIAS151 = /(\b(y|o|pero|que|si|de|del|la|el|los|las|le|les|a|al|con|sin|por|para|pa|porque|cuando|como|en|un|una|unos|unas|mi|su|entonces|ponte|digamos|no se|es que|osea|o sea|cachai)|,|\.\.\.|…)$/;
const ASIENTE151 = /^((hola|alo|ya|si|ok|okey|ah|eh|em|mm+|aja|dale|bueno|claro|exacto|perfecto|po|vale|verdad|eso|me escuchan?|estan? ahi)[\s,.!?¿¡]*)+$/;
const pcm151 = f => { const n = f.length, a = new Int16Array(n); for (let i = 0; i < n; i++) a[i] = Math.max(-1, Math.min(1, f[i])) * 32767; const u = new Uint8Array(a.buffer); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
function abreOreja151(R) {
  const O = R.oreja = R.oreja || { cola: [], nc: 0, int: '', txt: '', pre: [], voz: 0, W: [], piso: .004, fallas: 0, sordo: 0 };
  if (O.abre || R !== R146) return; O.abre = true; O.uso = Date.now();
  (async () => {
    const p = await nube146({ vivo: true, modelo: 'gemini-transcribe-live-1' }, 12000); if (R !== R146) return;
    if (p.modelo !== 'gemini-transcribe-live-1') throw new Error('modelo');
    const w = new WebSocket('wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=' + encodeURIComponent(p.pase)), t = setTimeout(() => { try { w.close(); } catch { } }, 9000);
    const voc = [...new Set(['Vitafood', 'El Huerto', 'Coihueco', 'mi tata', 'frambuesa', 'bandejas', 'cajas', 'flete', 'petróleo', 'IQF', 'Leonidas', 'Elena', 'Raúl', 'Victoria', 'Bruno', 'Gabriel', ...[...(S.productores || []), ...(S.compradores || [])].map(x => String(x.nombre || '').trim().split(' ')[0])].filter(x => x.length > 1))].slice(0, 80);
    w.onopen = () => w.send(JSON.stringify({ setup: { model: 'models/' + p.modelo, generationConfig: { responseModalities: ['TEXT'] }, realtimeInputConfig: { automaticActivityDetection: { startOfSpeechSensitivity: 'START_SENSITIVITY_HIGH', prefixPaddingMs: 500, silenceDurationMs: 500 } }, inputAudioTranscription: { languageCodes: ['es-419'], customVocabulary: voc } } }));
    w.onmessage = async e => {
      let j; try { j = JSON.parse(typeof e.data === 'string' ? e.data : await e.data.text()); } catch { return; } if (R !== R146) { try { w.close(1000); } catch { } return; }
      if (j.setupComplete) { clearTimeout(t); const v = O.w; O.w = w; O.abre = false; O.mala = false; O.fallas = 0; O.desde = Date.now(); if (v && v !== w) try { v.close(1000); } catch { } const c = O.cola; O.cola = []; O.nc = 0; c.forEach(f => manda151(O, f)); return pinta146(); }
      if (O.w !== w) return; const c = j.serverContent; if (!c) return;
      if (c.interimInputTranscription?.text) parcial151(R, O, c.interimInputTranscription.text); if (c.inputTranscription) final151(R, O, c.inputTranscription.text || '');
    };
    w.onclose = () => { clearTimeout(t); if (O.w && O.w !== w) return; O.w = null; O.abre = false; if (R === R146) vuelve151(R, O); };
  })().catch(() => { O.abre = false; if (R === R146 && !O.w) vuelve151(R, O); });
}
// Se cayó: vuelve sola. Mientras, lo que se habla se guarda y se manda al volver. Si no hay caso, escucha el método antiguo
function vuelve151(R, O) { O.fallas++; if (O.fallas > 3 && !O.mala) { O.mala = true; O.cola = []; O.nc = 0; O.int = O.txt = ''; R.oyendo = false; pinta146(); } setTimeout(() => { if (R === R146 && !O.w) abreOreja151(R); }, O.mala ? 20000 : [200, 800, 1800, 3000][O.fallas] || 3000); }
function manda151(O, f) { if (O.w?.readyState === 1) { try { O.w.send(JSON.stringify({ realtimeInput: { audio: { data: pcm151(f), mimeType: 'audio/pcm;rate=16000' } } })); return; } catch { } } O.cola.push(f); O.nc += f.length; while (O.nc > 320000) O.nc -= O.cola.shift().length; }
const corte151 = O => { if (O.w?.readyState === 1) try { O.w.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } })); } catch { } };
const junta151 = O => `${O.txt} ${O.int}`.trim();
// Al partir una frase a veces viene pegada la cola de la anterior
const cola151 = (O, t) => { if (!O.prev || Date.now() - O.prev.t > 25000) return t; const A = O.prev.x.split(' '), B = t.split(/\s+/), q = B.map(llano101); for (let n = Math.min(8, A.length, B.length); n > 0; n--) if (A.slice(-n).join(' ') === q.slice(0, n).join(' ')) return B.slice(n).join(' '); return t; };
function parcial151(R, O, t) { t = cola151(O, t.trim()); if (!t || R.mudo || O.tomado && O.tomado.t > Date.now() - 2500 && llano101(t) === O.tomado.q) return; if (t !== O.int) { O.int = t; O.tint = Date.now(); O.fs = 0; const k = quien151(llano101(junta151(O))); if (k !== O.k) { O.k = k; if (!R.habla) voz146(R, k).catch(() => { }); } }   // mientras habla, se prepara el que le va a contestar
  if (R.habla && !R.pausa) { R.pausa = true; O.enc = Date.now(); } { R.oyendo = true; R.aviso = ''; pinta146(); } }
function final151(R, O, t) {
  t = t.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(); for (const x of R.acta.filter(x => x.k === 'yo').slice(-8)) { const n = x.t.trim().split(/\s+/).length, B = t.split(' '); if (n > 2 && B.length > n && llano101(B.slice(0, n).join(' ')) === llano101(x.t)) t = B.slice(n).join(' '); }   // a veces repite adelante algo que él dijo antes
  if (O.tomado && O.tomado.t > Date.now() - 4000 && t) { const q = llano101(t); if (q === O.tomado.q || O.tomado.q.startsWith(q)) { O.tomado = null; return; } } O.int = ''; O.fs = 0; if (R.mudo) return;
  if (t) O.prev = { x: llano101(t), t: Date.now() }; if (t) O.txt = `${O.txt} ${t}`.trim().replace(/^[\s.,;:!?…]+/, ''); if (!O.txt) { R.oyendo = false; if (R.pausa) R.pausa = false; return pinta146(); }
  // Una pausa para pensar no es el final: si la frase quedó colgando se espera más
  const q = O.txt.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[.\s]+$/, ''); O.listo = Date.now() + (MEDIAS151.test(q) ? 2600 : /\?$/.test(O.txt) ? 450 : /^(oye,? |ya,? |y |pero )*si /.test(q) ? 1900 : 750); pinta146();
}
function entrega151(R, O) {
  const t = O.txt, q = llano101(t), h = llano101([R.habla?.txt, ...R.acta.slice(-2).filter(x => x.k !== 'yo').map(x => x.t)].join(' ')), sig = !!R.habla || R.estado === 'piensa' || R.proc; O.txt = ''; O.int = ''; O.enc = 0; R.oyendo = false;
  const nada = () => { R.pausa = false; pinta146(); };
  if (!/[a-z0-9]{2}/.test(q) || /^(eh+|mm+|ah+|em+|ehm)$/.test(q) || eco146(R, t, true) || R.pausa && (' ' + h + ' ').includes(' ' + q + ' ')) return nada();   // ruido, o el parlante oyéndose a sí mismo
  if (sig && ASIENTE151.test(q)) return nada();   // un "ya" mientras contestan no corta la respuesta
  R.falsas = 0; avisa146(R); const s = R.proc && R.dijo ? `${R.dijo} ${t}` : t; R.pausa = false; oye146(R, { texto: s, voz: 1 });
}
// Cada pedacito que llega del micrófono
function oreja151(R, d, r, l, hab) {
  const O = R.oreja; if (!O || O.mala) return false; const a = Date.now(), f = baja146(d, R.ctx.sampleRate); if (R.mudo) { O.pre = []; O.voz = 0; return true; }
  if (hab) {   // hablan ellos: solo se abre si él habla encima, así no se oyen a sí mismos
    O.hab = true; if (R.solo || (R.habla.oido || 0) < .8) { O.pre = []; O.voz = 0; return true; } O.pre.push(f); if (O.pre.length > 16) O.pre.shift(); O.voz = r > Math.max(.05, O.piso * 3.2) ? O.voz + l : Math.max(0, O.voz - l * .6);
    if (O.voz > 330) { O.voz = 0; O.hab = false; O.enc = a; R.pausa = true; R.oyendo = true; R.aviso = ''; O.pre.forEach(x => manda151(O, x)); O.pre = []; pinta146(); } return true;
  }
  if (O.hab) { O.hab = false; O.pre = []; O.voz = 0; if (!R.pausa) O.sordo = a + 220; } O.W.push(r); if (O.W.length > 60) O.W.shift(); O.piso = [...O.W].sort((x, y) => x - y)[Math.floor(O.W.length * .2)];
  if (a < O.sordo) return true; O.ac = O.ac || []; O.ac.push(f); O.na = (O.na || 0) + f.length; if (O.na >= 1400) { const g = new Float32Array(O.na); let o = 0; O.ac.forEach(x => { g.set(x, o); o += x.length; }); O.ac = []; O.na = 0; manda151(O, g); } return true;
}
function late151(R) {
  clearInterval(R.lat151); R.lat151 = setInterval(() => {
    if (R !== R146) { clearInterval(R.lat151); try { R.oreja?.w?.close(1000); } catch { } return; } const O = R.oreja, a = Date.now(); if (!O || O.mala) return;
    if (O.int && a - O.tint > 1500) { if (!O.fs) { O.fs = a; corte151(O); } else if (a - O.fs > 900) { const t = O.int; O.int = ''; final151(R, O, t); O.tomado = { q: llano101(t), t: a }; } }   // con ruido fuerte también termina: si no hay palabras nuevas, ya habló
    if (O.txt && !O.int && a > O.listo) return entrega151(R, O);
    if (R.pausa && O.enc && !O.int && !O.txt && a - O.enc > 1900) { O.enc = 0; R.oyendo = false; R.pausa = false; R.falsas = (R.falsas || 0) + 1; if (R.falsas >= 3) R.solo = true; pinta146(); }
    if (O.w && !O.abre && a - O.desde > 5e5 && !O.int && !O.txt) abreOreja151(R);   // cada sesión dura 10 minutos: se cambia antes, sin que se note
  }, 100);
}
micro146 = (_m => async function (R) {
  await _m.apply(this, arguments); if (R !== R146 || R.sinMic) return; abreOreja151(R); late151(R); const O = R.oreja, a = { s: R.suelta, g: R.graba, m: R.manda };
  R.suelta = () => { a.s(); O.pre = []; O.voz = 0; O.int = O.txt = ''; O.enc = 0; corte151(O); };
  R.graba = () => { if (O.mala) return a.g(); O.sordo = 0; pinta146(); };
  R.manda = () => { if (O.mala) return a.m(); const t = junta151(O); if (t) { O.tomado = { q: llano101(O.int), t: Date.now() }; O.txt = t; O.int = ''; entrega151(R, O); } };
})(micro146);
const oye151 = R => !!R?.oreja && !R.oreja.mala && !R.sinMic;

// ---------- Lo que necesita saber cada uno, solo para esta pregunta ----------
// Antes cada voz cargaba todos los datos y con cuatro respuestas seguidas se acababa el uso gratis del minuto
const TEMA151 = [[/gan(o|a|ar|e|ancia\w*|amos)?\b|margen|mejor|crec|negocio|queda|perd/, /^(GANANCIA|POR QUÉ|PALANCAS)/], [/plata|deb[eo]|prest|banco|efectivo|pag[ao]|tata|abuelo|alcanza|sii|iva/, /^PLATA/], [/planta|vitafood|huerto|vend|conviene|entreg|llev/, /^(A QUÉ PLANTA|SU LUGAR)/], [/precio|kilo|sub|baj/, /^(PRECIOS|SU LUGAR|A QUÉ PLANTA|PALANCAS)/], [/pes[ao]|romana|cuentan|temporada/, /^TEMPORADA/], [/\bdia|manana|hoy|lunes|martes|miercoles|jueves|viernes|sabado|domingo|feriado|abre|atiend|recib|cosech|cuando|horario/, /^(CALENDARIO|CLIMA|COSECHA|TIEMPO)/], [/lluev|lluvia|clima|calor|helada|tiempo/, /CLIMA|LLUVIA|COSECH/], [/petrole|diesel|bencina|viaje|flete|combustible|camion|furgon/, /^(COMBUSTIBLE|A QUÉ PLANTA)|VIAJE|PETR/], [/productor|compr|marina|confianza|otro/, /PRODUCTOR|^PALANCAS|^PRECIOS/], [/futuro|febrero|marzo|temporada alta|me va bien|crec|sueno|grande/, /^EL FUTURO/], [/notici|diario|europa|mercado|mundo/, /^NOTICIAS/], [/signific|que es|iqf|block|brix|tara|iva|factura|boleta|actividades|descarte|margen|caben?|vehiculo/, /^LO QUE SIGNIFICA/], [/\bapp\b|aplicacion|anot|registr|donde (veo|pongo|esta)|borr|edit|boton|respald/, /^CÓMO SE USA/]];
function datos151(k, q, largo) {
  Q151 = q; const t = llano101(q), P = []; const mete = (x, n) => x && P.push({ x: x.slice(0, n) });
  hechos134(k === 'leonidas' ? '' : k).split('\n').filter(x => x.trim() && !/^SITUACIÓN/.test(x)).forEach(x => mete(x, 1500)); mete(futuro146T(), 1300); mete(`NOTICIAS DE HOY, de El Diario de la Frambuesa: ${NOT146().slice(0, 4).map(x => `${x.titulo}. ${x.resumen} Fuente: ${x.fuente}, ${x.fecha}.`).join(' | ')}`, 2200); mete(sabe150().replace(/\n+/g, ' '), 2000); mete('CÓMO SE USA LA APP: ' + GUIA107.replace(/\n+/g, ' '), 2200);
  const W = [...new Set(t.split(' ').filter(w => w.length > 4).map(w => w.slice(0, 6)))]; P.forEach((p, i) => { const y = llano101(p.x); p.i = i; p.n = TEMA151.reduce((a, [a1, b1]) => a + (a1.test(t) && b1.test(p.x) ? 3 : 0), 0) + Math.min(2, W.filter(w => y.includes(w)).length) * .8; if (/^(PRECIOS|A QUÉ PLANTA|PLATA)/.test(p.x)) p.n += 1; });
  let n = 0; const L = P.filter(p => p.n >= 1).sort((a, b) => b.n - a.n || a.i - b.i).filter(p => (n += p.x.length) < largo || p.n > 1 && n - p.x.length < 600); return L.sort((a, b) => a.i - b.i).map(p => p.x).join('\n');
}
// Si falla la voz y también lo escrito, espera un poco y prueba de nuevo solo. El uso gratis se renueva a cada minuto
async function otra151(R, q, k) {
  R.re151 = (R.re151 || 0) + 1; R.espera = ''; if (R.re151 > 5 || !R.T151?.length) { R.re151 = 0; R.estado = 'escucha'; R.aviso = 'Se cortó la respuesta. Dímelo de nuevo.'; return pinta146(); }
  const tk = R.tk; R.estado = 'piensa'; R.aviso = `Dame un momento, ${nom146(k)} ya te contesta`; pinta146(); for (let i = 0; i < 110; i++) { await new Promise(r => setTimeout(r, 100)); if (R !== R146 || R.tk !== tk || R.estado !== 'piensa') return; }
  R.aviso = ''; R.dijo = q; ronda146(R, R.T151);
}
// Quién contesta se decide en 5 segundos como máximo; si la IA que reparte se demora, reparte la app
mesa146 = (_m => async function (R, o) {
  if (!o.texto) return _m.apply(this, arguments); const p = _m.apply(this, arguments); p.catch(() => { }); let to; const t = new Promise(r => to = setTimeout(() => r(null), 5000));
  try { const m = await Promise.race([p, t]); if (m) return m; } catch (e) { if (e.message === 'sin_senal') throw e; } finally { clearTimeout(to); }
  TOPE150 = Date.now(); return _m.apply(this, arguments);
})(mesa146);
document.head.insertAdjacentHTML('beforeend', `<style>#le146 p.yo151{color:#fff}#le146 p.yo151 b{color:#5BE08F}#reu146>footer #in146.oy{background:#1F8F4E;color:#fff}</style>`);
render();
