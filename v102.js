'use strict';
// v102: cuándo entra la secretaria. Su app avisa cada minuto mientras la tiene a la vista; el registro vive en el servidor y solo lo lee el dueño.
// Volver antes de 10 minutos cuenta como la misma visita.
const VI102 = { L: [], N: {}, ok: false, k: 'fr-visita' };
async function latido102() {
  if (NB.rol !== 'secretaria' || document.visibilityState !== 'visible' || !navigator.onLine) return;
  let o = {}; try { o = JSON.parse(localStorage.getItem(VI102.k)) || {}; } catch (e) {}
  if (!o.id || Date.now() - o.t > 600000) o.id = crypto.randomUUID();
  o.t = Date.now(); localStorage.setItem(VI102.k, JSON.stringify(o));
  try { await NB.sb.rpc('fr_visita', { p_id: o.id, p_equipo: /iPhone|Android|Mobile/i.test(navigator.userAgent) ? 'Celular' : 'Computador' }); } catch (e) {}
}
const _es102 = entrarSecretaria;
entrarSecretaria = async function () { const r = await _es102.apply(this, arguments); latido102(); setInterval(latido102, 60000); return r; };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { latido102(); traer102(); } });

async function traer102() {
  if (NB.rol !== 'dueno' || !navigator.onLine) return;
  try {
    const [v, a] = await Promise.all([NB.sb.from('frambuesa_visitas').select('email,inicio,ultimo,equipo').order('inicio', { ascending: false }).limit(1000), NB.sb.from('frambuesa_acceso').select('email,nombre').eq('rol', 'secretaria')]);
    if (v.error || a.error) return;
    VI102.L = v.data; VI102.N = Object.fromEntries(a.data.map(x => [x.email, x.nombre || 'La secretaria'])); VI102.ok = true; pintaNube(); if ($('#vis102')) $('#vis102').innerHTML = lista102();
  } catch (e) {}
}
const _ed102 = entrarDueno;
entrarDueno = async function () { const r = await _ed102.apply(this, arguments); traer102(); setInterval(() => { if (document.visibilityState === 'visible') traer102(); }, 60000); return r; };

const ahora102 = v => Date.now() - new Date(v.ultimo) < 150000;
const dia102 = iso => { const d = new Date(iso); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const hora102 = iso => new Date(iso).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false });
const nom102 = v => VI102.N[v.email] || v.email;
function tit102(f) { if (f === HOY()) return 'Hoy'; if (f === masDias(HOY(), -1)) return 'Ayer'; const t = new Date(f + 'T12:00').toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' }); return t[0].toUpperCase() + t.slice(1); }
const semana102 = () => VI102.L.filter(v => dia102(v.inicio) >= lunes(HOY())).length;
const veces102 = n => n === 1 ? '1 vez' : n + ' veces';
function linea102() {
  if (NB.rol !== 'dueno' || !VI102.ok || !(VI102.L.length || Object.keys(VI102.N).length) || (typeof PREV89 !== 'undefined' && PREV89)) return '';
  const v = VI102.L[0], on = v && ahora102(v);
  const t = !v ? `${Object.values(VI102.N)[0]} todavía no entra` : on ? `${nom102(v)} está conectada ahora` : `${nom102(v)} entró ${haceTxt(v.ultimo)}, ${veces102(semana102())} esta semana`;
  return `<button class="nube90 ${on ? '' : 'off102'}" onclick="hojaVisitas()"><i></i><span>${esc(t)}</span><b>›</b></button>`;
}
const _tn102 = tarjetaNube;
tarjetaNube = function () { const h = _tn102.apply(this, arguments), l = linea102(); return l ? `<div id="nubeCard">${h.replace('id="nubeCard"', '')}${l}</div>` : h; };
function lista102() {
  const L = VI102.L, hoy = L.filter(v => dia102(v.inicio) === HOY()).length, D = {}; L.forEach(v => (D[dia102(v.inicio)] = D[dia102(v.inicio)] || []).push(v));
  const varias = new Set(L.map(v => v.email)).size > 1;
  if (!L.length) return '<p class="sub">Todavía no entra. Cuando lo haga, aparece aquí con la hora.</p>';
  return `<div class="k102"><div><b>${hoy}</b><span>Hoy</span></div><div><b>${semana102()}</b><span>Esta semana</span></div><div><b>${L.length}</b><span>En total</span></div></div>` +
    Object.entries(D).slice(0, 60).map(([f, A]) => `<div class="d102"><b>${tit102(f)}</b><span>${veces102(A.length)}</span></div>${A.map(v => { const m = Math.round((new Date(v.ultimo) - new Date(v.inicio)) / 60000); return `<div class="f84"><span>${hora102(v.inicio)}${varias ? ', ' + esc(nom102(v)) : ''}${v.equipo ? ', ' + esc(v.equipo.toLowerCase()) : ''}</span><b>${ahora102(v) ? '<em>Conectada ahora</em>' : m < 1 ? 'menos de 1 min' : m + ' min'}</b></div>`; }).join('')}`).join('');
}
function hojaVisitas() { hoja(`<h3>Entradas de la secretaria</h3><p class="sub">Solo tú ves esto.</p><div id="vis102">${lista102()}</div><button class="btn" onclick="cerrar()">Cerrar</button>`); traer102(); }
document.head.insertAdjacentHTML('beforeend', `<style>.nube90.off102 i{background:var(--tx2);opacity:.5}
.k102{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 4px}.k102 div{background:var(--card2);border-radius:14px;padding:12px 8px;text-align:center}.k102 b{display:block;font-size:26px;line-height:1.15}.k102 span{font-size:13px;color:var(--tx2)}
.d102{display:flex;justify-content:space-between;margin:16px 0 4px}.d102 span{color:var(--tx2);font-size:14px}#vis102 .f84{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--line)}#vis102 em{font-style:normal;color:var(--ok)}</style>`);
