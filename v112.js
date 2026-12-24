'use strict';
// v112: el tiempo de Coihueco en Inicio, qué hacer con la cosecha, avisarles a los productores y notificación si cambia.
// ---- Núcleo del tiempo: el mismo código en la app (v112.js) y en la función frambuesa-tiempo. Si cambia uno, cambia el otro. ----
// Compara 9 pronósticos para Coihueco. Medido un año (dic 2025 a dic 2026, 322 días) contra la estación El Kayser de Coihueco: uno solo acierta entre 85 y 91 % de los días si llueve; con 6 de los 9 de acuerdo, 91 %. Con más de 5 mm, 6 de 9 pillan 58 de 61 días y 4 de 9 los pillan todos: por eso 6 es no y 4 es dudoso. Cosechan en la mañana y se retira en la tarde: manda cuánta agua cae y si la fruta alcanza a secarse.
const T_MOD = ['ecmwf_ifs', 'gfs_seamless', 'icon_seamless', 'meteofrance_seamless', 'gem_seamless', 'ukmo_seamless', 'jma_seamless', 'cma_grapes_global', 'ecmwf_aifs025_single'];
const T_URL = 'https://api.open-meteo.com/v1/forecast?latitude=-36.63&longitude=-71.83&hourly=precipitation,et0_fao_evapotranspiration&timezone=America%2FSantiago&past_days=1&forecast_days=7&models=' + T_MOD.join(','), T_URL6 = T_URL.replace(T_MOD.join(','), T_MOD.slice(0, 6).join(','));   // si falla la consulta grande, los 6 de antes
const T_DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const tNom = f => T_DIA[new Date(f + 'T12:00:00Z').getUTCDay()] + ' ' + Number(f.slice(8));
const tMas = (f, n) => new Date(Date.parse(f + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
// La fruta es una película de agua de hasta 0,6 mm: la lluvia la llena y el sol y el viento (et0) la secan. Se cosecha con 3 horas secas seguidas entre las 7 y las 14.
// Clase de cada pronóstico: 0 seca, 1 llueve poquito y se seca, 2 a medias, 3 fruta dañada o que no se seca. Los cortes de 2 y 5 mm son un criterio nuestro, no una norma.
function tClase(a, ll) {
  let w = 0, ini = null, mejor = null; const cierra = h => { if (ini !== null && h - ini >= 3 && (!mejor || h - ini > mejor[1] - mejor[0])) mejor = [ini, h]; ini = null; };
  a.forEach(([p, e], i) => { w = Math.max(0, Math.min(.6, w + p) - e); const h = i - 24; if (h < 7 || h > 14) return; if (w <= .05 && p < .1) { if (ini === null) ini = h; } else cierra(h); });
  cierra(15);
  return { k: !mejor || ll > 5 ? 3 : ll > 2 ? 2 : ll >= .3 || mejor[0] > 8 ? 1 : 0, d: mejor ? mejor[0] : null, h: mejor ? mejor[1] : null };
}
// Horas de reloj en que un pronóstico deja la fruta seca y sin lluvia: s[h] es de las h a las h+1
function tSeca(P, E, a0) {
  const W = [], s = []; let w = 0; for (let k = 0; k < 49; k++) { w = Math.max(0, Math.min(.6, w + (P[a0 + k] || 0)) - E(a0 + k)); W.push(w); }
  for (let h = 0; h < 24; h++) s.push(W[24 + h] <= .05 && W[25 + h] <= .05 && (P[a0 + 25 + h] || 0) < .1); return s;
}
const tCorre = (s) => { let m = 0, c = 0; for (let h = 7; h < 15; h++) { c = s[h] ? c + 1 : 0; m = Math.max(m, c); } return m; };
function tDias(j) {
  const H = {}; j.hourly.time.forEach((t, i) => { H[t] = i; });
  const med = L => { const s = L.slice().sort((a, b) => a - b), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : 0; };
  const E = m => j.hourly['et0_fao_evapotranspiration_' + m] || [], hay = x => x !== null && x !== undefined, seca = j.hourly.time.map((_, i) => med(T_MOD.map(m => E(m)[i]).filter(hay)));
  const fechas = [...new Set(j.hourly.time.map(t => t.slice(0, 10)))].slice(1);
  const ix = (d, h) => H[`${d}T${String(h).padStart(2, '0')}:00`];
  const sale = fechas.map(f => {
    const M = T_MOD.map((m, i) => {
      const P = j.hourly['precipitation_' + m] || [], hs = (d, a, b) => Array.from({ length: b - a + 1 }, (_, k) => P[ix(d, a + k)]);
      const no = [...hs(tMas(f, -1), 21, 23), ...hs(f, 0, 6)], ma = hs(f, 7, 13), ta = hs(f, 14, 18);   // cada valor es la lluvia de la hora anterior
      if ([...no, ...ma, ...ta].some(x => !hay(x))) return null;
      const s = L => L.reduce((a, b) => a + b, 0), hor = [...Array.from({ length: 24 }, (_, h) => ix(tMas(f, -1), h)), ...Array.from({ length: 15 }, (_, h) => ix(f, h))];
      const c = tClase(hor.map(q => [P[q] || 0, hay(E(m)[q]) ? E(m)[q] : seca[q] || 0]), s(no) + s(ma));
      return { i, ...c, s: tSeca(P, (q) => hay(E(m)[q]) ? E(m)[q] : seca[q] || 0, ix(tMas(f, -1), 0)), an: (a) => s(no) + s(ma.slice(0, Math.max(0, a - 6))), no: s(no), ma: s(ma), ta: s(ta), hr: ta.findIndex(x => x >= .3) };
    }).filter(Boolean);
    if (M.length < 3) return null;
    const mal = M.filter(x => x.k === 3).length, medio = M.filter(x => x.k === 2).length, llu = M.filter(x => x.no + x.ma >= .3).length, tar = M.filter(x => x.ta >= 1).length, n = M.length;
    // Sí o No: 4 horas seguidas secas entre las 7 y las 15 (3 para cosechar y 1 de margen) en 6 de cada 9 pronósticos. Más de 5 mm antes de cosechar es No aunque se seque. Son criterios nuestros, vistos en el consejo.
    let V = null; for (let a = 7; a <= 11; a++) for (let b = 15; b > a; b--) { const c = M.filter((x) => x.s.slice(a, b).every(Boolean)).length; if (c / n >= .6 && (!V || b - a > V.b - V.a)) V = { a, b, c }; }
    const la = V ? V.b - V.a : 0, dano = M.filter((x) => x.an(V ? V.a : 14) > 5).length, por = dano / n >= .5 ? 'dano' : la >= 1 ? 'corto' : 'moj', bien = la >= 4 && por !== 'dano', hrs = M.map(x => x.hr).filter(x => x >= 0);
    const v = !bien ? 'no' : V.b < 14 || tar / n >= .5 ? 'tarde' : 'si', ac = bien ? V.c : por === 'dano' ? dano : M.filter((x) => tCorre(x.s) < 4).length;
    const bl = Array.from({ length: 8 }, (_, b) => { const S = M.map((x) => [1, 2, 3].reduce((t, k) => { const h = 21 + b * 3 + k; return t + ((j.hourly['precipitation_' + T_MOD[x.i]] || [])[ix(h > 23 ? f : tMas(f, -1), h % 24)] || 0); }, 0)); return [S.filter(q => q >= .3).length, Math.round(med(S) * 10) / 10]; });
    return { f, bl, v, va: V ? [V.a, V.b] : null, por, ac, sec: Array.from({ length: 24 }, (_, h) => M.filter((x) => x.s[h]).length), n, mal, medio, tar, poca: llu / n >= .5 && (v === 'si' || v === 'tarde'), desde: V && por !== 'dano' ? V.a : null, hasta: V ? V.b : null, quien: M.map(x => [x.i, x.k, x.ta >= 1 ? 1 : 0, tCorre(x.s)]), no: med(M.map(x => x.no)), ma: med(M.map(x => x.ma)), ta: med(M.map(x => x.ta)), hora: V && V.b < 14 ? V.b : hrs.length ? 13 + Math.round(med(hrs)) : null };
  }).filter(Boolean);
  // Ventana de solo 3 horas: vale si en los 2 días siguientes no hay una mejor
  sale.map((d, i) => d.v === 'no' && d.por === 'corto' && d.va[1] - d.va[0] === 3 && sale.length > i + 2 && !sale.slice(i + 1, i + 3).some((e) => e.v !== 'no')).forEach((k, i) => { if (k) { const d = sale[i]; d.v = 'tarde'; d.apuro = 1; d.hora = d.va[1]; } });
  sale.forEach((d, i) => { const a = sale[i - 1]; d.viene = !!a && a.v === 'no' && d.v !== 'no'; });   // primer día después de la lluvia
  return sale;
}
const tPaso = (D, desde) => (D.find(d => d.f >= desde && (d.v === 'si' || d.v === 'tarde')) || {}).f || null;
// Qué decirle: t es el título, c lo que tiene que hacer
function tTexto(d, D, hoy) {
  const cu = d.f === hoy ? 'Hoy' : d.f === tMas(hoy, 1) ? 'Mañana ' + tNom(d.f) : 'El ' + tNom(d.f), p = tPaso(D, tMas(d.f, 1)), q = p && D.find((x) => x.f === p), va = d.va || [], luego = q ? ` Mejor el ${tNom(p)}${q.desde > 8 ? `, desde las ${q.desde}` : ''}.` : ' Todavía no se ve un día bueno.', am = Math.round(d.no + d.ma);
  if (d.v === 'no') return { t: `${cu} no cosechar`, c: (d.por === 'dano' ? `Caen unos ${am} mm antes de cosechar y eso ablanda la fruta, aunque se seque.` : d.por === 'corto' ? `Solo queda seca de ${va[0]} a ${va[1]}. No alcanzan a cosechar tranquilos.` : 'La fruta no alcanza a secarse.') + luego };
  if (d.v === 'duda') return { t: `${cu} hay que esperar`, c: 'La fruta está mojada. Que la revisen de nuevo antes de cosechar.' };
  const ojo = d.viene ? ' Viene de lluvia, así que aparten la blanda o con moho.' : '';
  if (d.v === 'tarde') return { t: `${cu} sí, de ${va[0]} a ${Math.min(va[1], d.hora || 15)}`, c: `Después puede llover. Que guarden la fruta bajo techo y retira apenas terminen.${d.apuro ? ' Es justo, pero los días que vienen están peores.' : ''}${ojo}` };
  return { t: `${cu} sí se puede cosechar`, c: `${d.desde > 8 ? `Desde las ${d.desde}, cuando la fruta ya está seca.` : 'La fruta está seca desde temprano.'}${ojo}` };
}
// ---- Fin del núcleo ----

const T112 = { d: null, h: 0, clave: '', carga: false, mal: false, push: localStorage.getItem('fr-push') === '1' };
try { const g = JSON.parse(localStorage.getItem('fr-tiempo') || 'null'); if (g) { T112.d = g.d; T112.h = g.h; } } catch { }
const NUB112 = () => `${NUBE.url}/functions/v1/frambuesa-tiempo`;
const pide112 = async b => { const r = await fetch(NUB112(), { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: NUBE.key, Authorization: `Bearer ${NUBE.key}` }, body: JSON.stringify(b) }); const j = await r.json(); if (!r.ok) throw new Error(j.error || r.status); return j; };
async function trae112(ya) {
  if (T112.carga || (!ya && Date.now() - T112.h < 30 * 6e4)) return; T112.carga = true;
  try { let r = await fetch(T_URL, { cache: 'no-store' }); if (!r.ok) r = await fetch(T_URL6, { cache: 'no-store' }); if (!r.ok) throw 0; const d = tDias(await r.json()); if (!d.length) throw 0; Object.assign(T112, { d, h: Date.now(), mal: false }); localStorage.setItem('fr-tiempo', JSON.stringify({ d, h: T112.h })); }
  catch { T112.mal = true; }
  T112.carga = false; pone112();
}
const IC112 = { sol: '<circle cx="20" cy="20" r="8" fill="#F3B229"/><path d="M20 4v5M20 31v5M4 20h5M31 20h5M8.7 8.7l3.5 3.5M27.8 27.8l3.5 3.5M31.3 8.7l-3.5 3.5M12.2 27.8l-3.5 3.5" stroke="#F3B229" stroke-width="3" stroke-linecap="round"/>', nube: '<path d="M12 25a7 7 0 0 1 .6-14A9.5 9.5 0 0 1 30.5 13.5 6 6 0 0 1 30 25z" fill="#9FB0C3"/>', gota: '<path d="M13 29l-2 6M21 29l-2 6M29 29l-2 6" stroke="#4A90E2" stroke-width="3" stroke-linecap="round"/>' };
const ico112 = v => `<svg viewBox="0 0 40 40" aria-hidden="true">${(v === 'cerr' || v === 'preg' || v === 'med' ? `<rect x="6" y="9" width="28" height="25" rx="5" fill="none" stroke="${v === 'cerr' ? '#D93025' : '#C98A00'}" stroke-width="3"/><path d="M13 5v7M27 5v7${v === 'cerr' ? 'M15 19l10 10M25 19L15 29' : 'M16 21a4 4 0 1 1 5.500 3.700c-1.500.6-1.500 1.300-1.500 2.300M20 30.500v.1'}" stroke="${v === 'cerr' ? '#D93025' : '#C98A00'}" stroke-width="3" stroke-linecap="round" fill="none"/>` : v === 'si' ? IC112.sol : v === 'no' ? IC112.nube + IC112.gota : v === 'tarde' ? `<g transform="translate(-5 -5) scale(.8)">${IC112.sol}</g>${IC112.nube}${IC112.gota}` : `<g transform="translate(-5 -5) scale(.8)">${IC112.sol}</g>${IC112.nube}`)}</svg>`;
const DIC112 = { si: 'Sí', no: 'No', duda: 'Dudoso', tarde: 'Temprano' };
const dias112 = () => (T112.d || []).filter(d => d.f >= HOY());
function foco112() { const D = dias112(), h = new Date().getHours(); return D.find(d => d.f === (h < 11 && D[0]?.v === 'no' && D[1]?.v !== 'no' ? HOY() : tMas(HOY(), 1))) || D[0]; }
function card112() {
  const D = dias112(), d = foco112();
  if (!d) return `<section class="cj93 ti112"><b class="ti-t">Tiempo en Coihueco</b><p>${T112.mal ? 'No pude leer el pronóstico. Revisa tu internet.' : 'Buscando el pronóstico…'}</p>${T112.mal ? '<button type="button" class="btn" onclick="trae112(true)">Probar de nuevo</button>' : ''}</section>`;
  const x = tTexto(d, D, HOY()), vieja = Date.now() - T112.h > 3 * 36e5, hm = new Date(T112.h).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false });
  return `<section class="cj93 ti112 ${d.v}"><div class="ti-h">${ico112(d.v === 'si' && d.poca ? 'duda' : d.v)}<div><b class="ti-t">${x.t}</b><p>${x.c}</p></div></div>
   <span class="ti-q">¿Se puede cosechar?</span><div class="ti-d">${D.slice(0, 6).map(e => `<button type="button" class="${e.v} ${e.f === d.f ? 'on' : ''}" onclick="hojaDia112('${e.f}')"><small>${e.f === HOY() ? 'Hoy' : cap112(tNom(e.f).slice(0, 3)) + ' ' + Number(e.f.slice(8))}</small>${ico112(e.v === 'si' && e.poca ? 'duda' : e.v)}<b>${DIC112[e.v]}</b></button>`).join('')}</div>
   ${d.v !== 'si' || d.viene || d.poca ? '<button type="button" class="btn p" onclick="avisa112()">Avisar a los productores</button>' : ''}
   ${T112.push ? '' : '<button type="button" class="btn" onclick="activa112(this)">Avísame si va a llover</button>'}
   <p class="ti-f ${vieja ? 'mal' : ''}">${vieja ? `Pronóstico viejo, del ${fec(new Date(T112.h).toLocaleDateString('sv-SE')).slice(0, 5)} a las ${hm}` : `Actualizado a las ${hm}`}. Datos de <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></p></section>`;
}
const cap112 = s => s[0].toUpperCase() + s.slice(1);
function pone112() { const e = document.querySelector('.ti112'); if (e) e.outerHTML = card112(); }
const _ai112 = armarInicio;
armarInicio = function () {
  const r = _ai112.apply(this, arguments); if (esSec()) return r; const main = document.querySelector('#app main'); if (!main || main.querySelector('.ti112')) return r;
  const c = main.querySelector('.t111') || main.querySelector('.cj93'); c ? c.insertAdjacentHTML('beforebegin', card112()) : main.insertAdjacentHTML('beforeend', card112()); trae112(); return r;
};
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { pone112(); trae112(); } });

function hojaDia112(f) {
  const D = dias112(), d = D.find(x => x.f === f); if (!d) return; const x = tTexto(d, D, HOY()), l = (n, t) => `<div class="ln98"><span><b>${n}</b></span><b>${t >= .1 ? `${t.toLocaleString('es-CL', { maximumFractionDigits: 1 })} mm` : 'Seco'}</b></div>`;
  hoja(`<h3>${x.t}</h3><p>${x.c}</p>${l('Noche anterior', d.no)}${l('Mañana, cuando cosechan', d.ma)}${l('Tarde, cuando retiras', d.ta)}<div class="ln98"><span><b>Fruta seca</b></span><b>${d.v === 'no' && d.desde === null ? 'No alcanza' : d.desde > 8 ? `Desde las ${d.desde}` : 'Desde temprano'}</b></div>
   <p class="sub">${d.mal} de ${d.n} pronósticos dicen que la fruta va a estar mojada.${diasEntre(HOY(), f) > 3 ? ' Falta harto para ese día, así que puede cambiar.' : ''}</p>
   ${f > HOY() ? `<button class="btn p" onclick="avisa112('${f}')">Avisar a los productores</button>` : ''}<button class="btn" onclick="cerrar()">Cerrar</button>`);
}
// Mensaje listo para cada productor. Se abre en WhatsApp y lo mandas tú.
function msj112(p, d) {
  const D = dias112(), nom = p.nombre.trim().split(' ')[0], cu = d.f === HOY() ? 'hoy' : d.f === tMas(HOY(), 1) ? `mañana ${tNom(d.f)}` : `el ${tNom(d.f)}`, pa = tPaso(D, tMas(d.f, 1));
  if (d.v === 'no') return `Hola ${nom}, ${cu} ${d.ma >= 1 ? 'va a llover' : 'la fruta va a estar mojada'}, así que mejor no coseche porque la planta no me la recibe mojada. ${pa ? `Si no cambia el tiempo paso el ${tNom(pa)} en la tarde a buscarla.` : 'Yo le aviso qué día paso.'}`;
  if (d.v === 'duda') return `Hola ${nom}, ${cu} la fruta puede quedar mojada con la lluvia. Espéreme antes de cosechar, yo le confirmo en la mañana.`;
  if (d.v === 'tarde' && d.va && d.va[1] < 14) return `Hola ${nom}, ${cu} se puede cosechar solo de ${d.va[0]} a ${d.va[1]}, porque después llueve. Guarde la fruta bajo techo y yo paso apenas termine.`;
  if (d.v === 'tarde') return `Hola ${nom}, ${cu} anuncian lluvia en la tarde. Coseche ${d.desde > 8 ? `desde las ${d.desde}` : 'temprano'} y yo paso antes de las ${d.hora || 14}.`;
  return `Hola ${nom}, ${cu} ${d.poca && !d.viene ? 'llueve poquito, pero ' : ''}se puede cosechar.${d.desde > 8 ? ` Parta desde las ${d.desde}, cuando la fruta esté seca.` : ''}${d.viene ? ' Aparte la blanda o con moho.' : ''}${d.hasta && d.hasta < 14 ? ` Termine antes de las ${d.hasta}.` : ''} Yo paso en la tarde a buscarla, a más tardar a las 6.`;
}
function avisa112(f) {
  const d = f ? dias112().find(x => x.f === f) : foco112(); if (!d) return;
  hoja(`<h3>Avisar a los productores</h3><div class="ms112">${esc(msj112({ nombre: 'Marina' }, d).replace('Hola Marina, ', '').replace(/^./, c => c.toUpperCase()))}</div>
   ${lista111().map(p => { const n = num111(p.tel), nom = esc(p.nombre.trim()); return `<div class="av112"><b>${nom}</b>${n ? `<a class="w" href="https://wa.me/${n.slice(1)}?text=${encodeURIComponent(msj112(p, d))}" target="_blank" rel="noopener" onclick="this.classList.add('ya');this.textContent='Abierto'">WhatsApp</a><a class="t" href="tel:${n}" aria-label="Llamar a ${nom}">${FON111}</a>` : `<button type="button" onclick="tel111('${p.id}')">Poner número</button>`}</div>`; }).join('')}
   <p class="sub">WhatsApp se abre con el mensaje escrito. Tú lo mandas.</p><button class="btn" onclick="cerrar()">Cerrar</button>`);
}

// ---------- Avisos con la app cerrada ----------
const de112 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function anota112(s) { const j = s.toJSON(), r = await NB.sb.rpc('fr_push', { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth }); if (r.error) throw new Error(r.error.message); }
async function activa112(b) {
  if (!('PushManager' in window) || !('Notification' in window)) return toast('Abre la app desde el ícono de la pantalla de inicio para usar los avisos');
  if (NB.rol !== 'dueno' || !NB.sb) { toast('Primero activa el respaldo con tu correo, en Caja'); return ir('caja'); }
  const per = await pedirNoti(); if (per !== 'granted') return toast('Las notificaciones están bloqueadas. Actívalas en Ajustes, Notificaciones, Frambuesa');
  if (b) { b.disabled = true; b.textContent = 'Activando…'; }
  try {
    const reg = await navigator.serviceWorker.ready, k = T112.clave || (await pide112({ que: 'clave' })).clave;
    const s = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: de112(k) });
    await anota112(s); T112.push = true; localStorage.setItem('fr-push', '1'); pone112();
    const r = await pide112({ que: 'prueba', endpoint: s.endpoint }); toast(r.estado >= 200 && r.estado < 300 ? 'Listo. Te acaba de llegar un aviso de prueba' : 'Quedó activado, pero la prueba no salió. Mándale una foto a Claude');
  } catch (e) { console.error('avisos', e); pone112(); toast('No se pudo activar. Revisa tu internet y prueba de nuevo'); }
}
// Deja lista la clave antes de tocar el botón y revisa que el teléfono siga anotado
setTimeout(async () => {
  if (esSec() || !('PushManager' in window)) return;
  try { if (!T112.push) { T112.clave = (await pide112({ que: 'clave' })).clave; return; }
    const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (!s || Notification.permission !== 'granted') { T112.push = false; localStorage.removeItem('fr-push'); T112.clave = (await pide112({ que: 'clave' })).clave; pone112(); } else if (NB.rol === 'dueno' && NB.sb) await anota112(s);
  } catch { }
}, 6000);
// Leonidas también sabe el tiempo
const _td112 = todo107; todo107 = function () { const r = _td112.apply(this, arguments), D = dias112(); return typeof r === 'string' && D.length ? `TIEMPO EN COIHUECO (pronóstico, puede cambiar): ${D.map(d => { const x = tTexto(d, D, HOY()); return `${x.t}. ${x.c}`; }).join(' | ')}\n` + r : r; };

document.head.insertAdjacentHTML('beforeend', `<style>
.ti112 p{margin:0}.ti-h{display:flex;align-items:center;gap:14px}.ti-h svg{flex:none;width:68px;height:68px}.ti-t{display:block;font-size:23px;line-height:1.12;letter-spacing:-.02em}.ti-h p{margin-top:5px;font-size:17px;line-height:1.3;color:var(--tx2)}.ti112.no .ti-t{color:var(--bad)}
.ti-q{display:block;margin:16px 0 7px;font-size:15px;color:var(--tx2)}.ti-d{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}.ti-d button{min-width:0;padding:8px 0;border:0;border-radius:13px;background:none;color:var(--tx);font:inherit;text-align:center;cursor:pointer}.ti-d button.on{background:color-mix(in srgb,var(--tx) 10%,transparent)}.ti-d small{display:block;font-size:13px;color:var(--tx2);white-space:nowrap}.ti-d svg{display:block;width:34px;height:34px;margin:4px auto}.ti-d b{display:block;font-size:14px}.ti-d .duda b,.ti-d .tarde b{font-size:11.5px;line-height:17px}.ti-d .no b{color:var(--bad)}.ti-d .si b{color:var(--ok)}
.ti112 .btn{margin-top:12px}.ti112 .ti-f{margin-top:12px;font-size:13px;color:var(--tx2)}.ti-f.mal{color:var(--bad)!important}.ti-f a{color:inherit}
.ms112{margin:10px 0 14px;padding:13px 15px;border-radius:16px 16px 16px 4px;background:color-mix(in srgb,var(--ok) 18%,transparent);font-size:17px;line-height:1.35}
.av112{display:flex;align-items:center;gap:8px;min-height:62px;border-top:1px solid var(--line)}.av112 b{flex:1;min-width:0;font-size:17px}.av112 a,.av112 button{display:grid;place-items:center;min-height:46px;padding:0 15px;border:0;border-radius:23px;background:#1E8E4E;color:#fff;font:inherit;font-weight:600;font-size:16px;text-decoration:none;cursor:pointer}.av112 a.t{width:46px;padding:0}.av112 a.t svg{width:21px}.av112 a.ya,.av112 button{background:color-mix(in srgb,var(--tx) 12%,transparent);color:var(--tx)}
</style>`);
render();
