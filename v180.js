'use strict';
// v180: el círculo que flota abre el chat del equipo. El chat aparte de Leonidas queda solo para la secretaria; lo que se habló antes se puede leer desde la lista de chats.
const viejo180 = hojaPregunta;
hojaPregunta = function () { if (esSec()) return viejo180.apply(this, arguments); if ($('#chat101') || $('#sala134')) return; V156.circ = true; J134.abre = ''; hojaEquipo('', true); };
cerrar134 = (_c => function () { V156.circ = false; return _c.apply(this, arguments); })(cerrar134);
function lista180() { V156.lista = true; J134.solo = ''; sala134(); $('#ms134').scrollTop = 0; }
function esconde180() { POS101.pon({ esc: true }); cerrar134(); toast('Quedó en el borde. Tócalo y vuelve'); }
// Lo que antes se le preguntaba a Leonidas ahora entra al chat del equipo
preguntar101 = (_p => function (q) { if (esSec()) return _p.apply(this, arguments); if ($('#chat101')) return; if (!$('#sala134')) hojaPregunta(); return pregunta134(q); })(preguntar101);
// El Excel sale al tiro, sin esperar a la IA
pregunta134 = (_p => function (q) {
  const s = String(q || '').trim(), t = llano101(s), e = s && !esSec() && !jun134().some(j => j.run) && t.split(' ').length <= 14 && !/\by (dime|cuanto|cuanta|quien|que)\b/.test(t) ? pideExcel107(s) : null; if (!e) return _p.apply(this, arguments);
  const r = entrega107(e), k = J134.solo || 'leonidas', f = r.ia.replace(/\*/g, ''), j = { id: id(), fecha: HOY(), q: s.slice(0, 700), uno: k, ch: r.ia, act: r.act, corta: lim134(f, 170), ops: k === 'leonidas' ? {} : { [k]: { frase: lim134(f, 170), razon: '' } }, lista: true, _mod: new Date().toISOString(), ...(J134.solo ? { solo: J134.solo } : {}) };
  jun134().push(j); J134.abre = j.id; const i = $('#q134'); if (i) { i.value = ''; i.blur(); } guardar(); sala134(); try { sonar(); } catch { } ver134(j.id);
})(pregunta134);
// Si la IA no contesta y la app tiene la cuenta, la da igual
charla150 = (_c => async function (j) {
  const r = await _c.apply(this, arguments); if (!j.err || j.lista || fuera149(j.q)) return r;
  let l = null; try { l = local101(j.q); } catch (e) { console.error('v180', e); } if (!l || !l.t || !Array.isArray(l.L)) return r;
  delete j.err; const f = `${l.t}: ${l.n}`; Object.assign(j, { r153: { t: l.t, n: l.n, L: l.L, nota: l.nota || '', mal: l.mal, dir: 1 }, ch: f, corta: lim134(f, 170), ops: { [j.uno]: { frase: lim134(f, 170), razon: '' } }, lista: true, _mod: new Date().toISOString() }); guardar(); if ($('#sala134')) sala134(); ver134(j.id); return r;
})(charla150);
lista156 = (_l => function () { return _l.apply(this, arguments).replace('<p class="nt156">', () => `${P101.L.length ? '<button type="button" class="an180" onclick="antes180()">Lo que hablaste antes con Leonidas</button>' : ''}<p class="nt156">`); })(lista156);
function antes180() { cerrar134(); V156.vuelve = true; viejo180(); $('#chat101')?.classList.add('lee180'); }
sala134 = (_s => function () { _s.apply(this, arguments); const m = $('#ms134'); if (m && !V156.lista && !J134.solo && !m.querySelector('.op156')) m.insertAdjacentHTML('afterbegin', '<div class="op156"><button type="button" onclick="lista180()">Hablar con uno</button><button type="button" onclick="esconde180()">Esconder el círculo</button></div>'); })(sala134);
ubicar101 = (_u => function () { _u.apply(this, arguments); const b = $('#sofia'); if (b && !esSec()) b.setAttribute('aria-label', POS101.lee().esc ? 'Mostrar el círculo de tu equipo' : 'Hablar con tu equipo'); })(ubicar101);
// En Inicio ya está la tarjeta de tu equipo: la de Leonidas sobraba
armarDueno106 = (_a => function () { const r = _a.apply(this, arguments); document.querySelectorAll('.p106 .ch105').forEach(e => e.remove()); return r; })(armarDueno106);

document.head.insertAdjacentHTML('beforeend', `<style id="css180">
#sala134>header .ab180{flex:1;min-width:0;display:flex;align-items:center;gap:10px;min-height:48px;margin:0;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.ab180>span:last-child{flex:1;min-width:0}.ab180 b{display:block;font-size:18px;line-height:1.2}.ab180 small{display:block;font-size:13.5px;line-height:1.25;color:var(--w-s);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ab180 small.es{color:var(--ok)}
.an180{display:block;width:calc(100% - 32px);min-height:48px;margin:16px 16px 0;border:0;border-radius:14px;background:color-mix(in srgb,var(--tx) 8%,transparent);color:var(--tx);font:inherit;font-size:16px;cursor:pointer}
.lee180 form,.lee180 .s101,.lee180 .op156,.lee180 .vd156{display:none!important}.lee180 #ms101{padding-bottom:calc(24px + env(safe-area-inset-bottom))!important}
</style>`);
addEventListener('resize', () => ubicar101()); ubicar101(); render();
