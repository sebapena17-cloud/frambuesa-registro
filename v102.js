'use strict';
// v102: cuándo entra la secretaria. Su app avisa cada 20 segundos mientras la tiene a la vista, con las pantallas que miró; el registro vive en el servidor y solo lo lee el dueño.
// Volver antes de 10 minutos cuenta como la misma visita.
const VI102 = { L: [], N: {}, ok: false, k: 'fr-visita' };
const lee102 = () => { try { return JSON.parse(localStorage.getItem(VI102.k)) || {}; } catch (e) { return {}; } };
// La visita de ahora: si la app estuvo más de 10 minutos sin verse, parte una nueva
function visita102() { let o = lee102(); if (!o.id || Date.now() - o.t > 600000) o = { id: crypto.randomUUID(), l: [] }; o.l = o.l || []; o.t = Date.now(); return o; }
// Nombre de lo que está en pantalla, por ejemplo "Caja" o "Compras: Vale N° 12"
function donde102() {
  const lim = t => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  const k = vista.split('/')[0]; let n = { inicio: 'Inicio', comprar: 'Compras', vender: 'Ventas', caja: 'Caja', mas: 'Más', pagos: 'Pagos' }[k] || lim(k);
  if (vista.includes('/')) n = lim(document.querySelector('main h1, h1')?.textContent) || n;
  if ($('#chat101')) return 'Chat con Leonidas'; if ($('#cua77')) return 'Cuaderno de vales';
  if ($('#sheet').classList.contains('on')) { const h = $('#sheetIn'), t = lim(h.querySelector('h1,h2,h3')?.textContent), q = lim(h.querySelector('.bol-quien')?.textContent), d = (h.querySelector('.bol-sub')?.textContent.match(/\d{2}-\d{2}-\d{4}/) || [])[0]; if (t && q) return `${t}, ${q}${d ? ', ' + d : ''}`.slice(0, 80); if (t) n = `${n}: ${t}`; }
  return n.slice(0, 80);
}
const mira102 = () => NB.rol === 'secretaria' && document.visibilityState === 'visible';
function cuenta102() {
  if (!mira102()) return; const o = visita102(), n = donde102(); let x = o.l.find(y => y.n === n);
  if (!x && o.l.length < 60) o.l.push(x = { n, s: 0 }); if (x) x.s++; o.en = n; localStorage.setItem(VI102.k, JSON.stringify(o));
}
async function latido102(fin) {
  if (NB.rol !== 'secretaria' || !navigator.onLine || !(fin || mira102())) return;
  const o = visita102(); localStorage.setItem(VI102.k, JSON.stringify(o));
  try { await NB.sb.rpc('fr_visita', { p_id: o.id, p_equipo: /iPhone|Android|Mobile/i.test(navigator.userAgent) ? 'Celular' : 'Computador', p_vistas: { en: o.en || '', l: o.l } }); } catch (e) {}
}
const _es102 = entrarSecretaria;
entrarSecretaria = async function () { const r = await _es102.apply(this, arguments); latido102(); setInterval(cuenta102, 1000); setInterval(() => latido102(), 20000); return r; };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { latido102(); traer102(); } else latido102(true); });

async function traer102() {
  if (NB.rol !== 'dueno' || !navigator.onLine) return;
  try {
    const [v, a] = await Promise.all([NB.sb.from('frambuesa_visitas').select('id,email,inicio,ultimo,equipo,vistas').order('inicio', { ascending: false }).limit(1000), NB.sb.from('frambuesa_acceso').select('email,nombre').eq('rol', 'secretaria')]);
    if (v.error || a.error) return;
    VI102.L = v.data; VI102.N = Object.fromEntries(a.data.map(x => [x.email, x.nombre || 'Secretaria'])); VI102.ok = true; pintaNube(); if ($('#vis102')) $('#vis102').innerHTML = lista102();
  } catch (e) {}
}
const _ed102 = entrarDueno;
entrarDueno = async function () { const r = await _ed102.apply(this, arguments); traer102(); setInterval(() => { if (document.visibilityState === 'visible') traer102(); }, 20000); return r; };

const ahora102 = v => Date.now() - new Date(v.ultimo) < 60000;
const dia102 = iso => { const d = new Date(iso); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const hora102 = iso => new Date(iso).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false });
const nom102 = v => VI102.N[v.email] || v.email;
function tit102(f) { if (f === HOY()) return 'Hoy'; if (f === masDias(HOY(), -1)) return 'Ayer'; const t = new Date(f + 'T12:00').toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' }); return t[0].toUpperCase() + t.slice(1); }
const semana102 = () => VI102.L.filter(v => dia102(v.inicio) >= lunes(HOY())).length;
const veces102 = n => n === 1 ? '1 vez' : n + ' veces';
function linea102() {
  if (NB.rol !== 'dueno' || !VI102.ok || !(VI102.L.length || Object.keys(VI102.N).length) || (typeof PREV89 !== 'undefined' && PREV89)) return '';
  const v = VI102.L[0], on = v && ahora102(v);
  const t = !v ? 'La secretaria todavía no entra' : on ? `La secretaria está conectada ahora${v.vistas?.en ? ', mirando ' + v.vistas.en : ''}` : `La secretaria entró ${haceTxt(v.ultimo)}, ${veces102(semana102())} esta semana`;
  return `<button class="nube90 ${on ? '' : 'off102'}" onclick="hojaVisitas()"><i></i><span>${esc(t)}</span><b>›</b></button>`;
}
const _tn102 = tarjetaNube;
tarjetaNube = function () { const h = _tn102.apply(this, arguments), l = linea102(); return l ? `<div id="nubeCard">${h.replace('id="nubeCard"', '')}${l}</div>` : h; };
const dur102 = s => s < 60 ? s + ' s' : Math.round(s / 60) + ' min';
function vio102(v) {
  const A = [...(v.vistas?.l || [])].filter(x => x && x.n && num(x.s) >= 2).sort((a, b) => b.s - a.s), T = VI102.ab === v.id ? A : A.slice(0, 5);
  if (!A.length) return ''; const m = Math.max(...A.map(x => num(x.s)));
  return `<div class="v102">${T.map(x => `<div><span>${esc(x.n)}</span><b>${dur102(num(x.s))}</b><i style="width:${Math.max(3, Math.round(num(x.s) / m * 100))}%"></i></div>`).join('')}${A.length > 5 ? `<button type="button" onclick="VI102.ab=${VI102.ab === v.id ? 'null' : `'${esc(v.id)}'`};$('#vis102').innerHTML=lista102()">${VI102.ab === v.id ? 'Ver menos' : `Ver ${A.length - 5} más`}</button>` : ''}</div>`;
}
function lista102() {
  const L = VI102.L, hoy = L.filter(v => dia102(v.inicio) === HOY()).length, D = {}; L.forEach(v => (D[dia102(v.inicio)] = D[dia102(v.inicio)] || []).push(v));
  const varias = new Set(L.map(v => v.email)).size > 1;
  if (!L.length) return '<p class="sub">Todavía no entra. Cuando lo haga, aparece aquí con la hora.</p>';
  return `<div class="k102"><div><b>${hoy}</b><span>Hoy</span></div><div><b>${semana102()}</b><span>Esta semana</span></div><div><b>${L.length}</b><span>En total</span></div></div>` +
    Object.entries(D).slice(0, 60).map(([f, A]) => `<div class="d102"><b>${tit102(f)}</b><span>${veces102(A.length)}</span></div>${A.map(v => { const m = Math.round((new Date(v.ultimo) - new Date(v.inicio)) / 60000); return `<div class="f84"><span>${hora102(v.inicio)}${varias ? ', ' + esc(nom102(v)) : ''}${v.equipo ? ', ' + esc(v.equipo.toLowerCase()) : ''}</span><b>${ahora102(v) ? '<em>Conectada ahora</em>' : m < 1 ? 'menos de 1 min' : m + ' min'}</b></div>${vio102(v)}`; }).join('')}`).join('');
}
function hojaVisitas() { hoja(`<h3>Entradas de la secretaria</h3><p class="sub">Solo tú ves esto.</p><div id="vis102">${lista102()}</div><button class="btn" onclick="cerrar()">Cerrar</button>`); traer102(); }
document.head.insertAdjacentHTML('beforeend', `<style>.nube90.off102 i{background:var(--tx2);opacity:.5}
.k102{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 4px}.k102 div{background:var(--card2);border-radius:14px;padding:12px 8px;text-align:center}.k102 b{display:block;font-size:26px;line-height:1.15}.k102 span{font-size:13px;color:var(--tx2)}
.d102{display:flex;justify-content:space-between;margin:16px 0 4px}.d102 span{color:var(--tx2);font-size:14px}#vis102 .f84{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--line)}#vis102 .f84{border-bottom:0}.v102{background:var(--card2);border-radius:14px;padding:6px 12px;margin:0 0 10px}.v102 div{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:7px 0;font-size:15px}.v102 span{min-width:0;overflow-wrap:anywhere}.v102 b{white-space:nowrap}.v102 i{grid-column:1/-1;height:4px;border-radius:2px;background:var(--ac)}.v102 button{border:0;background:none;color:var(--ac);font:inherit;font-size:15px;min-height:44px;padding:0}#vis102 em{font-style:normal;color:var(--ok)}</style>`);
