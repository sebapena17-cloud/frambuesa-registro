'use strict';
// v168: la temperatura sale de tres pronósticos corregidos con los termómetros de San Ignacio y el aeropuerto de Chillán, trae sensación térmica, y es la misma en toda la app.
// La máxima, las horas mojadas y la ráfaga de cada día salen de los mismos datos que la temperatura por hora
function cond168() {
  if (!H162?.d) return; const H = { time: [], temperature_2m: [], relative_humidity_2m: [], precipitation: [], wind_gusts_10m: [] };
  Object.keys(H162.d).sort().forEach(f => H162.d[f].forEach((x, h) => { if (!x) return; H.time.push(`${f}T${String(h).padStart(2, '0')}:00`); H.temperature_2m.push(x[0]); H.relative_humidity_2m.push(x[1]); H.precipitation.push(x[2]); H.wind_gusts_10m.push(x[4]); }));
  const c = lee124({ hourly: H }); if (Object.keys(c).length) { C124 = c; pon124(); try { localStorage.setItem('fr-cond', JSON.stringify({ c, h: H162.h })); } catch { } }
}
function pone168() { ahora162(H162); cond168(); }
calor122trae = async function () { await trae162(); };
trae162 = (_t => function () { const h = H162?.h; return Promise.resolve(_t.apply(this, arguments)).then(r => { if (H162 && H162.h !== h) pone168(); return r; }); })(trae162);
trae123 = (_t => async function () { const h = M123?.h, r = await _t.apply(this, arguments); if (H162 && M123?.h !== h) { pone168(); if (/^(inicio|mas\/clima)$/.test(vista)) pone112(); } return r; })(trae123);
render = (_r => function () { try { if (H162 && Date.now() - (H162.a || 0) > 5 * 6e4) pone168(); } catch (e) { console.error('v168', e); } return _r.apply(this, arguments); })(render);
// Qué termómetros se usaron y cuánto se equivoca
function med168() {
  const L = H162?.m || [], h = L.length ? new Date(Math.max(...L.map(x => x[2]))).getHours() : 0;
  return `<div class="me168">${L.length ? `<b>Medido a las ${h}</b><div>${L.map(x => `<span><small>${x[0]}</small><strong>${coma135(Math.round(x[1] * 10) / 10)}°</strong></span>`).join('')}</div>` : ''}<p class="pi163">Coihueco no tiene termómetro público por hora. Se calcula con tres pronósticos${L.length ? ' y se corrige con esas estaciones' : ''}. Falla cerca de 1 grado en promedio.</p></div>`;
}
// El equipo tiene siempre la temperatura a mano
hechos134 = (_h => function () {
  const r = _h.apply(this, arguments); if (typeof r !== 'string' || !viva162() || !Number.isFinite(H162.c?.[0])) return r;
  try { const c = H162.c, D = Object.keys(H162.d).sort().filter(f => f >= HOY()).slice(0, 5).map(f => { const x = max162(de162(f, 0)), n = min162(de162(f, 0)), s = max162(de162(f, 7)); return x && n ? `${tNom(f)} mínima ${Math.round(n.v)}, máxima ${Math.round(x.v)} a las ${x.h}${s ? `, se siente hasta ${Math.round(s.v)}` : ''}` : ''; }).filter(Boolean); return `TEMPERATURA EN COIHUECO: ahora ${Math.round(c[0])} grados${Number.isFinite(c[6]) ? `, sensación térmica ${Math.round(c[6])}` : ''}, humedad ${Math.round(c[1])}%, viento ${Math.round(c[3])} km/h. ${D.join('; ')}.\n${r}`; } catch { return r; }
})(hechos134);
TEMA151.push([/clima|tiempo|temperatura|grados|calor|frio|termica|sensacion|cosech|fruta madur/, /^TEMPERATURA EN COIHUECO/]);
// "Con ese calor, ¿le pasa algo a la fruta?": contesta sobre la fruta, del día que se venía hablando
let DIA168 = { f: '', h: 0 };
function fruta168(preg) {
  const q = llano101(preg), si = r => r.test(q); if (!viva162() || !si(/\b(fruta|frambuesas?)\b/) || !si(/\b(temperatura|calor|caluroso|grados|solazo)\b/) || !si(/\b(pasa(ra)?|pasar|afecta\w*|dan[ao]\w*|perjudica\w*|hace mal|mal[oa]?|ablanda\w*|aguanta\w*|quema\w*|echa(r)? a perder)\b/) || si(/\bpor ?que\b/) || prod101(q) || FUERA162.test(q)) return null;
  const m = /\b(\d{2}) grados\b/.exec(q), f = dia162(q) || (Date.now() - DIA168.h < 5 * 6e4 && DIA168.f) || HOY(), x = max162(de162(f, 0)); if (!x) return null; const g = m ? +m[1] : Math.round(x.v), cu = m ? '' : cuando162(f), n = g >= CAL122 ? 'Sí, le hace mal' : g >= 30 ? 'Hay que cuidarla' : 'No le pasa nada';
  const que = g >= CAL122 ? 'La fruta se ablanda y el sol la quema. Que cosechen temprano, dejen las cajas a la sombra y retírala lo antes que puedas.' : g >= 30 ? 'Madura y se ablanda más rápido. Que cosechen temprano y dejen las cajas a la sombra.' : 'Igual que dejen las cajas a la sombra.';
  return { dir: 1, k154: 'gabriel', tp: 1, t: m ? `La fruta con ${g} grados` : `La fruta con el calor ${/^el /.test(cu) ? 'd' + cu : 'de ' + cu}`, n, mal: g >= CAL122 ? 1 : 0, L: m ? [] : [[`Máxima, a ${hh162(x.h)}`, `${g}°`]], nota: que, voz: `NÚMERO QUE PIDE: ${m ? `con ${g} grados` : `${cu} la máxima es de ${g} grados`}${g >= CAL122 ? `${m ? '' : ' y eso'} le hace mal a la fruta` : g >= 30 ? `${m ? '' : ' y'} hay que cuidar la fruta` : m ? ' a la fruta no le pasa nada' : ', y con eso a la fruta no le pasa nada'}. ${que}` };
}
const con168 = _f => function (preg) {
  if (!esSec()) try { const r = fruta168(preg); if (r) return r; } catch (e) { console.error('v168', e); }
  const r = _f.apply(this, arguments); if (r && /^(Temperatura|Sensación térmica|El tiempo)/.test(r.t || '')) DIA168 = { f: dia162(llano101(preg)) || HOY(), h: Date.now() }; return r;
};
exacto148 = con168(exacto148); local101 = con168(local101);
document.head.insertAdjacentHTML('beforeend', `<style>
.fi163 .si168{font-size:15px;line-height:1}.ma163{flex-wrap:wrap;gap:10px 18px}
.me168{margin-top:14px;padding-top:14px;border-top:1px solid color-mix(in srgb,var(--tx) 12%,transparent)}.me168>b{font-size:16px}.me168>div{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:8px}.me168 span{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:14px;background:color-mix(in srgb,var(--tx) 7%,transparent)}.me168 small{font-size:14px;color:var(--tx2)}.me168 strong{font-size:20px}
</style>`);
pone168(); render(); trae162(); trae123();
