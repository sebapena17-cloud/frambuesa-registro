'use strict';
// v129: que la fruta no se pase. Un reloj por productor desde su última cosecha. La compra prueba que cosechó ese día; si pasaron más de 3 días sin saber, se le pregunta.
// Cada 2 o 3 días en plena cosecha (Portal Frutícola); con 30° o más, a los 2. Entre la primera cosecha y la segunda flor cada uno queda en pausa. Regla vista en el consejo.
const cos129 = () => (S.cfg.cosecha = S.cfg.cosecha || {}), VER129 = { todos: false }, ORD129 = { pasa: 0, pregunta: 1, toca: 2, espera: 3, pausa: 4 };
const esSi129 = d => d.v === 'si' || d.v === 'tarde';
// El día de cosecha que se está mirando: el elegido si es Sí, o el Sí que viene
function dia129(d) { const D = dias112(), h = new Date().getHours(); if (d && esSi129(d) && !(d.f === HOY() && h >= 14)) return d; const f = d ? d.f : HOY(); return D.find(x => x.f >= f && esSi129(x) && !(x.f === HOY() && h >= 11)) || null; }
function reloj129(p, obj) {
  const c = cos129()[p.id] || {}, u = S.compras.reduce((m, x) => x.prodId === p.id && x.fecha > m ? x.fecha : m, ''); if (!u && !c.t) return null;
  const resp = c.t && c.t >= u, f = resp && c.f ? c.f : u, sabe = resp ? c.t : u, cj = (ritmo128(p, HOY()) || {}).cj || 0, hoy = HOY(), a = obj ? obj.f : hoy, dd = f ? diasEntre(f, a) : null, preg = c.q === hoy && !(c.t === hoy);
  if (resp && c.p) return { p, k: 'pausa', cj, dd, preg, toca: diasEntre(c.pr || c.t, hoy) >= 7, desde: c.t };
  if (diasEntre(sabe, hoy) > 3) return { p, k: 'pregunta', cj, dd: diasEntre(u || f, hoy), preg };
  let cal = false; Object.keys(max122).forEach(x => { if (x >= hoy && x <= a && max122[x] >= 30) cal = true; });
  const lim = cal ? 2 : 3, sig = obj && dias112().find(x => x.f > obj.f && esSi129(x)), k = dd > lim || (resp && c.mas) ? 'pasa' : dd >= 2 || (cal && dd >= 1) ? 'toca' : dd >= 1 && obj && (!sig || diasEntre(f, sig.f) > lim) ? 'toca' : 'espera';
  return { p, k, cj, dd, preg, cal, ade: k === 'toca' && dd < 2 && !cal, mas: resp && c.mas };
}
const lista129 = obj => lista111().map(p => reloj129(p, obj)).filter(Boolean).sort((a, b) => ORD129[a.k] - ORD129[b.k] || (b.dd || 0) - (a.dd || 0) || b.cj - a.cj);
const nom129 = p => esc(p.nombre.trim().split(' ')[0]), nd129 = n => `${n} ${n === 1 ? 'día' : 'días'}`;
function msj129(p, obj, pausa) {
  const n = p.nombre.trim().split(' ')[0]; if (pausa) return `Hola ${n}, ¿cómo va la segunda flor? ¿Ya tiene fruta madurando? Es para organizar cuándo paso.`;
  return `Hola ${n}, ¿qué día cosechó por última vez y cómo está la fruta? ${obj ? `${obj.f === HOY() ? 'Hoy' : obj.f === tMas(HOY(), 1) ? 'Mañana' : 'El ' + tNom(obj.f)} se ve bueno para cosechar, de ${obj.va ? `${obj.va[0]} a ${obj.va[1]}` : '7 a 14'}, y yo paso en la tarde.` : 'Es para organizar cuándo paso.'}`;
}
function fila129(r, obj) {
  const n = num111(r.p.tel), id = r.p.id, T = { pasa: 'Cosecha primero', pregunta: 'No sé, pregúntale', toca: 'Le toca', espera: 'Puede esperar', pausa: 'En pausa' }[r.k];
  const sub = r.k === 'pregunta' ? `Le compraste hace ${nd129(r.dd)}` : r.k === 'pausa' ? (r.toca ? 'Pregúntale por la segunda flor' : 'Hasta la segunda flor') : r.k === 'pasa' ? 'Que aparte la blanda' : r.k === 'espera' ? 'La fruta aguanta' : r.ade ? 'Adelanta, después no hay día bueno' : r.cal ? 'Con calor madura antes' : r.cj ? `Cerca de ${r.cj} cajas` : 'Está en su punto';
  const pide = r.k === 'pregunta' || (r.k === 'pausa' && r.toca), wa = (t, x) => `<a href="https://wa.me/${n.slice(1)}?text=${encodeURIComponent(t)}" target="_blank" rel="noopener" onclick="preg129('${id}')">${x}</a>`;
  const b = pide ? (r.preg || !n ? `<button type="button" onclick="resp129('${id}')">Anotar</button>` : wa(msj129(r.p, obj, r.k === 'pausa'), 'Preguntar')) : r.k === 'pausa' ? `<button type="button" onclick="resp129('${id}')">Cambiar</button>` : (r.k === 'pasa' || r.k === 'toca') && n && obj ? `<a href="https://wa.me/${n.slice(1)}?text=${encodeURIComponent(msj112(r.p, obj))}" target="_blank" rel="noopener">Avisar</a>` : `<button type="button" onclick="resp129('${id}')">Cambiar</button>`;
  return `<div class="f129 k-${r.k}"><button type="button" class="n" onclick="resp129('${id}')" aria-label="Anotar cuándo cosechó ${nom129(r.p)}"><em>${r.k === 'pregunta' ? '?' : r.k === 'pausa' ? 'II' : r.mas ? r.dd + '+' : r.dd}</em><span><b>${nom129(r.p)}</b><strong>${T}</strong><small>${sub}</small></span></button>${b}</div>`;
}
// Qué hacer ahora, en una frase
function guia129(L, obj) {
  const c = k => L.filter(r => r.k === k), q = c('pregunta'), v = [...c('pasa'), ...c('toca')], dia = obj ? (obj.f === HOY() ? 'Hoy' : obj.f === tMas(HOY(), 1) ? 'Mañana' : cap112(tNom(obj.f))) : '', y = A => A.length > 1 ? A.slice(0, -1).join(', ') + ' y ' + A[A.length - 1] : A[0];
  const sq = q.filter(r => !r.preg);
  if (q.length) return { t: sq.length ? (sq.length > 3 ? `Pregúntales a ${sq.length} productores cuándo cosecharon` : `Pregúntale a ${y(sq.map(r => nom129(r.p)))} cuándo cosechó`) : 'Anota lo que te respondieron', s: v.length && obj ? `${dia} pasa por ${y(v.map(r => nom129(r.p)))}` : obj ? `Para armar la vuelta del ${tNom(obj.f)}` : 'Así sé a quién ir primero' };
  if (v.length) return obj ? { t: `${dia} pasa por ${y(v.map(r => nom129(r.p)))}`, s: `${obj.va ? `Cosechan de ${obj.va[0]} a ${obj.va[1]}. ` : ''}${v.some(r => r.k === 'pasa') ? 'Los rojos primero y con la blanda aparte.' : 'Parte por el que lleva más días.'}` } : { t: 'No se ve un día bueno para cosechar', s: 'Avísales que la revisen y aparten la blanda' };
  if (L.length && c('pausa').length === L.length) return { t: 'Esperando la segunda flor', s: 'Suele venir de febrero a abril' };
  return { t: 'Nadie está atrasado', s: 'La fruta aguanta por ahora' };
}
function seccion129(d, corta) {
  const obj = dia129(d), L = lista129(obj); if (!L.length) return ''; const g = guia129(L, obj), M = corta && !VER129.todos ? L.slice(0, 3) : L;
  return `<section class="cj93 s129" data-c="${corta ? 1 : 0}"><small>Que no se pase la fruta</small><h2>${g.t}</h2><p>${g.s}</p>${M.map(r => fila129(r, obj)).join('')}${L.length > M.length ? `<button type="button" class="v129" onclick="VER129.todos=true;pone129()">Ver los ${L.length}</button>` : ''}</section>`;
}
quien128 = d => esSec() ? '' : seccion129(d, false) + (esSi129(d) ? '' : `<button type="button" class="btn p" onclick="avisa112('${d.f}')">Avisar que no cosechen</button>`);
function pone129() { if (vista === 'mas/clima') return pone112(); const e = document.querySelector('.s129'); if (e) e.outerHTML = seccion129(null, true) || '<section class="s129" hidden></section>'; }
function preg129(id) { const c = cos129(); c[id] = { ...(c[id] || {}), q: HOY() }; guardar(); setTimeout(pone129, 600); }
function resp129(id) {
  const p = prod(id), c = cos129()[id] || {}, n = num111(p.tel), b = (k, t, s) => `<button type="button" onclick="anota129('${id}','${k}')"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</button>`;
  hoja(`<h3>¿Cuándo cosechó ${nom129(p)}?</h3><div class="r129">${b('0', 'Hoy')}${b('1', 'Ayer')}${b('2', 'Hace 2 días')}${b('3', 'Hace 3 días')}${b('4', 'Hace más', 'La fruta puede estar pasada')}${b('p', 'No le queda', 'Hasta la segunda flor')}</div>
   ${c.p ? '<p class="sub">Está en pausa. Si ya tiene fruta de nuevo, marca cuándo cosechó.</p>' : ''}${n ? `<a class="btn" href="tel:${n}">Llamar a ${nom129(p)}</a>` : `<button class="btn" onclick="tel111('${id}')">Poner su número</button>`}<button class="btn" onclick="cerrar()">Cerrar</button>`);
}
function anota129(id, k) {
  const c = cos129(), h = HOY(); c[id] = k === 'p' ? { ...(c[id] || {}), t: h, p: 1, pr: h, q: '' } : { t: h, f: tMas(h, -Number(k)), ...(k === '4' ? { mas: 1 } : {}) };
  guardar(); cerrar(); toast(k === 'p' ? 'En pausa. Te recuerdo preguntarle cada semana' : 'Anotado'); pone129();
}
// Preguntar por la segunda flor reinicia la semana
const _pr129 = preg129; preg129 = function (id) { const c = cos129()[id]; if (c && c.p) c.pr = HOY(); return _pr129(id); };
const _ai129 = armarInicio; armarInicio = function () {
  const r = _ai129.apply(this, arguments); if (esSec()) return r; const t = document.querySelector('#app main .ti112'); if (t && !document.querySelector('#app main .s129')) { VER129.todos = false; t.insertAdjacentHTML('afterend', seccion129(null, true) || '<section class="s129" hidden></section>'); } return r;
};
const _po129 = pone112; pone112 = function () { const r = _po129.apply(this, arguments); if (vista !== 'mas/clima') pone129(); return r; };
// Leonidas también lo sabe
const _da129 = datos101; datos101 = function () {
  const r = _da129.apply(this, arguments); if (typeof r !== 'string') return r;
  try { const obj = dia129(null), L = lista129(obj); return `${r}\nMADURACIÓN: la frambuesa se cosecha cada 2 o 3 días, y a los 2 con calor. Primera cosecha en diciembre y enero; la segunda flor suele dar fruta de febrero a abril; Sebastián dijo el 24-12-2026 que todavía no llegaba. Próximo día bueno: ${obj ? tNom(obj.f) : 'ninguno a la vista'}. ${L.map(e => `${e.p.nombre.trim().split(' ')[0]}: ${{ pasa: 'atrasado, primero', pregunta: 'sin confirmar, hay que preguntarle', toca: 'le toca', espera: 'puede esperar', pausa: 'en pausa hasta la segunda flor' }[e.k]}${e.dd !== null ? `, ${e.dd} días` : ''}`).join('; ')}.`; } catch { return r; }
};
document.head.insertAdjacentHTML('beforeend', `<style>
.s129>small{font-size:15px;color:var(--tx2)}.s129>h2,#cl127 .s129 h2{margin:3px 0 0!important;font-size:21px;line-height:1.2;letter-spacing:-.01em}.s129>p{margin:4px 0 12px;font-size:15px;line-height:1.3;color:var(--tx2)}
.f129{display:flex;align-items:center;gap:10px;min-height:72px;border-top:1px solid var(--line)}.f129 .n{flex:1;min-width:0;display:flex;align-items:center;gap:12px;padding:8px 0;border:0;background:none;color:var(--tx);font:inherit;text-align:left;cursor:pointer}
.f129 em{flex:none;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:19px;font-weight:800;color:#fff;background:#6B6B72}.f129.k-pasa em{background:#D93025}.f129.k-toca em{background:#9A6700}.f129.k-espera em{background:#16935A}.f129.k-pausa em{font-size:15px;letter-spacing:.08em}
.f129 span b{display:block;font-size:17px;line-height:1.2}.f129 strong{display:block;font-size:15px;line-height:1.25}.f129.k-pasa strong{color:var(--bad)}.f129.k-espera strong{color:var(--ok)}.f129 span small{display:block;font-size:14px;line-height:1.25;color:var(--tx2)}
.f129>a,.f129>button:not(.n){flex:none;display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border:0;border-radius:13px;font:inherit;font-size:15px;font-weight:700;text-decoration:none;color:#fff;background:#1F8F4E;cursor:pointer}.f129>button:not(.n){color:var(--tx);background:color-mix(in srgb,var(--tx) 10%,transparent)}
.v129{display:block;width:100%;min-height:46px;margin-top:6px;border:0;border-top:1px solid var(--line);background:none;color:var(--tx);font:inherit;font-size:16px;font-weight:700;cursor:pointer}
.r129{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}.r129 button{min-height:64px;padding:8px 10px;border:0;border-radius:16px;background:color-mix(in srgb,var(--tx) 9%,transparent);color:var(--tx);font:inherit;cursor:pointer}.r129 b{display:block;font-size:17px}.r129 small{display:block;font-size:13px;line-height:1.2;color:var(--tx2)}
</style>`);
render();
