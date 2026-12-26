'use strict';
// v173: la planta la elige Sebastián. Antes la app marcaba Vitafood sola y la lista para cambiarla estaba escondida al final.
// Botones con cada planta en Inicio, al cerrar la carga, en el aviso y en la venta. La que conviene sale como dato, sin marcarla.
const nom173 = c => (c.nombre || '').trim(), carga173 = i => cargas().find(k => k.id === i), venta173 = k => S.ventas.find(v => v.cargaId === k.id);
function botones173(sel, x, re) {
  return `<div class="pl173">${S.compradores.map(c => { const p = x && [x.a, x.b].find(q => q.c.id === c.id), on = c.id === sel;
    return `<button type="button" class="${on ? 'on' : ''}" aria-pressed="${on}" onclick="event.stopPropagation();${re}('${c.id}')"><i></i><span><b>${esc(nom173(c))}</b><small>${p ? `Te deja ${clp(Math.round(p.real))} por kilo${p.km != null ? `, a ${coma135(p.km)} km` : ''}` : num(c.precio) ? `Paga ${clp(num(c.precio))} por kilo` : 'Sin precio anotado'}</small></span></button>`; }).join('')}</div>`;
}
const dato173 = x => x ? `<p class="dt173">${esc(tit136(x))}</p>` : '';
// Cambia la planta de una carga y rehace los km del recorrido si ya estaban puestos
async function planta173(k, cid) {
  if (!k || !cid || k.compId === cid) return; const antes = k.compId; k.compId = cid; k._mod = new Date().toISOString();
  anotar('Eligió la planta', `${nom173(comp(cid))}, carga del ${fec(k.fecha)}`); guardar();
  if (!num(k.km) || !antes) return;
  try { const { P, K } = puntosCarga(k, cid); if (P.length < 3) return; const r = await rutaKm(P); if (!r?.tramos?.length || k.compId !== cid) return;
    k.km = Math.round(r.tramos.reduce((s, t, j) => s + (kmFijo(K[j], K[j + 1]) ?? t), 0) * 10) / 10; k.fleteMonto = flete(num(k.km) * factorComb(k));
    const C = comprasDe(k), n = suma(C, kgNeto); C.forEach(c => c.fleteMonto = n ? Math.round(k.fleteMonto * kgNeto(c) / n) : 0); guardar();
  } catch (e) { console.error('v173', e); }
}
const listo173 = cid => { try { sonar('ok'); } catch { } toast(`La llevas a ${nom173(comp(cid))}`); };

// ---------- Inicio, con la carga abierta ----------
function inicio173(cid) { const k = cargaAbierta(); if (!k) return; planta173(k, cid); listo173(cid); const y = scrollY; render(); scrollTo(0, y); }
render = (_r => function () {
  const r = _r.apply(this, arguments); try {
    if (vista !== 'inicio' || esSec()) return r; const k = cargaAbierta(), m = document.querySelector('#app main'); if (!k || !m || !comprasDe(k).length || !S.compradores.length || m.querySelector('.in173')) return r;
    const x = compara136(k.id), H = `<section class="cj93 pl136 in173"><span class="cj93-h"><b>A qué planta la llevo</b></span>${botones173(k.compId, x, 'inicio173')}${dato173(x)}${x ? '<button type="button" class="btn" onclick="hojaPlantas136()">Comparar las plantas</button>' : ''}</section>`;
    m.querySelector('.pl136')?.remove(); const a = m.querySelector('.ca135') || m.querySelector('.fm132') || m.querySelector('.vale2'); a ? a.insertAdjacentHTML('beforebegin', H) : m.insertAdjacentHTML('afterbegin', H);
  } catch (e) { console.error('v173', e); } return r;
})(render);

// ---------- Al cerrar la carga: lo primero ----------
function cierre173(cid) {
  if (!F) return; const k = carga173(F.id); if (!k) return; F.compId = cid; k.compId = cid; k._mod = new Date().toISOString(); guardar(); if (F.kmFuente !== 'gps' && F.kmFuente !== 'mapa') F.kmFuente = 'auto';
  const s = $('#f_compId'); if (s) { s.value = cid; s.dispatchEvent(new Event('change')); } pinta173(); listo173(cid);
}
function pinta173() {
  const b = $('#pl173'); if (!b || !F) return; const k = carga173(F.id), x = k && !esSec() && compara136(k.id), v = k && venta173(k);
  b.innerHTML = v ? `<h2>Se la vendiste a ${esc(nom173(comp(v.compId)))}</h2><button type="button" class="btn" onclick="cerrar();EDITAR51=true;editVenta('${v.id}')">Cambiar la planta en la venta</button>`
    : `<h2>¿A qué planta la llevas?</h2>${botones173(F.compId, x, 'cierre173')}${dato173(x)}`;
}
cerrarCarga = (_c => function () {
  const r = _c.apply(this, arguments); if (!F || !$('#calcK') || !S.compradores.length) return r;
  document.querySelector('#sheetIn .pl136.qu')?.remove(); const s = $('#f_compId') || [...document.querySelectorAll('#sheetIn label')].find(l => l.textContent === 'A qué empresa')?.nextElementSibling;
  if (s) { s.hidden = true; s.style.display = 'none'; const l = s.previousElementSibling; if (l?.tagName === 'LABEL') l.remove(); }
  document.querySelector('#sheetIn .card')?.insertAdjacentHTML('beforebegin', '<div class="card" id="pl173"></div>'); pinta173(); return r;
})(cerrarCarga);
let falta173 = '';
guardarCarga = (_g => function (cierra) {
  if (cierra && F && !F.compId && S.compradores.length && falta173 !== F.id) { falta173 = F.id; $('#pl173')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); $('#pl173')?.classList.add('pide'); return toast('Elige a qué planta la llevas'); }
  return _g.apply(this, arguments);
})(guardarCarga);

// ---------- El aviso a la planta ----------
function aviso173(cid) {
  if (!F || !F._aviso) return; const c = comp(cid); F.compId = cid; F.destino = c.destino || nom173(c); const i = $('#f_destino'); if (i) i.value = F.destino;
  const k = carga173(F._aviso); if (k && !venta173(k)) planta173(k, cid); pintarAviso(); const b = $('#av173'); if (b) b.innerHTML = botones173(cid, null, 'aviso173');
}
avisoEntrega = (_a => function (kid) {
  const r = _a.apply(this, arguments), k = carga173(kid), p = document.querySelector('#sheetIn p.sub'); if (!k || !p || !F || !F._aviso || $('#av173') || !S.compradores.length) return r;
  const v = venta173(k), cid = v ? v.compId : k.compId; p.insertAdjacentHTML('afterend', '<div id="av173"></div>');
  if (cid) aviso173(cid); else { F.compId = ''; F.destino = ''; const i = $('#f_destino'); if (i) i.value = ''; pintarAviso(); $('#av173').innerHTML = botones173('', null, 'aviso173'); }
  $('#avWa')?.addEventListener('click', e => { if (!F?.destino) { e.preventDefault(); e.stopImmediatePropagation(); toast('Elige a qué planta va'); $('#av173')?.scrollIntoView({ block: 'center' }); } }, true); return r;
})(avisoEntrega);

// ---------- La venta: a quién se la vendiste, arriba ----------
const sel173 = () => [...document.querySelectorAll('#sheetIn select')].find(s => /cambioEmp/.test(s.getAttribute('onchange') || ''));
function pintaV173() { const b = $('#ve173'); if (b && F) b.innerHTML = `<h2>¿A qué planta se la vendiste?</h2>${botones173(F.compId, null, 'ventaA173')}`; }
function ventaA173(cid) {
  if (!F || F.compId === cid) return; F.compId = cid; const s = sel173(); if (s) s.value = cid; cambioEmp();
  if (F._nuevo) { F.diasPago = comp(cid).diasPago || ''; const d = $('#f_diasPago'); if (d) d.value = F.diasPago; calcV(); }
  else if (num(F.precio) && num(comp(cid).precio) && num(F.precio) !== num(comp(cid).precio)) toast(`Revisa el precio: sigue en ${clp(num(F.precio))}`);
  try { sonar('ok'); } catch { }
}
cambioEmp = (_c => function () {
  const n = F && F._nuevo, pr = F?.precio, lee = n && F.leidoGuia; const r = _c.apply(this, arguments);
  if (lee && num(pr)) { F.precio = pr; const i = $('#f_precio'); if (i) i.value = pr; calcV(); }   // el precio leído de la guía manda
  try { if ($('#montos54')) pintarMontos54(); } catch { } pintaV173(); return r;
})(cambioEmp);
editVenta = (_e => function (vid) {
  const r = _e.apply(this, arguments); if (!F || F._carga || !$('#f_kgEnv') || !$('#calcV') || $('#ve173')) return r; const s = sel173(), p = document.querySelector('#sheetIn p.sub') || document.querySelector('#sheetIn h3'); if (!s || !p) return r;
  const l = s.previousElementSibling; if (l?.tagName === 'LABEL') l.style.display = 'none'; s.style.display = 'none';
  p.insertAdjacentHTML('afterend', '<div class="card" id="ve173"></div>'); pintaV173();
  if (!vid && F._nuevo) { const k = [...cargas()].filter(x => x.compId && comprasDe(x).length && !venta173(x)).sort((a, b) => b.fecha.localeCompare(a.fecha))[0]; if (k && k.compId !== F.compId) ventaA173(k.compId); }
  return r;
})(editVenta);
// La carga queda con la misma planta de la venta
const junta173 = v => { const k = v && v.cargaId && carga173(v.cargaId); if (k && v.compId && k.compId !== v.compId) planta173(k, v.compId); };
guardarVenta = (_g => function () { const i = F?.id, r = _g.apply(this, arguments); junta173(S.ventas.find(v => v.id === i)); return r; })(guardarVenta);
setTimeout(() => { try { if (!esSec()) S.ventas.forEach(junta173); } catch (e) { console.error('v173', e); } }, 4000);

// ---------- Por chat o por voz: "la voy a llevar a El Huerto" ----------
let UL173 = null;
function sabe173(q) {
  if (esSec()) return null; const t = llano101(q); if (UL173 && UL173.k === t && Date.now() - UL173.t < 12e4) return UL173.r;
  const c = planta148(t); if (!c || /\b(cuant[oa]s?|que planta|cual|conviene|por que|si (la|lo|yo|le|me)|cuando|cajas?|bandejas?|no (la |lo )?(voy|quiero|llev))\b/.test(t)) return null;
  if (!/\b((la|lo) (voy|vamos) a (llevar|dejar|entregar)|(voy|vamos|quiero|prefiero) (a )?(llevar(la)?|dejar(la)?|entregar(la)?) (la )?(carga|fruta|frambuesa|a|al)\b|(voy|vamos) a (llevarla|dejarla|entregarla)|llevar(e|emos)? la (carga|fruta)|la llevo|la llevare|(la carga|la fruta) (va|se va)( hoy| manana)? (a|para|donde))/.test(t)) return null;
  const k = cargaAbierta(); if (!k) return null; planta173(k, c.id); setTimeout(render, 0);
  const n = suma(comprasDe(k), kgNeto), R = { t: 'Anotado, la llevas a', n: nom173(c), L: n ? [['Tu carga', kg98(n)]] : [], nota: '', dir: 1 }; UL173 = { k: t, t: Date.now(), r: R }; return R;
}
const con173 = _f => function (q) { try { const r = sabe173(q); if (r) return r; } catch (e) { console.error('v173', e); } return _f.apply(this, arguments); };
exacto148 = con173(exacto148); local101 = con173(local101); sabe165 = con173(sabe165);
situ166 = (_s => function (raw) { try { if (sabe173(raw)) return null; } catch (e) { console.error('v173', e); } return _s.apply(this, arguments); })(situ166);

document.head.insertAdjacentHTML('beforeend', `<style>
.pl173{display:grid;gap:10px;margin:12px 0 0}.pl173 button{display:flex;align-items:center;gap:14px;width:100%;min-height:72px;margin:0;padding:12px 16px;border:0;border-radius:18px;background:color-mix(in srgb,var(--tx) 8%,transparent);color:var(--tx);font:inherit;text-align:left;cursor:pointer}
.pl173 button i{flex:none;width:26px;height:26px;border-radius:50%;box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--tx) 45%,transparent)}.pl173 button.on{box-shadow:inset 0 0 0 2.5px var(--ok)}.pl173 button.on i{background:var(--ok);box-shadow:none;position:relative}.pl173 button.on i:after{content:'';position:absolute;left:9px;top:5px;width:6px;height:11px;border:solid #fff;border-width:0 2.5px 2.5px 0;transform:rotate(45deg)}
.pl173 span{min-width:0}.pl173 b{display:block;font-size:19px;line-height:1.25;overflow-wrap:anywhere}.pl173 small{display:block;margin-top:2px;font-size:15px;line-height:1.3;color:var(--tx2)}
.dt173{margin:12px 2px 0!important;font-size:15px;line-height:1.35;color:var(--tx2)}#sheetIn #pl173,#sheetIn #ve173{padding:18px 16px;margin:0 0 12px}#pl173 h2,#ve173 h2{margin:0;padding:0;font-size:22px;line-height:1.25}#pl173.pide{box-shadow:inset 0 0 0 2.5px var(--bad)}#av173{margin:0 0 14px}.in173{cursor:default}.in173>.btn{margin:14px 0 0;background:color-mix(in srgb,var(--tx) 9%,transparent)}
</style>`);
render();
