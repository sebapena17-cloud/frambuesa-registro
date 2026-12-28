'use strict';
// v183: la foto de la fruta se mira en la nube, así sigue aunque se cierre la app o se apague el teléfono. También: "pocas cajas hasta la segunda flor", la foto de la caja que analiza la planta, y el equipo puede anotar más cosas.

// ---------- La foto se manda y la nube sigue sola ----------
// El teléfono deja las hojas en cola/<foto>.json de la carpeta privada; la función frambuesa-ia las mira y deja cola/<foto>-r.json. Primero puede contestar la IA rápida, y la fina corrige después.
function cola183() { try { return JSON.parse(localStorage.getItem('fr-cola') || '{}'); } catch { return {}; } }
function marca183(id, x) { const C = cola183(); if (x) C[id] = x; else delete C[id]; localStorage.setItem('fr-cola', JSON.stringify(C)); }
const NUBEFOTO183 = true;   // probada el 27-12: con la app cerrada contestó en 31 segundos
// Si la nube no contesta en 20 minutos, el teléfono la mira por su cuenta
const floja183 = c => !!(c && !c.ts && Date.now() - c.t > 12e5);
function puede183() { return !!(NUBEFOTO183 && NB.sb && NB.rol === 'dueno' && navigator.onLine && !esSec()); }
const ESP183 = new Set(), pausa183 = ms => new Promise(r => setTimeout(r, ms)), plazo183 = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('lenta')), ms))]);
const llama183 = b => fetch(IA_NUBE, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: IA_ANON, Authorization: 'Bearer ' + IA_ANON }, body: JSON.stringify(b) }).then(r => r.ok);
async function sube183(id, h, nom, m) {
  const q = new Blob([JSON.stringify({ v: 182, texto: PROMPT182, nom, S: h.S.map(d => d.split(',')[1]), P: h.P, dx: h.dx, dy: h.dy, f: HOY() })], { type: 'application/json' });
  const { error } = await plazo183(NB.sb.storage.from(NUBE.bucket).upload(`cola/${id}.json`, q, { contentType: 'application/json', upsert: true }), 60000); if (error) throw error;
  marca183(id, { t: Date.now(), nom, m: m || {}, n: h.P.length }); try { await plazo183(llama183({ cola: id }), 15000); } catch { }   // si no alcanza a avisar, la nube lo encuentra sola en la hora
}
async function baja183(id) {
  const { data } = await NB.sb.auth.getSession(), t = data?.session?.access_token; if (!t) return null;
  const r = await plazo183(fetch(`${NUBE.url}/storage/v1/object/authenticated/${NUBE.bucket}/cola/${id}-r.json?t=${Date.now()}`, { cache: 'no-store', headers: { apikey: NUBE.key, Authorization: 'Bearer ' + t } }), 20000); return r.ok ? await r.json() : null;
}
function lee183(id, x, m) {   // lo que contestó la nube, como resultado de la app
  const j = JSON.parse(x.texto), r = suma182(j, { ...x.h, S: Array(Math.ceil(x.h.P.length / (L182 * L182))).fill(0) }); Object.assign(r, m || {}, { fotoId: id, consejo: j.consejo || '', ts: x.ts }); if (r.sombra) r.an = Math.max(9, r.an || 0); if (x.lit) { r.lit = 1; r.an = Math.max(10, r.an || 0); } return r;
}
function visto183(id, x) { const c = cola183()[id]; if (x.lit) marca183(id, { ...(c || { t: Date.now() }), ts: x.ts }); else { marca183(id); borraHojas182(id); } llama183({ cola: id, visto: true }).catch(() => { }); }
// Sin cupo en las buenas, contesta la rápida, que tiene 500 al día. Medida con dos cargas de Vitafood quedó a menos de 5 puntos; la buena la repasa después
const repasa183 = (r, id) => !!(r && (r.rap || r.lit && !cola183()[id || r.fotoId]));
async function rapida183(h) {
  const r = await plazo183(fetch(IA_NUBE, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: IA_ANON, Authorization: 'Bearer ' + IA_ANON }, body: JSON.stringify({ partes: [{ text: PROMPT182 }, ...h.S.map(d => ({ inline_data: { mime_type: 'image/jpeg', data: d.split(',')[1] } }))], json: true, prueba: true, lamina: true, modelo: 'gemini-3.5-flash-lite', nivel: 'medium' }) }), 80000), j = await r.json(); if (!j.texto) throw new Error(['limite', 'ocupada'].includes(j.error) ? j.error : 'ocupada');
  const o = JSON.parse(j.texto.replace(/^```json\s*|```$/g, '')); return { r: suma182(o, h), c: o.consejo || '', lit: 1 };
}
async function directa183(_m, h) {
  const a = SOLOBUENOS131; let p; SOLOBUENOS131 = true; try { p = _m(h); } finally { SOLOBUENOS131 = a; }
  try { return await p; } catch (e) { if (a || e.message === 'sin_senal' || !navigator.onLine) throw e; try { return await rapida183(h); } catch (x) { console.error('v183', x); await pausa183(5000); return rapida183(h); } }
}
mira182 = (_m => async function (h, id, yo, m) {
  if (!id || !puede183()) return directa183(_m, h); const ya = cola183()[id]; if (ya && !ya.ts) { const x = await baja183(id).catch(() => null); if (!x) { if (floja183(ya)) return directa183(_m, h); throw new Error('nube'); } const r = lee183(id, x, m); visto183(id, x); return { r, c: r.consejo, lit: x.lit }; }
  const nom = yo && yo.prodId ? nom142(prod(yo.prodId)) : 'La caja de la planta'; ESP183.add(id);
  try {
    try { await sube183(id, h, nom, m); } catch (e) { console.error('v183', e); ESP183.delete(id); return directa183(_m, h); }
    if (yo) yo.nube183 = 1; const t0 = Date.now(); while (Date.now() - t0 < 150000) { await pausa183(2500); if (!navigator.onLine) continue; const x = await baja183(id).catch(() => null); if (x) { const r = lee183(id, x, m); visto183(id, x); return { r, c: r.consejo, lit: x.lit }; } } throw new Error('nube');
  } finally { ESP183.delete(id); if (yo) delete yo.nube183; }
})(mira182);
function foto183(m) {   // la foto de la caja mezclada queda en su carga desde que se saca, no al final
  const k = cargas().find(x => x.id === m.kz183), f = m.fotos[m.fotos.length - 1]; if (!k || m.repite || !f) return; const z = k.mz ||= {}; z.fotos = [{ ...f, tipo: 'Caja mezclada' }]; delete z.rev; guarda132(k);
}
function pone183(id, x, c) {   // el resultado llega a la compra o a la carga que tiene esa foto
  const r = lee183(id, x, c.m); let nom = '', n = 0;
  [...S.compras, ...(F && F.prodId && !S.compras.includes(F) ? [F] : [])].forEach(q => { const es = q.revPend?.id === id || q.revIA?.fotoId === id || !q.revIA && !q.revPend && (q.fotos || []).some(f => f.id === id); if (!es) return; q.revIA = r; delete q.revPend; q._mod = new Date().toISOString(); nom = nom142(prod(q.prodId)); n++; if (q !== F) setTimeout(() => pinta175(q.id), 0); else { pintarRev(); try { borrador108(); } catch { } } });
  cargas().forEach(k => { if (((k.mz || {}).fotos || [])[0]?.id !== id) return; k.mz.rev = r; guarda132(k); nom = 'La caja de la planta'; n++; if (!F && $('#sheet.on #an176')) hojaAn176(k.id); });
  if (n) { guardar(); if (!c.ts) toast(`${nom}: ${rango175(r) ? `fruta buena ${rango175(r)}` : 'en la foto no se ve frambuesa'}`); } return n;
}
let REC183 = 0;
async function recoge183() {
  if (REC183 || !puede183()) return; REC183 = 1;
  try {
    const C = cola183(), P = S.compras.filter(c => c.revPend && !C[c.revPend.id] && !VIVA175.has(c.id) && c.fecha >= masDias(HOY(), -5)).map(c => ({ id: c.revPend.id, nom: nom142(prod(c.prodId)), m: c.revPend.mala ? { floja: 1 } : {} })), K = cargas().filter(k => k.fecha >= masDias(HOY(), -5) && !MZ132[k.id] && !(k.mz || {}).rev && ((k.mz || {}).fotos || [])[0] && !C[k.mz.fotos[0].id]).map(k => ({ id: k.mz.fotos[0].id, nom: 'La caja de la planta', m: {} }));
    for (const p of [...P, ...K]) { if (ESP183.has(p.id)) continue; const h = await leeHojas182(p.id); if (h) try { await sube183(p.id, h, p.nom, p.m); } catch (e) { console.error('v183', e); break; } }   // se sacó sin señal: se manda al volver
    let hubo = 0; for (const [id, c] of Object.entries(cola183())) {
      if (ESP183.has(id)) continue; if (Date.now() - c.t > 10 * 864e5) { marca183(id); continue; } const x = await baja183(id).catch(() => null); if (!x || x.ts === c.ts) continue;
      try { const n = pone183(id, x, c); if (n || Date.now() - c.t > 864e5) visto183(id, x); hubo += n; } catch (e) { console.error('v183', e); marca183(id); }
    }
    if (hubo && !F && !$('#sheet.on')) { const y = scrollY; render(); scrollTo(0, y); }
  } finally { REC183 = 0; }
}
repasa172 = (_r => async function (c) { const p = c?.revPend; if (p && puede183() && cola183()[p.id]) { await recoge183(); if (!c.revPend || !floja183(cola183()[p.id])) return; } return _r.apply(this, arguments); })(repasa172);
setTimeout(recoge183, 5000); setTimeout(recoge183, 14000); setInterval(() => { if (document.visibilityState === 'visible') recoge183(); }, 20000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(recoge183, 700); }); addEventListener('online', () => setTimeout(recoge183, 1500));

// ---------- La foto de la caja que analiza la planta, a mano aunque no haya papeles ----------
function caja183(k) {
  const z = k.mz || {}, f = (z.fotos || [])[0], r = okRev132(z.rev) ? rango175(z.rev) : '';
  return `<button type="button" class="cz183 ${f ? 'ok' : ''}" onclick="hojaAn176('${k.id}')"><i ${f ? `data-cz="${esc(f.id)}"` : ''}>${f ? '' : CAM170}</i><span><b>${f ? 'Foto de la caja, guardada' : 'Foto de la caja que analizan'}</b><small>${f ? (r ? `La app calcula ${r} de fruta buena` : 'Falta que la IA la mire') : 'Guárdala ahora. El papel lo pones otro día.'}</small></span></button>`;
}
const mini183 = () => document.querySelectorAll('[data-cz]').forEach(async e => { const i = e.dataset.cz; e.removeAttribute('data-cz'); try { const d = await fotoLeer(i); if (d) e.style.backgroundImage = `url(${d})`; } catch { } });
render = (_r => function () { const r = _r.apply(this, arguments); try { mini183(); } catch { } return r; })(render);
// En el comprobante de la venta sale esa misma foto
verRegistro = (_v => function (tipo, rid) {
  const v = tipo === 'venta' && S.ventas.find(x => x.id === rid), k = v && cargas().find(x => ventaK132(x)?.id === rid), f = k && ((k.mz || {}).fotos || [])[0]; if (!f || (v.fotos || []).some(x => x.id === f.id)) return _v.apply(this, arguments);
  const a = v.fotos; v.fotos = [...(a || []), { ...f, tipo: 'Caja que analizó la planta' }]; try { return _v.apply(this, arguments); } finally { if (a) v.fotos = a; else delete v.fotos; if (F && F.id === rid && F.fotos) F.fotos = F.fotos.filter(x => x.id !== f.id); }
})(verRegistro);

// ---------- "Va a sacar pocas cajas hasta la segunda flor" ----------
// Dura hasta que parte la segunda cosecha. Mientras no entregue de nuevo se cuenta la mitad; después mandan cada vez más sus entregas de verdad.
function hay183(pid) { const x = (S.cfg.baja183 || {})[pid], h = HOY(); return x && x.f <= h && h < etapa98().ini && diasEntre(x.f, h) <= 120 ? x : null; }
function ritmo183(pid, ts) {   // cajas por día que se esperan ahora
  const x = hay183(pid); if (!x || !ts) return null; const D = S.compras.filter(c => c.prodId === pid && c.fecha > x.f), n = new Set(D.map(c => c.fecha)).size, k = [.5, .7, .85][n] || 1; let r = ts * k, queda = null;
  if (x.cj && x.u === 'total') { queda = Math.max(0, x.cj - suma(D, c => num(c.bandejas))); r = Math.min(r, queda / 6); } else if (x.cj && n < 2) r = x.u === 'entrega' ? x.cj / 2 : x.cj / 6; return { r, queda, x };
}
ritmo110 = (_r => function (pid) {
  const R = _r.apply(this, arguments), q = R && R.V && ritmo183(pid, R.tasa); if (!q) return R; const N = necesita169(q.r, R.reserva, R.D[R.D.length - 1].f, R.V);
  return { ...R, tasa: q.r, vez: R.vez * q.r / R.tasa, vis: N.vis, meta: q.queda === null ? N.meta : Math.min(N.meta, q.queda), avisa: -1 };
})(ritmo110);
ajusta167 = (_a => function (pid, f, kg) { const v = _a.apply(this, arguments), x = hay183(pid); if (!x || nota167(pid, f)?.n) return v; const D = S.compras.filter(c => c.prodId === pid && c.fecha > x.f), n = new Set(D.map(c => c.fecha)).size, k = [.5, .7, .85][n] || 1; return r153(x.cj && x.u === 'entrega' && !n ? Math.min(v, x.cj * (kc169(pid) || 2.2)) : v * k); })(ajusta167);
aplica166 = (_a => function (M) {
  const B = S.cfg.baja183 = { ...(S.cfg.baja183 || {}) }; M.forEach(m => { if (!m.pid) return; if (m.t === 'p' || m.t === 'fr' && !(m.n < 0)) delete B[m.pid]; if (m.t === 'b') { B[m.pid] = { f: HOY(), ...(m.cj ? { cj: m.cj, u: m.u } : {}) }; if (cos129()[m.pid]?.p) delete cos129()[m.pid]; S.cfg.fru167 = fru167().filter(x => x.pid !== m.pid); } });
  return _a.apply(this, arguments);
})(aplica166);
const prueba183 = _f => function () {   // la cuenta mientras se llena la compra, sin dejarlo anotado
  const k = F?._nuevo && F._prodOk && F.fru170; if (!k || k === 'fin') return _f.apply(this, arguments); const a = S.cfg.baja183, B = { ...(a || {}) }; if (k === 'baja') B[F.prodId] = { f: HOY(), ...(cant183(llano101(F.dijo || ''), F.prodId) || {}) }; else if (k !== 'poca' && k !== 'acaba') delete B[F.prodId];
  S.cfg.baja183 = B; try { return _f.apply(this, arguments); } finally { if (a) S.cfg.baja183 = a; else delete S.cfg.baja183; }
};
pide172 = prueba183(pide172); rec109 = prueba183(rec109);
// Lo que dijo, en palabras
const FLOR183 = /\b(segunda|2da|2a|proxima|otra) (flor|floracion|cosecha)\b/, POCO183 = /\b(poc[oa]s?|poquit\w+|menos|menor|apenas|baj\w+|disminu\w+|quedando sin|se (le|les) (esta|estan|va|van) acabando)\b/, N183 = '(\\d{1,3}|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta)';
function cant183(t, pid) {
  const m = new RegExp(`\\b${N183} (cajas?|bandejas?|kilos?|(?=(?:por|a la|cada) (?:semana|vez|dia|entrega|pasada)))`).exec(t); if (!m) return null; const n = +m[1] || NUM166[m[1]] || 0, cj = Math.max(1, Math.round(/^k/.test(m[2]) ? n / (kc169(pid) || 2.2) : n)); if (!n || cj > 300) return null;
  return { cj, u: /\b(por|a la|cada|en la) semana|semanal/.test(t) ? 'semana' : /\b(cada vez|por entrega|cada entrega|cada pasada|por dia|al dia|diari\w+|cada dia)\b/.test(t) ? 'entrega' : 'total' };
}
function dice183(raw) {
  let t = llano101(raw).replace(/\s+/g, ' ').trim(); if (!FLOR183.test(t) || /\b(cuando|que dia) (viene|llega|parte|empieza|sale)\b/.test(t)) return ''; t = t.replace(/\bno es que\b.*?\bsino( que)?\b/, ' ').replace(/\s+/g, ' ').trim();
  if (/\b(si|suponiendo|imagina\w*) (a |se |le |la |el |los |me )?(\w+ )?(va|van|sac\w+|entreg\w+|trae|traen)\b/.test(t) && !/\b(dijo|dijeron|conto|contaron|aviso|avisaron)\b/.test(t)) return '';
  const q = new RegExp(`\\b${N183} (cajas?|bandejas?|kilos?)\\b`).test(t) && /\b(sac\w+|entreg\w+|tra(e|en|er|era|eran)|dar\w*|cosech\w+)\b/.test(t); return q || POCO183.test(t) && !NO166.test(t) ? t : '';
}
situ166 = (_s => function (raw) {
  try {
    const t = !esSec() && String(raw || '').split(' ').length < 90 && dice183(raw), P = t ? prods169(llano101(raw)) : []; if (P.length) {
      const M = P.map(p => ({ t: 'b', pid: p.id, ...(cant183(t, p.id) || {}) })), X = con166(M, () => { const W = semana165(true); return P.map(p => ({ p, q: conviene170(p.id, 'baja'), w: W.P.find(x => x.p.id === p.id) })); }), uno = P.length === 1, c = M[0], nn = nn166(P);
      const kg = x => x.w ? Math.round(x.w.R.tasa * 6 * (kc169(x.p.id) || 2.2)) : 0, tk = suma(X, kg), can = c.cj ? `, unas ${cj165(c.cj)} ${c.u === 'semana' ? 'por semana' : c.u === 'entrega' ? 'por entrega' : 'en total'}` : '';
      const J = X.map(x => x.q ? (uno ? x.q.J : `${cor153(x.p.nombre)}: ${x.q.J.replace(/^Necesita/, 'necesita').replace(/^Con las/, 'con las')}`) : `${uno ? 'No' : cor153(x.p.nombre) + ': no'} hay entregas para sacar la cuenta de cajas.`).join(' '), pr = X.find(x => x.q);
      return { dir: 1, k154: 'gabriel', t: `${uno ? P[0].nombre.trim() : nn}, pocas cajas hasta la segunda flor`, n: tk ? `Unos ${tk} kg la otra semana` : 'Anotado', L: X.map(x => [cor153(x.p.nombre), x.w ? `necesita ${cj165(x.w.meta)}, tiene ${x.w.hay}` : 'Sin entregas']), nota: 'Quedó anotado hasta la segunda flor, que suele venir hacia febrero.', dice: `${nn}: pocas cajas hasta la segunda flor${can}`, M,
        T: [['gabriel', `Anotado: ${nn} ${uno ? 'va' : 'van'} a sacar pocas cajas hasta la segunda flor${can}. ${tk ? `Para la otra semana cuento con unos ${tk} kilos ${uno ? 'suyos' : 'de ellos'}.` : ''} La fruta fuerte vuelve hacia febrero.`], ['bruno', J], ...(pr ? [['raul', `${uno ? pr.q.P.n + '. ' + pr.q.P.w : 'No les bajes el precio. Rebajar ahora ahorra muy poco y arriesgas que la segunda flor se la vendan a otro.'}`]] : [])] };
    }
  } catch (e) { console.error('v183', e); } return _s.apply(this, arguments);
})(situ166);
guardarCompra = (_g => function () {   // si no tocó el botón pero lo escribió con sus palabras, también cuenta
  const f = F, nueva = f && f._nuevo && !esSec() && !S.compras.some(c => c.id === f.id), k = f?.fru170, d = f?.dijo || '', r = _g.apply(this, arguments), c = nueva && S.compras.find(x => x.id === f.id); if (!c) return r;
  try { const t = k === 'baja' ? llano101(d) : !k && d ? dice183(d) : ''; if (k === 'baja' || t) { aplica166([{ t: 'b', pid: c.prodId, ...(cant183(t, c.prodId) || {}) }]); guardar(); } } catch (e) { console.error('v183', e); } return r;
})(guardarCompra);

// ---------- "¿Qué concluimos para la otra semana?" ----------
function plan183() {
  const W = semana165(true); if (!W.P.length) return null; const X = W.P.map(x => { const d = datos116(x.p), kg = x.R.tasa * 6 * (kc169(x.p.id) || 2.2); return { x, d, kg, g: d ? kg * (d.P - d.hoy) : 0, av: est170(x.p.id) }; }).sort((a, b) => b.kg - a.kg), tot = suma(X, a => a.kg), g = suma(X, a => a.g), pas = Math.max(sem133(0), 0), fin = S.productores.filter(p => est170(p.id) === 'fin').map(p => cor153(p.nombre));
  const top = X.slice(0, 2), av = X.filter(a => a.av), con = X.filter(a => a.x.dejar), m = Math.max(...X.map(a => a.kg), 1), falta = W.falta;
  const T = [['raul', `Para ${W.t} cuenta con unos ${Math.round(tot)} kilos. Los que más traen: ${y165(top.map(a => `${a.x.corto} con ${Math.round(a.kg)}`))}.${pas ? ` Esta semana van ${Math.round(pas)}.` : ''}`]];
  if (av.length || fin.length) T.push(['gabriel', `${av.length ? `Ya está contado lo que te avisaron: ${y165(av.map(a => `${a.x.corto} ${TX170[a.av]}`))}.` : ''}${fin.length ? ` ${y165(fin)} no ${fin.length > 1 ? 'entregan' : 'entrega'} hasta la segunda flor.` : ''}`.trim()]);
  T.push(['bruno', con.length ? `Lleva ${cj165(W.tot)}: ${y165(con.map(a => `${a.x.dejar} a ${a.x.corto}`))}.${falta === null ? '' : falta ? ` En tu casa te faltan ${falta}.` : ' En tu casa hay suficientes.'}` : 'No hay que llevar más cajas, les alcanza con las que tienen.']); if (Math.round(g)) T.push(['elena', `Con esos kilos ${g >= 0 ? 'te quedarían' : 'perderías'} unos ${mil166(g)} en la semana, sin contar petróleo ni merma.`]);
  const deci = `Mantén los precios. ${con.length ? `Lo primero: lleva las cajas a ${con[0].x.corto}.` : `Lo primero: confirma con ${top[0].x.corto} qué día cosecha.`}`; T.push(['leonidas', deci]);
  return { dir: 1, k154: 'raul', solo: 1, t: `Conclusión para ${W.t}`, n: `Unos ${Math.round(tot)} kg`, L: X.map(a => [a.x.corto, `${Math.round(a.kg)} kg`]), nota: deci, T, voz: `NÚMERO QUE PIDE: ${T.map(x => x[1]).join(' ')}`,
    h165: `<div data-ojo><strong>Unos ${Math.round(tot)} kg</strong></div><div>${X.map(a => fila165(esc(a.x.corto), a.av ? cap112(TX170[a.av]) : a.x.dejar ? `Llévale ${cj165(a.x.dejar)}` : 'Le alcanzan las cajas', a.kg, m, `${Math.round(a.kg)} kg`)).join('')}</div><div>${paso164('Cajas por llevar', W.tot)}${Math.round(g) ? paso164(g >= 0 ? 'Te quedarían' : 'Perderías', mil166(g), g >= 0 ? 'ok' : 'mal') : ''}</div><p>Es un cálculo con sus últimas entregas y lo que te avisaron.</p>` };
}
function sabe183(q) {
  if (esSec()) return null; const t = llano101(q); if (!RE165.otra.test(t) || /\b(llov\w*|llueve\w*|lluvia|clima|tiempo|calor|feriado|vitafood|huerto|noticia\w*|precio|adelanto)\b/.test(t)) return null;
  if (!/\b(conclu\w+|que (hacemos|hago|haria\w*|nos conviene|me conviene|recomiend\w+|esper\w+)|nos espera|como (viene|vamos|nos va|se viene|queda\w*)|plan\w*|resum\w+|organiz\w+)\b/.test(t)) return null; const P = prods169(t);
  if (P.length === 1 && est170(P[0].id)) return conviene170(P[0].id); return P.length ? cajas169(P, true) : plan183();
}
const con183 = _f => function (q) { try { const r = sabe183(q); if (r) return r; } catch (e) { console.error('v183', e); } return _f.apply(this, arguments); };
exacto148 = con183(exacto148); local101 = con183(local101); sabe165 = con183(sabe165);

// ---------- Más cosas que el equipo puede anotar ----------
// Lo simple queda anotado al tiro y se puede deshacer. La plata se deja lista en su pantalla: ahí se ve el billete, la foto, y él guarda.
const GAS183 = ['Combustible', 'Cajas / envases', 'Ayudante / cosecha', 'Peaje / estacionamiento', 'Mantención vehículo', 'Otro'];
function hace183(a, R) {
  const c = String(a?.campo || '').replace(/^(bDejadas|cajasDejadas)$/, 'dejadas'), v = a?.valor, med = /^(efectivo|transferencia)$/.test(a?.medio || '') ? a.medio : 'efectivo', n = Math.round(num(String(v ?? '').replace(/[$.\s]/g, '')));
  if (c === 'gasto') { if (!(n >= 100 && n <= 5e6)) return null; const cat = GAS183.find(x => x === a.tipo) || 'Otro'; return { t: 'hace', campo: 'gasto', abre: 1, ya: 1, a: { monto: n, cat, medio: med, nota: lim134(a.detalle || '', 80) }, tit: `Gasto, ${cat.toLowerCase()}`, de: '', x: `${clp(n)}, ${med}`, boton: 'Abrir el gasto y guardarlo' }; }
  const na = R[a?.que] ? [] : prods169(llano101(String(a?.que || ''))), r = R[a?.que] || (na.length === 1 ? { t: 'productor', id: na[0].id } : null), de = r && r.t === 'compra' && c === 'dejadas' ? S.compras.find(x => x.id === r.id) : null; if (de && de.fecha !== HOY()) return null; const p = r && S.productores.find(x => x.id === (de ? de.prodId : r.t === 'productor' ? r.id : '')); if (!p) return null; const nom = p.nombre.trim();
  if (c === 'adelanto') return n >= 100 && n <= 5e6 ? { t: 'hace', campo: 'adelanto', id: p.id, abre: 1, ya: 1, a: { monto: n, medio: med }, tit: `Adelanto a ${nom}`, de: '', x: `${clp(n)}, ${med}`, boton: 'Abrir el adelanto y guardarlo' } : null;
  if (c === 'dejadas') { const T = S.cfg.tiposCaja || [], tipo = T.find(x => llano101(x) === llano101(a.color || '')) || T[T.length - 1]; return n >= 1 && n <= 300 ? { t: 'hace', campo: 'dejadas', id: p.id, a: { n, tipo }, tit: `Cajas que le dejaste a ${nom}`, cam: 'Hoy', de: `Tenía ${tiene98(p.id)}`, x: `${cj165(n)} ${String(tipo).toLowerCase()}${n === 1 ? '' : /[aeiou]$/i.test(tipo) ? 's' : 'es'} más` } : null; }
  if (c === 'cosecha') { const k = String(v); if (!TX170[k] && k !== 'normal') return null; const q = Math.round(num(a.cantidad)); return { t: 'hace', campo: 'cosecha', id: p.id, ya: 1, a: { k, cj: q > 0 && q <= 300 ? q : 0, u: { semana: 'semana', entrega: 'entrega' }[a.cada] || 'total' }, tit: nom, de: '', x: k === 'normal' ? 'Su fruta sigue normal' : cap112(TX170[k]) + (q > 0 ? `, unas ${cj165(q)}` : '') }; }
  return null;
}
function aplica183(m) {
  if (m.abre) return true; m.v = m.campo === 'cosecha' ? copia166() : null;
  if (m.campo === 'cosecha') { if (m.a.k === 'baja') aplica166([{ t: 'b', pid: m.id, ...(m.a.cj ? { cj: m.a.cj, u: m.a.u } : {}) }]); else anota170(m.id, m.a.k, m.a.cj); anotar('Aviso', `${m.tit}: ${m.x}`); return true; }
  const ts = new Date().toISOString(), c = S.compras.find(x => x.prodId === m.id && x.fecha === HOY() && !num(x.bDejadas));   // si hoy le compró, van en esa compra
  if (c) { m.v = { c: c.id, b: c.bDejadas, t: c.tipoDej }; c.bDejadas = String(m.a.n); c.tipoDej = m.a.tipo; c._mod = ts; } else { m.v = { k: id() }; S.cajas.push({ id: m.v.k, fecha: HOY(), quien: 'p:' + m.id, mov: 'entregue', n: String(m.a.n), tipo: m.a.tipo, nota: '', guia: '', _creado: ts, _mod: ts }); }
  anotar('Agregó', `${m.tit}: ${m.x}`); return true;
}
function vuelve183(m) {
  if (m.abre) return; if (m.campo === 'cosecha') { pone166(m.v); return; } if (m.v.k) S.cajas = S.cajas.filter(x => x.id !== m.v.k); else { const c = S.compras.find(x => x.id === m.v.c); if (c) { if (m.v.b === undefined) delete c.bDejadas; else c.bDejadas = m.v.b; if (m.v.t === undefined) delete c.tipoDej; else c.tipoDej = m.v.t; c._mod = new Date().toISOString(); } } anotar('Editó', `${m.tit}: se deshizo`);
}
function abre183(i, k) {
  const m = bus134(i)?.cam?.L[k]; if (!m?.abre) return; if (m.campo === 'adelanto') { adelanto170(m.id); if (F?.ad170) { F.medio = m.a.medio; pon170(m.a.monto); } return; }
  editGasto(); if (!F) return; Object.assign(F, { cat: m.a.cat, monto: String(m.a.monto), medio: m.a.medio, nota: m.a.nota }); const f = $('#f_monto'), o = $('#f_nota'); if (f) { f.value = f.type === 'number' ? m.a.monto : m.a.monto.toLocaleString('es-CL'); f.dispatchEvent(new Event('input', { bubbles: true })); } if (o) o.value = m.a.nota; F.monto = String(m.a.monto);
  document.querySelectorAll('#sheetIn .seg button').forEach(b => { const t = b.textContent.trim(); if (GAS183.includes(t)) b.classList.toggle('on', t === m.a.cat); else if (/^(efectivo|transferencia)$/i.test(t)) b.classList.toggle('on', t.toLowerCase() === m.a.medio); });
}
SUG134.push('¿Qué concluimos para la otra semana?');

// ---------- Lo que hay en cada parte de la app, para que contesten cualquier pregunta ----------
function todo183() {
  const L = [], h = HOY(), mes = h.slice(0, 7), T = f => tNom(f), K = orden176(), sv = K.filter(k => !ventaK132(k));
  if (sv.length) L.push(`CARGAS SIN VENDER: ${sv.slice(0, 3).map(k => `${T(k.fecha)}, ${kg98(suma(comprasDe(k), kgNeto))}, ${k.estado === 'abierta' ? 'abierta' : 'cerrada'}${k.compId ? ', a ' + comp(k.compId).nombre.trim() : ''}${((k.mz || {}).fotos || [])[0] ? `, con foto de la caja${okRev132(k.mz.rev) ? ' ' + rango175(k.mz.rev) : ''}` : ''}`).join('; ')}.`);
  const A = K.filter(k => real132(k) || okRev132((k.mz || {}).rev)).slice(0, 5); if (A.length) L.push(`ANÁLISIS DE LA PLANTA por carga: ${A.map(k => { const r = real132(k); return `${T(k.fecha)}: ${okRev132((k.mz || {}).rev) ? `la foto de la caja daba ${rango175(k.mz.rev)}, ` : ''}${r ? `la planta ${r.b != null ? `dio ${r.b}%` : r.t.toLowerCase()}` : 'falta el papel'}`; }).join('; ')}.`);
  const G = {}; S.gastos.filter(g => g.fecha.startsWith(mes)).forEach(g => { G[g.cat] = (G[g.cat] || 0) + num(g.monto); }); if (Object.keys(G).length) L.push(`GASTOS DEL MES: ${Object.entries(G).map(([c, m]) => `${c} ${clp(m)}`).join(', ')}.`);
  L.push(`CAJAS TUYAS QUE TIENE CADA UNO: ${S.productores.map(p => `${cor153(p.nombre)} ${Math.max(0, tiene98(p.id))}`).join(', ')}${stockCajas().n !== null ? `; vacías en la casa ${stockCajas().n}` : ''}.`);
  const O = S.compras.filter(c => c.revIA || c.revPend).sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 5); if (O.length) L.push(`ÚLTIMAS FOTOS DE FRUTA: ${O.map(c => `${cor153(prod(c.prodId).nombre)} ${T(c.fecha)} ${c.revIA ? rango175(c.revIA) || 'no se veía fruta' : 'pendiente'}`).join('; ')}.`);
  L.push('QUÉ PUEDES ANOTAR TÚ si te lo dice por escrito: lo que un productor cuenta de su cosecha, cajas que dejó, kilos, cajas, precio y vale de una compra, venta, guía, horarios de plantas y apuntes; un adelanto o un gasto se deja listo para que él guarde. No puedes pagar, llamar ni mandar mensajes.');
  return L.join('\n');
}
const sab183 = _f => function () { const r = _f.apply(this, arguments); if (esSec() || typeof r !== 'string') return r; try { return `${r}\n${todo183()}`; } catch (e) { console.error('v183', e); return r; } };
hechos134 = sab183(hechos134); todo107 = sab183(todo107);
TEMA151.push([/carga|vend|venta|sali/, /^CARGAS SIN VENDER/], [/analisis|calidad|planta|porcentaje|foto|recib|rechaz/, /^(ANÁLISIS DE LA PLANTA|ÚLTIMAS FOTOS)/], [/gast|plata|peaje|combust|petrol/, /^GASTOS DEL MES/], [/caja|bandeja/, /^CAJAS TUYAS/], [/anot|registr|guard|pued/, /^QUÉ PUEDES ANOTAR/]);

document.head.insertAdjacentHTML('beforeend', `<style>
.cz183{display:flex;align-items:center;gap:14px;width:100%;box-sizing:border-box;min-height:68px;margin:12px 0 0;padding:10px 14px;border:2px dashed color-mix(in srgb,var(--ac) 70%,transparent);border-radius:18px;background:none;color:var(--tx);font:inherit;text-align:left;cursor:pointer}.cz183.ok{border:2px solid var(--ok)}
.cz183 i{flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:12px;background:center/cover color-mix(in srgb,var(--tx) 9%,transparent)}.cz183 svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round}.cz183 b{display:block;font-size:17px;line-height:1.2}.cz183 small{display:block;margin-top:2px;font-size:15px;line-height:1.3;color:var(--tx2)}
</style>`);
render();
