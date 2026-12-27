'use strict';
// v182: la IA mira la fruta una por una. El teléfono mide el porte de las frambuesas, elige unas 140 al azar en toda la bandeja
// y arma hojas numeradas con cada una de cerca, sacadas de la foto original y con la luz pareja. La IA pone cada una en su montón, como el laboratorio.
// Las hojas quedan guardadas en el teléfono mientras la foto está pendiente, para repetir con la misma calidad.
const N182 = 144, L182 = 6, LET182 = { S: 'Sobre madurez', R: 'Rota o aplastada', I: 'Inmadura', C: 'Con cáliz', D: 'Drupéolos blancos', H: 'Moho o pudrición' };
const PROMPT182 = `Eres analista de recepción de frambuesa Heritage para congelado en una planta chilena. Trabajas como el laboratorio: tomas la fruta una por una y la pones en el montón que le toca.

La PRIMERA imagen es la lámina de ejemplos, con frutas ya clasificadas. No la cuentes. Las imágenes siguientes son hojas de muestra de UNA misma bandeja: cada hoja tiene cuadros numerados, 6 por fila. En cada cuadro clasifica UNA sola fruta: la que ocupa el centro del círculo blanco. Las de alrededor sirven solo para comparar. La luz ya fue emparejada, pero la fruta que estaba en la sombra se ve toda más azulada o morada: ahí compara la fruta con las vecinas de su mismo cuadro, nunca con las de otros cuadros.

Montones, con su letra:
B = buena para IQF. Entera y firme, con los granitos llenos. Va de rojo claro a rojo medio, y también rojo intenso si está firme y brillante. Son normales: el hoyo vacío del centro, los pelitos finos, el brillo de la luz, y la fruta chueca, doble o apretada por las vecinas mientras esté entera.
S = sobre madurez. Color vino o morado, claramente más oscura que las rojas de su mismo cuadro y opaca; o hundida, con granitos desinflados, o soltando jugo. Va aquí aunque esté entera. Es lo que más aparta la planta. Un rojo apenas más intenso que las vecinas, pero firme, es B.
R = rota. Partida, abierta, desarmada o aplastada, con la carne a la vista, o con más de un cuarto de los granitos reventados o faltando. Verse de lado, tapada o con el hoyo grande no es estar rota.
I = inmadura. Tiene una zona clara naranja, amarilla, verdosa o blanca de fruta verde. Rosada o roja clara pareja es B.
C = con cáliz. Trae pegadas hojitas verdes o el palito, o tiene el centro blanco lleno.
D = tres o más granitos blancos o beige por sol. El reflejo de la luz no cuenta.
H = hongo o pudrición. Pelusa gris o blanca que tapa granitos, o zona café podrida.
X = no se puede juzgar: en el centro hay bandeja, hoja o sombra negra, o la fruta está tapada en más de la mitad o borrosa.

Mira cada cuadro por separado y decide por lo que ves en esa fruta, no por cuántas llevas de cada montón. No perdones una S porque esté entera, ni inventes una S porque el cuadro venga de la sombra.

Responde solo JSON: {"es_frambuesa": true|false, "hojas": [una lista por cada hoja de muestra, en orden, con un texto por cuadro: el número y la letra, por ejemplo ["1B","2S","3B"]], "consejo": una frase corta y concreta para el productor, en español de Chile}`;

// Desenfoque parejo: tres pasadas de promedio, casi igual a uno gaussiano y rápido en el teléfono
function suave182(A, W, H, s) {
  const r = Math.max(1, Math.round((Math.sqrt(4 * s * s + 1) - 1) / 2)); let a = Float32Array.from(A), b = new Float32Array(A.length);
  const pasa = (o, d, n, m, pn, pm) => { for (let j = 0; j < m; j++) { const k = j * pm; let t = 0; for (let q = -r; q <= r; q++) t += o[k + Math.min(n - 1, Math.max(0, q)) * pn]; for (let q = 0; q < n; q++) { d[k + q * pn] = t / (2 * r + 1); t += o[k + Math.min(n - 1, q + r + 1) * pn] - o[k + Math.max(0, q - r) * pn]; } } };
  for (let v = 0; v < 3; v++) { pasa(a, b, W, H, 1, W); pasa(b, a, H, W, W, 1); } return a;
}
// Porte de una frambuesa en la foto: cuánto hay que correrla para que deje de parecerse a sí misma
function porte182(G, V, W, H) {
  const m = Math.max(W, H), n = suave182(G, W, H, m / 38), G1 = suave182(G, W, H, m / 900), f = new Float32Array(G.length); for (let k = 0; k < f.length; k++) f[k] = V[k] ? Math.max(-.6, Math.min(.6, G1[k] / (n[k] + 8) - 1)) : 0;
  const R = Math.round(m / 12), p = []; for (let r = 0; r < R; r++) { let a = 0, na = 0, b = 0, nb = 0; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const k = y * W + x; if (!V[k]) continue; if (x + r < W && V[k + r]) { a += f[k] * f[k + r]; na++; } if (y + r < H && V[k + r * W]) { b += f[k] * f[k + r * W]; nb++; } } p.push(a / Math.max(1, na) + b / Math.max(1, nb)); }
  const P = p.map(v => v / p[0]), q = (1 + Math.min(...P)) / 2, i = P.findIndex(v => v < q); return i > 0 ? 4.9 * (i - 1 + (P[i - 1] - q) / (P[i - 1] - P[i])) : 0;
}
function azar182(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// Elige las frutas y arma las hojas. Devuelve null si no hay cómo mirarlas una por una
function hojas182(i, m) {
  if (!m) return null; const iw = i.naturalWidth || i.width, ih = i.naturalHeight || i.height, e = Math.min(1, 1400 / Math.max(iw, ih)), W = Math.round(iw * e), H = Math.round(ih * e), c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, W, H); const p = g.getImageData(0, 0, W, H).data; c.width = c.height = 0;
  const G = new Float32Array(W * H), X = new Float32Array(W * H), V = new Uint8Array(W * H), M = caja176(m.M, m.W, m.H, 2, false); let area = 0;
  for (let y = 0, k = 0; y < H; y++) { const my = Math.min(m.H - 1, y / H * m.H | 0) * m.W; for (let x = 0; x < W; x++, k++) { const a = p[k * 4], b = p[k * 4 + 1], d = p[k * 4 + 2]; G[k] = .3 * a + .59 * b + .11 * d; V[k] = M[my + Math.min(m.W - 1, x / W * m.W | 0)]; if (V[k]) { area++; X[k] = Math.max(a, b, d); } } }
  const D = porte182(G, V, W, H); if (!D || D < 14 || area / (D * D) < 60) return null;
  // Puntos repartidos parejo por la fruta, cada uno corrido hasta el centro de la frambuesa más cercana
  const f1 = suave182(G, W, H, D * .26), f2 = suave182(G, W, H, D * .9), f = f1.map((v, k) => v / (f2[k] + 8)), rnd = azar182(area), paso = Math.sqrt(area / N182 / 1.35), r = Math.max(1, Math.round(D * .12)); let P = [];
  for (let y0 = rnd() * paso; y0 < H; y0 += paso) for (let x0 = rnd() * paso; x0 < W; x0 += paso) {
    let x = Math.max(0, Math.min(W - 1, Math.round(x0 + (rnd() - .5) * paso * .5))), y = Math.max(0, Math.min(H - 1, Math.round(y0 + (rnd() - .5) * paso * .5))); if (!V[y * W + x]) continue;
    for (let v = 0; v < 12; v++) { let bx = x, by = y, bv = -1; for (let q = Math.max(0, y - r); q <= Math.min(H - 1, y + r); q++) for (let z = Math.max(0, x - r); z <= Math.min(W - 1, x + r); z++) if (V[q * W + z] && f[q * W + z] > bv) { bv = f[q * W + z]; bx = z; by = q; } if (bx === x && by === y) break; x = bx; y = by; }
    if (Math.min(x, y, W - 1 - x, H - 1 - y) > D * .45 && P.every(([a, b]) => (x - a) ** 2 + (y - b) ** 2 > (D * .4) ** 2)) P.push([x, y]);
  }
  for (let k = P.length - 1; k > 0; k--) { const j = rnd() * (k + 1) | 0;[P[k], P[j]] = [P[j], P[k]]; } P = P.slice(0, N182); if (P.length < 60) return null;
  // Luz pareja entre sol y sombra: todas llegan al mismo nivel, sin tocar la diferencia con las vecinas
  const mu = suave182(V, W, H, D * 1.1), mx = suave182(X, W, H, D * 1.1), K = (x, y) => { const k = Math.min(H - 1, Math.max(0, y | 0)) * W + Math.min(W - 1, Math.max(0, x | 0)); return Math.max(.75, Math.min(3.2, 165 / Math.max(12, mx[k] / (mu[k] + 1e-3)))); };
  const l = D * 2 / e >= 235 ? 236 : 200, w = D * 2, S = [];
  for (let s = 0; s < P.length; s += L182 * L182) {
    const h = document.createElement('canvas'), q = h.getContext('2d', { willReadFrequently: true }), T = P.slice(s, s + L182 * L182); h.width = L182 * l; h.height = Math.ceil(T.length / L182) * l; q.fillStyle = '#fff'; q.fillRect(0, 0, h.width, h.height); q.imageSmoothingQuality = 'high';
    T.forEach(([x, y], n) => {
      const a = n % L182 * l + 3, b = (n / L182 | 0) * l + 3, t = l - 6; q.fillStyle = '#808080'; q.fillRect(a, b, t, t); const sx = x - w / 2, sy = y - w / 2, x0 = Math.max(0, sx), y0 = Math.max(0, sy), x1 = Math.min(W, sx + w), y1 = Math.min(H, sy + w);
      q.drawImage(i, x0 / e, y0 / e, (x1 - x0) / e, (y1 - y0) / e, a + (x0 - sx) / w * t, b + (y0 - sy) / w * t, (x1 - x0) / w * t, (y1 - y0) / w * t);
      const I = q.getImageData(a, b, t, t), z = I.data, B = 9, F0 = []; for (let v = 0; v <= B; v++) for (let u = 0; u <= B; u++) F0.push(K(sx + u / B * w, sy + v / B * w));
      for (let v = 0, k = 0; v < t; v++) { const fy = v / t * B, iy = fy | 0, ry = fy - iy; for (let u = 0; u < t; u++, k += 4) { const fx = u / t * B, ix = fx | 0, rx = fx - ix, o = iy * (B + 1) + ix, gn = (F0[o] * (1 - rx) + F0[o + 1] * rx) * (1 - ry) + (F0[o + B + 1] * (1 - rx) + F0[o + B + 2] * rx) * ry; z[k] *= gn; z[k + 1] *= gn; z[k + 2] *= gn; } } q.putImageData(I, a, b);
      q.strokeStyle = '#fff'; q.lineWidth = 1.2; q.beginPath(); q.arc(a + t / 2, b + t / 2, t * .28, 0, 7); q.stroke(); q.fillStyle = '#fff'; q.fillRect(a, b, 40, 24); q.fillStyle = '#000'; q.font = 'bold 18px monospace'; q.textBaseline = 'middle'; q.fillText(String(n + 1), a + 5, b + 13);
    });
    S.push(h.toDataURL('image/jpeg', .88)); h.width = h.height = 0;
  }
  return { v: 182, S, P: P.map(([x, y]) => [Math.round(x / W * 1000), Math.round(y / H * 1000)]), dx: D / W * 1000, dy: D / H * 1000, D: Math.round(D / e) };
}
// Suma los montones
function suma182(j, h) {
  if (j.es_frambuesa === false) return { es_frambuesa: false }; const n = {}, marcas = []; let t = 0, x = 0;
  h.S.forEach((_, s) => { const L = (j.hojas || [])[s], T = Math.min(L182 * L182, h.P.length - s * L182 * L182), Y = {}; if (!Array.isArray(L)) throw new Error('lenta'); L.forEach((q, k) => { const a = String(q).match(/^\D*(\d+)?\W*([BSRICDHX])/i); if (a) Y[a[1] ? Number(a[1]) : k + 1] = a[2].toUpperCase(); }); for (let k = 1; k <= T; k++) { const d = Y[k]; if (!d) continue; if (d === 'X') { x++; continue; } t++; n[d] = (n[d] || 0) + 1; if (d !== 'B') { const [a, b] = h.P[s * L182 * L182 + k - 1]; marcas.push({ t: d === 'H' ? 'descarte' : 'block', d: LET182[d], b: [b - h.dy / 2, a - h.dx / 2, b + h.dy / 2, a + h.dx / 2].map(Math.round) }); } } });
  if (t + x < h.P.length * .8) throw new Error('lenta'); if (t < h.P.length * .35) return { es_frambuesa: false };
  const de = Math.round((n.H || 0) / t * 100), b = Math.round((n.B || 0) / t * 100), bl = Math.max(0, 100 - b - de), pb = Math.max(.05, Math.min(.95, b / 100));
  return { es_frambuesa: true, v: 131, uno: 1, frutas_aprox: t, buena_pct: b, block_pct: bl, descarte_pct: de, an: Math.max(7, Math.round(Math.sqrt(pb * (1 - pb) / t) * 196)), faltan: 0, defectos: Object.entries(n).filter(([k]) => LET182[k]).map(([k, q]) => ({ nombre: LET182[k], pct: Math.round(q / t * 100) })).filter(d => d.pct > 0), marcas };
}
async function mira182(h) {
  const t = await Promise.race([ia131([{ text: PROMPT182 }, ...h.S.map(d => ({ inline_data: { mime_type: 'image/jpeg', data: d.split(',')[1] } }))]), new Promise((_, no) => setTimeout(() => no(new Error('lenta')), 170000))]), j = JSON.parse(String(t).replace(/^```json\s*|```$/g, '') || '{}');
  return { r: suma182(j, h), c: j.consejo || '', rap: j.rap };
}

// Las hojas de una foto pendiente quedan solo en este teléfono y se borran cuando ya sirvieron
const lista182 = () => { try { return JSON.parse(localStorage.getItem('fr-hojas') || '{}'); } catch { return {}; } }, llave182 = id => 'hojas-' + id;
async function guardaHojas182(id, h) { try { await fotoGuardar(llave182(id), JSON.stringify(h)); localStorage.setItem('fr-hojas', JSON.stringify({ ...lista182(), [id]: HOY() })); } catch (e) { console.error('v182', e); } }
async function leeHojas182(id) { if (!lista182()[id]) return null; try { const h = JSON.parse(await fotoLeer(llave182(id)) || 'null'); return h && h.v === 182 ? h : null; } catch { return null; } }
function borraHojas182(id) { const L = lista182(); if (!L[id]) return; delete L[id]; localStorage.setItem('fr-hojas', JSON.stringify(L)); fotoBorrar(llave182(id)).catch(() => {}); }
setTimeout(() => Object.entries(lista182()).forEach(([id, f]) => { if (f < masDias(HOY(), -6)) borraHojas182(id); }), 9000);

// ---------- Cómo se ve ----------
document.head.insertAdjacentHTML('beforeend', `<style>
.cu182{display:flex;align-items:baseline;gap:8px;margin:12px 0 2px;font-size:16px}.cu182 b{font-size:28px;font-weight:800;font-variant-numeric:tabular-nums}
.ti182{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;padding:2px 0 10px}
.ti182 i{aspect-ratio:1;border-radius:10px;background-color:var(--card2);background-repeat:no-repeat}
</style>`);
const URL182 = {};
function pinta182(root) {
  root.querySelectorAll('.ti182[data-f]').forEach(async d => {
    const f = d.dataset.f; d.removeAttribute('data-f'); try { URL182[f] ||= fotoLeer(f).then(async v => v ? URL.createObjectURL(await (await fetch(v)).blob()) : ''); const u = await URL182[f]; if (!u) return d.remove(); d.querySelectorAll('i').forEach(i => { i.style.backgroundImage = `url(${u})`; }); } catch { d.remove(); }
  });
}
// Debajo de cada defecto se ven las frutas que la IA apartó
function tira182(r, d) {
  const M = (r.marcas || []).filter(m => m.d === d).slice(0, 5); if (!M.length || !r.fotoId) return '';
  return `<div class="ti182" data-f="${esc(r.fotoId)}" role="img" aria-label="${esc(d)}: ejemplos de lo que apartó">${M.map(({ b: [y1, x1, y2, x2] }) => { const w = (x2 - x1) * 1.35, h = (y2 - y1) * 1.35, x = Math.max(0, Math.min(1000 - w, (x1 + x2 - w) / 2)), y = Math.max(0, Math.min(1000 - h, (y1 + y2 - h) / 2)); return `<i style="background-size:${(1e5 / w).toFixed(1)}% ${(1e5 / h).toFixed(1)}%;background-position:${(x / (1000 - w) * 100).toFixed(2)}% ${(y / (1000 - h) * 100).toFixed(2)}%"></i>`; }).join('')}</div>`;
}
revHTML = (_r => function (r) {
  let h = _r.apply(this, arguments); if (!r || !r.uno || r.es_frambuesa === false) return h;
  h = h.replace('<div class="rv-mini m131">', `<div class="cu182"><b>${r.frutas_aprox}</b> frambuesas miradas una por una</div><div class="rv-mini m131">`);
  h = h.replace('sin marca: buena<', 'sin marca: buena o no elegida<');
  r.defectos.forEach(d => { const a = `<div class="an-f"><span>${esc(d.nombre)}</span><b>${pct(d.pct)}</b></div>`; h = h.replace(a, () => a + tira182(r, d.nombre)); }); return h;
})(revHTML);
new MutationObserver(L => { for (const m of L) for (const n of m.addedNodes) if (n.nodeType === 1 && (n.matches('.ti182') || n.querySelector('.ti182[data-f]'))) pinta182(n.parentNode || n); }).observe(document.body, { childList: true, subtree: true });

// El equipo sabe cómo se mira la fruta, para conversarlo con él
const TX182 = 'Cómo mira la app la foto de la fruta: tapa bandeja y piso, elige unas 140 frambuesas al azar, las ve de cerca una por una y las separa como el laboratorio de Vitafood: buena, sobre madura, rota, inmadura, con cáliz, granitos blancos, moho. Solo ve la fruta de arriba, por eso da un rango. Mejor foto: de cerca, con sombra pareja, la bandeja llenando la pantalla.';
const con182 = (_f, va) => function (k) { const r = _f.apply(this, arguments); return typeof r === 'string' && !esSec() && va(k) ? `${TX182}\n${r}` : r; };
todo107 = con182(todo107, k => !k || k === 'gabriel'); hechos134 = con182(hechos134, k => k === 'gabriel');   // en la llamada general no cabe
