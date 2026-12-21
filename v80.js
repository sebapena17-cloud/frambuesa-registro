'use strict';
// v80: "Combustible y fletes": todos los viajes en una lista (cargas, entregas a la planta, otros viajes),
// cuánto costarían si pagaras tú, y en cada uno quién puso el combustible: Yo, A medias o Mi tata.
// Lo que pone tu tata no se resta de tu ganancia.
const QUIEN80 = [['Todo yo', 'Yo'], ['A medias', 'A medias'], ['Gratis, iba igual', 'Mi tata']];
const lblQ = k => (QUIEN80.find(x => x[0] === (k || 'Todo yo')) || QUIEN80[0])[1];
const fullDe = x => { if (x.fleteFull != null) return num(x.fleteFull); const f = factorComb(x), m = x.fleteMonto != null ? num(x.fleteMonto) : flete(x.km); return f > 0 ? m / f : flete(x.km); };
function viajes80() {
  const L = [];
  cargas().forEach(k => { if (!num(k.km) && !num(k.fleteMonto)) return; const r = resumenCarga(k);
    L.push({ tipo: 'carga', o: k, f: k.fecha, t: `Buscar fruta: ${r.prods} productor${r.prods === 1 ? '' : 'es'}`, d: `${kg(r.neto)} · carga del ${fec(k.fecha).slice(0, 5)}` }); });
  S.compras.filter(c => !c.cargaId && (num(c.km) || num(c.fleteMonto))).forEach(c => L.push({ tipo: 'compra', o: c, f: c.fecha, t: 'Buscar fruta: ' + prod(c.prodId).nombre, d: 'Vale ' + (c.folio || 's/n') }));
  S.ventas.filter(v => num(v.km) || num(v.fleteMonto)).forEach(v => L.push({ tipo: 'venta', o: v, f: v.fecha, t: 'Entregar a ' + comp(v.compId).nombre, d: v.guia ? 'Guía ' + v.guia : '' }));
  S.viajes.forEach(v => L.push({ tipo: 'viaje', o: v, f: v.fecha, t: v.nota || 'Otro viaje', d: '' }));
  L.forEach(x => { x.full = Math.round(fullDe(x.o)); x.paga = Math.round(fleteDe(x.o)); x.km = num(x.o.km); });
  return L.sort((a, b) => b.f.localeCompare(a.f));
}
const PER80 = { p: 'temporada' };
function filtro80(p) {
  const h = HOY();
  if (p === 'semana') { const i = lunes(h), fin = masDias(i, 6); return [f => f >= i && f <= fin, 'Esta semana']; }
  if (p === 'mes') return [f => f.slice(0, 7) === h.slice(0, 7), 'Este mes'];
  return [f => f >= S.cfg.temporadaDesde, 'Esta temporada'];
}
V.m_flete = () => {
  const [ff, tit] = filtro80(PER80.p), L = viajes80().filter(x => ff(x.f));
  const full = suma(L, x => x.full), yo = suma(L, x => x.paga), tata = full - yo, km = suma(L, x => x.km);
  const boletas = suma(S.gastos.filter(g => g.cat === 'Combustible' && ff(g.fecha)), g => num(g.monto));
  const chip = x => { const q = lblQ(x.o.comb); return `<span class="q80 ${q === 'Yo' ? 'yo' : q === 'Mi tata' ? 'ta' : 'me'}">${q}</span>`; };
  return head('Combustible y fletes', 'Todos tus viajes y quién puso el combustible.') + `<main>${volver}
  <div class="chips">${[['semana', 'Semana'], ['mes', 'Mes'], ['temporada', 'Temporada']].map(([k, t]) => `<button class="${PER80.p === k ? 'on' : ''}" onclick="PER80.p='${k}';render()">${t}</button>`).join('')}</div>
  <div class="card c80"><span class="sub">${tit} · ${L.length} viaje${L.length === 1 ? '' : 's'} · ${Math.round(km)} km</span>
   <div class="f80"><span>Si pagaras todo el combustible</span><b>${clp(full)}</b></div>
   <div class="f80"><span>Lo que pagas tú</span><b>${clp(yo)}</b></div>
   <div class="f80 ok80"><span>Lo que puso tu tata</span><b>${clp(tata)}</b></div>
   <p class="sub" style="margin:8px 0 0">Tu ganancia solo descuenta "lo que pagas tú". ${tata > 0 ? `Si un día pagaras todo, ganarías ${clp(tata)} menos.` : ''}</p>
   ${boletas ? `<p class="sub" style="margin:6px 0 0">Boletas de combustible anotadas: ${clp(boletas)}.</p>` : ''}</div>
  <p class="sub" style="margin:4px 4px 8px">Toca un viaje para cambiar quién pagó o los km.</p>
  ${L.map(x => `<div class="item" onclick="editQuien80('${x.tipo}','${x.o.id}')"><div><div class="t">${esc(x.t)}</div><div class="d">${fec(x.f)}${x.km ? ' · ' + Math.round(x.km * 10) / 10 + ' km' : ''}${x.d ? ' · ' + esc(x.d) : ''}</div></div>
   <div class="m" style="text-align:right">${chip(x)}<br><b>${clp(x.paga)}</b>${x.paga !== x.full ? `<br><small class="sub">de ${clp(x.full)}</small>` : ''}</div></div>`).join('') || '<p class="empty">Sin viajes en este período.</p>'}
  <button class="btn" onclick="editViaje()">Anotar otro viaje</button>
  <div class="card"><b>Calculadora</b><label>Km ida y vuelta</label><input id="kmCalc" inputmode="decimal" placeholder="Ej: 30" oninput="$('#flCalc').textContent=clp(flete(this.value))">
  <div class="calc">Costaría: <b id="flCalc">$0</b><br><span class="sub">${clp(costoKm())} por km (${clp(S.cfg.combustible)}/l ÷ ${S.cfg.rend} km/l + ${clp(S.cfg.desgaste)} desgaste)</span></div></div></main>`;
};
const lista80 = t => t === 'carga' ? cargas() : t === 'compra' ? S.compras : t === 'venta' ? S.ventas : S.viajes;
function editQuien80(t, oid) {
  const o = lista80(t).find(x => x.id === oid); if (!o) return;
  const x = viajes80().find(v => v.o === o);
  window._q80 = { t, oid, comb: o.comb || 'Todo yo', km: num(o.km) };
  hoja(`<h3>${esc(x ? x.t : 'Viaje')}</h3><p class="sub">${fec(o.fecha)}</p>
  <label>¿Quién puso el combustible?</label>
  <div class="seg" id="seg80">${QUIEN80.map(([k, l]) => `<button class="${window._q80.comb === k ? 'on' : ''}" onclick="_q80.comb='${k}';[...this.parentNode.children].forEach(b=>b.classList.remove('on'));this.classList.add('on');pinta80()">${l}</button>`).join('')}</div>
  <label>Km ida y vuelta</label><input inputmode="decimal" value="${window._q80.km ? coma(window._q80.km) : ''}" oninput="_q80.km=num(this.value);_q80.kmCambio=1;pinta80()">
  <div class="calc" id="c80"></div>
  <button class="btn p" onclick="guardarQuien80()">Guardar</button><button class="btn" onclick="cerrar()">Cancelar</button>`);
  pinta80();
}
function base80() { const q = window._q80, o = lista80(q.t).find(x => x.id === q.oid); return q.kmCambio ? flete(q.km) : fullDe(o); }
function pinta80() {
  const q = window._q80, full = Math.round(base80()), pago = Math.round(full * (COMB[q.comb] ?? 1));
  $('#c80').innerHTML = `Si pagaras tú: <b>${clp(full)}</b><br>Pagas tú: <b>${clp(pago)}</b>${full - pago ? `<br>Pone tu tata: <b style="color:var(--ok)">${clp(full - pago)}</b>` : ''}`;
}
function guardarQuien80() {
  const q = window._q80, o = lista80(q.t).find(x => x.id === q.oid); if (!o) return cerrar();
  const full = base80();
  o.fleteFull = Math.round(full); o.comb = q.comb; if (q.kmCambio) o.km = q.km; o.fullKm = num(o.km);
  o.fleteMonto = Math.round(full * (COMB[q.comb] ?? 1)); o._mod = new Date().toISOString();
  if (q.t === 'carga') { const r = resumenCarga(o); r.C.forEach(c => { c.km = ''; c.fleteMonto = r.neto ? Math.round(o.fleteMonto * kgNeto(c) / r.neto) : 0; c._mod = o._mod; }); }
  anotar('Combustible', `${fec(o.fecha)}: ${lblQ(q.comb)} (${clp(o.fleteMonto)} de ${clp(o.fleteFull)})`);
  guardar(); cerrar(); render(); toast('Guardado');
}
// Acceso desde Caja → Cuentas
const _caja80 = V.caja;
V.caja = (...a) => {
  const h = _caja80(...a), L = viajes80().filter(x => x.f >= S.cfg.temporadaDesde), yo = suma(L, x => x.paga), full = suma(L, x => x.full);
  const it = `<div class="item" onclick="ir('mas/flete')"><div><div class="t">Combustible y fletes</div><div class="d">Pagas ${clp(yo)}${full - yo > 0 ? ' · tu tata ' + clp(full - yo) : ''}</div></div><div class="m">›</div></div>`;
  return h.replace(/(<div class="item" onclick="ir\('mas\/finanzas'\)">)/, it + '$1');
};
document.head.insertAdjacentHTML('beforeend', `<style>
.c80 .f80{display:flex;justify-content:space-between;font-size:17px;padding:6px 0;border-bottom:1px solid var(--line,rgba(0,0,0,.08))}
.c80 .f80 b{font-size:19px}.c80 .ok80 b{color:var(--ok)}
.q80{display:inline-block;font-size:12px;font-weight:700;padding:2px 8px;border-radius:10px;margin-bottom:2px}
.q80.yo{background:#eef0f4;color:#444}.q80.ta{background:#e3f4ea;color:#1a7f45}.q80.me{background:#fff3dc;color:#8a5a00}
#seg80{display:flex;gap:8px}#seg80 button{flex:1;padding:12px 6px;border-radius:12px;border:1.5px solid var(--line,#ddd);background:var(--card,#fff);font-size:16px;font-weight:600}
#seg80 button.on{border-color:var(--acc,#c2185b);background:var(--acc,#c2185b);color:#fff}
</style>`);

// Si después se junta o se edita una carga (o un viaje), se vuelve a respetar quién puso el combustible
function respetaQuien80() {
  const fix = (o, esCarga) => { const f = COMB[o.comb]; if (f == null || f === 1) return;
    const full = o.fleteFull != null && num(o.fullKm) === num(o.km) ? num(o.fleteFull) : flete(o.km), m = Math.round(full * f);
    if (Math.abs(num(o.fleteMonto) - m) < 1) return;
    o.fleteFull = Math.round(full); o.fullKm = num(o.km); o.fleteMonto = m;
    if (esCarga) { const r = resumenCarga(o); r.C.forEach(c => { c.km = ''; c.fleteMonto = r.neto ? Math.round(m * kgNeto(c) / r.neto) : 0; }); } };
  cargas().forEach(k => fix(k, true)); S.viajes.forEach(v => fix(v));
}
const _g80 = guardar;
guardar = function () { try { respetaQuien80(); } catch (e) {} return _g80.apply(this, arguments); };
