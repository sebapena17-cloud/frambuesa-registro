'use strict';
// v131: revisión de la fruta con una sola foto, mejor mirada. La foto original se corta en 4 partes y la IA mira cada una de cerca.
// Se muestra un rango, se avisa si la foto salió oscura o movida, y se compara con el análisis de la planta cuando la carga tiene las dos cosas.
// Pauta: la hoja de análisis de Vitafood (sus mismos defectos) y las definiciones visuales del USDA para frambuesa de proceso
const PROMPT131 = `Eres analista de recepción de frambuesa para congelado en una planta chilena. La PRIMERA imagen es la lámina de ejemplos: frutas ya clasificadas, para que compares. No la cuentes. Las 4 imágenes siguientes son las partes de una MISMA bandeja recién cosechada. Todo lo que no es fruta está tapado con gris parejo: no lo mires, no lo cuentes y no lo tomes como basura. Una raya azul o verde es la bandeja y tampoco cuenta. Recorre cada parte por separado, de arriba a abajo, fruta por fruta, y clasifica SOLO por lo que se ve. Trabaja como el laboratorio de la planta, que saca cerca de 1 kilo, separa la fruta una por una en montones, un montón por defecto, y pesa cada montón.

BUENA (IQF): entera, bien formada, con los granitos llenos y brillantes. El rojo puede ser claro o medio. El hoyo del centro, vacío y limpio, es NORMAL: no es cáliz ni daño. Los pelitos finos son normales: no son moho.

BLOCK, por su defecto principal:
- "Sobre madurez": claramente más oscura que las vecinas con la misma luz, color vino, morado o azulado, casi siempre opaca; o hundida, desinflada o soltando jugo. Es el defecto que más castiga la planta y el que más se pasa por alto: cuéntala aunque esté entera.
- "Rota o aplastada": partida, desarmada, o con más de un cuarto de los granitos reventados.
- "Inmadura": con una zona clara naranja, rosada pálida, amarilla o verdosa. Roja clara pareja es buena.
- "Con cáliz": se ven hojitas verdes o el palito pegado, o el centro blanco lleno.
- "Drupéolos blancos": granitos blancos o beige sin color, por sol. El reflejo de la luz no cuenta.
- "Muy chica": menos de la mitad del tamaño de las demás, o deforme con pocos granitos.

DESCARTE:
- "Moho o pudrición": pelusa gris o blanca que tapa los granitos, o zona café podrida.
- "Insectos": insecto, larva o huevos a la vista.
- "Hojas o basura": hojas, palos, tierra u otra cosa que no es fruta.

CUIDADO CON LA LUZ: puede haber mitad sol y mitad sombra. En la sombra toda la fruta se ve más oscura y al sol más clara o quemada: compara cada fruta solo con las vecinas que tienen la misma luz. Si no alcanzas a distinguir una fruta, no la cuentes. No inventes defectos y tampoco los perdones.

Cómo contar: divide cada parte en una cuadrícula de 3 por 3 y mira cada zona por separado. En cada zona cuenta las frutas que se ven bien y después cuántas de esas tienen cada defecto. Cada fruta va en un solo defecto.

Responde solo JSON: {"partes": [exactamente 4, una por cada parte de la bandeja y en su orden, sin la lámina: {"es_frambuesa": true|false, "zonas": [9 listas, de izquierda a derecha y de arriba a abajo, cada una con 10 números en este orden: frutas que se ven, Sobre madurez, Rota o aplastada, Inmadura, Con cáliz, Drupéolos blancos, Muy chica, Moho o pudrición, Insectos, Hojas o basura], "marcas": [{"d": nombre del defecto, "b": [ymin, xmin, ymax, xmax] en escala 0 a 1000 sobre ESA parte}] las frutas malas más claras, máximo 12 por parte, con el cuadro ajustado a esa fruta}], "consejo": una frase corta y concreta para el productor, en español de Chile}`;
const DESC131 = ['Moho o pudrición', 'Insectos', 'Hojas o basura'], VALE131 = ['Sobre madurez', 'Rota o aplastada', 'Inmadura', 'Con cáliz', 'Drupéolos blancos', 'Muy chica', ...DESC131];
// Suma las 9 zonas de una parte
const suma131 = p => { const Z = (p.zonas || []).filter(z => Array.isArray(z) && z.length === 10 && z.every(n => Number(n) >= 0)), t = k => Z.reduce((a, z) => a + Number(z[k]), 0); if (Z.length < 6 && p.es_frambuesa !== false) throw new Error('lenta'); return { ...p, zonas: undefined, frutas: t(0), defectos: VALE131.map((nombre, k) => ({ nombre, n: t(k + 1) })).filter(d => d.n) }; };

const img131 = file => new Promise((ok, mal) => { const i = new Image(), u = URL.createObjectURL(file); i.onload = () => ok([i, u]); i.onerror = () => { URL.revokeObjectURL(u); mal(new Error('No se pudo abrir la foto')); }; i.src = u; });
function corte131(i, x, y, w, h, max, q, m) { const e = Math.min(max / Math.max(w, h), 2), c = document.createElement('canvas'); c.width = Math.round(w * e); c.height = Math.round(h * e); c.getContext('2d').drawImage(i, x, y, w, h, 0, 0, c.width, c.height); if (m) { const k = m.W / i.width; c.getContext('2d').drawImage(m.velo ||= velo176(m, 128, 255), x * k, y * k, w * k, h * k, 0, 0, c.width, c.height); } const d = c.toDataURL('image/jpeg', q); c.width = c.height = 0; return d; }
// Luz y nitidez, medidas en el teléfono antes de gastar tiempo en la IA
function calidad131(i) {
  const W = 480, H = Math.max(1, Math.round(W * i.height / i.width)), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, W, H);
  const p = g.getImageData(0, 0, W, H).data, L = new Float32Array(W * H); let m = 0; for (let k = 0; k < L.length; k++) { L[k] = .3 * p[k * 4] + .59 * p[k * 4 + 1] + .11 * p[k * 4 + 2]; m += L[k]; } m /= L.length;
  let s = 0, s2 = 0, n = 0; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x, v = 4 * L[k] - L[k - 1] - L[k + 1] - L[k - W] - L[k + W]; s += v; s2 += v * v; n++; }
  return { luz: m, nit: (s2 / n - (s / n) ** 2) / Math.max(1, m) };   // la nitidez se compara con la luz: una foto oscura tiene menos contraste
}
const mala131 = q => q.luz < 32 ? 'oscura' : q.nit < NIT131 ? 'movida' : '';
const NIT131 = 2;
// Busca dónde está la fruta (la mancha roja más grande) para no gastar la mirada en el piso, y mira si le pega sol a la mitad
function fruta131(i) {
  const N = 48, E = N * 6 / Math.max(i.width, i.height), gw = Math.max(4, Math.round(i.width * E / 6)), gh = Math.max(4, Math.round(i.height * E / 6)), W = gw * 6, H = gh * 6, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, W, H);
  const p = g.getImageData(0, 0, W, H).data, R = new Float32Array(gw * gh), L = new Float32Array(gw * gh);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 4, a = p[k], b = p[k + 1], d = p[k + 2], n = (y / 6 | 0) * gw + (x / 6 | 0); L[n] += a / 36; if (a > 35 && a > b * 1.6 && a > d * 1.1) R[n] += 1 / 36; }
  const V = new Uint8Array(gw * gh); let M = [];
  for (let n = 0; n < V.length; n++) { if (V[n] || R[n] < .5) continue; const q = [n], C = []; V[n] = 1; while (q.length) { const m = q.pop(), x = m % gw, y = m / gw | 0; C.push(m); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy, k = Y * gw + X; if (X >= 0 && Y >= 0 && X < gw && Y < gh && !V[k] && R[k] >= .5) { V[k] = 1; q.push(k); } } } if (C.length > M.length) M = C; }
  if (M.length < gw * gh * .03) return { x: 0, y: 0, w: i.width, h: i.height, todo: true };
  const xs = M.map(m => m % gw).sort((a, b) => a - b), ys = M.map(m => m / gw | 0).sort((a, b) => a - b), e = M.length * .01 | 0, x0 = Math.max(0, xs[e] - 1), x1 = Math.min(gw, xs[xs.length - 1 - e] + 2), y0 = Math.max(0, ys[e] - 1), y1 = Math.min(gh, ys[ys.length - 1 - e] + 2);
  const l = M.map(m => L[m]).sort((a, b) => a - b), q = f => l[Math.min(l.length - 1, l.length * f | 0)];
  return { x: x0 / gw * i.width, y: y0 / gh * i.height, w: (x1 - x0) / gw * i.width, h: (y1 - y0) / gh * i.height, sombra: q(.8) / Math.max(1, q(.2)) > 1.8 };
}

// Junta las partes: promedio según la fruta que se ve en cada una, y rango según cuánto cambian entre ellas
function junta131(P, faltan) {
  const V = P.map(p => { const f = Math.round(n56(p.frutas) || 0), D = (p.defectos || []).filter(d => VALE131.includes(d.nombre) && n56(d.n) > 0), su = q => D.filter(d => DESC131.includes(d.nombre) === q).reduce((a, d) => a + n56(d.n), 0), de = Math.min(f, su(true)), bl = Math.min(f - de, su(false)); return { p: { ...p, defectos: D }, f, bl, de }; }).filter(x => x.p.es_frambuesa !== false && x.f > 0); if (!V.length) return { es_frambuesa: false };
  // Las partes cubren lo mismo de bandeja: pesan igual aunque la IA haya contado distinto en cada una
  if (V.every(x => x.f >= 30)) { const m = V.reduce((a, x) => a + x.f, 0) / V.length; V.forEach(x => { const k = m / x.f; x.f *= k; x.bl *= k; x.de *= k; x.p.defectos = x.p.defectos.map(d => ({ ...d, n: n56(d.n) * k })); }); }
  const sum = k => V.reduce((a, x) => a + x[k], 0), tot = sum('f'), bl = Math.round(sum('bl') / tot * 100), de = Math.round(sum('de') / tot * 100), b = Math.max(0, 100 - bl - de), D = {};
  const sd = Math.sqrt(V.reduce((a, x) => a + x.f * ((1 - (x.bl + x.de) / x.f) * 100 - b) ** 2, 0) / tot), an = Math.min(20, Math.max(5, sd) * (faltan ? 1.5 : 1));
  V.forEach(x => (x.p.defectos || []).forEach(d => { D[d.nombre] = (D[d.nombre] || 0) + Math.max(0, n56(d.n) || 0); }));
  const sD = Object.values(D).reduce((a, x) => a + x, 0) || 1;   // los defectos se ajustan para sumar lo mismo que block y descarte
  return { es_frambuesa: true, v: 131, frutas_aprox: Math.round(tot), buena_pct: b, block_pct: bl, descarte_pct: de, an: Math.round(an), faltan: faltan || 0,
    defectos: Object.entries(D).map(([nombre, x]) => ({ nombre, pct: Math.round(x / sD * (bl + de)) })).filter(d => d.pct > 0), marcas: V.flatMap(({ p }) => (p.marcas || []).filter(m => VALE131.includes(m.d) && Array.isArray(m.b) && m.b.length === 4).map(m => ({ t: DESC131.includes(m.d) ? 'descarte' : 'block', d: m.d, b: [p.oy + m.b[0] * p.sy, p.ox + m.b[1] * p.sx, p.oy + m.b[2] * p.sy, p.ox + m.b[3] * p.sx].map(z => Math.round(Number(z))) }))) };
}
let ARCH131 = null;
// Llamada corta: el modelo piensa poco y, si uno no contesta, la nube pasa al siguiente
// Cada modelo bueno tiene 20 fotos gratis al día y se renuevan a la medianoche de California. Si se acaban todos, da un primer vistazo el de reserva,
// que no es exacto: queda marcado, con rango ancho, y la foto se repite sola con uno bueno.
const BUENOS131 = ['gemini-3.6-flash', 'gemini-3.8-flash', 'gemini-3.7-flash'], dia131 = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
const topes131 = () => { try { return JSON.parse(localStorage.getItem('fr-ia-tope') || '{}'); } catch { return {}; } }, libres131 = () => { const T = topes131(), d = dia131(); return BUENOS131.filter(m => T[m] !== d); };
let SOLOBUENOS131 = false;
async function ia131(partes) {
  if (iaKey()) return llamarGemini(partes); let u = new Error('limite'); const solo = SOLOBUENOS131, prueba = async m => { try { return await pide131(partes, m); } catch (e) { u = e; if (e.message === 'sin_senal') throw e; if (e.message === 'limite' && e.dia) localStorage.setItem('fr-ia-tope', JSON.stringify({ ...topes131(), [m]: dia131() })); } };
  for (const m of libres131()) { const t = await prueba(m); if (t) return t; }
  const q = libres131(); if (q.length) { await new Promise(r => setTimeout(r, 12000)); const t = await prueba(q[0]); if (t) return t; }
  if (!solo) for (const seg of [0, 6]) { if (seg) await new Promise(r => setTimeout(r, seg * 1000)); const t = await prueba('gemini-helium'); if (t) return t.replace(/^[^{]*\{/, '{"rap":1,').replace(/\}\s*\]\s*$/, '}'); }
  throw u;
}
async function pide131(partes, modelo) {
  let r; try { r = await fetch(IA_NUBE, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: IA_ANON, Authorization: 'Bearer ' + IA_ANON }, body: JSON.stringify({ partes, json: true, fino: true, lamina: true, modelo, nivel: 'low' }) }); } catch (e) { throw new Error('sin_senal'); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error === 'limite' ? 'limite' : 'ocupada'), { dia: /PerDay/.test((j.log || []).join(' ')) }); return j.texto || '';
}
revisarFruta = async function (file, igual) {
  if (!file || !F) return; const yo = F, caja = () => F === yo ? $('#revRes') : null, t0 = Date.now(); let i, u;
  try { [i, u] = await img131(file); } catch (e) { return toast(e.message); }
  const Z = fruta131(i), m = mascara176(i); if (m) { Object.assign(Z, { x: m.x, y: m.y, w: m.w, h: m.h }); delete Z.todo; }
  const pid = igual && (CALLA172 || yo.repite) && yo.revPend ? yo.revPend.id : ''; let hj = pid ? await leeHojas182(pid) : null; const ya = !!hj;
  if (!hj) { const c = caja(); if (c) { c.innerHTML = '<div class="rv-esp"><span class="rv-sp"></span><div><b>Buscando cada frambuesa</b><small>Puedes seguir llenando la compra.</small></div></div>'; await new Promise(r => setTimeout(r, 40)); } try { hj = hojas182(i, m); } catch (e) { console.error('v182', e); } }
  const mal = igual ? '' : Math.max(Z.w, Z.h) < 700 || hj && hj.D < 24 ? 'muy lejos' : mala131(calidad131(i));
  if (mal) {
    URL.revokeObjectURL(u); ARCH131 = file; const c = caja(); if (!c) return;
    c.innerHTML = `<div class="ma131"><b>La foto salió ${mal}</b><p>${mal === 'muy lejos' ? 'Acércate hasta que la bandeja llene la foto, o elige la foto original en vez de una captura.' : mal === 'oscura' ? 'Busca más luz y saca otra.' : 'Afirma el teléfono, toca la fruta para enfocar y saca otra.'}</p><button type="button" onclick="revisarFruta(ARCH131,true)">Usar esta igual</button></div>`; try { sonar('error'); } catch { } return;
  }
  const tic = () => { const c = caja(); if (c) c.innerHTML = `<div class="rv-esp"><span class="rv-sp"></span><div><b>Mirando la fruta de cerca, ${Math.round((Date.now() - t0) / 1000)} s</b><small>${yo.nube183 ? 'Ya se mandó. Puedes guardar, cerrar la app o apagar el teléfono.' : typeof puede183 === 'function' && puede183() ? 'Mandándola. Puedes seguir, pero deja la app abierta un momento.' : 'Puedes seguir llenando la compra.'}</small></div></div>`; };
  tic(); const iv = setInterval(tic, 1000);
  try {
    const W = i.width, H = i.height, w = Z.w / 2, h = Z.h / 2, d = corte131(i, 0, 0, W, H, Math.min(1600, Math.max(W, H)), .75), Q = [[0, 0], [1, 0], [0, 1], [1, 1]].slice(0, hj ? 0 : 4).map(([a, b]) => { const x = Z.x + a * w, y = Z.y + b * h; return { ox: x / W * 1000, oy: y / H * 1000, sx: w / W, sy: h / H, d: corte131(i, x, y, w, h, 1400, .85, m) }; }); URL.revokeObjectURL(u);
    const k = 'f' + id(); await fotoGuardar(k, d); if (hj && !ya) await guardaHojas182(k, hj); (yo.fotos ||= []).push({ id: k, tipo: 'Fruta', ts: new Date().toISOString() }); yo.revPend = { id: k, ...(igual ? { mala: 1 } : {}) }; if (yo.kz183) foto183(yo); if (S.compras.includes(yo)) guardar(); if (F === yo) { repintarFotos(); if (yo._nuevo) try { borrador108(); } catch { } }
    const mira = async par => { const t = await Promise.race([ia131([{ text: PROMPT131 }, ...par.map(q => ({ inline_data: { mime_type: 'image/jpeg', data: q.d.split(',')[1] } }))]), new Promise((_, no) => setTimeout(() => no(new Error('lenta')), 170000))]); const r = JSON.parse(String(t).replace(/^```json\s*|```$/g, '') || '{}'), L = (r.partes || []).slice(0, 4); if (L.length !== 4) throw new Error('lenta'); return { c: r.consejo || '', rap: r.rap, P: L.map((p, n) => ({ ...suma131(p), ox: par[n].ox, oy: par[n].oy, sx: par[n].sx, sy: par[n].sy })) }; };
    const x = hj ? await mira182(hj, pid || k, yo, { ...(m ? { solo: 1 } : {}), ...(igual ? { floja: 1 } : {}), ...(Z.sombra ? { sombra: 1 } : {}) }) : await mira(Q), r = hj ? x.r : junta131(x.P, 0); if (hj && !x.rap) borraHojas182(ya ? pid : k);
    r.consejo = x.c; r.fotoId = k; if (m) r.solo = 1; r.ts = new Date().toISOString(); if (igual) r.floja = 1; if (x.lit) { r.lit = 1; r.an = Math.max(10, r.an || 0); } if (x.rap) { r.rap = 1; r.an = 20; } if (Z.sombra) { r.sombra = 1; r.an = Math.max(9, r.an || 0); } yo.revIA = r;
    try { sonar(r.es_frambuesa !== false && r.buena_pct >= 60 ? 'ok' : 'error'); } catch { } if (F !== yo) { if (S.compras.includes(yo)) guardar(); }
  } catch (e) { toast(e.message === 'nube' ? 'La foto se sigue mirando en la nube.' + (T112.push ? ' Te aviso cuando esté.' : '') : e.message === 'lenta' ? 'La IA se demoró mucho. La foto quedó guardada y se revisa sola más rato.' : e instanceof SyntaxError ? 'La IA respondió mal. Prueba de nuevo.' : ['limite', 'ocupada'].includes(e.message) ? 'La IA está llena por ahora. La foto quedó guardada y se revisa sola más rato.' : msgError(e)); } finally { clearInterval(iv); }
  if (F === yo) pintarRev();
};

// ---------- Contra la planta ----------
const esFram131 = a => !/ar[aá]ndano|mora\b|frutilla/i.test(JSON.stringify([(a.doc || {}).campos || [], (a.doc || {}).filas || []]));
function contra131() {
  return S.analisis.filter(a => a.res && a.res.iqf != null && a.ventaId && esFram131(a)).map(a => {
    const v = S.ventas.find(x => x.id === a.ventaId); let kg = 0, con = 0, s = 0;
    Object.entries((v || {}).lotes || {}).forEach(([cid, k]) => { const c = S.compras.find(x => x.id === cid), n = num(k), r = c && c.revIA; if (!n) return; kg += n; if (r && r.es_frambuesa !== false && n56(r.buena_pct) != null) { con += n; s += n * n56(r.buena_pct); } });
    return con && con / kg >= .6 ? { f: v.fecha, ia: Math.round(s / con), pl: a.res.iqf } : null;
  }).filter(Boolean).sort((a, b) => a.f < b.f ? 1 : -1);
}
const aj131 = () => 0;   // la corrección ahora sale solo de la caja mezclada (v132)
const _rh131 = revHTML; revHTML = function (r) {
  if (!r || r.v !== 131) return _rh131.apply(this, arguments); if (r.es_frambuesa === false) return _rh131.apply(this, arguments);
  const aj = aj131(), b = Math.max(0, Math.min(100, r.buena_pct + aj)), lo = Math.max(0, b - r.an), hi = Math.min(100, b + r.an);
  return rvFoto(r) + `<div class="ra131 ${r.rap ? '' : clsFruta(b)}"><small>${r.rap ? 'Primer vistazo, todavía no es el análisis' : 'Fruta buena'}</small><b>Entre ${lo} y ${hi}%</b><i><u style="left:${lo}%;width:${hi - lo}%"></u></i></div>
   <div class="rv-mini m131"><div><span>Block</span><b>${pct(r.block_pct)}</b></div><div><span>Descarte</span><b>${pct(r.descarte_pct)}</b></div></div>
   ${r.defectos.slice().sort((a, c) => c.pct - a.pct).map(d => `<div class="an-f"><span>${esc(d.nombre)}</span><b>${pct(d.pct)}</b></div>`).join('')}
   ${r.consejo ? `<div class="rv-con">Para el productor: ${esc(r.consejo)}</div>` : ''}
   <div class="rv-pie">${r.rap ? 'Lo miró la IA de reserva, que se equivoca más. La buena repite la foto sola. ' : r.lit ? 'Lo miró la IA rápida. La más fina lo repasa sola y corrige el número si hace falta. ' : ''}${r.faltan ? 'Alcanzó a mirar solo la mitad de la foto. ' : ''}${r.floja ? 'La foto no estaba buena. ' : ''}${r.sombra ? 'Le pegaba sol a una parte: hazle sombra a toda la bandeja y sale más exacto. ' : ''}Solo ve la fruta de arriba.</div>`;
};
const _pr131 = pintarRev; pintarRev = function () { const r = _pr131.apply(this, arguments), p = $('#revRes>p.sub'); if (p && F && !F.revIA) p.textContent = 'Elige una caja sin mirar cuál, da vuelta un poco de fruta y hazle sombra. Acércate hasta que llene la foto.'; return r; };
// La planta también entrega análisis de otras frutas: no cuentan para la frambuesa
const _cv131 = comoVaHTML; comoVaHTML = function () { const T = S.analisis; try { S.analisis = T.filter(esFram131); return _cv131.apply(this, arguments); } finally { S.analisis = T; } };
const _ha131 = hojaAnalisis; hojaAnalisis = function () {
  const r = _ha131.apply(this, arguments), n = S.analisis.filter(a => !esFram131(a)).length; if (!n) return r;
  const L = document.querySelectorAll('#sheetIn .c57'), t = L[L.length - 1] || document.querySelector('#sheetIn .row55'); if (t) t.insertAdjacentHTML('afterend', `<p class="sub">${n === 1 ? 'Hay 1 análisis que es' : `Hay ${n} análisis que son`} de otra fruta y no se cuenta aquí.</p>`); return r;
};
document.head.insertAdjacentHTML('beforeend', `<style>
.ra131{margin:12px 0 10px}.ra131 small{display:block;font-size:14px;color:var(--tx2)}.ra131 b{display:block;font-size:30px;line-height:1.15;letter-spacing:-.02em}.ra131 i{display:block;position:relative;height:10px;margin-top:8px;border-radius:5px;background:color-mix(in srgb,var(--tx) 12%,transparent)}.ra131 u{position:absolute;top:0;bottom:0;border-radius:5px;background:currentColor}
.rv-mini.m131{margin:0 0 8px;gap:24px}.rv-mini.m131 div{text-align:left}
.ma131{margin:10px 0;padding:14px;border-radius:16px;background:color-mix(in srgb,#c27c0e 18%,transparent)}.ma131 b{font-size:18px}.ma131 p{margin:4px 0 10px;font-size:15px}.ma131 button{min-height:44px;padding:0;border:0;background:none;color:var(--tx);font:inherit;font-size:15px;text-decoration:underline;cursor:pointer}
.cp131>div:not(.c57-t){display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)}.cp131 p{margin:8px 0 0}
</style>`);
render();
