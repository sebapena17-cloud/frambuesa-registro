'use strict';
// v137: la cuenta de la temporada con cada planta, y un calendario con feriados y días en que la planta recibe. El clima ya no manda a cosechar si no hay dónde entregar.
// ---- Calendario: el mismo código en la app (v137.js) y en la función frambuesa-tiempo. Si cambia uno, cambia el otro. ----
const C_FER = { '2026-12-25': 'Navidad', '2027-01-01': 'Año Nuevo', '2027-03-26': 'Viernes Santo', '2027-03-27': 'Sábado Santo', '2027-05-01': 'Día del Trabajo', '2027-05-21': 'Glorias Navales', '2027-06-21': 'Pueblos Indígenas', '2027-06-28': 'San Pedro y San Pablo', '2027-07-16': 'Virgen del Carmen', '2027-08-15': 'Asunción de la Virgen', '2027-08-20': 'Día de O’Higgins, solo Chillán', '2027-09-17': 'Fiestas Patrias', '2027-09-18': 'Fiestas Patrias', '2027-09-19': 'Fiestas Patrias', '2027-10-11': 'Encuentro de Dos Mundos', '2027-10-31': 'Iglesias Evangélicas', '2027-11-01': 'Todos los Santos', '2027-12-08': 'Inmaculada Concepción', '2027-12-25': 'Navidad' };
const C_IRR = ['12-25', '01-01', '05-01', '09-18', '09-19'], C_MED = ['12-24', '12-31'];   // dicho por Sebastián: los irrenunciables no atienden y las vísperas trabajan medio día
const cSem = f => new Date(f + 'T12:00:00Z').getUTCDay();
// Lo que él anotó para ese día manda; después feriado, domingo y sábado. Sin dato es 'duda': no se inventa
const cPlanta = (p, f) => (p.dias || {})[f] || (C_IRR.includes(f.slice(5)) ? 'no' : C_FER[f] ? p.fer || 'duda' : cSem(f) === 0 ? p.dom || 'duda' : cSem(f) === 6 ? p.sab || 'duda' : C_MED.includes(f.slice(5)) ? 'medio' : 'si');
function cDia(C, f) {
  const L = Object.values(C || {}).map(p => ({ n: p.n, e: cPlanta(p, f) })), q = e => L.filter(x => x.e === e).map(x => x.n), si = q('si'), duda = q('duda'), medio = q('medio');
  return { si, duda, medio, no: q('no'), e: !L.length || si.length || (duda.length && cSem(f) === 6 && !C_FER[f]) ? 'ok' : medio.length ? 'med' : duda.length ? 'preg' : 'cerr', por: C_FER[f] || (cSem(f) === 0 ? 'domingo' : '') };   // un sábado sin confirmar no frena, solo avisa
}
const cMarca = (D, C) => D.forEach(d => { if (d.vc) { d.v = d.vc; d.vc = null; } const x = cDia(C, d.f); d.cal = x; if (x.e !== 'ok' && (d.v === 'si' || d.v === 'tarde')) { d.vc = d.v; d.v = x.e; } });
function cTexto(d, D, hoy) {
  const cu = d.f === hoy ? 'Hoy' : d.f === tMas(hoy, 1) ? 'Mañana ' + tNom(d.f) : 'El ' + tNom(d.f), p = tPaso(D, tMas(d.f, 1)), x = d.cal, es = x.por === 'domingo' ? 'Es domingo' : x.por ? 'Es feriado, ' + x.por : 'La planta no recibe', y = x.duda.join(' o ');
  if (x.e === 'med') return { t: `${cu}, solo medio día`, c: `${x.medio.join(' y ')} ${x.medio.length > 1 ? 'trabajan' : 'trabaja'} medio día. Solo sirve si la fruta llega antes de que cierren.${p ? ` Si no, el ${tNom(p)}.` : ''}` };
  return x.e === 'cerr' ? { t: `${cu} no cosechar`, c: `${es}${x.por ? ' y la planta no recibe' : ''}.${p ? ` Mejor el ${tNom(p)}.` : ''}` } : { t: `${cu}, pregunta antes`, c: `${es}. ${d.vc === 'tarde' ? 'Alcanzan a cosechar temprano' : 'El tiempo está bueno'}, pero falta saber si recibe ${y}.${p ? ` Si no, el ${tNom(p)}.` : ''}` };
}
const cOjo = d => d.cal && d.cal.e === 'ok' && !d.cal.si.length && (d.v === 'si' || d.v === 'tarde') ? ' Antes pregunta si la planta recibe ese día.' : '';
// ---- Fin del calendario ----
const plantas137 = () => S.compradores.filter(c => S.ventas.some(v => v.compId === c.id));
// Dicho por Sebastián el 24-12: los domingos Vitafood no atiende. No publican horario
function cal137() {
  const C = S.cfg.cal137 ||= {}; let g = 0; plantas137().forEach(c => { const n = c.nombre.trim(); if (!C[c.id]) { C[c.id] = { n, ...(/vita/i.test(n) ? { dom: 'no' } : {}) }; g = 1; } else if (C[c.id].n !== n) { C[c.id].n = n; g = 1; } }); if (g && !esSec()) guardar(); return C;
}
// Horas de sus hojas de pesaje
const PES137 = [['2026-12-14', '13:56'], ['2026-12-14', '22:41'], ['2026-12-16', '17:52'], ['2026-12-17', '16:10'], ['2026-12-18', '21:46'], ['2026-12-22', '19:01']];
const EST137 = { si: 'Recibe', no: 'No recibe', duda: 'Falta saber', med: 'Medio día' };
aplica122 = (_a => function () { (T112.d || []).forEach(d => { if (d.vc) { d.v = d.vc; d.vc = null; } }); const r = _a.apply(this, arguments); cMarca(T112.d || [], cal137()); return r; })(aplica122);
Object.assign(DIC112, { cerr: 'Cerrada', preg: 'Pregunta', med: 'Medio día' }); Object.keys(FER128).forEach(k => delete FER128[k]);
tTexto = (_t => function (d, D, hoy) { if (d.vc) return cTexto(d, D, hoy); const x = _t.apply(this, arguments), o = cOjo(d); return o ? { ...x, c: x.c + o } : x; })(tTexto);
guia129 = (_g => function (L, obj) { const g = _g.apply(this, arguments); return obj && cOjo(obj) ? { ...g, s: `${g.s.trim()}${cOjo(obj)}` } : g; })(guia129);
msj112 = (_m => function (p, d) {
  if (!d.vc) return _m.apply(this, arguments); const pa = tPaso(dias112(), tMas(d.f, 1)), cu = d.f === HOY() ? 'hoy' : d.f === tMas(HOY(), 1) ? `mañana ${tNom(d.f)}` : `el ${tNom(d.f)}`;
  if (d.v === 'med') return `Hola ${p.nombre.trim().split(' ')[0]}, ${cu} la planta trabaja medio día. No coseche todavía, yo le confirmo si alcanzo a pasar temprano.`;
  return `Hola ${p.nombre.trim().split(' ')[0]}, ${cu} no coseche todavía, porque ${d.cal.por === 'domingo' ? 'es domingo' : d.cal.por ? 'es feriado' : 'la planta está cerrada'}${d.cal.por ? (d.v === 'cerr' ? ' y la planta no recibe' : ' y no sé si la planta recibe') : ''}. ${pa ? `Si no cambia el tiempo paso el ${tNom(pa)} en la tarde a buscarla.` : 'Yo le aviso qué día paso.'}`;
})(msj112);
const seg137 = (i, k, v, f) => `<div class="sg137" role="group">${[['si', 'Sí'], ...(k === 'dias' ? [['medio', 'Medio']] : []), ['no', 'No']].map(([x, t]) => `<button type="button" class="${v === x ? 'on ' + x : ''}" aria-pressed="${v === x}" onclick="pon137('${i}','${k}','${x}','${f || ''}')">${t}</button>`).join('')}</div>`;
const hasta137 = (p, f) => (p.hd || {})[f] || (cPlanta(p, f) === 'si' ? p.hasta : '') || '';
const filas137 = f => Object.entries(cal137()).map(([i, p]) => `<div class="fp137"><span><b>¿Recibe ${esc(p.n)}?</b><small>${{ si: 'Sí, recibe', no: 'No recibe', medio: 'Medio día', duda: 'Falta saber' }[cPlanta(p, f)]}${hasta137(p, f) ? `, hasta las ${esc(hasta137(p, f))}` : ''}</small></span>${seg137(i, 'dias', cPlanta(p, f), f)}</div>`).join('');
// Tocar otra vez lo mismo lo deja sin marcar
function pon137(i, k, v, f) {
  const p = cal137()[i]; if (!p) return; if (k === 'dias') { p.dias ||= {}; if (p.dias[f] === v) delete p.dias[f]; else p.dias[f] = v; } else if (p[k] === v) delete p[k]; else p[k] = v;
  guardar(); try { sonar('ok'); } catch { } aplica122(); const ab = $('#sheet').classList.contains('on'); if (ab) k === 'dias' ? hojaDia137(f) : hojaPlanta137(i); render();
}
decide128 = (_d => function (d, x) {
  if (!d.vc) return _d.apply(this, arguments); const no = d.v === 'cerr';
  return `<div class="sn128 ${no ? 'no' : 'es'}"><strong>${no ? 'No' : d.v === 'med' ? 'Medio día' : 'Pregunta'}</strong><span><b>${esc(x.t)}</b></span></div><p class="qh127">${esc(x.c)}</p>`;
})(decide128);
porque127 = (_p => function (d) { return d.vc ? '' : _p.apply(this, arguments); })(porque127);
quien128 = (_q => function (d) { return (esSec() || (d.cal && d.cal.e === 'ok' && !d.cal.duda.length && !d.cal.no.length) ? '' : `<section class="cj93 cp137"><h2>${d.cal && d.cal.por && d.cal.por !== 'domingo' ? esc(d.cal.por) : 'La planta ese día'}</h2>${filas137(d.f)}</section>`) + _q.apply(this, arguments); })(quien128);

// ---------- Calendario ----------
let MES137 = '';
const MN137 = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const cobra137 = f => S.ventas.filter(v => num(v.diasPago ?? comp(v.compId).diasPago) > 0 && debeVenta(v) > 1 && venceVenta(v) === f);
const est137 = f => { const x = cDia(cal137(), f); return x.e === 'ok' ? (x.si.length ? 'si' : 'duda') : x.e === 'cerr' ? 'no' : x.e === 'med' ? 'med' : 'duda'; };
function mes137(n) { const [a, m] = MES137.split('-').map(Number), d = new Date(Date.UTC(a, m - 1 + n, 1)); MES137 = d.toISOString().slice(0, 7); render(); }
V.m_calendario = () => {
  MES137 ||= HOY().slice(0, 7); const [a, m] = MES137.split('-').map(Number), n = new Date(Date.UTC(a, m, 0)).getUTCDate(), h = (cSem(MES137 + '-01') + 6) % 7, fl = r => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${r ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const F = Array.from({ length: n }, (_, i) => `${MES137}-${String(i + 1).padStart(2, '0')}`), fe = F.filter(f => C_FER[f]);
  return `<header class="hc127"><div><h1>Calendario</h1></div><button type="button" aria-label="Cerrar" onclick="ir('inicio')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></header><main>
  <section class="cj93 ca137"><div class="cm137"><button type="button" aria-label="Mes anterior" onclick="mes137(-1)">${fl(0)}</button><b>${MN137[m - 1]} ${a}</b><button type="button" aria-label="Mes siguiente" onclick="mes137(1)">${fl(1)}</button></div>
   <div class="cg137">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<small>${x}</small>`).join('')}${'<i></i>'.repeat(h)}${F.map(f => `<button type="button" class="${est137(f)}${f === HOY() ? ' hoy' : ''}${f < HOY() ? ' ya' : ''}" aria-label="${tNom(f)}, ${EST137[est137(f)]}" onclick="hojaDia137('${f}')"><b>${+f.slice(8)}</b><span>${S.ventas.some(v => v.fecha === f) ? '<u class="v"></u>' : ''}${!esSec() && f >= HOY() && cobra137(f).length ? '<u class="c"></u>' : ''}</span></button>`).join('')}</div>
   <div class="cl137"><span><i class="si"></i>Reciben</span><span><i class="med"></i>Medio día</span><span><i class="duda"></i>Falta saber</span><span><i class="no"></i>Cerrado</span><span><u class="v"></u>Entregaste</span><span><u class="c"></u>Te pagan</span></div></section>
  ${fe.length ? `<section class="cj93 fe137"><h2>Feriados</h2>${fe.map(f => `<button type="button" onclick="hojaDia137('${f}')"><b>${cap112(tNom(f))}</b><span>${esc(C_FER[f])}</span></button>`).join('')}</section>` : ''}
  ${esSec() ? '' : `<section class="cj93 fe137"><h2>Horario de las plantas</h2>${Object.entries(cal137()).map(([i, p]) => `<button type="button" onclick="hojaPlanta137('${i}')"><b>${esc(p.n)}</b><span>${p.desde || p.hasta ? `${p.desde ? 'desde ' + esc(p.desde) : ''} ${p.hasta ? 'hasta ' + esc(p.hasta) : ''}` : 'Anotar horario'}</span></button>`).join('')}</section>`}</main>`;
};
function hojaDia137(f) {
  aplica122(); const d = f >= HOY() && (T112.d || []).find(x => x.f === f), c = S.compras.filter(x => x.fecha === f), v = S.ventas.filter(x => x.fecha === f), k = esSec() ? [] : cobra137(f), li = (a, b) => `<div class="lg133"><span>${a}</span><b>${b}</b></div>`;
  hoja(`<h3>${cap112(tNom(f))}</h3>${C_FER[f] ? `<p class="sub">Feriado, ${esc(C_FER[f])}</p>` : C_MED.includes(f.slice(5)) ? '<p class="sub">Víspera de feriado, trabajan medio día.</p>' : ''}
   ${d ? `<div class="n116"><b>${esc(tTexto(d, T112.d, HOY()).t)}</b><span>${esc(tTexto(d, T112.d, HOY()).c)}</span></div>` : ''}
   ${esSec() ? '' : filas137(f)}${cSem(f) === num(S.cfg.diaPago) && f >= HOY() ? li('Día de pago', 'Productores') : ''}${k.map(x => li(`${esc(comp(x.compId).nombre.trim())} te paga la carga del ${fec(x.fecha).slice(0, 5)}`, clp(debeVenta(x)))).join('')}
   ${c.length ? li('Compraste', kg98(suma(c, kgNeto))) : ''}${v.map(x => li(`Entregaste a ${esc(comp(x.compId).nombre.trim())}`, kg98(num(x.kgRec) || num(x.kgEnv)))).join('')}<button type="button" class="btn" onclick="cerrar()">Cerrar</button>`);
}
function hojaPlanta137(i) {
  const p = cal137()[i]; if (!p) return; const H = /vita/i.test(p.n) ? PES137.map(x => x[1]).sort() : [];
  hoja(`<h3>${esc(p.n)}</h3>${H.length ? `<p class="sub">Según tus hojas, te han pesado entre las ${H[0]} y las ${H[H.length - 1]}, de lunes a viernes. No publican su horario.</p>` : '<p class="sub">No publican su horario. Pregúntales y anótalo aquí.</p>'}
   ${[['sab', '¿Recibe los sábados?'], ['dom', '¿Recibe los domingos?'], ['fer', '¿Recibe los feriados?']].map(([k, t]) => `<div class="fp137"><span><b>${t}</b></span>${seg137(i, k, p[k])}</div>`).join('')}
   <div class="dos135"><label>Desde<input type="time" value="${esc(p.desde || '')}" onchange="hora137('${i}','desde',this.value)"></label><label>Hasta<input type="time" value="${esc(p.hasta || '')}" onchange="hora137('${i}','hasta',this.value)"></label></div><button type="button" class="btn" onclick="cerrar()">Listo</button>`);
}
function hora137(i, k, v) { const p = cal137()[i]; if (v) p[k] = v; else delete p[k]; guardar(); toast('Horario guardado'); render(); }
function tarCal137() {
  const F = Array.from({ length: 7 }, (_, i) => tMas(HOY(), i)), x = F.find(f => C_FER[f]), h = tMas(HOY(), 1), w = F.find(f => est137(f) !== 'si'), q = f => f === HOY() ? 'Hoy' : f === h ? 'Mañana' : 'El ' + tNom(f);
  const t = x ? `${q(x)} es ${C_FER[x]}` : w ? `${q(w)} ${({ no: 'no reciben', med: 'trabajan medio día', duda: 'falta saber si reciben' })[est137(w)]}` : 'Reciben toda la semana', s = x ? { si: 'Reciben igual', no: 'No reciben', med: 'Trabajan medio día', duda: 'Pregunta si reciben' }[est137(x)] : '';
  return `<section class="cj93 tc137" onclick="ir('mas/calendario')"><span class="cj93-h"><b>Calendario</b></span><h4>${esc(t)}</h4>${s ? `<p>${s}</p>` : ''}<div class="se137">${F.map(f => `<span class="${est137(f)}"><small>${['D', 'L', 'M', 'M', 'J', 'V', 'S'][cSem(f)]}</small><b>${+f.slice(8)}</b></span>`).join('')}</div><div class="cl137"><span><i class="si"></i>Reciben</span><span><i class="med"></i>Medio día</span><span><i class="duda"></i>Falta saber</span><span><i class="no"></i>Cerrado</span></div></section>`;
}

// ---------- La temporada con cada planta ----------
function temp137() {
  const G = {}; pesos135().forEach(x => (G[x.v.compId] ||= []).push(x));
  return Object.entries(G).map(([i, L]) => {
    const s = f => suma(L, f), B = L.map(x => ({ v: x.v, b: compraDeVenta(x.v) })), mio = s(x => x.mio), pl = s(x => x.pl), plata = s(x => x.plata), kc = suma(B, x => x.b.kgs), kr = s(x => num(x.v.kgRec)), g = suma(B, x => num(x.v.kgRec) * num(x.v.precio) - x.b.pagado);
    return { i, n: comp(i).nombre.trim(), L, mio, pl, dif: pl - mio, plata: Math.round(plata), kc, kr, caja: (kr - kc) - (pl - mio), g: Math.round(g), gs: Math.round(g - plata) };
  }).sort((a, b) => a.plata - b.plata);
}
function hojaTemp137() {
  if (esSec()) return; const T = temp137(); if (!T.length) return hojaPeso135();
  hoja(`<h3>Lo que te cuentan de menos</h3>${T.map(t => { const m = Math.max(t.mio, t.pl), mal = mucho135(t.dif, t.mio) && t.dif < 0; return `<div class="card tp137"><h2>${esc(t.n)}</h2><div class="gr133 ${mal ? 'mal' : 'bien'}">${mal ? `−${clp(-t.plata)}` : 'Calza'}</div><p>${mal ? `Te contó ${coma135(-t.dif)} kg menos` : `Casi lo mismo que tú, ${mas135(t.dif)} kg`} en ${t.L.length} ${t.L.length === 1 ? 'carga' : 'cargas'}.</p>
    <div class="br137"><span>Tú pesaste</span><b>${coma135(t.mio)} kg</b><i><u style="width:${t.mio / m * 100}%"></u></i></div><div class="br137 p"><span>Ellos pesaron</span><b>${coma135(t.pl)} kg</b><i><u style="width:${t.pl / m * 100}%"></u></i></div>
    <div class="lg133"><span>Con sus kilos ${t.g < 0 ? 'pierdes' : 'ganas'}</span><b>${clp(Math.abs(t.g))}</b></div>${mal ? `<div class="lg133"><span>Con tus kilos ${t.gs < 0 ? 'perderías' : 'ganarías'}</span><b>${clp(Math.abs(t.gs))}</b></div>` : ''}
    ${mal && t.caja > .5 ? `<p class="sub">De esos ${coma135(-t.dif)} kg, ${coma135(Math.min(t.caja, -t.dif))} ya los recuperas porque descuentas más por la caja que ellos. ${t.kc - t.kr > .1 ? `Quedan ${coma135(t.kc - t.kr)} kg que pagaste y no te cuentan.` : ''}</p>` : ''}</div>`; }).join('')}
   <p class="sub">Peso con cajas. Plata sin IVA ni petróleo, si pagan los kilos que pesan ellos.</p><button type="button" class="btn p" onclick="hojaPeso135()">Ver carga por carga</button><button type="button" class="btn" onclick="cerrar()">Cerrar</button>`);
}
const temp137T = () => temp137().map(t => `TEMPORADA CON ${t.n.toUpperCase()}, CUENTA EXACTA: en ${t.L.length} cargas él pesó ${coma135(t.mio)} kg con cajas y la planta ${coma135(t.pl)}, ${mas135(t.dif)} kg, ${t.plata < 0 ? '−' : ''}${clp(Math.abs(t.plata))} sin IVA. Si pagan los kilos que pesan ellos, la fruta le deja en total ${t.g < 0 ? '−' : ''}${clp(Math.abs(t.g))} antes de petróleo; con los kilos de él serían ${t.gs < 0 ? '−' : ''}${clp(Math.abs(t.gs))}. En kilos de fruta pagó ${coma135(t.kc)} y le cuentan ${coma135(t.kr)}: el resto lo tapa el mayor descuento por caja.`).join(' ') + (temp137().length ? ' El 26-12 decidió ir él mismo a Vitafood, tranquilo, a mostrarles sus pesos. Si pregunta por eso, ayúdalo a prepararse: que compare siempre kilos con cajas, porque en kilos de fruta la diferencia es mucho menor y se la van a mostrar; que diga primero las cargas en que ellos le contaron de más; que pida el pallet vacío y el total; y que ofrezca probar las dos pesas con el mismo peso. No afirmes que le quitan kilos a propósito: no está probado.' : '');
function cal137T() {
  const C = cal137(), F = Array.from({ length: 10 }, (_, i) => tMas(HOY(), i)); return `CALENDARIO, respétalo al recomendar un día (día; plantas): hoy es ${tNom(HOY())}. ${F.map(f => `${tNom(f)}${C_FER[f] ? ` feriado ${C_FER[f]}` : ''}; ${Object.values(C).map(p => `${p.n} ${{ si: 'recibe', no: 'NO recibe', medio: 'recibe solo medio día', duda: 'falta preguntar' }[cPlanta(p, f)]}${hasta137(p, f) ? ` hasta las ${hasta137(p, f)}` : ''}`).join(', ')}`).join(' | ')}. ${Object.values(C).map(p => p.desde || p.hasta ? `${p.n} recibe ${p.desde ? 'desde las ' + p.desde : ''} ${p.hasta ? 'hasta las ' + p.hasta : ''}.` : `${p.n}: horario sin confirmar.`).join(' ')} En Vitafood lo han pesado entre las 13:56 y las 22:41, de lunes a viernes. La fruta se entrega el mismo día: no mandar a cosechar si ninguna planta recibe.`;
}
hechos134 = (_h => function () { const r = _h.apply(this, arguments); try { return [r, temp137T(), cal137T()].filter(Boolean).join('\n'); } catch (e) { console.error('v137', e); return r; } })(hechos134);
datos101 = (_d => function () { const r = _d.apply(this, arguments); if (typeof r !== 'string') return r; try { return [r, esSec() ? '' : temp137T(), cal137T()].filter(Boolean).join('\n'); } catch { return r; } })(datos101);

// ---------- A la vista ----------
armarInicio = (_ai => function () {
  aplica122(); const r = _ai.apply(this, arguments); if (esSec()) return r; const m = document.querySelector('#app main'); if (!m) return r; const p = m.querySelector('.pe135'), t = temp137()[0];
  if (p && t && t.dif < -.5) { p.setAttribute('onclick', 'hojaTemp137()'); p.innerHTML = `<span class="cj93-h"><b>${esc(t.n)} esta temporada</b></span><div class="gr133 mal">−${clp(-t.plata)}</div><p>Te ha contado ${coma135(-t.dif)} kg menos que tú en ${t.L.length} cargas.</p><button type="button" class="btn">Ver la cuenta</button>`; }
  if (!m.querySelector('.tc137') && plantas137().length) { const a = m.querySelector('.s129') || m.querySelector('.ti112'); a ? a.insertAdjacentHTML('afterend', tarCal137()) : m.insertAdjacentHTML('beforeend', tarCal137()); }
  return r;
})(armarInicio);
// Al cerrar la carga: avisa si hoy una planta no recibe o ya es tarde
cerrarCarga = (_c => function () {
  const r = _c.apply(this, arguments), a = document.querySelector('#sheetIn .ca135'); if (!a || esSec() || document.querySelector('#sheetIn .no137')) return r; const h = new Date().toTimeString().slice(0, 5);
  const L = Object.values(cal137()).map(p => { const e = cPlanta(p, HOY()); return e === 'no' ? `${p.n} hoy no recibe.` : e === 'medio' ? `${p.n} hoy trabaja medio día${hasta137(p, HOY()) ? `, hasta las ${hasta137(p, HOY())}` : ''}. Llama antes de salir.` : e === 'duda' ? `Llama a ${p.n} antes de salir, falta saber si recibe hoy.` : hasta137(p, HOY()) && h > hasta137(p, HOY()) ? `${p.n} recibe hasta las ${hasta137(p, HOY())}.` : ''; }).filter(Boolean);
  if (L.length) a.insertAdjacentHTML('beforebegin', `<div class="card no137">${L.map(x => `<p>${esc(x)}</p>`).join('')}</div>`); return r;
})(cerrarCarga);
document.head.insertAdjacentHTML('beforeend', `<style>
.sg137{flex:none;display:flex;gap:6px}.sg137 button{min-width:54px;min-height:46px;border:0;border-radius:13px;font:inherit;font-size:16px;font-weight:700;color:var(--tx);background:color-mix(in srgb,var(--tx) 10%,transparent);cursor:pointer}.sg137 .on.si{color:#fff;background:#16803F}.sg137 .on.no{color:#fff;background:#D93025}.sg137 .on.medio{color:#fff;background:#9A6700}.sg137 button{padding:0 10px}
.fp137{display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid var(--line)}.fp137>span{flex:1;min-width:0}.fp137 b{display:block;font-size:17px;line-height:1.25}.fp137 small{display:block;font-size:15px;color:var(--tx2)}#sheetIn .fp137:last-of-type{margin-bottom:12px}
.sn128.es>strong{font-size:26px}.ti-d .cerr b{color:var(--bad)}.ti-d .cerr b,.ti-d .preg b,.ti-d .med b{letter-spacing:-.03em}.ti-d .med b,.ti-d .preg b{color:var(--warn)}
.tc137{cursor:pointer}.tc137 h4{margin:8px 0 2px;font-size:22px;line-height:1.25;letter-spacing:-.01em;font-weight:700}.tc137 p{margin:0;font-size:16px;color:var(--tx2)}
.se137{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin-top:12px}.se137 span{display:block;text-align:center;border-radius:13px;padding:7px 0 8px;background:color-mix(in srgb,#16935A 20%,transparent)}.se137 .med{background:linear-gradient(135deg,color-mix(in srgb,#16935A 20%,transparent) 50%,color-mix(in srgb,#D93025 24%,transparent) 50%)}.se137 .duda{background:color-mix(in srgb,#F3B229 32%,transparent)}.se137 .no{background:color-mix(in srgb,#D93025 24%,transparent)}.se137 small{display:block;font-size:14px;color:var(--tx2)}.se137 b{font-size:18px}
.cm137{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}.cm137 b{font-size:21px}.cm137 button{width:46px;height:46px;border:0;border-radius:50%;display:grid;place-items:center;color:var(--tx);background:color-mix(in srgb,var(--tx) 8%,transparent);cursor:pointer}.cm137 svg{width:22px;height:22px}
.cg137{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}.cg137>small{text-align:center;font-size:14px;color:var(--tx2)}.cg137 button{min-width:0;height:52px;padding:0;border:0;border-radius:13px;font:inherit;color:var(--tx);background:color-mix(in srgb,#16935A 20%,transparent);cursor:pointer}.cg137 .med{background:linear-gradient(135deg,color-mix(in srgb,#16935A 20%,transparent) 50%,color-mix(in srgb,#D93025 24%,transparent) 50%)}.cg137 .duda{background:color-mix(in srgb,#F3B229 32%,transparent)}.cg137 .no{background:color-mix(in srgb,#D93025 24%,transparent)}.cg137 .ya{background:color-mix(in srgb,var(--tx) 5%,transparent)}.cg137 .hoy{box-shadow:inset 0 0 0 2px var(--tx)}.cg137 button b{display:block;font-size:18px;line-height:1.2}.cg137 button span{display:flex;justify-content:center;gap:4px;height:8px}
.cg137 u,.cl137 u{width:8px;height:8px;border-radius:50%;text-decoration:none}u.v{background:#D81B60}u.c{background:#2F7DE1}.cl137{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:12px;font-size:14px;color:var(--tx2)}.cl137 span{display:inline-flex;align-items:center;gap:6px}.cl137 i{width:14px;height:14px;border-radius:5px}.cl137 .si{background:color-mix(in srgb,#16935A 45%,transparent)}.cl137 .med{background:linear-gradient(135deg,color-mix(in srgb,#16935A 45%,transparent) 50%,color-mix(in srgb,#D93025 50%,transparent) 50%)}.cl137 .duda{background:color-mix(in srgb,#F3B229 65%,transparent)}.cl137 .no{background:color-mix(in srgb,#D93025 50%,transparent)}
.fe137 h2,.cp137 h2{margin:0 0 6px!important;font-size:19px}.fe137 button{width:100%;min-height:52px;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0;border:0;border-top:1px solid var(--line);background:none;color:var(--tx);font:inherit;font-size:17px;text-align:left;cursor:pointer}.fe137 span{color:var(--tx2);text-align:right}
.tp137{padding:18px 16px;margin:0 0 12px}#sheetIn .tp137 h2{margin:0;padding:0;font-size:18px}.tp137 p{margin:0 0 12px;font-size:16px;line-height:1.4}.br137{display:grid;grid-template-columns:1fr auto;gap:4px;font-size:16px;margin-bottom:10px}.br137 i{grid-column:1/-1;height:14px;border-radius:7px;background:color-mix(in srgb,var(--tx) 8%,transparent);overflow:hidden}.br137 u{display:block;height:100%;border-radius:7px;background:#16935A}.br137.p u{background:#D93025}.tp137 .sub{margin:10px 0 0}
.no137{padding:14px 16px;margin:0 0 12px;background:color-mix(in srgb,#F3B229 26%,var(--card))}.no137 p{margin:0;font-size:17px;line-height:1.4;font-weight:600}
</style>`);
render();
