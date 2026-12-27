'use strict';
// v150: le puedes preguntar cualquier cosa a cualquiera. Las dudas las contesta uno solo, al tiro y conversando; la junta completa queda para decidir.
// Lo que tienen que saber todos para no explicar mal. Verificado: IVA y factura de compra, SII resolución 11 de 2025; inicio de actividades, ChileAtiende; IQF y block, PortalFrutícola y la hoja de Vitafood.
function sabe150(sec) {
  let kc = 0; try { const C = S.compras.filter(enTemporada), n = suma(C, c => { const x = cxtDe(c); return num(x.Verde) + num(x.Azul); }); kc = n ? suma(C, kgNeto) / n : 0; } catch (e) { console.error('v150', e); }
  return `LO QUE SIGNIFICA CADA COSA
IQF: fruta entera, firme, que se congela suelta. Es la que mejor pagan. Vitafood pide por lo menos ${MIN_IQF}% de IQF para pagar completo.
Block: fruta que sirve pero no para IQF, porque viene muy madura, rota, verde o muy chica. Se congela en bloque para pulpa, jugo o relleno y se paga menos. No es fruta rechazada.
Descarte: lo que no sirve, como hongo, insectos o basura. Brix: qué tan dulce es.
Kilos netos: el peso sin las cajas. Tara: lo que pesa la caja vacía.
Margen o diferencia por kilo: lo que paga la planta menos lo que se le paga al productor. De ahí todavía salen el petróleo y los gastos.
IVA: a la venta se le suma 19%. De ese 19, la planta retiene ${num(S.cfg.retIVA)} y se lo paga ella al SII; los otros ${19 - num(S.cfg.retIVA)} los deposita, y la empresa que vende los declara y los paga al mes siguiente. Esa plata no es ganancia.
Comprar a alguien que no da boleta ni factura: el respaldo correcto es una factura de compra, que la hace el que compra. Se ordena con un contador o en el SII, y mientras tanto conviene guardar vales y fotos.
Inicio de actividades: es gratis, en sii.cl, Servicios online, RUT e inicio de actividades, con Clave Tributaria o Clave Única. Hay plazo hasta dos meses después de empezar a trabajar.
${sec ? '' : `Vehículos: ${(S.cfg.vehiculos || []).map(v => `${v.nombre}, ${v.rend} km por litro`).join('; ')}. ${kc ? `Una caja lleva en promedio ${kg98(kc)} de fruta. ` : ''}Cuántas cajas caben en cada uno no está medido: con el largo, ancho y alto de una caja y del espacio de carga se saca.
EL EQUIPO DE ASISTENTES, se abre con el círculo que flota en toda la app o en Inicio, Tu equipo, y también en Reunión por voz. El círculo se arrastra y se esconde llevándolo al borde; tocándolo vuelve: Leonidas dirige y sabe de todo; ${Object.values(EQ134).map(e => `${e.n} ve ${e.c.toLowerCase()}`).join('; ')}. Son inteligencia artificial, no personas.
`}`;
}
function copia150(b) { const t = b.closest('.tx150').querySelector('p').innerText; navigator.clipboard?.writeText(t).then(() => toast('Copiado'), () => toast('No se pudo copiar. Mantén apretado el texto')); }

// ---------- Respaldo: la IA de las voces, que tiene su propio cupo gratis ----------
// Con texto devuelve la respuesta escrita; con audio, lo que se dijo en ese audio
async function vivo150({ texto, audio }) {
  const p = await nube146({ vivo: true });
  return new Promise((ok, no) => {
    let t = '', q; const w = new WebSocket('wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=' + encodeURIComponent(p.pase)), fin = (f, v) => { clearTimeout(to); clearTimeout(q); f(v); try { w.close(1000); } catch { } }, to = setTimeout(() => t.trim() ? fin(ok, t.trim()) : fin(no, new Error('demora')), audio ? 14000 : 40000);
    w.onopen = () => w.send(JSON.stringify({ setup: { model: 'models/' + p.modelo, generationConfig: { responseModalities: ['AUDIO'] }, systemInstruction: { parts: [{ text: audio ? 'Di solo: ya.' : 'Contestas en español de Chile, solo con la respuesta, en frases cortas y completas. No uses corchetes, asteriscos, listas ni códigos aunque el texto los pida: si te piden un mensaje para mandar, dilo tal cual, y si te piden un archivo, di en qué parte de la app está.' }] }, ...(audio ? { inputAudioTranscription: {} } : { outputAudioTranscription: {} }) } }));
    w.onmessage = async e => {
      let j; try { j = JSON.parse(typeof e.data === 'string' ? e.data : await e.data.text()); } catch { return; }
      if (j.setupComplete) {
        if (!audio) return w.send(JSON.stringify({ clientContent: { turns: [{ role: 'user', parts: [{ text: texto }] }], turnComplete: true } }));
        const b = atob(audio).slice(44); for (let i = 0; i < b.length; i += 24000) w.send(JSON.stringify({ realtimeInput: { audio: { data: btoa(b.slice(i, i + 24000)), mimeType: 'audio/pcm;rate=16000' } } })); return w.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } }));
      }
      const c = j.serverContent; if (!c) return; const x = audio ? c.inputTranscription?.text : c.outputTranscription?.text; if (x) t += x;
      if (audio && t.trim()) { clearTimeout(q); q = setTimeout(() => fin(ok, t.trim()), 900); } if (c.turnComplete) audio && !t.trim() ? q = setTimeout(() => fin(ok, t.trim()), 600) : fin(ok, t.replace(/\s+/g, ' ').trim());
    };
    w.onclose = () => fin(no, new Error('limite'));
  });
}
// La reunión sigue aunque se acabe el cupo de la IA que reparte los turnos
mesa146 = (_m => async function (R, o) {
  try { if (Date.now() - TOPE150 < 6e5) throw new Error('limite'); return await _m.apply(this, arguments); }
  catch (e) {
    if (e.message !== 'limite') throw e; TOPE150 = Date.now(); let d = o.texto || ''; if (!d) { d = await vivo150({ audio: o.audio }).catch(() => { throw e; }); if (eco146(R, d, true)) d = ''; }
    const q = llano101(d), k = quien151(q);
    const pena = PENA150.test(q), hola = /^(hola|buenas|alo|wena|como estan?)\b.{0,24}$/.test(q), pide = /\?|^(oye |ya |y |pero |leonidas |elena |raul |victoria |bruno )*(que|quien|quienes|cual|cuales|cuanto|cuanta|cuantos|cuantas|como|cuando|donde|por ?que|dime|dame|explica\w*)\b/.test(o.texto ? d + ' ' + q : d + ' ' + q), decide = pide && decide151(d), sigue = /^y /.test(q) && q.split(' ').length < 8 && R.preg;
    const T = !d ? [] : pena ? [{ k: 'leonidas', que: 'Habla de cómo anda él. Reconócelo en una frase corta y sin drama, y dile una cosa práctica que lo alivie hoy, como dejar algo para mañana. No le preguntes cómo se siente.' }] : hola ? [{ k: 'leonidas', que: 'Solo está saludando. Contéstale como cuando un conocido entra a la llamada, en una frase corta, y pregúntale qué anda viendo.' }] : /no te pregunte|no pregunte|no (era|es) eso|no me (referia|refiero)/.test(q) ? [{ k: 'leonidas', que: 'Reclama que no era eso. Dale la razón y contesta lo que de verdad preguntó antes, distinto a lo ya dicho. Si no está claro qué quería, pregúntaselo en una frase.' }] : !pide ? [{ k, que: 'No preguntó nada, te está contando algo. Di en una frase qué cambia con eso y qué se hace. Sin consolar y sin preguntarle nada.' }] : [{ k, que: decide ? 'Dale tu opinión clara, sí, no o depende de qué, con la razón que más pesa.' : 'Contesta directo lo que te preguntó y nada más.' }];
    if (decide && k !== 'leonidas') T.push({ k: 'leonidas', que: `Ya opinó ${nom146(k)}. Sin repetirlo, cierra en una o dos frases con lo que se hace, quién y cuándo. No preguntes nada.` });
    return { dijo: d, T, fin: /\b(chao|terminemos|terminar la reunion|eso era todo)\b/.test(q), tipo: decide ? 'fondo' : pide ? 'dato' : 'charla', medias: false, busca: d && fuera149(d) ? d : '', preg: sigue ? `${R.preg} ${d}` : d, cta: null };
  }
})(mesa146);

// ---------- Cuentas sueltas: las saca la app, no la IA ----------
function calcula150(preg) {
  const t = String(preg).toLowerCase().replace(/[¿?]/g, ' ').replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1').replace(/(\d),(\d)/g, '$1.$2').replace(/\$/g, '').replace(/\s+/g, ' ').trim(), f = n => (Math.round(n * 100) / 100).toLocaleString('es-CL', { maximumFractionDigits: 2 });
  let m = /^(?:oye,? )?(?:cu[aá]nto (?:es|son|da|sale)|calcula(?:me)?|saca(?:me)? la cuenta de)?(?: el)? ?(\d+(?:\.\d+)?) ?(?:%|por ciento) (?:de|a) (\d+(?:\.\d+)?)$/.exec(t); if (m) return { t: `${f(+m[1])}% de ${f(+m[2])}`, n: f(m[1] * m[2] / 100), L: [], nota: '' };
  m = /^(?:oye,? )?(?:cu[aá]nto (?:es|son|da|sale)|calcula(?:me)?|saca(?:me)? la cuenta de)? ?(\d+(?:\.\d+)?) ?(por|x|\*|m[aá]s|\+|menos|-|dividido(?: por| en)?|\/|entre) ?(\d+(?:\.\d+)?)$/.exec(t); if (!m) return null;
  const a = +m[1], b = +m[3], o = /^(por|x|\*)/.test(m[2]) ? '×' : /^(m|\+)/.test(m[2]) && !/^menos/.test(m[2]) ? '+' : /^(menos|-)/.test(m[2]) ? '−' : '÷'; if (o === '÷' && !b) return null;
  return { t: `${f(a)} ${o} ${f(b)}`, n: f(o === '×' ? a * b : o === '+' ? a + b : o === '−' ? a - b : a / b), L: [], nota: '' };
}
// Preguntas que nombran compras o kilos pero no piden un número de los registros: ahí una cuenta fija confunde
const SINCTA150 = /\b(me equivoque|que (es|son|significan?|quiere decir)|explica\w*|no entiendo|diferencia (hay )?entre|(como|donde|por donde) (se |le |lo |la |los |las |puedo |tengo que )?(hag\w+|hacer|borr\w+|cambi\w+|anot\w+|corrij\w+|corregir|edit\w+|elimin\w+|registr\w+|pong\w+|poner|agreg\w+|vuelv\w+|dig\w+|decir\w*|habl\w+|escrib\w+)|escrib[ei]\w*|redact\w+|mensaje|partido|futbol|me siento|triste|aburrid[oa]|cansad[oa]|miedo|estres\w*|cabe|caben|ideas?|sin (boleta|factura)|esta bien (que|lo que|si)|universidad|estudi\w+|aparte de la)\b|\b(a|de|con|por) (ella|el|ellos|ellas|ese|esa|eso|esos)$/;
// Cuánta fruta va en una caja, sacado de sus compras
const caja150 = q => { if (esSec() || !/\bkilos?\b|\bcuanto (pesa|trae|lleva)\b/.test(q) || !/\b(lleva|llevan|trae|traen|tiene|cabe|caben|entra|entran|van|hace|pesa)\b.*\b(una|cada|la|por|en una) caja\b|\b(una|cada|la|por) caja\b.*\b(lleva|trae|tiene|cabe|caben|entra|entran|pesa)\b/.test(q) || /vacia|azul|verde|gan|descuent/.test(q)) return null; const C = S.compras.filter(enTemporada), n = suma(C, c => { const x = cxtDe(c); return num(x.Verde) + num(x.Azul); }), k = suma(C, kgNeto); return n ? { t: 'Fruta por caja, en promedio', n: kg148(k / n), L: [['Cajas compradas', n], ['Kilos netos', kg148(k)]], nota: 'Sin contar el peso de la caja.' } : null; };
local101 = (_l => function (preg) { const c = calcula150(preg) || caja150(llano101(preg)); return c || (SINCTA150.test(llano101(preg)) ? null : _l.apply(this, arguments)); })(local101);

// Casos en que la IA liviana se equivoca si no se le recuerda justo ahí
const PENA150 = /\b(siento (mal|triste|sol[oa]|pena|miedo|agotad[oa])|(me da|tengo|con) (mucha |harta )?pena|triste|aburrid[oa]|cansad[oa]|miedo|estres\w*|angusti\w*|frustrad[oa]|desanimad[oa]|solo y|me siento|no puedo mas|quiero (rendirme|dejarlo|dejar todo)|fracas\w+|agotad[oa])\b/, VIVO150 = /\b(partido|futbol|colo ?colo|la roja|campeonato|farandula|quien gano)\b/;
const nota150 = q => { const t = llano101(q), L = []; if (PENA150.test(t) && !/\b(planta|vitafood|huerto|precio)\b/.test(t)) L.push('está contando cómo se siente. Una frase corta y humana, y después un solo paso práctico para hoy. Prohibido nombrar montos o kilos, poner botones y preguntarle cómo se siente.'); if (VIVO150.test(t)) L.push('es algo de afuera. Si la app ya lo buscó, usa solo eso. Prohibido inventar un resultado.'); if (/\b(me (duele|corte|cai|quebre|desmay\w+)|dolor|fiebre|enferm[oa]|mareado|vomit\w+)\b/.test(t)) L.push('es de salud. Da dos o tres cuidados concretos para ahora y di con qué señales tiene que ir al consultorio o a urgencia. Sin remedios ni dosis.'); if (/\b(universidad|carrera|instituto|estudi(ar|o|os|ando)|clases|dejar de estudiar)\b/.test(t) && !/\b(productor\w*|kilos?|cada uno|datos|entregas?|precios?|fruta)\b/.test(t)) L.push('es sobre sus estudios y su futuro, la decisión es de él. No lo empujes a quedarse en el negocio ni le digas que hace falta aquí. Dile que no es una cosa o la otra: puede estudiar algo técnico, vespertino o a distancia fuera de la temporada y seguir probando el negocio. Hazle una sola pregunta que le ayude a decidir.'); return L.join(' '); };

// ---------- El equipo conversa ----------
const persona150 = k => { if (k === 'leonidas') return A101.rol; const e = EQ134[k]; return `Eres ${e.n}, a cargo de ${e.c.toLowerCase()} en el equipo de asistentes con inteligencia artificial de Sebastián, que tiene 18 años, compra frambuesa a productores chicos en Coihueco, Chile, y la vende a plantas. Él es el jefe. Le hablas de tú.
Te importa ${e.mira}
Cómo piensas: ${e.modo}
Contestas todo lo que te pregunte, también lo que no es de tu puesto, siempre con tu manera de ver las cosas. Si otro del equipo sabe más de eso, contesta tú primero y nombra a esa persona en media frase.`; };
const nom150 = k => k === 'leonidas' ? 'Leonidas' : EQ134[k].n;
const antes150 = (j, k) => { const L = jun134(), i = L.indexOf(j); return L.slice(0, i < 0 ? L.length : i).filter(x => (x.ch || x.inv || x.fin) && (!j.solo || x.uno === k)).slice(-6).map(x => `Sebastián: ${x.q}\n${x.fin ? `Acuerdo del equipo: ${x.fin.decision}` : `${nom150(x.uno)}: ${x.ch || llano149(x.inv)}`}`.slice(0, 800)).join('\n').slice(-3600); };
async function charla150(j, k) {
  Q151 = j.q; j.run = true; delete j.err; delete j.pasoMalo; j.uno = k; j.piensan = [k]; j.fase = ''; const pon = () => { if ($('#sala134')) sala134(); };
  pon();
  try {
    const hola = /^(hola|buenas|buenos dias|buenas tardes|buenas noches|holi|wena)\b.{0,12}$/.test(llano101(j.q)), gr = /^(muchas )?gracias\b.{0,12}$|^(ya|ok|dale|listo|vale|bacan|buena)( gracias)?$/.test(llano101(j.q));
    if (hola || gr) j.ch = hola ? 'Hola Sebastián. ¿Qué quieres ver?' : 'De nada. Aquí estoy si quieres saber otra cosa.';
    else {
      const L = jun134(), pv = L[L.indexOf(j) - 1], sg = !fuera149(j.q) && pv && (pv.inv || pv.web) && sigue149(j.q, pv.sg || pv.q) ? pv.sg || pv.q : ''; if (sg) j.sg = sg;
      const o = await piensa150({ q: j.q, antes: antes150(j, k), cab: PIDE107().replace(A101.rol, () => persona150(k)), quien: nom150(k), base: hechos134(k === 'leonidas' ? '' : k).slice(0, 9000) + '\n', sg, pq: pv?.q || '', busca: b => { j.fase = b ? 'Buscando en internet' : ''; pon(); } });
      if (o.inv) j.inv = o.inv; else { if (!o.txt) throw new Error('vacia'); j.ch = o.txt; if (o.A.length) j.act = o.A; if (o.calc) j.calc = 1; }
    }
    const f = (j.ch || llano149(j.inv)).replace(/\*/g, '').replace(/\s+/g, ' ').trim(); j.ops = { [k]: { frase: lim134(f.split(/(?<=[.!?])\s/)[0], 170), razon: '' } }; if (k === 'leonidas') { j.corta = j.ops[k].frase; j.ops = {}; }
    j.lista = true; sonar();
  } catch (e) { console.error('v150', e); j.err = e.message === 'sin_senal' ? 'No hay señal.' : e.message === 'limite' ? 'La IA llegó a su límite gratis. Prueba en un minuto; si sigue igual, vuelve mañana.' : 'La IA está ocupada. Prueba de nuevo.'; }
  delete j.run; delete j.fase; delete j.piensan; j._mod = new Date().toISOString();
  // Las conversaciones no botan los acuerdos: de cada cosa se guardan las últimas
  const Q = jun134(), c = Q.filter(x => x.uno).slice(-15), a = Q.filter(x => !x.uno).slice(-25); S.juntas = Q.filter(x => c.includes(x) || a.includes(x)); guardar(); pon(); ver134(j.id);
}
// ¿Es una duda, o hay que decidir algo? La duda la contesta el que más sabe
async function quien150(j) {
  const t = llano101(j.q); if (/^(hola|buenas|gracias|muchas gracias|ok|ya|dale)\b.{0,12}$/.test(t)) return 'leonidas'; if (/^no me convence|\b(todos|el equipo|discutan|debatan|entre ustedes|consejo)\b/.test(t)) return '';
  const de = { elena: /elena/, raul: /raul/, victoria: /victoria/, bruno: /bruno/, gabriel: /gabriel/ }, n = OP134.find(k => new RegExp('^(oye |hola |y )?' + de[k].source + '\\b|\\b' + de[k].source + '$').test(t)); if (n) return n;
  const r = await ia134(`Eres Leonidas, la mano derecha de Sebastián, que compra y vende frambuesa. Decide cómo se contesta su pregunta.
"duda": pide un dato, una cuenta, qué significa algo, cómo se hace algo en la app o un trámite, que le escriban un mensaje, algo de afuera, un tema personal o cualquier cosa que una sola persona contesta bien. Es lo más común.
"junta": hay que decidir algo con plata o riesgo, armar un plan, mejorar el negocio, negociar, o buscar la causa de fondo de un problema.
Quién contesta una duda: elena, plata, deudas, préstamo, IVA, SII, pagos; raul, productores, compras, trato con la gente; victoria, plantas, ventas, precios de afuera, análisis de calidad; bruno, clima, qué día cosechar, viajes, vehículos, peso; gabriel, la planta de frambuesa, la flor, cuánta fruta viene, la temporada, riego, poda, suelo, plagas y hongos; leonidas, la app, mensajes, temas personales y todo lo demás.
${previa134(j)}
PREGUNTA: ${j.q}
JSON: {"tipo":"duda" o "junta","quien":"uno solo"}`, LITE134, 'minimal', 15000);
  return r.tipo === 'junta' ? '' : ['leonidas', ...OP134].includes(r.quien) ? r.quien : 'leonidas';
}
junta134 = (_j => async function (j) {
  if (j.run) return; const nueva = !j.ops && !j.fin && !j.rev && !j.todos;
  if (j.uno || j.solo && nueva) return charla150(j, j.uno || j.solo);
  if (nueva) { j.run = true; j.fase = 'Leonidas ve quién te contesta'; j.piensan = ['leonidas']; if ($('#sala134')) sala134(); let k = ''; try { k = await quien150(j); } catch (e) { if (e.message === 'sin_senal' || e.message === 'limite') k = 'leonidas'; } delete j.run; if (k) return charla150(j, k); j.todos = 1; }
  Q151 = j.q; await _j.call(this, j); if (S.juntas.length > 24) { const Q = S.juntas, a = Q.filter(x => !x.uno).slice(-25), c = Q.filter(x => x.uno).slice(-15); S.juntas = Q.filter(x => a.includes(x) || c.includes(x)); }
})(junta134);
function todos150(i) { const q = bus134(i)?.q; if (!q || jun134().some(x => x.run)) return toast('Deja que terminen con la anterior'); J134.solo = ''; const j = { id: id(), fecha: HOY(), q, todos: 1 }; jun134().push(j); J134.abre = j.id; junta134(j); ver134(j.id); }
previa134 = (_p => function (j) { const L = jun134(), i = L.indexOf(j), x = L[(i < 0 ? L.length : i) - 1], r = _p.apply(this, arguments); return x && (x.ch || x.inv) ? `${r}\nJefe: ${x.q}\n${nom150(x.uno)}: ${(x.ch || llano149(x.inv)).slice(0, 700)}`.trim() : r; })(previa134);
hila134 = (_h => function (j) {
  if (!j.uno) return _h.apply(this, arguments);
  const L = jun134(), ult = L.at(-1) === j, ab = J134.abre === j.id || j.run || L.slice(-4).includes(j) && j.fecha === HOY(), k = j.uno, cab = `<span class="no134">${nom150(k)}<small>${k === 'leonidas' ? 'Dirige el equipo' : EQ134[k].c}</small></span>`;
  if (!ab) return `<button type="button" class="vj134" onclick="abre134('${j.id}')"><small>${dm98(j.fecha)}, ${nom150(k)}</small><b>${esc(j.q)}</b><span>${esc(j.corta || j.ops?.[k]?.frase || 'Quedó a medias')}</span></button>`;
  const yo = `<div class="b101 yo" data-j="${j.id}">${esc(j.q)}</div>`;
  if (j.run) return yo + pien134(k) + (j.fase ? `<p class="fa134" role="status">${esc(j.fase)}</p>` : '');
  if (!j.lista) return `${yo}<div class="er134"><p>${esc(j.err || 'Quedó a medias.')}</p><button type="button" class="btn p" onclick="junta134(bus134('${j.id}'))">Preguntar de nuevo</button></div>`;
  const s = (j.act || []).filter(a => a.k === 'sigue').slice(0, 2);
  return yo + dice134(k, `<div class="ch150">${cab}${j.inv ? `<div class="w149">${ficha149(j.inv)}</div>` : lim107(j.ch)}${j.calc ? `<p class="sub">Trae una cuenta hecha por ${nom150(k)}. Confírmala antes de decidir.</p>` : ''}${act107(j.act || [])}</div>`) + (ult ? `<div class="s101">${s.map(a => `<button type="button" onclick="pregunta134(this.textContent)">${esc(a.p)}</button>`).join('')}${llano101(j.q).split(' ').length > 3 ? `<button type="button" onclick="todos150('${j.id}')">Que lo discutan todos</button>` : ''}</div>` : '');
})(hila134);
// Si ya se está conversando, no estorban la presentación ni las preguntas de ejemplo
sala134 = (_s => function () { _s.apply(this, arguments); const m = $('#ms134'), u = jun134().at(-1); if (!m || !u?.uno || u.run || u.fecha !== HOY()) return; if (J134.solo === u.uno) m.querySelectorAll(':scope > .in134').forEach(e => e.remove()); if (!J134.solo || J134.solo === u.uno) { const C = m.querySelectorAll(':scope > .s101'); if (C.length > 1) C[C.length - 1].remove(); } })(sala134);
// Si las voces gratis se acaban o se cortan en la reunión, igual te contestan: por escrito, en la pantalla
falla146 = (_f => async function (R, e) {
  if (R !== R146 || e === 'sin_senal') return _f.apply(this, arguments); if (!R.dijo) return R.tuyo ? otra151(R, R.tuyo, R.quien || 'leonidas') : espera146(R);
  const q = R.dijo, k = R.quien || 'leonidas', cal = () => R === R146 && !R.proc && R.estado === 'piensa' && R.tk === tk, tk = R.tk; Q151 = q; R.dijo = ''; R.estado = 'piensa'; R.habla = null; R.espera = k; R.aviso = ''; pinta146(); let o;
  if (R.cta?.r) { const r = R.cta.r; R.acta.push({ k, t: `${r.t}: ${r.n || ''}. ${r.nota || ''}`.trim() }); R.pant = R.pant || pantalla146('dato', '', R.cta) || null; if (R.pant) R.pant.k = k; R.estado = 'escucha'; R.espera = ''; R.aviso = 'Te contesté por escrito. Sigue hablando.'; return pinta146(); }   // la cuenta ya la tiene la app: no hay que esperar a nadie
  try { o = await piensa150({ q, antes: acta146(R, -9), cab: PIDE107().replace(A101.rol, () => persona150(k)), quien: nom150(k), base: hechos134(k === 'leonidas' ? '' : k).slice(0, 9000) + '\n' }); } catch (x) { return cal() ? otra151(R, q, k) : undefined; }
  if (!cal()) return; const t = (o.inv ? llano149(o.inv) : o.txt).replace(/\*/g, ''); R.acta.push({ k, t }); R.pant = { k, t: 'Te contesta por escrito', h: o.inv ? ficha149(o.inv) : `<div class="es150">${lim107(o.txt)}</div>` }; R.estado = 'escucha'; R.espera = ''; R.aviso = 'Te contesté por escrito. Sigue hablando.'; pinta146();
})(falla146);
document.head.insertAdjacentHTML('beforeend', `<style>.ch150 p{margin:6px 0 0;font-size:17px;line-height:1.42;color:var(--tx)}.ch150 p.sub{font-size:14px;color:var(--tx2)}.ch150 p.li{padding-left:14px;position:relative}.ch150 p.li:before{content:"";position:absolute;left:2px;top:.62em;width:5px;height:5px;border-radius:50%;background:var(--ac)}.ch150 .bs107,.ch150 .ar107,.ch150 .tx150{margin-top:12px}
.es150 p{font-size:19px;line-height:1.42;margin:0 0 8px}.tx150{border:1px solid var(--line);border-radius:16px;padding:12px 14px;background:var(--bg);margin:10px 0}.tx150 p{margin:0!important;font-size:17px;line-height:1.42;color:var(--tx);-webkit-user-select:text;user-select:text}.tx150 div{display:flex;gap:8px;margin-top:12px}.tx150 button,.tx150 a{flex:1;display:grid;place-items:center;min-height:46px;border-radius:12px;font-size:16px;font-weight:600;font-family:inherit;text-decoration:none;border:1px solid var(--line);background:var(--card);color:var(--tx)}.tx150 a{background:#1E7A46;border-color:#1E7A46;color:#fff}</style>`);
render();
