'use strict';
// v131: revisión de la fruta con una sola foto, mejor mirada. La foto original se corta en 4 partes y la IA mira cada una de cerca.
// Se muestra un rango, se avisa si la foto salió oscura o movida, y se compara con el análisis de la planta cuando la carga tiene las dos cosas.
const PROMPT131 = `Eres analista de calidad de frambuesa para congelado IQF en Chile (como una planta tipo Vitafood).
Te paso 2 partes de una MISMA foto de frambuesa recién cosechada, vista de cerca. Revisa cada parte por separado y con cuidado, fruta por fruta. Mira SOLO lo que se ve y clasifica como lo haría la planta:
- buena (IQF): entera, firme, roja pareja, sin cáliz pegado, sin daño.
- block: sobre madura (oscura, hundida, brillante de jugo), rota o aplastada, inmadura (verde o rosada), con cáliz pegado, con drupéolos blancos, muy chica.
- descarte: podrida, con moho o pelusa, con insectos o larvas; también hojas, palos o basura.
No confundas la sombra, el brillo de la luz ni la fruta cortada por el borde de la foto con daño. Si no se alcanza a ver bien una fruta, no la cuentes.
Responde solo JSON: {"partes": [exactamente 2, en el mismo orden de las fotos: {"es_frambuesa": true|false, "frutas": cuántas frutas se alcanzan a ver bien, "block": cuántas de esas van a block, "descarte": cuántas de esas van a descarte (si son muchas, estima la cantidad),
"defectos": [{"nombre": uno de "Sobre madurez", "Rota o aplastada", "Inmadura", "Con cáliz", "Drupéolos blancos", "Moho o pudrición", "Insectos", "Hojas o basura", "n": cuántas frutas}] cada fruta mala cuenta una sola vez, en su defecto principal, así que la suma de n es igual a block + descarte,
"marcas": [{"t": "block"|"descarte", "d": nombre del defecto, "b": [ymin, xmin, ymax, xmax] en escala 0 a 1000 sobre ESA parte}] solo la fruta mala de la que estés seguro (máximo 15 por parte), con el cuadro ajustado a esa fruta}],
"consejo": una frase corta y concreta para el productor, en español de Chile}`;

const img131 = file => new Promise((ok, mal) => { const i = new Image(), u = URL.createObjectURL(file); i.onload = () => ok([i, u]); i.onerror = () => { URL.revokeObjectURL(u); mal(new Error('No se pudo abrir la foto')); }; i.src = u; });
function corte131(i, x, y, w, h, max, q) { const e = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * e); c.height = Math.round(h * e); c.getContext('2d').drawImage(i, x, y, w, h, 0, 0, c.width, c.height); const d = c.toDataURL('image/jpeg', q); c.width = c.height = 0; return d; }
// Luz y nitidez, medidas en el teléfono antes de gastar tiempo en la IA
function calidad131(i) {
  const W = 480, H = Math.max(1, Math.round(W * i.height / i.width)), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, W, H);
  const p = g.getImageData(0, 0, W, H).data, L = new Float32Array(W * H); let m = 0; for (let k = 0; k < L.length; k++) { L[k] = .3 * p[k * 4] + .59 * p[k * 4 + 1] + .11 * p[k * 4 + 2]; m += L[k]; } m /= L.length;
  let s = 0, s2 = 0, n = 0; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x, v = 4 * L[k] - L[k - 1] - L[k + 1] - L[k - W] - L[k + W]; s += v; s2 += v * v; n++; }
  return { luz: m, nit: (s2 / n - (s / n) ** 2) / Math.max(1, m) };   // la nitidez se compara con la luz: una foto oscura tiene menos contraste
}
const mala131 = q => q.luz < 32 ? 'oscura' : q.nit < NIT131 ? 'movida' : '';
const NIT131 = 2;

// Junta las partes: promedio según la fruta que se ve en cada una, y rango según cuánto cambian entre ellas
function junta131(P, faltan) {
  const V = P.map(p => { const f = Math.round(n56(p.frutas) || 0), de = Math.min(f, Math.max(0, Math.round(n56(p.descarte) || 0))), bl = Math.min(f - de, Math.max(0, Math.round(n56(p.block) || 0))); return { p, f, bl, de }; }).filter(x => x.p.es_frambuesa !== false && x.f > 0); if (!V.length) return { es_frambuesa: false };
  const sum = k => V.reduce((a, x) => a + x[k], 0), tot = sum('f'), bl = Math.round(sum('bl') / tot * 100), de = Math.round(sum('de') / tot * 100), b = Math.max(0, 100 - bl - de), D = {};
  const sd = Math.sqrt(V.reduce((a, x) => a + x.f * ((1 - (x.bl + x.de) / x.f) * 100 - b) ** 2, 0) / tot), an = Math.min(20, Math.max(5, sd) * (faltan ? 1.5 : 1));
  V.forEach(x => (x.p.defectos || []).forEach(d => { D[d.nombre] = (D[d.nombre] || 0) + Math.max(0, n56(d.n) || 0); }));
  const sD = Object.values(D).reduce((a, x) => a + x, 0) || 1;   // los defectos se ajustan para sumar lo mismo que block y descarte
  return { es_frambuesa: true, v: 131, frutas_aprox: tot, buena_pct: b, block_pct: bl, descarte_pct: de, an: Math.round(an), faltan: faltan || 0,
    defectos: Object.entries(D).map(([nombre, x]) => ({ nombre, pct: Math.round(x / sD * (bl + de)) })).filter(d => d.pct > 0), marcas: V.flatMap(({ p }) => (p.marcas || []).filter(m => Array.isArray(m.b) && m.b.length === 4).map(m => ({ t: m.t, d: m.d, b: [p.oy + m.b[0] / 2, p.ox + m.b[1] / 2, p.oy + m.b[2] / 2, p.ox + m.b[3] / 2].map(z => Math.round(Number(z))) }))) };
}
let ARCH131 = null;
// Llamada corta: el modelo piensa poco y, si uno no contesta, la nube pasa al siguiente
async function ia131(partes) {
  if (iaKey()) return llamarGemini(partes); let r; try { r = await fetch(IA_NUBE, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: IA_ANON, Authorization: 'Bearer ' + IA_ANON }, body: JSON.stringify({ partes, json: true, rapido: true }) }); } catch (e) { throw new Error('sin_senal'); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error === 'limite' ? 'limite' : 'ocupada'); return j.texto || '';
}
revisarFruta = async function (file, igual) {
  if (!file || !F) return; const yo = F, caja = () => F === yo ? $('#revRes') : null, t0 = Date.now(); let i, u;
  try { [i, u] = await img131(file); } catch (e) { return toast(e.message); }
  const mal = igual ? '' : mala131(calidad131(i));
  if (mal) {
    URL.revokeObjectURL(u); ARCH131 = file; const c = caja(); if (!c) return;
    c.innerHTML = `<div class="ma131"><b>La foto salió ${mal}</b><p>${mal === 'oscura' ? 'Busca más luz y saca otra.' : 'Afirma el teléfono, toca la fruta para enfocar y saca otra.'}</p><button type="button" onclick="revisarFruta(ARCH131,true)">Usar esta igual</button></div>`; try { sonar('error'); } catch { } return;
  }
  const tic = () => { const c = caja(); if (c) c.innerHTML = `<div class="rv-esp"><span class="rv-sp"></span><div><b>Mirando la fruta de cerca, ${Math.round((Date.now() - t0) / 1000)} s</b><small>Puedes seguir llenando la compra.</small></div></div>`; };
  tic(); const iv = setInterval(tic, 1000);
  try {
    const W = i.width, H = i.height, w = W / 2, h = H / 2, d = corte131(i, 0, 0, W, H, 1280, .75), Q = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => ({ ox: a * 500, oy: b * 500, d: corte131(i, a * w, b * h, w, h, 1400, .82) })); URL.revokeObjectURL(u);
    const k = 'f' + id(); await fotoGuardar(k, d); (yo.fotos ||= []).push({ id: k, tipo: 'Fruta', ts: new Date().toISOString() }); if (F === yo) repintarFotos();
    const mira = async par => { const t = await Promise.race([ia131([{ text: PROMPT131 }, ...par.map(q => ({ inline_data: { mime_type: 'image/jpeg', data: q.d.split(',')[1] } }))]), new Promise((_, no) => setTimeout(() => no(new Error('lenta')), 80000))]); const r = JSON.parse(String(t).replace(/^```json\s*|```$/g, '') || '{}'), L = (r.partes || []).slice(0, 2); if (L.length !== 2) throw new Error('lenta'); return { c: r.consejo || '', P: L.map((p, n) => ({ ...p, ox: par[n].ox, oy: par[n].oy })) }; };
    // La segunda mitad tiene hasta 15 segundos más que la primera: es mejor media foto a tiempo que quedarse esperando
    const T = [mira(Q.slice(0, 2)), mira(Q.slice(2))], corta = Promise.any(T).then(() => new Promise((_, no) => setTimeout(() => no(new Error('lenta')), 15000)), () => { throw new Error('lenta'); }); corta.catch(() => { });
    const R = await Promise.allSettled(T.map(t => Promise.race([t, corta]))), ok = R.filter(x => x.status === 'fulfilled').map(x => x.value); if (!ok.length) throw R[0].reason;
    const r = junta131(ok.flatMap(x => x.P), 4 - ok.length * 2), malo = x => Math.max(...x.P.map(p => ((n56(p.block) || 0) + (n56(p.descarte) || 0)) / Math.max(1, n56(p.frutas) || 1))), peor = ok.slice().sort((a, b) => malo(b) - malo(a))[0];
    r.consejo = peor.c; r.fotoId = k; r.ts = new Date().toISOString(); if (igual) r.floja = 1; yo.revIA = r;
    try { sonar(r.es_frambuesa !== false && r.buena_pct >= 60 ? 'ok' : 'error'); } catch { } if (F !== yo) { if (S.compras.includes(yo)) guardar(); toast('La revisión de la fruta quedó lista'); }
  } catch (e) { toast(e.message === 'lenta' ? 'La IA se demoró mucho. La foto quedó guardada, prueba de nuevo en un rato.' : e instanceof SyntaxError ? 'La IA respondió mal. Prueba de nuevo.' : msgError(e)); } finally { clearInterval(iv); }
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
const aj131 = () => { const C = contra131(); return C.length >= 3 ? Math.round(C.reduce((s, c) => s + c.pl - c.ia, 0) / C.length) : 0; };
const _rh131 = revHTML; revHTML = function (r) {
  if (!r || r.v !== 131) return _rh131.apply(this, arguments); if (r.es_frambuesa === false) return _rh131.apply(this, arguments);
  const aj = aj131(), b = Math.max(0, Math.min(100, r.buena_pct + aj)), lo = Math.max(0, b - r.an), hi = Math.min(100, b + r.an);
  return rvFoto(r) + `<div class="ra131 ${clsFruta(b)}"><small>Fruta buena</small><b>Entre ${lo} y ${hi}%</b><i><u style="left:${lo}%;width:${hi - lo}%"></u></i></div>
   <div class="rv-mini m131"><div><span>Block</span><b>${pct(r.block_pct)}</b></div><div><span>Descarte</span><b>${pct(r.descarte_pct)}</b></div></div>
   ${r.defectos.slice().sort((a, c) => c.pct - a.pct).map(d => `<div class="an-f"><span>${esc(d.nombre)}</span><b>${pct(d.pct)}</b></div>`).join('')}
   ${r.consejo ? `<div class="rv-con">Para el productor: ${esc(r.consejo)}</div>` : ''}
   <div class="rv-pie">${r.faltan ? 'Alcanzó a mirar solo la mitad de la foto. ' : ''}${r.floja ? 'La foto no estaba buena. ' : ''}${aj ? 'Corregido con los análisis de la planta. ' : contra131().length ? '' : 'Todavía no se ha comparado con la planta. '}Solo ve la fruta de arriba.</div>`;
};
const _pr131 = pintarRev; pintarRev = function () { const r = _pr131.apply(this, arguments), p = $('#revRes>p.sub'); if (p && F && !F.revIA) p.textContent = 'Da vuelta un poco de fruta en la bandeja y saca una foto desde arriba, de cerca y con luz.'; return r; };
// La planta también entrega análisis de otras frutas: no cuentan para la frambuesa
const _cv131 = comoVaHTML; comoVaHTML = function () { const T = S.analisis; try { S.analisis = T.filter(esFram131); return _cv131.apply(this, arguments); } finally { S.analisis = T; } };
const _ha131 = hojaAnalisis; hojaAnalisis = function () {
  const r = _ha131.apply(this, arguments), C = contra131(), hay = S.compras.some(c => c.revIA), otra = S.analisis.filter(a => !esFram131(a)).length; if (!hay && !otra) return r;
  const h = `<div class="card c57 cp131"><div class="c57-t">¿Le acierta la IA?</div>${C.length ? C.map(c => `<div><small>${fec(c.f)}</small><span>IA <b>${c.ia}%</b></span><span>Planta <b>${pct(c.pl)}</b></span></div>`).join('') + `<p class="sub">${C.length < 3 ? `Con ${3 - C.length} más la app corrige sola la diferencia.` : 'La app ya corrige la diferencia.'}</p>` : '<p class="sub">Todavía no hay una carga con las dos cosas. Sube el análisis de la planta de una carga con foto de la fruta.</p>'}${otra ? `<p class="sub">${otra === 1 ? 'Hay 1 análisis que es' : `Hay ${otra} análisis que son`} de otra fruta y no se cuenta aquí.</p>` : ''}</div>`;
  const L = document.querySelectorAll('#sheetIn .c57'), t = L[L.length - 1] || document.querySelector('#sheetIn .row55'); if (t) t.insertAdjacentHTML('afterend', h); return r;
};
document.head.insertAdjacentHTML('beforeend', `<style>
.ra131{margin:12px 0 10px}.ra131 small{display:block;font-size:14px;color:var(--tx2)}.ra131 b{display:block;font-size:30px;line-height:1.15;letter-spacing:-.02em}.ra131 i{display:block;position:relative;height:10px;margin-top:8px;border-radius:5px;background:color-mix(in srgb,var(--tx) 12%,transparent)}.ra131 u{position:absolute;top:0;bottom:0;border-radius:5px;background:currentColor}
.rv-mini.m131{margin:0 0 8px;gap:24px}.rv-mini.m131 div{text-align:left}
.ma131{margin:10px 0;padding:14px;border-radius:16px;background:color-mix(in srgb,#c27c0e 18%,transparent)}.ma131 b{font-size:18px}.ma131 p{margin:4px 0 10px;font-size:15px}.ma131 button{min-height:44px;padding:0;border:0;background:none;color:var(--tx);font:inherit;font-size:15px;text-decoration:underline;cursor:pointer}
.cp131>div:not(.c57-t){display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)}.cp131 p{margin:8px 0 0}
</style>`);
render();
