'use strict';
// v98: "Kilos y cajas por semana". Cuánto vendió y cuántas cajas usó cada semana (lunes a domingo), el promedio,
// cuántas cajas dejarle a cada productor para la semana y cuántas ir a buscar, según lo anotado y la etapa de la frambuesa.
const SEM98 = { sel: null };
const dm98 = f => fec(f).slice(0, 5);
const kg98 = n => (Math.round(n * 10) / 10).toLocaleString('es-CL', { maximumFractionDigits: 1 }) + ' kg';

// Semanas de la temporada, de la primera entrega hasta hoy. La primera no entra al promedio si partió a mitad de semana.
function semanas98() {
  const V = S.ventas.filter(v => enTemporada(v) && v.fecha <= HOY()), C = S.compras.filter(c => enTemporada(c) && c.fecha <= HOY()), F0 = [...V, ...C].map(x => x.fecha).sort()[0];
  if (!F0) return [];
  const act = lunes(HOY()), out = [];
  for (let k = lunes(F0); k <= act; k = masDias(k, 7)) {
    const fin = masDias(k, 6), en = x => x.fecha >= k && x.fecha <= fin, v = V.filter(en), c = C.filter(en);
    out.push({ k, fin, kg: suma(v, kgFacturados), cj: suma(v, x => num(x.cajas)), kgC: suma(c, kgNeto), cjC: suma(c, x => num(x.bandejas)), ent: v.length, act: k === act, parcial: k === lunes(F0) && diasEntre(k, F0) > 1 });
  }
  const llenas = out.filter(w => !w.act && !w.parcial);
  out.forEach(w => w.cuenta = llenas.length ? llenas.includes(w) : !w.act);
  return out;
}
// Las últimas semanas pesan más, porque la producción va cambiando
const peso98 = L => { const U = L.slice(-3); return U.length ? U.reduce((a, x, i) => a + x * (i + 1), 0) / (U.length * (U.length + 1) / 2) : 0; };

// ---- Etapa de la frambuesa remontante en Ñuble: primera cosecha dic-ene, segunda feb-abr. ----
// Desde que abre la flor hasta la fruta madura pasan unos 30 días: si anota la flor, la fecha se calcula con eso.
function etapa98() {
  const h = HOY(), y = Number(h.slice(0, 4)) + (Number(h.slice(5, 7)) >= 6 ? 1 : 0), fl = S.cfg.flor2 && S.cfg.flor2 >= `${y - 1}-12-01` && S.cfg.flor2 <= `${y}-04-30` ? S.cfg.flor2 : null;
  const ini = fl ? masDias(fl, 30) : `${y}-02-01`, junta = masDias(ini, -10), fuerte = masDias(ini, 14), baja = masDias(ini, 60), o = { fl, ini, junta, fuerte, y };
  if (h < `${y - 1}-11-01` || h > `${y}-05-15`) return { ...o, e: 'Fuera de temporada', r: .1, t: 'La primera cosecha parte entre fines de noviembre y diciembre.' };
  if (h >= baja) return { ...o, e: 'Final de temporada', r: .1, t: 'La producción va bajando hasta las primeras heladas. No juntes cajas de más.' };
  if (h >= fuerte) return { ...o, e: 'Segunda cosecha, lo más fuerte', r: .25, t: 'Es cuando más fruta suele salir. Revisa las cajas cada semana.' };
  if (h >= ini) return { ...o, e: 'Partiendo la segunda cosecha', r: .3, t: 'Los kilos suelen subir semana a semana. Ten cajas de reserva.' };
  if (h >= junta) return { ...o, e: 'Viene la segunda cosecha', r: .3, t: `Se espera para el ${dm98(ini)}. Es el momento de ir a buscar más cajas.` };
  const sig = `La segunda cosecha se espera desde el ${dm98(ini)}. Junta más cajas desde el ${dm98(junta)}.`;
  if (h > `${y}-01-10`) return { ...o, e: 'Pausa entre las dos cosechas', r: .1, t: 'Es normal que bajen los kilos. ' + sig };
  return { ...o, e: 'Primera cosecha', r: .15, t: 'Dura hasta más o menos mediados de enero y después baja. ' + sig };
}

// ---- Cajas para 7 días, por productor ----
// Cajas de Sebastián que tiene hoy el productor. Aquí el color no importa: si entregó en azules, salen de las que se le dejaron.
function tiene98(pid) {
  const E = [...S.cajas.filter(m => m.quien === 'p:' + pid && m.fecha <= HOY() && !m.cierre && m.tipo !== 'Pallet').map(m => ({ k: m.fecha, n: (m.mov === 'recibi' ? -1 : 1) * num(m.n) })),
    ...S.compras.filter(c => c.prodId === pid && c.fecha <= HOY()).map(c => ({ k: c.fecha + String(num(c.folio)).padStart(8, '0'), sale: de95(c) === 'el' ? 0 : num(c.bandejas) + num(c.bDevueltas), n: num(c.bDejadas) }))].sort((a, b) => a.k.localeCompare(b.k));
  return E.reduce((t, e) => Math.max(0, t - (e.sale || 0) + e.n), 0);
}
function plan98() {
  const W = semanas98(), E = etapa98(), act = lunes(HOY()), ult = W.filter(w => w.cuenta).slice(-2), sube = ult.length === 2 && ult[0].kg > 0 && ult[1].kg > ult[0].kg * 1.2, r = Math.max(E.r, sube ? .3 : 0);
  const P = S.productores.map(p => {
    const C = S.compras.filter(c => c.prodId === p.id && enTemporada(c) && c.fecha <= HOY()), fs = C.map(c => c.fecha).sort(); if (!fs.length || diasEntre(fs[fs.length - 1], HOY()) > 14) return null;
    const s0 = lunes(fs[0]), T = W.filter(w => w.k >= s0).map(w => ({ w, n: suma(C.filter(c => c.fecha >= w.k && c.fecha <= w.fin), c => num(c.bandejas)) }));
    let L = T.filter(x => !x.w.act && !x.w.parcial); if (!L.length) L = T.slice(-1);
    const prom = peso98(L.map(x => x.n)), meta = Math.ceil(prom * (1 + r)), hay = tiene98(p.id);
    return { p, prom: Math.round(prom), meta, hay, dejar: Math.max(0, meta - hay) };
  }).filter(Boolean).sort((a, b) => b.meta - a.meta);
  const s = stockCajas(), casa = s.n === null ? null : Math.max(0, s.n), meta = suma(P, x => x.meta), dejar = suma(P, x => x.dejar);
  return { P, E, r, sube, casa, meta, dejar, con: suma(P, x => Math.min(x.hay, x.meta)), falta: casa === null ? null : Math.max(0, dejar - casa), sobra: casa === null ? 0 : Math.max(0, casa - dejar), W };
}

// ---- Gráfico: una serie por gráfico, porque kilos y cajas no comparten escala ----
function barras98(W, k, tit, uni, cls) {
  const L = W.slice(-10), max = Math.max(...L.map(w => w[k]), 1), H = 112, prom = W.filter(w => w.cuenta), av = prom.length ? suma(prom, w => w[k]) / prom.length : 0, top = L.reduce((a, w) => w[k] > a[k] ? w : a, L[0]);
  return `<div class="g98 ${cls}"><div class="g98-t"><b>${tit}</b><span>${av ? `Promedio ${uni(av)}` : ''}</span></div>
   <div class="g98-p">${av ? `<i class="g98-a" style="bottom:${Math.round(av / max * H)}px"></i>` : ''}${L.map(w => { const on = w.k === SEM98.sel; return `<button type="button" class="${on ? 'on' : ''} ${w.act ? 'act' : ''}" onclick="SEM98.sel='${w.k}';render()" aria-label="Semana del ${dm98(w.k)}: ${uni(w[k])}"><em>${on || w === top || w === L[L.length - 1] ? uni(w[k]).replace(/ .*/, '') : ''}</em><i style="height:${w[k] ? Math.max(3, Math.round(w[k] / max * H)) : 0}px"></i></button>`; }).join('')}</div>
   <div class="g98-x">${L.map(w => `<span class="${w.k === SEM98.sel ? 'on' : ''}">${dm98(w.k)}</span>`).join('')}</div></div>`;
}
const cj98 = n => { const x = Math.round(n); return x + (x === 1 ? ' caja' : ' cajas'); };

V.m_semanas = () => {
  const D = plan98(), W = D.W, E = D.E;
  if (!W.length) return head('Kilos y cajas por semana', 'De lunes a domingo.') + `<main>${volver}<p class="empty">Cuando anotes tu primera venta, aquí vas a ver tus kilos y cajas de cada semana.</p></main>`;
  if (!W.some(w => w.k === SEM98.sel)) SEM98.sel = W[W.length - 1].k;
  const i = W.findIndex(w => w.k === SEM98.sel), w = W[i], a = W[i - 1], N = W.filter(x => x.cuenta), n = N.length;
  const f = (x, y, c) => `<div class="f84 ${c || ''}"><span>${x}</span><b>${y}</b></div>`, dif = a && !w.act && !a.parcial && a.kg ? Math.round((w.kg / a.kg - 1) * 100) : null;
  const tk = suma(N, x => x.kg), tc = suma(N, x => x.cj);
  return head('Kilos y cajas por semana', 'De lunes a domingo, según tus ventas.') + `<main>${volver}
  <div class="card c84">${barras98(W, 'kg', 'Kilos vendidos', kg98, 'kg')}${barras98(W, 'cj', 'Cajas usadas', cj98, 'cj')}
   <div class="d98"><b>Semana del ${dm98(w.k)} al ${dm98(w.fin)}</b>${w.act ? '<span class="sub">Va en curso</span>' : w.parcial ? '<span class="sub">Partiste a mitad de semana</span>' : ''}</div>
   ${f('Vendiste', kg98(w.kg))}${f('Cajas usadas', cj98(w.cj))}${w.cj ? f('Rinde cada caja', kg98(w.kg / w.cj)) : ''}${f('Entregas a la planta', w.ent)}
   ${dif !== null ? f('Comparada con la anterior', dif === 0 ? 'Igual' : `${Math.abs(dif)} % ${dif > 0 ? 'más' : 'menos'} kilos`) : ''}</div>
  <div class="card c84"><b class="t98">En una semana normal</b>${n ? f('Vendes', kg98(tk / n)) + f('Usas', cj98(tc / n)) + (tc ? f('Cada caja rinde', kg98(tk / tc)) : '') : ''}
   <p class="sub">${n >= 3 ? `Promedio de ${n} semanas completas.` : n ? `Todavía es poco: ${n === 1 ? 'una semana' : n + ' semanas'}. Con 3 completas el promedio ya sirve para decidir.` : 'Falta terminar la primera semana para sacar el promedio.'}</p></div>
  <div class="card c84"><b class="t98">Cajas para los próximos 7 días</b>
   ${f('Necesitas', cj98(D.meta))}${f('Ya tienen los productores', cj98(D.con))}${f('Tienes en la casa', D.casa === null ? 'Sin contar' : cj98(D.casa))}
   ${D.casa === null ? `<button class="btn p" onclick="hojaStock()">Contar las cajas de la casa</button>` : f(D.falta ? 'Ve a buscar' : D.sobra ? 'Te sobran' : 'Alcanzan justo', D.falta ? cj98(D.falta) : D.sobra ? cj98(D.sobra) : 'No busques más', 'tot84 ' + (D.falta ? 'bad' : 'ok'))}
   <p class="sub">Incluye ${Math.round(D.r * 100)} % de reserva${D.sube ? ', porque tus kilos vienen subiendo' : ''}.</p></div>
  <div class="card c84"><b class="t98">Cuántas dejarle a cada uno</b><p class="sub">Para que tenga toda la semana sin que vayas todos los días.</p>
   ${D.P.map(x => `<button type="button" class="p98" onclick="dejar98('${x.p.id}',${x.dejar})"><span><b>${esc(x.p.nombre.trim())}</b><small>Usa unas ${x.prom} por semana. Tiene ${x.hay} tuya${x.hay === 1 ? '' : 's'}.</small></span><em class="${x.dejar ? '' : 'ok'}">${x.dejar ? 'Déjale ' + x.dejar : 'Tiene de sobra'}</em></button>`).join('') || '<p class="empty">Nadie te ha entregado en las últimas dos semanas.</p>'}
   <p class="sub">Lo que tiene cada uno sale de lo que has anotado. Si no calza con lo que ves allá, manda lo que cuentes.</p></div>
  <div class="card c84"><b class="t98">${E.e}</b><p class="e98">${E.t}</p>
   ${E.fl ? `<p class="sub">Calculado con la flor que viste el ${dm98(E.fl)}: la fruta madura unos 30 días después.</p>` : '<p class="sub">Es la fecha normal de la zona. Cuando veas flores nuevas en los retoños, anótalo y la fecha se ajusta a tus productores.</p>'}
   <button class="btn" onclick="hojaFlor98()">${E.fl ? 'Cambiar la fecha de la flor' : 'Ya vi la segunda flor'}</button></div></main>`;
};
function dejar98(pid, n) {
  if (document.body.classList.contains('ro88')) return;
  dejarCajas(pid);
  const s = stockCajas(); if (!n || $('#hint98')) return;
  $('#dcSug')?.insertAdjacentHTML('afterend', `<div class="calc" id="hint98">Para la semana le sirven ${n} más${s.n !== null && s.n < n ? `, y en la casa tienes ${Math.max(0, s.n)}` : ''}.</div>`);
}
function hojaFlor98() {
  hoja(`<h3>Segunda flor</h3><p class="sub">Anota el día en que viste las primeras flores nuevas en los retoños, donde la mayoría de tus productores.</p>
  <label>Fecha</label><input type="date" id="fl98" value="${etapa98().fl || HOY()}" max="${HOY()}">
  <button class="btn p" onclick="guardarFlor98()">Guardar</button>${S.cfg.flor2 ? '<button class="btn" onclick="guardarFlor98(true)">Borrar la fecha</button>' : ''}<button class="btn" onclick="cerrar()">Cancelar</button>`);
}
function guardarFlor98(no) {
  const v = no ? '' : $('#fl98').value;
  if (!no && !v) return toast('Elige la fecha');
  if (v > HOY()) return toast('Esa fecha todavía no llega');
  S.cfg.flor2 = v;
  if (v && etapa98().fl !== v) { S.cfg.flor2 = ''; return toast('La segunda flor sale entre diciembre y abril'); }
  anotar(v ? 'Segunda flor' : 'Borró la segunda flor', v ? fec(v) : ''); guardar(); cerrar(); render(); toast(v ? `Fruta esperada desde el ${dm98(etapa98().ini)}` : 'Fecha borrada');
}

// ---- Inicio: una línea bajo las cajas ----
const _ai98 = armarInicio;
armarInicio = function () {
  _ai98.apply(this, arguments);
  const main = document.querySelector('#app main'), c = main?.querySelector('.cj93:not(.pg97)'); if (!c || main.querySelector('.sm98')) return;
  const D = plan98(), w = D.W[D.W.length - 1]; if (!w) return;
  c.insertAdjacentHTML('afterend', `<button type="button" class="cj93 sm98" onclick="ir('mas/semanas')"><span class="cj93-h"><b>Esta semana</b><span>${kg98(w.kg)}, ${cj98(w.cj)} ›</span></span><span class="cj93-p ${D.falta ? 'mal' : ''}">${D.casa === null ? 'Cuenta las cajas de la casa para saber si te alcanzan' : D.falta ? `Para 7 días te faltan ${cj98(D.falta)}` : 'Tienes cajas para los próximos 7 días'}</span></button>`);
};
const _mas98 = V.mas;
V.mas = a => a ? _mas98(a) : _mas98(a).replace('<main>', () => `<main><div class="item" onclick="ir('mas/semanas')"><div><div class="t">Kilos y cajas por semana</div><div class="d">Tu promedio, cuántas cajas buscar y cuántas dejar.</div></div><div class="m">›</div></div>`);

document.head.insertAdjacentHTML('beforeend', `<style>
.g98{--b98:var(--ac)}.g98.cj{--b98:#2459bd;margin-top:22px}:root.oscuro .g98.cj{--b98:#3f7be0}
.g98-t{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.g98-t b,.t98{font-size:17px}.g98-t span{font-size:14px;color:var(--tx2)}
.g98-p{position:relative;display:flex;align-items:flex-end;gap:2px;height:140px;border-bottom:1px solid var(--line)}
.g98-p button{flex:1;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px;background:none;border:0;padding:0;font:inherit;cursor:pointer}
.g98-p button>i{display:block;width:min(24px,72%);border-radius:4px 4px 0 0;background:var(--b98);opacity:.5}.g98-p button.on>i{opacity:1}
.g98-p em{font-style:normal;font-size:13px;font-weight:600;color:var(--tx);white-space:nowrap}
.g98-a{position:absolute;left:0;right:0;border-top:1px dashed var(--tx2);opacity:.7;pointer-events:none}
.g98-x{display:flex;gap:2px;margin-top:6px}.g98-x span{flex:1;min-width:0;text-align:center;font-size:12px;color:var(--tx2);white-space:nowrap}.g98-x .on{color:var(--tx);font-weight:700}
.d98{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:20px 0 4px}.t98{display:block;margin-bottom:4px}.e98{margin:4px 0 8px;font-size:16px;line-height:1.45}
.p98{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:10px 0;background:none;border:0;border-top:1px solid var(--line);font:inherit;color:var(--tx);text-align:left;cursor:pointer}
.p98 span{flex:1;min-width:0}.p98 b{display:block;font-size:16px;font-weight:600}.p98 small{display:block;font-size:14px;color:var(--tx2)}.p98 em{font-style:normal;font-weight:700;font-size:16px;white-space:nowrap}.p98 em.ok{color:var(--ok);font-weight:600;font-size:14px}
</style>`);
render();
