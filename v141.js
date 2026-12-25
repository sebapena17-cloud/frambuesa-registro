'use strict';
// v141: "Tu vuelta": el plan antes de salir. Junta lo que ya sabe la app: el día bueno, a quién le toca, cajas, kilos, ruta, hora y planta.
const VU141 = { f: '', r: null, id: 0 }, MIN141 = 15, VEL141 = 38;   // 15 minutos en cada casa y 38 km/h de promedio por camino rural
const cfg141 = () => (S.cfg.vuelta = S.cfg.vuelta || {});
const hoy141 = () => dias112().find(d => d.f === HOY() && esSi129(d) && new Date().getHours() < 18);
const dia141 = () => hoy141() || dia129(null);
const kgCaja141 = pid => { const C = S.compras.filter(c => c.prodId === pid && num(c.bandejas) && kgNeto(c) > 0).sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 4), n = suma(C, c => num(c.bandejas)); return n ? suma(C, kgNeto) / n : 0; };
const dist141 = (a, b) => distKm({ la: a[0], lo: a[1] }, { la: b[0], lo: b[1] });
function hhmm141(m) { m = Math.round(m / 5) * 5; return `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`; }
const min141 = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + (m || 0); };
// El orden que menos camino hace: casa, productores, planta
function orden141(L, fin) {
  const casa = S.cfg.casa, con = L.filter(x => x.u), sin = L.filter(x => !x.u); if (!casa || con.length < 2 || con.length > 7) return [...con, ...sin];
  let mejor = null, km = 1e9; const va = (cam, quedan, d, ult) => { if (d >= km) return; if (!quedan.length) { const t = d + (fin ? dist141(ult, fin) : dist141(ult, casa)); if (t < km) { km = t; mejor = cam; } return; } quedan.forEach((x, i) => va([...cam, x], quedan.filter((_, j) => j !== i), d + dist141(ult, x.u), x.u)); };
  va([], con, 0, casa); return [...(mejor || con), ...sin];
}
function plan141() {
  const d = dia141(); if (!d) return null; const c = cfg141(), mio = c.f === d.f ? c : {}, no = mio.no || [];
  const T = lista129(d).filter(r => r.k !== 'pausa').map(r => {
    const R = ritmo110(r.p.id), hecha = suma(S.compras.filter(x => x.prodId === r.p.id && x.fecha === d.f), kgNeto), cj = Math.max(1, Math.round(R ? R.vez : r.cj || 1)), kc = kgCaja141(r.p.id) || 3;
    return { p: r.p, k: r.k, u: r.p.ubic || null, cj, kg: hecha || cj * kc, hecha, deja: hecha || !R ? 0 : pide110(R, Math.max(0, tiene98(r.p.id) - cj), dejo110(r.p.id)), precio: num(r.p.precio) };
  });
  const sale = x => no.includes(x.p.id) || (!(mio.si || []).includes(x.p.id) && x.k === 'espera' && !x.hecha), L = T.filter(x => !sale(x)), fuera = T.filter(sale), kg = suma(L, x => x.kg), C = cal137();
  const E = plantas136().map(p => ({ ...p, est: cPlanta(C[p.c.id] || {}, d.f), hasta: hasta137(C[p.c.id] || {}, d.f) }));
  const abre = E.filter(p => p.est !== 'no'), [a, b] = abre, auto = b ? ((b.real - a.real) >= 30 ? b : a) : a, planta = E.find(p => p.c.id === mio.comp) || auto || null;
  const O = orden141(L, planta && planta.c.ubic), pago = suma(L, x => x.kg * x.precio);
  return { d, L: O, fuera, kg, E, planta, pago, deja: suma(O, x => x.deja), casa: stockCajas().n, gana: planta ? kg * planta.real - pago : null };
}
async function ruta141(p) {
  const P = [], K = [], add = (u, k) => { P.push(u); K.push(k); }; if (!S.cfg.casa) return null; add(S.cfg.casa, 'casa'); p.L.filter(x => x.u).forEach(x => add(x.u, 'p:' + x.p.id)); if (p.planta) add(p.planta.c.ubic, 'e:' + p.planta.c.id); add(S.cfg.casa, 'casa');
  if (P.length < 3) return null; const key = JSON.stringify(P); let r = VU141.r; if (!r || r.key !== key) { r = await rutaKm(P); r.key = key; if (r.calles) VU141.r = r; }
  const t = r.tramos.map((x, i) => kmFijo(K[i], K[i + 1]) ?? x); return { t, K, km: Math.round(suma(t, x => x) * 10) / 10, calles: r.calles };
}
// A qué hora salir: cuando ya terminaron de cosechar, o antes si la planta cierra temprano
function horas141(p, r) {
  const g = {}; let m = 0; r.K.slice(1).forEach((k, i) => { m += r.t[i] / VEL141 * 60; g[k + (k === 'casa' ? '2' : '')] = m; if (k.startsWith('p:')) m += MIN141; });
  const lle = p.planta ? g['e:' + p.planta.c.id] : 0, van = p.d.va ? p.d.va[1] * 60 : 14 * 60, cie = p.planta && p.planta.hasta ? min141(p.planta.hasta) - 10 : null;
  const ult = p.L.filter(x => x.u).map(x => g['p:' + x.p.id]).pop() || 0, tope = Math.min(cie === null ? 1e9 : cie - lle, 18 * 60 - ult), sal = Math.min(van, tope);
  return { g, sal, antes: sal < van - 10, cie, lle: sal + lle };
}
const tick141 = (k, t, s) => { const on = (cfg141().f === VU141.f && cfg141().ok || {})[k]; return `<button type="button" class="ck141${on ? ' on' : ''}" aria-pressed="${!!on}" onclick="marca141('${k}')"><i></i><span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span></button>`; };
function mio141() { const c = cfg141(); if (c.f !== VU141.f) S.cfg.vuelta = { f: VU141.f }; return S.cfg.vuelta; }
function marca141(k) { const c = mio141(); c.ok = c.ok || {}; c.ok[k] = !c.ok[k]; guardar(); try { sonar('ok'); } catch { } hojaVuelta(true); }
function quita141(id, saca) { const c = mio141(), q = L => (L || []).filter(x => x !== id); c.no = q(c.no); c.si = q(c.si); (saca ? c.no : c.si).push(id); guardar(); hojaVuelta(true); }
function planta141(id) { mio141().comp = id; guardar(); hojaVuelta(true); }
function recibe141(id) { cerrar(); setTimeout(() => editCompra(null, id), 60); }
const maps141 = p => { const P = p.L.filter(x => x.u && !x.hecha).map(x => x.u.join(',')), f = p.planta ? p.planta.c.ubic.join(',') : P.pop(); return `https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${f}${P.length ? `&waypoints=${encodeURIComponent(P.join('|'))}` : ''}`; };
const cuando141 = f => f === HOY() ? 'Hoy' : f === tMas(HOY(), 1) ? 'Mañana' : cap112(tNom(f));
async function hojaVuelta(sigue) {
  const p = plan141(); if (!p) return toast('No se ve un día bueno para salir todavía'); VU141.f = p.d.f; const id = ++VU141.id, y = sigue ? $('#sheetIn').scrollTop : 0;
  const pinta = (r, listo) => {
    const h = r ? horas141(p, r) : null, pet = r ? combDe(r.km).$ : null, sinU = p.L.filter(x => !x.u), fal = p.casa !== null && p.deja > p.casa ? p.deja - p.casa : 0, sigueN = p.L.find(x => !x.hecha), esHoy = p.d.f === HOY();
    const parada = (x, i) => `<li data-pid="${x.p.id}" class="${x.hecha ? 'ya' : esHoy && x === sigueN ? 'va' : ''}"><em>${x.hecha ? '✓' : i + 1}</em><div><b>${esc(x.p.nombre.trim().split(' ')[0])}</b><small>${x.hecha ? `Recibiste ${kg98(x.hecha)}` : `${h && x.u ? `A las ${hhmm141(h.sal + h.g['p:' + x.p.id])}, unas` : 'Unas'} ${x.cj} cajas${x.deja ? `<br>Déjale ${x.deja} vacías` : ''}`}</small></div>${x.hecha ? '' : esHoy ? `<button type="button" onclick="recibe141('${x.p.id}')">Recibir</button>` : `<button type="button" class="no" onclick="quita141('${x.p.id}',true)">No voy</button>`}</li>`;
    hoja(`<div class="vu141"><small class="ti">${cuando141(p.d.f)}</small>
     <h3>${!p.L.length ? 'No queda nadie en la vuelta' : h ? `Sal a las ${hhmm141(h.sal)}` : listo ? 'Tu vuelta' : 'Calculando la ruta'}</h3>
     ${h && p.L.length ? `<p class="sub">${h.antes ? 'Sal antes de que terminen, para alcanzar a llegar. Avísales. ' : 'Cuando ya terminaron de cosechar. '}${p.planta ? `Llegas a ${esc(p.planta.nom)} como a las ${hhmm141(h.lle)}.` : ''}</p>` : ''}
     ${p.L.length ? `<div class="nu141"><div><b>${Math.round(p.kg)}</b><span>kilos</span></div><div><b>${r ? String(Math.round(r.km)) : '…'}</b><span>km</span></div><div><b class="${p.gana !== null && p.gana < 0 ? 'mal' : ''}">${p.gana === null ? '…' : clp(Math.abs(Math.round(p.gana / 100) * 100))}</b><span>${p.gana !== null && p.gana < 0 ? 'pierdes' : 'te quedaría'}</span></div></div>
     ${pet ? `<p class="sub">El petróleo son ${clp(pet)} aparte.</p>` : ''}` : ''}
     ${p.L.length ? `<h4>Antes de salir</h4>${tick141('cajas', p.deja ? `Sube ${p.deja} ${p.deja === 1 ? 'caja vacía' : 'cajas vacías'}` : 'Unas cajas vacías de repuesto', p.deja ? (p.casa === null ? 'No has contado las de tu casa' : fal ? `En tu casa hay ${p.casa}. Te faltan ${fal}` : `En tu casa hay ${p.casa}`) : 'A todos les alcanza con las que tienen')}${tick141('pesa', 'La pesa', 'Con batería')}${tick141('vales', 'Vales y lápiz', '')}` : ''}
     ${p.L.length ? `<h4>Por dónde pasar</h4><ol>${p.L.map(parada).join('')}${p.planta ? `<li class="fin"><em></em><div><b>${esc(p.planta.nom)}</b><small>${p.planta.est === 'no' ? 'Ese día no recibe' : p.planta.hasta ? `Recibe hasta las ${p.planta.hasta}` : 'No sé hasta qué hora recibe'}</small></div>${p.planta.est === 'no' || p.planta.hasta ? '' : `<button type="button" class="no" onclick="hojaPlanta137('${p.planta.c.id}')">Anotar</button>`}</li>` : ''}</ol>` : ''}
     ${p.fuera.length ? `<div class="fu141">${p.fuera.map(x => `<button type="button" onclick="quita141('${x.p.id}',false)">Agregar a ${esc(x.p.nombre.trim().split(' ')[0])}</button>`).join('')}</div>` : ''}
     ${sinU.length ? `<p class="sub">Falta la ubicación de ${sinU.map(x => esc(x.p.nombre.trim().split(' ')[0])).join(', ')}, así que no entra en los km.</p>` : ''}
     ${p.E.length > 1 && p.L.length ? `<h4>A qué planta</h4><div class="pl141">${p.E.map(e => `<button type="button" class="${e === p.planta ? 'on' : ''}" aria-pressed="${e === p.planta}" ${e.est === 'no' ? 'disabled' : ''} onclick="planta141('${e.c.id}')"><b>${esc(e.nom)}</b><span>${e.est === 'no' ? 'Cerrada' : (g => g < 0 ? 'Pierdes ' + clp(-g) : 'Te deja ' + clp(g))(Math.round((p.kg * e.real - p.pago) / 100) * 100)}</span></button>`).join('')}</div>${p.planta && p.planta.est === 'duda' ? `<p class="sub">Pregunta antes si ${esc(p.planta.nom)} recibe ese día.</p>` : ''}` : ''}
     ${p.L.some(x => x.u && !x.hecha) ? `<a class="btn p" href="${esc(maps141(p))}" target="_blank" rel="noopener">Abrir en Google Maps</a>` : ''}<button type="button" class="btn" onclick="cerrar()">Cerrar</button></div>`);
    if (y) $('#sheetIn').scrollTop = y;
  };
  pinta(VU141.r && sigue ? await ruta141(p) : null); const r = await ruta141(p); if (id !== VU141.id || !$('.vu141')) return; const yy = $('#sheetIn').scrollTop; pinta(r, true); $('#sheetIn').scrollTop = yy;
}
// El botón va dentro de "Que no se pase la fruta", a la vista y sin otra tarjeta
const _se141 = seccion129; seccion129 = function (d, corta) {
  const h = _se141.apply(this, arguments); if (!corta || !h || esSec() || !dia141()) return h;
  return h.replace(/<\/section>$/, `<button type="button" class="btn p b141" onclick="hojaVuelta()">Armar la vuelta ${hoy141() ? 'de hoy' : 'del ' + tNom(dia141().f)}</button></section>`);
};
const _da141 = datos101; datos101 = function () {
  const r = _da141.apply(this, arguments); if (typeof r !== 'string') return r;
  try { const p = plan141(); return p && p.L.length ? `${r}\nPRÓXIMA VUELTA, ESTIMADA: ${tNom(p.d.f)}. ${p.L.map(x => `${x.p.nombre.trim().split(' ')[0]} como ${x.cj} cajas${x.deja ? ` y dejarle ${x.deja}` : ''}`).join(', ')}. Cerca de ${Math.round(p.kg)} kilos.${p.planta ? ` Conviene ${p.planta.nom}, le quedarían ${clp(Math.round(p.gana))} sin contar petróleo.` : ''}` : r; } catch { return r; }
};
document.head.insertAdjacentHTML('beforeend', `<style>
.b141{margin:12px 0 0!important}
.vu141 .ti{font-size:16px;color:var(--tx2)}.vu141 h3{margin:0 0 4px;font-size:30px;line-height:1.1;letter-spacing:-.02em}.vu141 h4{margin:24px 0 8px;font-size:18px}.vu141 .sub{font-size:15px;margin:4px 0}
.nu141{display:grid;grid-template-columns:1fr 1fr 1.6fr;gap:8px;margin:16px 0 6px}.nu141 div{background:var(--card);border-radius:18px;padding:12px}.nu141 b{display:block;font-size:25px;line-height:1.1;letter-spacing:-.02em;font-variant-numeric:tabular-nums}.nu141 b.mal{color:var(--bad)}.nu141 span{font-size:14px;color:var(--tx2)}
.ck141{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;padding:8px 14px;margin-bottom:8px;border:0;border-radius:18px;background:var(--card);color:var(--tx);font:inherit;text-align:left;cursor:pointer}.ck141 i{flex:none;width:28px;height:28px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--tx2);display:grid;place-items:center}.ck141.on i{background:#1F8F4E;box-shadow:none}.ck141.on i::after{content:'';width:7px;height:12px;border:solid #fff;border-width:0 3px 3px 0;transform:translateY(-1px) rotate(45deg)}.ck141 b{display:block;font-size:17px}.ck141 small{font-size:14px;color:var(--tx2)}.ck141.on b{text-decoration:line-through;opacity:.6}
.vu141 ol{list-style:none;margin:0;padding:4px 14px;background:var(--card);border-radius:18px}.vu141 li{position:relative;display:flex;align-items:center;gap:12px;min-height:66px}.vu141 li:not(:last-child)::before{content:'';position:absolute;left:16px;top:50%;height:100%;width:2px;background:var(--line)}.vu141 li em{position:relative;flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:800;color:#fff;background:#6B6B72}.vu141 li.va em{background:var(--ac)}.vu141 li.ya em{background:#1F8F4E}.vu141 li.fin em{background:var(--tx);border-radius:10px}.vu141 li div{flex:1;min-width:0}.vu141 li b{display:block;font-size:17px}.vu141 li small{display:block;font-size:14px;line-height:1.3;color:var(--tx2)}
.vu141 li button{flex:none;min-height:44px;padding:0 14px;border:0;border-radius:13px;font:inherit;font-size:15px;font-weight:700;color:#fff;background:#1F8F4E;cursor:pointer}.vu141 li button.no{color:var(--tx);background:color-mix(in srgb,var(--tx) 10%,transparent)}
.fu141{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.fu141 button{min-height:44px;padding:0 14px;border:0;border-radius:13px;font:inherit;font-size:15px;font-weight:700;color:var(--tx);background:color-mix(in srgb,var(--tx) 10%,transparent);cursor:pointer}
.pl141{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pl141 button{padding:14px;border:0;border-radius:18px;background:var(--card);color:var(--tx);font:inherit;text-align:left;cursor:pointer}.pl141 button.on{box-shadow:inset 0 0 0 3px var(--ac)}.pl141 button:disabled{opacity:.5}.pl141 b{display:block;font-size:16px}.pl141 span{font-size:17px;font-weight:700}
.vu141>.btn{margin-top:16px;text-decoration:none;display:flex;align-items:center;justify-content:center}.vu141>.btn+.btn{margin-top:8px}
</style>`);
render();
