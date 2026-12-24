'use strict';
// v140: precio del combustible de las bencineras de Coihueco, solo. Viene de Bencina en Línea (Comisión Nacional de Energía) por la función frambuesa-tiempo, que lo revisa cada 3 horas y avisa al teléfono si cambia.
// Lo ya anotado no cambia, y si edita algo de otro día se usa el precio que había ese día.
const D140 = { q: null, carga: false }; try { D140.q = JSON.parse(localStorage.getItem('fr-diesel') || 'null'); } catch (e) {}
const cfg140 = () => S.cfg.dies140 ||= { e: 'min' };
const cam140 = () => vehAct()?.tipo === 'Bencina' ? 'b' : 'd';
const nomC140 = () => cam140() === 'b' ? 'Bencina 93' : 'Diésel';
const est140 = k => (D140.q?.l || []).filter(e => num(e[k]) > 500 && num(e[k]) < 5000);
function elige140(k) { const L = est140(k), e = cfg140().e; return e === 'yo' ? null : L.find(x => String(x.id) === String(e)) || [...L].sort((a, b) => a[k] - b[k])[0] || null; }
const hist140 = () => S.cfg.hist140 ||= [{ f: '2000-01-01', d: num(S.cfg.precioDiesel) || 0, b: num(S.cfg.precioBencina) || 0 }];
const precio140 = (f, k) => { const L = hist140().filter(h => h.f <= f && h[k]); return L.length ? L[L.length - 1][k] : 0; };
function anota140() {
  const L = hist140(), u = L[L.length - 1], d = num(S.cfg.precioDiesel) || 0, b = num(S.cfg.precioBencina) || 0; if (u.d === d && u.b === b) return false;
  if (u.f === HOY()) Object.assign(u, { d, b }); else L.push({ f: HOY(), d, b }); S.cfg.hist140 = L.length > 80 ? [L[0], ...L.slice(-79)] : L; return true;
}
function aplica140() {
  if (esSec()) return false; hist140(); const d = elige140('d'), b = elige140('b'); if (d) S.cfg.precioDiesel = d.d; if (b) S.cfg.precioBencina = b.b;
  if (!anota140()) return false; aplicarVeh(); guardar(); return true;
}
async function trae140(ya) {
  if (esSec() || D140.carga || (!ya && D140.q && Date.now() - D140.h0 < 9e5)) return; D140.carga = true;
  try {
    const r = await fetch(NUB112(), { method: 'POST', signal: AbortSignal.timeout(25000), headers: { 'Content-Type': 'application/json', apikey: NUBE.anon || IA_ANON, Authorization: 'Bearer ' + (NUBE.anon || IA_ANON) }, body: '{"que":"diesel"}' }), j = await r.json();
    if (!r.ok || !j.l?.length) throw new Error('sin precios'); D140.q = j; D140.h0 = Date.now(); D140.mal = false; localStorage.setItem('fr-diesel', JSON.stringify(j));
    const p = num(S.cfg.combustible); if (aplica140() && num(S.cfg.combustible) !== p) toast(`${nomC140()} actualizado a ${clp(S.cfg.combustible)}`);
  } catch (e) { D140.mal = true; } D140.carga = false;
  if (vista === 'inicio' && !$('#sheet').classList.contains('on')) pone140(); if ($('#est140')) hojaVeh();
}
// ---------- El precio del día que se hizo el viaje ----------
function con140(f, fn) { const p = f && f < HOY() ? precio140(f, cam140()) : 0, a = S.cfg.combustible; if (!p || p === num(a)) return fn(); S.cfg.combustible = p; try { return fn(); } finally { S.cfg.combustible = a; } }
['calcC', 'calcV', 'calcK'].forEach(n => { const o = window[n]; if (typeof o === 'function') window[n] = function () { return con140(F?.fecha, () => o.apply(this, arguments)); }; });
['guardarCompra', 'guardarVenta', 'guardarCarga'].forEach(n => { const o = window[n]; if (typeof o === 'function') window[n] = function () { const a = S.cfg.combustible, f = F?.fecha, r = con140(f, () => o.apply(this, arguments)); if (f && f < HOY() && num(precio140(f, cam140())) !== num(a)) guardar(); return r; }; });
{ const o = sumarSueltas; window.sumarSueltas = function (i) { const r = con140(cargas().find(k => k.id === i)?.fecha, () => o.apply(this, arguments)); guardar(); return r; }; }

base80 = (_b => function () { const q = window._q80, o = q && lista80(q.t).find(x => x.id === q.oid); return con140(o?.fecha, () => _b.apply(this, arguments)); })(base80);

// ---------- Inicio y Vehículo ----------
const bomba140 = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21V5a2 2 0 012-2h6a2 2 0 012 2v16M2.500 21h13M7 7h4v4H7zM14 12h2a2 2 0 012 2v3a1.700 1.700 0 003.400 0V9l-3-3"/></svg>';
function cambio140() { const L = hist140(), k = cam140(), u = L[L.length - 1], a = L[L.length - 2]; if (!a || !a[k] || !u[k] || a[k] === u[k] || u.f < masDias(HOY(), -7)) return ''; const x = u[k] - a[k]; return `<em class="${x < 0 ? 'ok' : 'mal'}">${x < 0 ? 'Bajó' : 'Subió'} ${clp(Math.abs(x))}</em>`; }
function tarjeta140() { const k = cam140(), e = elige140(k), p = num(S.cfg.combustible); return `<button type="button" class="ds140" onclick="hojaVeh()"><span class="ic140">${bomba140}</span><span><small>${nomC140()} ${e ? 'en ' + esc(e.n) : 'que pusiste tú'}</small><b>${p ? clp(p) : 'Sin precio'}</b></span>${cambio140()}</button>`; }
function pone140() { const m = $('#app main'); if (!m || esSec()) return; m.querySelector('.ds140')?.remove(); const a = m.querySelector('.tc137') || m.querySelector('.ti112'); a ? a.insertAdjacentHTML('afterend', tarjeta140()) : m.insertAdjacentHTML('beforeend', tarjeta140()); }
const _ren140 = render; render = function () { const r = _ren140.apply(this, arguments); try { if (vista === 'inicio') pone140(); } catch (e) { console.error('v140', e); } return r; };
function elegir140(e) { cfg140().e = e; aplica140(); guardar(); hojaVeh(); }
const cuando140 = t => { const [f, h] = String(t || '').split(' '); return !f ? '' : `Informado ${f === HOY() ? 'hoy' : 'el ' + tNom(f)}${h ? ' a las ' + h.slice(0, 5) : ''}`; };
const _hv140 = hojaVeh; hojaVeh = function () {
  _hv140.apply(this, arguments); const h = [...document.querySelectorAll('#sheetIn h3')].find(x => x.textContent.trim() === 'Precio del litro'), fila = h?.nextElementSibling; if (!h || !fila || esSec()) return;
  const k = cam140(), L = est140(k), min = Math.min(...L.map(e => e[k])), u = elige140(k), e = cfg140().e; h.textContent = nomC140() + ' en Coihueco';
  h.insertAdjacentHTML('afterend', `<div id="est140">${L.length ? `<div class="es140">${L.map(x => `<button type="button" class="${u?.id === x.id ? 'on' : ''}" aria-pressed="${u?.id === x.id}" onclick="elegir140('${x.id}')"><small>${esc(x.n)}</small><b>${clp(x[k])}</b><span>${L.length > 1 && x[k] === min ? 'La más barata' : L.length > 1 ? `${clp(x[k] - min)} más` : ''}</span><i>${cuando140(x.t)}</i></button>`).join('')}</div>` : `<p class="sub">${D140.mal ? 'No pude leer los precios. Revisa tu internet.' : 'Buscando los precios.'}</p>`}
   <div class="seg"><button type="button" class="${e !== 'yo' && !L.some(x => String(x.id) === String(e)) ? 'on' : ''}" onclick="elegir140('min')">Siempre la más barata</button><button type="button" class="${e === 'yo' ? 'on' : ''}" onclick="elegir140('yo')">Lo pongo yo</button></div>
   <p class="sub">${e === 'yo' ? 'El precio queda fijo hasta que tú lo cambies.' : 'Se actualiza solo. Toca una bencinera si siempre cargas ahí. Los viajes ya anotados no cambian.'}</p></div>`);
  fila.hidden = e !== 'yo'; if (e !== 'yo') fila.style.display = 'none'; else fila.addEventListener('change', () => { if (anota140()) guardar(); });
  if (!L.length && !D140.mal) trae140(true);
};
const T140 = () => { const L = est140('d'); return L.length ? `COMBUSTIBLE EN COIHUECO HOY: ${L.map(e => `${e.n} diésel ${clp(e.d)}${e.b ? `, bencina 93 ${clp(e.b)}` : ''}`).join('; ')}. La app calcula los viajes con ${clp(S.cfg.combustible)}.` : ''; };
hechos134 = (_h => function () { const r = _h.apply(this, arguments), t = T140(); return t ? r + '\n' + t : r; })(hechos134);
datos101 = (_d => function () { const r = _d.apply(this, arguments), t = T140(); return typeof r === 'string' && t && !esSec() ? r + '\n' + t : r; })(datos101);
document.addEventListener('visibilitychange', () => { if (!document.hidden) trae140(); });
document.head.insertAdjacentHTML('beforeend', `<style>
.ds140{display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;color:var(--tx);background:var(--card);border:0;border-radius:20px;padding:14px 16px;margin:0 0 12px;cursor:pointer}.ds140>span:nth-child(2){flex:1;min-width:0}.ds140 small{display:block;font-size:15px;color:var(--tx2)}.ds140 b{font-size:24px;letter-spacing:-.02em;font-variant-numeric:tabular-nums}.ds140 em{font-style:normal;font-weight:700;font-size:15px;white-space:nowrap}.ds140 em.ok{color:var(--ok)}.ds140 em.mal{color:var(--bad)}
.ic140{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;color:var(--ac);background:color-mix(in srgb,var(--ac) 12%,transparent)}.ic140 svg{width:23px;height:23px}
.es140{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}.es140 button{text-align:left;font:inherit;color:var(--tx);background:var(--card);border:2px solid transparent;border-radius:18px;padding:14px;cursor:pointer}.es140 .on{border-color:var(--ac)}.es140 small{display:block;font-size:16px;font-weight:600}.es140 b{display:block;font-size:28px;line-height:1.2;letter-spacing:-.03em;font-variant-numeric:tabular-nums}.es140 span{display:block;min-height:20px;font-size:15px;font-weight:600}.es140 .on span{color:var(--ok)}.es140 i{display:block;font-style:normal;font-size:14px;line-height:1.3;color:var(--tx2);margin-top:4px}
</style>`);
render(); trae140(true);
