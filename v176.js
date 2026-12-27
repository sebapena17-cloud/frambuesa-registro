'use strict';
// v176: el análisis mira solo la fruta (sin bandeja, piso ni manos) y tiene su propia sección: foto antes, papel de la planta y comparación defecto por defecto.

// ---------- Solo la fruta ----------
// Marca en chico dónde hay fruta: lo rojo, más lo que queda rodeado de fruta (cáliz, moho, granitos blancos). La bandeja azul o verde queda afuera.
function caja176(M, W, H, r, llena) {   // agranda (llena) o achica la mancha en r puntos
  const S = new Int32Array((W + 1) * (H + 1)), R = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0, s = 0; x < W; x++) { s += M[y * W + x]; S[(y + 1) * (W + 1) + x + 1] = S[y * (W + 1) + x + 1] + s; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = Math.max(0, x - r), b = Math.min(W, x + r + 1), c = Math.max(0, y - r), d = Math.min(H, y + r + 1), n = S[d * (W + 1) + b] - S[c * (W + 1) + b] - S[d * (W + 1) + a] + S[c * (W + 1) + a]; R[y * W + x] = llena ? n > 0 : n === (b - a) * (d - c); }
  return R;
}
function grupos176(M, W, H) {   // manchas separadas, de la más grande a la más chica
  const V = new Uint8Array(W * H), G = [];
  for (let n = 0; n < V.length; n++) { if (V[n] || !M[n]) continue; const q = [n], C = []; V[n] = 1; while (q.length) { const m = q.pop(), x = m % W; C.push(m); for (const k of [x ? m - 1 : -1, x < W - 1 ? m + 1 : -1, m - W, m + W]) if (k >= 0 && k < V.length && !V[k] && M[k]) { V[k] = 1; q.push(k); } } G.push(C); }
  return G.sort((a, b) => b.length - a.length);
}
function mascara176(i) {
  const iw = i.naturalWidth || i.width, ih = i.naturalHeight || i.height, E = 380 / Math.max(iw, ih), W = Math.max(8, Math.round(iw * E)), H = Math.max(8, Math.round(ih * E)), c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, W, H); const p = g.getImageData(0, 0, W, H).data, R = new Uint8Array(W * H), B = new Uint8Array(W * H);
  for (let n = 0; n < R.length; n++) { const a = p[n * 4], b = p[n * 4 + 1], d = p[n * 4 + 2]; R[n] = a > 30 && a > b * 1.45 && a > d * 1.08 && a - b > 14 ? 1 : 0; B[n] = (d > 45 && d > a * 1.3 && d > b * 1.05) || (b > 45 && b > a * 1.35 && b > d * 1.1) ? 1 : 0; }
  // Se sacan los puntos sueltos y se juntan las frutas vecinas
  let M = caja176(caja176(R, W, H, 1, false), W, H, 1, true); const r = Math.max(3, Math.round(W * .014)); M = caja176(caja176(M, W, H, r, true), W, H, r, false);
  const G = grupos176(M, W, H); if (!G.length || G[0].length < W * H * .05) return null;
  M = new Uint8Array(W * H); G.filter(C => C.length > G[0].length * .12).forEach(C => C.forEach(n => { M[n] = 1; }));
  // Lo que queda encerrado es fruta, salvo que sea la bandeja
  const N = M.map(v => v ? 0 : 1); grupos176(N, W, H).forEach(C => { if (C.some(n => { const x = n % W; return !x || x === W - 1 || n < W || n >= W * (H - 1); })) return; if (C.filter(n => B[n]).length < C.length * .4) C.forEach(n => { M[n] = 1; }); });
  const T = caja176(caja176(B, W, H, 2, false), W, H, 2, true); for (let n = 0; n < M.length; n++) if (T[n]) M[n] = 0;
  let k = 0, x0 = W, x1 = 0, y0 = H, y1 = 0; for (let n = 0; n < M.length; n++) if (M[n]) { k++; const x = n % W, y = n / W | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { W, H, M, parte: k / M.length, x: x0 / W * iw, y: y0 / H * ih, w: (x1 - x0 + 1) / W * iw, h: (y1 - y0 + 1) / H * ih };
}
// Tapa todo lo que no es fruta con un color parejo
function velo176(m, rgb, op) {
  const c = document.createElement('canvas'); c.width = m.W; c.height = m.H; const g = c.getContext('2d'), I = g.createImageData(m.W, m.H);
  for (let n = 0; n < m.M.length; n++) { I.data[n * 4] = rgb; I.data[n * 4 + 1] = rgb; I.data[n * 4 + 2] = rgb; I.data[n * 4 + 3] = m.M[n] ? 0 : op; } g.putImageData(I, 0, 0); return c;
}
// En la foto que ves, lo que la IA no miró queda oscuro
function tapa176(i) { try { const m = mascara176(i), v = i.closest('.rv-ver'); if (!m || !v || v.querySelector('.ta176')) return; const t = new Image(); t.className = 'ta176 no-zoom'; t.alt = ''; t.src = velo176(m, 12, 205).toDataURL(); i.after(t); } catch (e) { console.error('v176', e); } }

// ---------- Sección Análisis de la planta ----------
const PAR176 = [['Sobre madurez', /sobre ?madur/i], ['Rota o aplastada', /rot[oa]s?\b|partid|molid|fisurad/i], ['Inmadura', /inmadur/i], ['Con cáliz', /c[aá]liz|ped[uú]nc/i], ['Drupéolos blancos', /drup/i], ['Muy chica', /di[aá]m|calibre|10 ?mm/i], ['Moho o pudrición', /hongo|pudric|botry|moho/i], ['Insectos', /insect|larva|huevo/i], ['Hojas o basura', /extra[ñn]a|veget|hojas/i]];
const NOM176 = { 'Rota o aplastada': 'Rota o molida', 'Inmadura': 'Inmadura', 'Muy chica': 'Menos de 10 mm' };
const papelK176 = k => { const v = ventaK132(k), L = S.analisis.filter(a => a.cargaId === k.id || (v && a.ventaId === v.id)); return L.find(a => a.res && a.res.iqf != null && esFram131(a)) || L[L.length - 1] || null; };
// Lo que vio la IA: la caja mezclada; si no hay, el promedio por kilos de las fotos de los productores
function vio176(k) {
  const z = k.mz || {}; if (okRev132(z.rev)) return { de: 'mezcla', b: Math.round(n56(z.rev.buena_pct) + ajuste132().a), an: z.rev.rap ? 20 : Math.max(8, z.rev.an || 0), rap: z.rev.rap, D: z.rev.defectos || [] };
  const t = total132(k); if (t.b == null) return null; const con = t.C.filter(c => okRev132(c.revIA) && c.revIA.v === 131), kg = suma(con, kgNeto), D = {};
  con.forEach(c => (c.revIA.defectos || []).forEach(d => { D[d.nombre] = (D[d.nombre] || 0) + kgNeto(c) * d.pct / kg; }));
  return { de: 'fotos', b: t.b, an: t.b - t.lo, rap: t.C.some(c => c.revIA?.rap), D: kg >= t.kgC * .99 ? Object.entries(D).map(([nombre, p]) => ({ nombre, pct: Math.round(p) })) : null };
}
function compara176(k) {
  const o = vio176(k), a = papelK176(k), P = planta132(k); if (!P) return '';
  const res = a && a.res && esFram131(a) ? a.res : null, M = {}; if (res) (res.defectos || []).forEach(d => { const q = PAR176.find(x => x[1].test(d.n || '')), n = q ? q[0] : String(d.n || '').toLowerCase().replace(/^./, c => c.toUpperCase()); (M[n] ||= [null, 0])[1] += d.pct || 0; });
  if (o && o.D) o.D.forEach(d => { (M[d.nombre] ||= [0, res ? 0 : null])[0] = (M[d.nombre][0] || 0) + d.pct; });
  const F1 = Object.entries(M).sort((x, y) => Math.max(y[1][1] || 0, y[1][0] || 0) - Math.max(x[1][1] || 0, x[1][0] || 0)), dif = o ? Math.round(Math.abs(o.b - P.b)) : null, n1 = v => v == null ? '' : v > 0 && v < 1 ? pct(Math.round(v * 10) / 10) : Math.round(v) + '%';
  const peor = o && o.D && res && F1.map(([n, [i, p]]) => ({ n, d: (p || 0) - (i || 0) })).sort((x, y) => Math.abs(y.d) - Math.abs(x.d))[0];
  return `<section class="inf176${o ? '' : ' so176'}"><header><small>Informe de la carga ${dia132(k)}</small><b>${o == null ? `La planta dijo ${pct(P.b)}` : dif <= 5 ? `La foto le achuntó, por ${dif} ${dif === 1 ? 'punto' : 'puntos'}` : `La foto se pasó por ${dif} puntos ${o.b > P.b ? 'para arriba' : 'para abajo'}`}</b></header>
   <div class="fi176 ca176"><span></span><small>${o && o.de === 'fotos' ? 'Tus fotos' : 'La foto'}</small><small>La planta</small></div>
   <div class="fi176 to176"><span>Fruta buena</span><b>${o ? o.b + '%' : ''}</b><b>${pct(P.b)}</b></div>
   ${F1.map(([n, [i, p]]) => `<div class="fi176"><span>${esc(NOM176[n] || n)}</span><b>${o && o.D ? n1(i || 0) : ''}</b><b>${n1(p)}</b></div>`).join('')}
   ${o && !o.D ? '<p>Esas fotos se revisaron con el sistema antiguo, por eso solo se compara el total.</p>' : peor && Math.abs(peor.d) >= 5 ? `<p>${peor.d > 0 ? `La planta encontró más: ${esc((NOM176[peor.n] || peor.n).toLowerCase())}.` : `La foto vio de más: ${esc((NOM176[peor.n] || peor.n).toLowerCase())}.`}</p>` : ''}${o && o.rap ? '<p>La foto la miró la IA de reserva.</p>' : ''}</section>`;
}
let LEE176 = {}, LUZ176 = {};
const orden176 = () => cargas().filter(k => comprasDe(k).length).sort((a, b) => a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : (a.id < b.id ? 1 : -1));
function hojaAn176(kid, escribe) {
  const L = orden176(); if (!L.length) { hoja('<h3>Análisis de la planta</h3><p class="empty">Cuando tengas una carga con fruta, aquí guardas su análisis.</p><button class="btn" onclick="cerrar()">Cerrar</button>'); return; }
  const k = L.find(x => x.id === kid) || L.find(x => !real132(x) && !ojo132(x)) || L[0], z = k.mz || {}, foto = (z.fotos || [])[0], a = papelK176(k), otra = a && a.res && !esFram131(a), R = real132(k), v = ventaK132(k), sec = esSec(), mira = MZ132[k.id], lee = LEE176[k.id]; kid = k.id; F = null;
  const pide = (fn, tx, cls) => sec ? '' : `<div class="g59w"><label class="btn ${cls}">${tx}<input type="file" accept="image/*" capture="environment" hidden onchange="${fn}('${kid}',this.files[0])"></label><label class="btn g59">Galería<input type="file" accept="image/*" hidden onchange="${fn}('${kid}',this.files[0])"></label></div>`;
  const kgP = a && a.res && a.res.kgRec, kgK = v && num(v.kgEnv) || suma(comprasDe(k), kgNeto), lejos = a && a.res && !otra && kgP && kgK && (kgP / kgK > 1.4 || kgP / kgK < .6) && !a.ok176;
  const n1 = foto && !mira, n2 = !!R, tit = (n, t, ok) => `<h2 class="ti176"><i class="${ok ? 'ok' : ''}">${ok ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' : n}</i>${t}</h2>`;
  const papel = lee ? '<p>Leyendo el papel. Puedes cerrar, queda guardado.</p>' : a ? `${(a.fotos || [])[0] ? `<button type="button" class="pa176" onclick="verAnalisis('${a.id}')" aria-label="Ver el papel"><img data-pa="${esc(a.fotos[0].id)}" alt=""></button>` : ''}
    ${otra ? `<p><b>Este papel no es de frambuesa.</b> Dice ${esc(fruta176(a))}${kgP ? ` y ${kg98(kgP)}` : ''}, así que no cuenta.</p>${sec ? '' : `<button type="button" class="btn" onclick="suelta176('${kid}','${a.id}')">Quitarlo de esta carga</button>`}` : lejos ? `<p><b>El papel dice ${kg98(kgP)} y esta carga tiene ${kg98(kgK)}.</b> Puede ser de otra carga.</p>${sec ? '' : `<button type="button" class="btn" onclick="suelta176('${kid}','${a.id}')">Quitarlo de esta carga</button><button type="button" class="btn" onclick="vale176('${kid}','${a.id}')">Sí es de esta carga</button>`}` : a.res && a.res.iqf != null ? '' : '<p>No pude leer el porcentaje. Escríbelo abajo.</p>'}` : '';
  const pone = escribe || (a && !otra && !lee && (!a.res || a.res.iqf == null));
  const dio = pone && !sec ? `<label for="pb132">Fruta buena, en porcentaje</label><input id="pb132" inputmode="decimal" enterkeyhint="done" placeholder="75" value="${R && R.b != null ? String(R.b).replace('.', ',') : ''}" onkeydown="if(event.key==='Enter')guarda176('${kid}')"><button type="button" class="btn p" onclick="guarda176('${kid}')">Guardar resultado</button>`
    : R ? `<div class="nu132"><div><small>Fruta buena</small><b class="${R.b == null ? 'fa132 ' + (R.t[0] === 'N' ? 'mal' : 'bien') : clsFruta(R.b)}">${R.t}</b></div></div>${sec ? '' : `<button type="button" class="btn" onclick="hojaAn176('${kid}',1)">${R.b == null ? 'Anotar el porcentaje' : 'Corregir el número'}</button>${a && !otra ? '' : `<button type="button" class="btn" onclick="rec132('${kid}','')">Borrar el resultado</button>`}`}`
    : sec ? '<p>Todavía no hay resultado.</p>' : `<div class="re132"><button type="button" class="btn" onclick="hojaAn176('${kid}',1)">Me dijeron el porcentaje</button><button type="button" class="btn" onclick="rec132('${kid}','si')">La recibieron, sin porcentaje</button><button type="button" class="btn" onclick="rec132('${kid}','no')">No la recibieron</button></div>`;
  hoja(`<h3 id="an176" data-k="${kid}">Análisis de la planta</h3>
   <div class="ch176" role="group" aria-label="Elige la carga">${L.slice(0, 10).map(x => { const r = real132(x); return `<button type="button" class="${x === k ? 'on' : ''}" aria-pressed="${x === k}" onclick="hojaAn176('${x.id}')"><b>${x.fecha === HOY() ? 'Hoy' : fec(x.fecha).slice(0, 5)}</b><small>${r ? (r.b != null ? Math.round(r.b) + '%' : r.t[0] === 'N' ? 'No' : 'Recibida') : kg98(suma(comprasDe(x), kgNeto))}</small></button>`; }).join('')}</div>
   ${compara176(k)}
   <div class="card fm132" id="mz132">${tit(1, 'Foto antes del análisis', n1)}
    <div id="revRes">${mira ? '<p>Mirando la fruta. Puedes cerrar, queda guardada.</p>' : okRev132(z.rev) ? revHTML({ ...z.rev, consejo: '' }) : z.rev ? '<p>En la foto no se ve frambuesa. Saca otra.</p>' : foto ? `<div class="rv-ver"><img data-rf="${esc(foto.id)}" data-solo alt="Foto antes del análisis"></div><p>La foto está guardada, falta que la IA la mire.</p>` : `<p>Cuando junten las cajas en una y antes de que saquen la muestra. Con sombra pareja y la caja llenando la foto.</p>`}</div>
    ${mira || sec ? '' : foto && !z.rev ? `<button type="button" class="btn p" onclick="otra132('${kid}')">Que la IA la mire</button>` : ''}${mira ? '' : pide('mezcla132', foto ? 'Sacar otra' : 'Sacar la foto', foto ? '' : 'p')}</div>
   <div class="card fm132" id="pp176">${tit(2, 'Papel de la planta', !!(a && !otra && !lejos && !lee))}${papel}${lee || a && !otra ? '' : pide('papel176', 'Foto del papel', n1 ? 'p' : '')}</div>
   <div class="card fm132" id="pl132">${tit(3, 'Cuánto te dio', n2)}${dio}</div>
   <p class="sub">${ajuste132().n < PAREJAS132 ? `Cargas con foto y resultado: ${ajuste132().n} de ${PAREJAS132}. Desde ahí la app se corrige sola.` : 'La app ya se corrige con tus resultados.'}</p>
   <button type="button" class="btn" onclick="hojaAnalisis()">Todos los papeles y promedios</button><button class="btn" onclick="cerrar()">Cerrar</button>`);
  document.querySelectorAll('#pp176 img[data-pa]').forEach(i => fotoLeer(i.dataset.pa).then(d => { if (d) i.src = d; else i.closest('.pa176').remove(); }));
  const on = document.querySelector('.ch176 .on'); if (on) on.parentNode.scrollLeft = on.offsetLeft - 40;
  if (escribe) { aVer179($('#pl132')); $('#pb132')?.focus({ preventScroll: true }); }
}
const fruta176 = a => (JSON.stringify([(a.doc || {}).campos || [], (a.doc || {}).filas || [], (a.doc || {}).tablas || []]).match(/ar[aá]ndano|mora\b|frutilla/i) || ['otra fruta'])[0].toLowerCase().replace('arandano', 'arándano');
async function papel176(kid, file) {
  const k = cargas().find(x => x.id === kid); if (!k || !file || LEE176[kid]) return; LEE176[kid] = 1; const aqui = () => document.querySelector(`#sheet.on #an176[data-k="${kid}"]`);
  try {
    const d = await comprimir(file, 2000), f = 'f' + id(), v = ventaK132(k); await fotoGuardar(f, d);
    const a = { id: id(), fecha: v ? v.fecha : k.fecha, fotos: [{ id: f, tipo: 'Análisis', ts: new Date().toISOString() }], cargaId: kid, ventaId: v ? v.id : '', doc: null, res: null }; S.analisis.push(a); guardar(); if (aqui()) hojaAn176(kid);
    try { const r = await leerAnalisis(d); a.doc = r; a.res = resumenDe(r); if (a.res.fecha) a.fecha = a.res.fecha; } catch (e) { toast(msgError(e)); }
    const z = ventaK132(k); if (z && a.res && a.res.iqf != null && esFram131(a)) { a.ventaId = z.id; z.analisis = a.res.iqf; z._mod = new Date().toISOString(); } guardar(); try { sonar(a.res && a.res.iqf != null ? 'ok' : 'error'); } catch { }
  } catch (e) { toast(msgError(e)); } finally { delete LEE176[kid]; }
  if (aqui()) hojaAn176(kid); else if (!F) render();
}
// La foto de antes que quedó sin mirar, o mirada solo por la IA de reserva, se repite sola con una buena
async function pend176() {
  if (esSec() || F || CALLA172 || !navigator.onLine || !libres131().length && !puede183() || Date.now() - num(localStorage.getItem('fr-mz-pend')) < 36e5) return;
  const k = orden176().find(x => x.fecha >= masDias(HOY(), -5) && ((x.mz || {}).fotos || [])[0] && (!x.mz.rev || repasa183(x.mz.rev)) && !cola183()[x.mz.fotos[0].id] && !MZ132[x.id]); if (!k) return;
  localStorage.setItem('fr-mz-pend', String(Date.now())); const f = k.mz.fotos[0], d = await fotoLeer(f.id); if (!d || F) return;
  const m = { fotos: [], revPend: { id: f.id } }, file = new File([await (await fetch(d)).blob()], 'fruta.jpg', { type: 'image/jpeg' }); let q; MZ132[k.id] = 1; CALLA172 = true; SOLOBUENOS131 = !!k.mz.rev;
  try { const f0 = F; try { F = m; q = revisarFruta(file, true); } finally { F = f0; } await q; } catch (e) { console.error('v176', e); } finally { delete MZ132[k.id]; CALLA172 = false; SOLOBUENOS131 = false; }
  if (!m.revIA) return; m.revIA.fotoId = f.id; delete m.revIA.floja; k.mz.rev = m.revIA; guarda132(k); if (!F) $('#sheet.on #an176') ? hojaAn176(k.id) : $('#sheet.on') || render();
}
setTimeout(pend176, 25000); setInterval(pend176, 6e5);
function suelta176(kid, aid) { const a = S.analisis.find(x => x.id === aid), v = a && S.ventas.find(x => x.id === a.ventaId); if (!a) return; if (v && a.res && num(v.analisis) === a.res.iqf) { v.analisis = ''; v._mod = new Date().toISOString(); } a.ventaId = ''; delete a.cargaId; guardar(); toast('Papel quitado de esta carga. Sigue guardado.'); hojaAn176(kid); }
function vale176(kid, aid) { const a = S.analisis.find(x => x.id === aid); if (!a) return; a.ok176 = 1; guardar(); hojaAn176(kid); }
function guarda176(kid) {   // con papel se corrige lo leído; sin papel se anota lo que dijeron
  const k = cargas().find(x => x.id === kid), a = k && papelK176(k); if (!a || (a.res && !esFram131(a))) return dijo132(kid);
  const t = $('#pb132').value.trim().replace('%', ''), b = num(t); if (!t || !(b > 0 && b <= 100)) { try { sonar('error'); } catch { } return toast('Escribe un número entre 1 y 100'); }
  a.res = { ...(a.res || { defectos: [], kg: {} }), iqf: b }; const v = ventaK132(k); if (v) { v.analisis = b; v._mod = new Date().toISOString(); } guarda132(k); try { sonar('ok'); } catch { } toast('Resultado guardado'); hojaAn176(kid);
}
document.head.insertAdjacentHTML('beforeend', `<style id="css176">
.rv-ver .ta176{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.rv-ver .rv-m{z-index:1}
.ch176{display:flex;gap:8px;overflow-x:auto;margin:0 -16px 14px;padding:2px 16px;scrollbar-width:none;position:relative}.ch176::-webkit-scrollbar{display:none}.ch176 button{flex:none;min-width:78px;min-height:56px;padding:6px 14px;border:0;border-radius:16px;background:color-mix(in srgb,var(--tx) 9%,transparent);color:var(--tx);font:inherit;cursor:pointer}.ch176 b{display:block;font-size:17px;line-height:1.2}.ch176 small{display:block;font-size:14px;color:var(--tx2)}.ch176 .on{background:var(--tx);color:var(--bg,#fff)}.ch176 .on small{color:inherit;opacity:.8}
#sheetIn .fm132 h2.ti176{display:flex;align-items:center;gap:10px}.ti176 i{flex:none;display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:color-mix(in srgb,var(--tx) 14%,transparent);font-style:normal;font-size:16px}.ti176 i.ok{background:var(--ok);color:#fff}.ti176 svg{width:18px;height:18px}
.pa176{display:block;width:100%;height:190px;padding:0;border:0;border-radius:14px;overflow:hidden;background:#e9e4d6;cursor:pointer}.pa176 img{width:100%;height:100%;object-fit:cover;object-position:top}
.inf176{margin:0 0 12px;padding:18px 16px;border-radius:6px 18px 18px 6px;background:#fffdf6;color:#1d1b16;box-shadow:inset 14px 0 16px -14px rgba(60,40,10,.35)}.inf176 header{display:block;margin:0 0 10px;padding:0 0 12px;border-bottom:1px dashed #cfc6b2}.inf176 header small{display:block;font-size:14px;color:#6f6552}.inf176 header b{display:block;margin-top:2px;font-size:22px;line-height:1.2;letter-spacing:-.01em}.fi176{display:grid;grid-template-columns:1fr 78px 86px;align-items:baseline;gap:8px;padding:9px 0;border-bottom:1px solid #ece5d5;font-size:16px}.fi176 b,.fi176 small{text-align:right;font-variant-numeric:tabular-nums}.fi176 small{font-size:14px;color:#6f6552}.ca176{padding:0 0 4px;border:0}.to176{font-size:18px;font-weight:700}.to176 b{font-size:22px}.inf176 p{margin:12px 0 0;font-size:15px;line-height:1.4;color:#4a4335}
.so176 .fi176{grid-template-columns:1fr 100px}.so176 .fi176>:nth-child(2){display:none}
</style>`);
