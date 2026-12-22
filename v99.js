'use strict';
// v99: toda la app con respuestas en grande. Las cuentas y los registros son los mismos: lo que cambia es cómo se ven.
// Arriba va la respuesta, después números y barras; el detalle queda en secciones que se abren al tocarlas.
const A99 = {};   // qué secciones dejó abiertas en cada pantalla
const DIA99 = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const fecha99 = f => f === HOY() ? 'Hoy' : f === masDias(HOY(), -1) ? 'Ayer' : `${DIA99[new Date(f + 'T12:00').getDay()]} ${largo98(f)}`;
const corta99 = f => `${Number(f.slice(8, 10))} ${MES98[Number(f.slice(5, 7)) - 1].slice(0, 3)}`;
const heroe99 = (t, big, d, c = '') => `<section class="he99 ${c}"><span>${t}</span><b>${big}</b>${d ? `<p>${d}</p>` : ''}</section>`;
const cifras99 = L => `<div class="ci99" style="grid-template-columns:repeat(${L.length},1fr)">${L.map(([n, t, c]) => `<span><b class="${c || ''}">${n}</b><small>${t}</small></span>`).join('')}</div>`;
const barra99 = (v, max, c = '') => `<span class="ba99"><i class="${c}" style="width:${max > 0 && v > 0 ? Math.max(1.5, v / max * 100) : 0}%"></i></span>`;
const porDia99 = (L, tot, fila) => { const G = {}; L.forEach(x => (G[x.fecha] ||= []).push(x)); return Object.entries(G).map(([f, xs]) => `<div class="dia d99"><span>${fecha99(f)}</span><span>${tot(xs)}</span></div>${xs.map(fila).join('')}`).join(''); };

// ---------- Compras ----------
listaCompras = function () {
  const L = [...S.compras].sort((a, b) => b.fecha.localeCompare(a.fecha) || num(b.folio) - num(a.folio)), k = lunes(HOY()), W = L.filter(c => c.fecha >= k), deb = suma(L, c => Math.max(0, debeCompra(c)));
  return `<button class="btn p" onclick="nuevaRecepcion()">Nueva recepción</button>` + (!L.length ? '<p class="empty">Todavía no hay compras. Toca "Nueva recepción".</p>' :
    `<div class="card"><b class="t98">Esta semana</b>${cifras99([[kg98(suma(W, kgNeto)).replace(' kg', ''), 'kilos'], [suma(W, c => num(c.bandejas)), 'cajas'], [clp(deb), 'les debes', deb >= 10 ? 'mal' : 'ok']])}</div>` +
    porDia99(L, xs => kg98(suma(xs, kgNeto)), c => `<div class="item" onclick="editCompra('${c.id}')"><div><div class="t">${esc(prod(c.prodId).nombre)}</div><div class="d">N° ${c.folio || '—'}, ${cj98(num(c.bandejas))}, <b>${kg98(kgNeto(c))}</b></div></div><div class="m">${clp(totalCompra(c))}<br>${estado(totalCompra(c), pagadoCompra(c))}</div></div>`));
};
listaProductores = function () {
  const P = S.productores.map(p => { const C = S.compras.filter(c => c.prodId === p.id); return { p, kg: suma(C, kgNeto), debe: suma(C, debeCompra) }; }).sort((a, b) => b.kg - a.kg), max = Math.max(...P.map(x => x.kg), 1);
  return `<button class="btn p" onclick="editProd()">Agregar productor</button>` + (P.length ? P.map(({ p, kg: k, debe }) => `<div class="item bb99" onclick="fichaProd('${p.id}')"><div><div class="t">${esc(p.nombre)}</div>${barra99(k, max)}<div class="d"><b>${kg98(k)}</b>${p.sector ? ' ' + esc(p.sector) : ''}</div></div><div class="m">${clp(num(p.precio) || S.cfg.precioKg)}<small>el kilo</small>${debe > 1 ? `<span class="tag bad">Debes ${clp(debe)}</span>` : ''}</div></div>`).join('') : '<p class="empty">Agrega a los productores a los que les compras frambuesa.</p>');
};

// ---------- Ventas ----------
listaVentas = function () {
  const L = [...S.ventas].sort((a, b) => b.fecha.localeCompare(a.fecha) || num(b.folio) - num(a.folio)), n = S.analisis.length, malos = S.analisis.filter(a => pagaCompleto(a) === false).length, C = finanzas().cobrar, x = C[0];
  return `<button class="btn p" onclick="editVenta()">Registrar venta</button><button class="btn" onclick="hojaAnalisis()">Análisis de calidad${n ? ` · ${n}${malos ? `, ${malos} bajo ${MIN_IQF}%` : ''}` : ''}</button>` + (!L.length ? '<p class="empty">Todavía no hay ventas.</p>' :
    heroe99('Las plantas te deben', clp(suma(C, y => y.monto)), x ? (x.vence < HOY() ? `${esc(comp(x.v.compId).nombre)} está atrasada con ${clp(x.monto)}.` : `Lo primero: ${clp(x.monto)} el ${largo98(x.vence)}.`) : 'Te pagaron todo.', x && x.vence < HOY() ? 'mal' : '') +
    porDia99(L, xs => kg98(suma(xs, kgFacturados)), v => { const d = debeVenta(v); return `<div class="item" onclick="editVenta('${v.id}')"><div><div class="t">${esc(comp(v.compId).nombre)}</div><div class="d">N° ${v.folio || '—'}${v.guia ? ', guía ' + esc(v.guia) : ''}, <b>${kg98(kgFacturados(v))}</b></div></div><div class="m">${clp(totalVenta(v))}<br>${d > 1 ? `<span class="tag ${venceVenta(v) < HOY() ? 'bad' : 'warn'}">Falta ${clp(d)}</span>` : estado(totalVenta(v), cobradoVenta(v))}</div></div>`; }));
};
listaCompradores = function () {
  const P = S.compradores.map(p => { const V = S.ventas.filter(v => v.compId === p.id); return { p, kg: suma(V, kgFacturados), debe: suma(V, debeVenta) }; }).sort((a, b) => b.kg - a.kg), max = Math.max(...P.map(x => x.kg), 1);
  return `<button class="btn p" onclick="editComp()">Agregar empresa</button>` + (P.length ? P.map(({ p, kg: k, debe }) => `<div class="item bb99" onclick="editComp('${p.id}')"><div><div class="t">${esc(p.nombre)}</div>${barra99(k, max)}<div class="d"><b>${kg98(k)}</b> ${esc(p.tipo || '')}</div></div><div class="m">${num(p.precio) ? clp(num(p.precio)) + '<small>el kilo</small>' : ''}${debe > 1 ? `<span class="tag bad">Te debe ${clp(debe)}</span>` : ''}</div></div>`).join('') : '<p class="empty">Agrega las empresas a las que les vendes.</p>');
};
listaCobrar = function () {
  const C = finanzas().cobrar, P = S.compras.filter(c => debeCompra(c) > 1), tc = suma(C, x => x.monto), tp = suma(P, debeCompra), max = Math.max(tc, tp, 1);
  const cal = (f, mal) => `<span class="cal99 ${mal ? 'mal' : ''}"><b>${Number(f.slice(8, 10))}</b>${MES98[Number(f.slice(5, 7)) - 1].slice(0, 3)}</span>`;
  return `<div class="card co99"><div><span>Te deben</span><b class="ok">${clp(tc)}</b></div>${barra99(tc, max, 'ok')}<div><span>Debes tú</span><b class="mal">${clp(tp)}</b></div>${barra99(tp, max, 'mal')}</div>
  <h2>Cuándo te pagan</h2>${C.map(x => { const d = diasEntre(HOY(), x.vence); return `<div class="item cc99" onclick="editVenta('${x.v.id}')">${cal(x.vence, d < 0)}<div><div class="t">${esc(comp(x.v.compId).nombre)}</div><div class="d">${d < 0 ? `Atrasada ${-d} días` : d === 0 ? 'Vence hoy' : d === 1 ? 'Falta 1 día' : `Faltan ${d} días`}, venta del ${corta99(x.v.fecha)}</div></div><div class="m">${clp(x.monto)}</div></div>`; }).join('') || '<p class="empty">Nadie te debe.</p>'}
  <h2>A quién le debes</h2>${P.map(c => `<div class="item cc99" onclick="editCompra('${c.id}')">${cal(c.fecha)}<div><div class="t">${esc(prod(c.prodId).nombre)}</div><div class="d">Compra de hace ${diasEntre(c.fecha, HOY())} días</div></div><div class="m">${clp(debeCompra(c))}</div></div>`).join('') || '<p class="empty">No le debes a nadie.</p>'}`;
};

// ---------- Respuesta de cada pantalla ----------
const per99 = k => { try { return filtro80(k); } catch (e) { return [enTemporada, 'Esta temporada']; } };
const RESP99 = {
  finanzas() {
    const r = finanzas(), sig = `para pagar el ${DIAS[num(S.cfg.diaPago)].toLowerCase()} ${corta99(r.pp)}`, m = Math.max(r.plata, r.totCobrar, r.totPagar, 1), f = (t, v, c) => `<div><span>${t}</span><b class="${c}">${clp(v)}</b></div>${barra99(v, m, c)}`;
    return (r.alcanza >= 0 ? heroe99('Te alcanza ' + sig, clp(r.alcanza), 'Eso te sobra después de pagar.', 'ok') : r.conCobros >= 0 ? heroe99('Te falta plata ' + sig, clp(-r.alcanza), 'Alcanzas si te pagan antes lo que vence.', 'mal') : heroe99('No te alcanza ' + sig, clp(-r.conCobros), 'Eso te falta, aunque te paguen lo que vence antes.', 'mal'))
      + `<div class="card co99">${f('Tienes', r.plata, '')}${f('Te deben', r.totCobrar, 'ok')}${f('Debes', r.totPagar, 'mal')}</div>`;
  },
  reporte(main) {   // los mismos números de la tabla, los importantes primero
    const t = main.querySelector(':scope > .card table'); if (!t) return '';
    const v = re => [...t.rows].find(r => re.test(r.cells[0].textContent.trim()))?.cells[1].textContent.trim() || '$0', n = x => Number(x.replace(/\D/g, '')), g = v(/^Ganancia/), ve = v(/^Vendido/), pa = v(/^Pagado/), m = Math.max(n(ve), n(pa), 1), c = t.closest('.card');
    seccion99('Todos los números', '', [c], false);
    return heroe99(/^[−-]/.test(g) ? 'Perdiste' : 'Ganaste', g, '', /^[−-]/.test(g) ? 'mal' : 'ok') + `<div class="card">${cifras99([[v(/^Kilos comprados/).replace(' kg', ''), 'kilos compraste'], [v(/^Kilos vendidos/).replace(' kg', ''), 'kilos vendiste']])}<div class="co99" style="margin-top:14px"><div><span>Te pagan las plantas</span><b class="ok">${ve}</b></div>${barra99(n(ve), m, 'ok')}<div><span>Les pagas a los productores</span><b class="mal">${pa}</b></div>${barra99(n(pa), m, 'mal')}</div></div>`;
  }
};

// ---------- Secciones que se abren ----------
function seccion99(tit, val, nodos, abierta) {
  const d = document.createElement('details'), k = vista + '|' + tit.replace(/[\d.$,]+/g, ''); d.className = 'se99'; d.open = k in A99 ? A99[k] : !!abierta;
  d.innerHTML = `<summary><b>${esc(tit)}</b><span>${val || ''}</span><i></i></summary><div class="se99-c"></div>`;
  d.addEventListener('toggle', () => { A99[k] = d.open; });
  nodos[0].before(d); d.lastElementChild.append(...nodos); return d;
}
const PLATA99 = /^[−+\-]?\s?[−+\-]?\$[\d.]+$/;
const TOTAL99 = [/^Ganas por kilo/, /^Total/, /^Te queda/, /^IVA a pagar/, /^IVA que te deposita/, /^Ganancia/, /^Te sobraron|^Se perdieron|^Te falt/];
function valorDe99(el, tit = '') {   // el número que resume la sección: su total, o cuántos registros tiene
  const F = el.flatMap(e => [...e.querySelectorAll('table tr')]).filter(r => r.cells.length === 2).map(r => [r.cells[0].textContent.trim(), r.cells[1].textContent.trim()]);
  for (const re of TOTAL99) { const L = F.filter(x => re.test(x[0])); if (L.length) return esc(L[L.length - 1][1].split(' · ')[0]); }
  if (/^Kilos/.test(tit) && F.length) return esc(F[0][1]);
  return el.filter(e => e.classList.contains('item')).length || '';
}
// Cada tabla de plata lleva una barra por fila, para comparar de un vistazo
function barrasTabla99(t) {
  const F = [...t.rows].filter(r => r.cells.length === 2 && PLATA99.test(r.cells[1].textContent.trim())); if (F.length < 2 || t.dataset.b99) return; t.dataset.b99 = 1;
  const v = r => Number(r.cells[1].textContent.replace(/\D/g, '')), m = Math.max(...F.map(v)); if (!m) return;
  F.forEach(r => { const x = v(r); if (x && !/^Total/.test(r.cells[0].textContent.trim())) r.cells[0].insertAdjacentHTML('beforeend', barra99(x, m, /^[−\-]/.test(r.cells[1].textContent.trim()) ? 'mal' : '')); });
}
function barrasFilas99(c) {
  const F = [...c.querySelectorAll('.f84:not(.tot84), .f80')].map(f => [f, f.querySelector(':scope > b')]).filter(x => x[1] && /^[−\-+]?\s?\$[\d.]+$/.test(x[1].textContent.trim())), v = x => Number(x[1].textContent.replace(/\D/g, '')), m = Math.max(...F.map(v), 0);
  if (F.length > 1 && m) F.forEach(x => { if (v(x)) x[0].insertAdjacentHTML('afterend', barra99(v(x), m, /^[−\-]/.test(x[1].textContent.trim()) ? 'mal' : 'ok').replace('ba99', 'ba99 fi')); });
}
// Fechas cortas: "21 dic" en vez de 21-12-2026
function fechas99(raiz) {
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), L = []; while (w.nextNode()) L.push(w.currentNode);
  L.forEach(n => { if (/\d\d-\d\d-\d{4}/.test(n.data)) n.data = n.data.replace(/\b(\d\d)-(\d\d)-(\d{4})\b/g, (_, d, m, y) => corta99(`${y}-${m}-${d}`)); });
}
// Las explicaciones largas quedan a un toque
function explicaciones99(raiz, hojaAbierta) {
  raiz.querySelectorAll('p.sub, div.sub').forEach(p => {
    const t = p.textContent.trim(); if (t.length < 75 || p.id || p.closest('.ex99, .calc, label, [id]:not(#app):not(#sheetIn):not(#sheet)') || p.querySelector('button, input, select, [id]') || p.classList.contains('mal94')) return;
    if (hojaAbierta && /\d/.test(t)) return;
    const d = document.createElement('details'); d.className = 'ex99'; d.innerHTML = '<summary>Explicación</summary>'; p.before(d); d.append(p);
  });
}

// ---------- Más: menú con íconos ----------
Object.assign(ICONO, {
  semana: '<path d="M4 20V11M10 20V5M16 20v-7M21 20H3"/>', persona: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>', porc: '<circle cx="7" cy="7" r="2.6"/><circle cx="17" cy="17" r="2.6"/><path d="M19 5 5 19"/>',
  diario: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2"/><path d="M7 9h7M7 13h7"/>', luna: '<path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z"/>', mundo: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', nube: '<path d="M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6 11a3.6 3.6 0 0 0 1 7z"/><path d="M12 16v-5M9.500 13 12 10.500 14.500 13"/>', ajuste: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  peso: '<path d="M5 8h14l1.500 12h-17z"/><path d="M9 8a3 3 0 0 1 6 0"/>', cubo: '<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/>', lista: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', sobre: '<path d="M3 6h18v12H3z"/><path d="M3 7l9 7 9-7"/>', alza: '<path d="M4 16l5-5 4 4 7-8"/><path d="M15 7h5v5"/>', campana: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>'
});
const MENU99 = [
  ['Plata', [[/hojaDiaPago/, 'sobre'], [/mas\/finanzas/, 'banco'], [/mas\/ganancia/, 'alza'], [/mas\/plata/, 'porc'], [/mas\/cuadra/, 'lista'], [/hojaSueldo/, 'persona'], [/hojaCapital/, 'caja']]],
  ['Fruta y cajas', [[/mas\/semanas/, 'semana'], [/mas\/envases/, 'cubo'], [/mas\/reporte/, 'semana'], [/mas\/pesocajas/, 'peso'], [/hojaDiario/, 'diario']]],
  ['Viajes y plantas', [[/mas\/cargas/, 'vender'], [/mas\/flete/, 'boleta'], [/hojaVeh/, 'auto'], [/compradores/, 'fabrica']]],
  ['Ajustes', [[/mas\/empresa/, 'fabrica'], [/mas\/config/, 'ajuste'], [/hojaTema/, 'luna'], [/hojaPermisos/, 'campana'], [/mas\/respaldo/, 'nube'], [/mas\/historial/, 'reloj']]]
];
const ic99 = k => svgI(ICONO[k] ? k : 'lista');
function menu99(main) {
  const I = [...main.querySelectorAll(':scope > .item')]; if (I.length < 6) return;
  const G = MENU99.map(([t]) => ({ t, L: [] })), otros = [];
  I.forEach(e => { const on = e.getAttribute('onclick') || ''; let ok; MENU99.forEach(([, L], g) => L.forEach(([re, ic], o) => { if (!ok && re.test(on)) { ok = 1; G[g].L.push({ e, ic, o, on }); } })); if (!ok) otros.push({ e, ic: 'lista', o: 0, on }); });
  if (otros.length) G.push({ t: 'Otros', L: otros });
  const h = G.filter(g => g.L.length).map(g => `<h2>${g.t}</h2><div class="mn99">${g.L.sort((a, b) => a.o - b.o).map(x => { const d = x.e.querySelector('.d')?.textContent || ''; return `<button type="button" onclick="${esc(x.on)}" title="${esc(d)}">${ic99(x.ic)}<b>${esc(x.e.querySelector('.t')?.textContent || x.e.textContent)}</b></button>`; }).join('')}</div>`).join('');
  I.forEach(e => e.remove()); main.insertAdjacentHTML('beforeend', h);
}

// ---------- Aplicar después de dibujar ----------
const ABRE99 = { finanzas: /Por cobrar/, plata: /Entró|Salió/, cuadra: /^Kilos|^Plata/, reporte: /Cuánto ganas/, envases: /Por persona/, ganancia: /^$/ };
function dinamica99() {
  const [top, a] = vista.split('/'), app = $('#app'), main = app?.querySelector('main'); if (!main || main.dataset.d99 || top === 'inicio') return; main.dataset.d99 = 1;
  app.dataset.v99 = 1;
  if (top === 'mas' && !a) return menu99(main);
  if (top === 'caja') { caja99(main); return fechas99(main); }
  if (top !== 'mas' || a === 'semanas') { explicaciones99(main); return fechas99(main); }
  const volverB = main.querySelector(':scope > .btn.s[onclick="ir(\'mas\')"]'); if (volverB && volverB !== main.firstElementChild) main.prepend(volverB);
  // Títulos con su lista: se guardan en una sección que se abre
  const H = [...main.querySelectorAll(':scope > h2')];
  if (a !== 'empresa') H.forEach(h => { const N = []; let e = h.nextElementSibling; while (e && e.tagName !== 'H2') { N.push(e); e = e.nextElementSibling; } if (!N.length) return; const v = valorDe99(N, h.textContent.trim()), d = seccion99(h.textContent.trim(), v, N, ABRE99[a]?.test(h.textContent)); h.remove(); d.classList.add('li99'); });
  // Tarjetas con título
  if (!['pesocajas', 'config', 'flete'].includes(a)) main.querySelectorAll(':scope > .card').forEach((c, i) => {
    const h84 = c.querySelector(':scope > .h84'), t = h84 || c.firstElementChild; if (!t || !(h84 || t.tagName === 'B') || t.classList.contains('t98')) return;
    const v = h84 ? esc(c.querySelector('.tot84 b')?.textContent || '') : valorDe99([c], t.textContent.trim()), tit = h84 ? `${h84.querySelector('b').textContent}, ${h84.querySelector('.sub').textContent.replace(' · ', ', ')}`.replace(/\s+,/g, ',') : t.textContent.trim();
    const d = seccion99(tit, v, [c], ABRE99[a]?.test(tit)); if (!h84) t.remove(); if (h84) { t.remove(); d.classList.add(c.querySelector('.tot84.bad') ? 'mal' : 'ok'); }
  });
  main.querySelectorAll('table').forEach(barrasTabla99);
  main.querySelectorAll('.c84, .c80').forEach(barrasFilas99);
  if (a === 'envases') envases99(main);
  explicaciones99(main);
  if (a === 'historial') historial99(main);
  if (a === 'finanzas') {   // lo mismo de arriba con todo su detalle, guardado
    const C = [...main.querySelectorAll(':scope > .card')].slice(0, 2); if (C.length) seccion99('Detalle de tu plata', clp(saldos().banco + saldos().efectivo), C, false);
  }
  fechas99(main);
  if (RESP99[a]) { const h = RESP99[a](main), ref = (a === 'reporte' && (main.querySelector(':scope > input') || main.querySelector(':scope > .tabs'))) || volverB || main.firstElementChild; ref?.insertAdjacentHTML('afterend', h); }
}
function historial99(main) {
  const I = [...main.querySelectorAll(':scope > .item')]; if (I.length < 20) return;
  const G = []; I.forEach(e => { const f = (e.textContent.match(/(\d\d-\d\d-\d{4})(?!.*\d\d-\d\d-\d{4})/s) || [])[1] || 'Antes'; if (!G.length || G[G.length - 1].f !== f) G.push({ f, L: [] }); G[G.length - 1].L.push(e); });
  G.forEach((g, i) => seccion99(g.f === 'Antes' ? g.f : fecha99(g.f.split('-').reverse().join('-')), g.L.length, g.L, !i).classList.add('li99'));
}
// Cajas: las tuyas que tiene cada uno y las suyas que le debes, por separado
const txt98 = pid => { const a = tiene98(pid), b = suyas98(pid); return [a ? `Tiene ${a} tuya${a === 1 ? '' : 's'}` : '', b ? `${a ? 'le' : 'Le'} debes ${b} suya${b === 1 ? '' : 's'}` : ''].filter(Boolean).join(', ') || 'Al día'; };
function envases99(main) {
  main.querySelectorAll('.item[onclick^="fichaProd("]').forEach(e => { const p = (e.getAttribute('onclick').match(/'([^']+)'/) || [])[1], d = e.querySelector('.d'); if (p && d && !conteos98(p).length) d.textContent = txt98(p); });
  const f = [...main.querySelectorAll('table tr')].find(r => /^Con productores/.test(r.textContent.trim())), P = S.productores.map(p => p.id);
  if (f && f.cells.length === 3 && !P.some(p => conteos98(p).length)) { f.cells[1].textContent = suma(P, p => tiene98(p)); f.cells[2].textContent = suma(P, p => suyas98(p)); }
}
const _fp99 = fichaProd;
fichaProd = function (pid) {
  const r = _fp99.apply(this, arguments), h = $('#sheetIn'), n = tiene98(pid), k = [...h.querySelectorAll('.k')].find(e => e.querySelector('span')?.textContent.trim() === 'Cajas');
  if (k) { k.innerHTML = `<span>Cajas</span><b>${n} tuya${n === 1 ? '' : 's'}</b>${!conteos98(pid).length && suyas98(pid) ? `<small>Le debes ${suyas98(pid)} suyas</small>` : ''}`; k.style.cursor = 'pointer'; k.onclick = () => hojaProd98(pid); }
  h.querySelectorAll('a.wa').forEach(a => { const m = a.textContent.match(/recordar (\d+) cajas/); if (m && n) { a.textContent = a.textContent.replace(m[1], n); a.href = a.href.replace(`tiene%20${m[1]}%20`, `tiene%20${n}%20`); } });
  return r;
};
// Movimientos con título corto y el detalle debajo
function movs99(main) {
  main.querySelectorAll('.item').forEach(e => { const t = e.querySelector('.t'), d = e.querySelector('.d'); if (!t || !d) return;
    const x = t.textContent.trim().replace(/^Ajuste · [^:]*: (?=Corrección de|Cuadre de)/, ''), i = x.search(/:\s/); if (i < 3) { if (x !== t.textContent.trim()) t.textContent = x; return; }
    t.textContent = x.slice(0, i); d.textContent = `${x.slice(i + 1).trim()}, ${d.textContent.trim()}`; });
}
function caja99(main) {
  movs99(main);
  // Billetes dibujados: cuántos hay de cada uno
  const b = main.querySelector('.bt65 > div:not(.row)'), st = typeof stockBill === 'function' ? stockBill() : null;
  if (b && st && !b.querySelector('.bi99')) { const L = DEN65.filter(d => st[d] > 0); if (L.length) b.innerHTML = `<div class="bi99">${L.map(d => `<span class="${d >= 1000 ? 'b' + d : 'mon'}"><b>${st[d]}</b><small>${clp(d)}</small></span>`).join('')}</div>${st.mon > 0 ? `<small>${clp(st.mon)} en monedas sin detalle</small>` : ''}`; }
  // Movimientos: los últimos días a la vista y el resto en una sección
  main.querySelectorAll('.dia > span:first-child').forEach(s => { const m = s.textContent.trim().match(/^(\d\d)-(\d\d)-(\d{4})$/); if (m) s.textContent = fecha99(`${m[3]}-${m[2]}-${m[1]}`); });
  const ini = main.querySelector(':scope > .dia'); if (!ini) return;
  const T = []; for (let e = ini; e; e = e.nextElementSibling) T.push(e);
  let n = 0, corte = -1; T.forEach((e, i) => { if (e.classList.contains('item') && ++n === 6) corte = i + 1; });
  const R = corte > 0 ? T.slice(corte) : [], q = R.filter(e => e.classList.contains('item')).length; if (q > 2) seccion99('Movimientos anteriores', q, R, false).classList.add('li99');
  explicaciones99(main);
}
// Cargas: el día en grande y los kilos comparados con una barra
V.m_cargas = () => {
  const K = [...cargas()].sort((a, b) => b.fecha.localeCompare(a.fecha)).map(k => ({ k, C: S.compras.filter(c => c.cargaId === k.id) })), max = Math.max(...K.map(x => suma(x.C, kgNeto)), 1);
  return head('Cargas del día', '') + `<main>${volver}${K.map(({ k, C }) => { const g = suma(C, kgNeto), P = new Set(C.map(c => c.prodId)).size, nf = (k.fotos || []).length; return `<div class="item cc99" onclick="cerrarCarga('${k.id}')"><span class="cal99"><b>${Number(k.fecha.slice(8, 10))}</b>${MES98[Number(k.fecha.slice(5, 7)) - 1].slice(0, 3)}</span><div><div class="t">${kg98(g)} ${k.estado === 'abierta' ? '<span class="tag bad">Abierta</span>' : ''}</div>${barra99(g, max)}<div class="d">${P} ${P === 1 ? 'productor' : 'productores'}, ${cj98(suma(C, c => num(c.bandejas)))}${nf ? `, ${nf} ${nf === 1 ? 'foto' : 'fotos'}` : ''}</div></div><div class="m">${clp(suma(C, totalCompra))}<small>flete ${clp(num(k.fleteMonto))}</small></div></div>`; }).join('') || '<p class="empty">Todavía no hay cargas. Se crean solas al registrar una recepción.</p>'}</main>`;
};
const _pl99 = V.m_plata;
V.m_plata = () => { sub.pl ||= 'mes'; return _pl99(); };
const _render99 = render;
render = function () { const r = _render99.apply(this, arguments); if (disenoNuevo()) try { dinamica99(); } catch (e) { console.error('v99', e); } return r; };
const _hoja99 = hoja;
hoja = function () { const r = _hoja99.apply(this, arguments); if (disenoNuevo()) setTimeout(() => { const h = $('#sheetIn'); explicaciones99(h, true); if (!h.querySelector('.pag')) fechas99(h); }, 0); return r; };

document.head.insertAdjacentHTML('beforeend', `<style>
:root.nuevo #app[data-v99]>header .sub{display:none}
main>input+.he99{margin-top:12px}
.he99{background:var(--card);border-radius:22px;padding:20px;margin:0 0 12px}.he99 span{font-size:16px;color:var(--tx2)}.he99>b{display:block;font-size:40px;line-height:1.1;font-weight:700;letter-spacing:-.035em;margin-top:2px;font-variant-numeric:tabular-nums}.he99 p{margin:6px 0 0;font-size:16px;line-height:1.4}
.he99.ok{background:#1f7a42;color:#fff}.he99.mal{background:#C2185B;color:#fff}.he99.ok span,.he99.mal span{color:#fff}
.ci99{display:grid;gap:8px;text-align:center;margin:12px 0 2px}.ci99 span{min-width:0}.ci99 b{display:block;font-size:26px;line-height:1.15;font-weight:700;letter-spacing:-.03em;font-variant-numeric:tabular-nums}.ci99 small{font-size:14px;color:var(--tx2)}
.ci99 .ok,.co99 .ok{color:var(--ok)}.ci99 .mal,.co99 .mal{color:var(--bad)}
.ba99{display:block;height:8px;margin:6px 0 4px;border-radius:4px;background:var(--card2);overflow:hidden}.ba99 i{display:block;height:100%;border-radius:4px;background:var(--ac)}.ba99 i.ok{background:var(--ok)}.ba99 i.mal{background:var(--bad)}
table.res .ba99{height:6px;margin:5px 14px 2px 0}table.res .ba99 i{background:var(--tx2)}table.res .ba99 i.mal{background:var(--bad)}
.co99>div{display:flex;justify-content:space-between;align-items:baseline;gap:12px;font-size:16px}.co99>div:not(:first-child){margin-top:12px}.co99 b{font-size:22px;letter-spacing:-.02em}
.dia.d99{font-size:15px;font-weight:600;margin:22px 6px 8px;color:var(--tx)}.dia.d99 span:last-child{color:var(--tx2)}
.item .d b{color:var(--tx);font-weight:600}.cc99 .m small{display:block;color:var(--tx2);font-weight:400;font-size:13px}.ba99.fi{height:6px;margin:0 0 8px}:root.nuevo .item+.se99,.btn+.se99{margin-top:10px}
.bb99 .m{display:flex;flex-direction:column;align-items:flex-end;gap:2px}.bb99 .m small{color:var(--tx2);font-weight:400;font-size:13px}.bb99>div:not(.m){flex:1;min-width:0}
.cal99{flex:none;width:46px;padding:5px 0;border-radius:12px;background:var(--card2);text-align:center;font-size:13px;line-height:1.15}.cal99 b{display:block;font-size:20px}.cal99.mal{background:var(--bad);color:#fff}.cc99{gap:12px;justify-content:flex-start}.cc99>div:nth-of-type(1){flex:1;min-width:0}.cc99 .av{display:none}
.se99{background:var(--card);border-radius:20px;margin:0 0 10px;overflow:hidden}.se99>summary,.ex99>summary{list-style:none;cursor:pointer}.se99>summary::-webkit-details-marker,.ex99>summary::-webkit-details-marker{display:none}
.se99>summary{display:flex;align-items:center;gap:12px;min-height:58px;padding:12px 16px}.se99>summary b{flex:1;min-width:0;font-size:17px;font-weight:600}.se99>summary span{font-size:18px;font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums}.se99.ok>summary span{color:var(--ok)}.se99.mal>summary span{color:var(--bad)}
.se99>summary i{flex:none;width:8px;height:8px;border-right:2px solid var(--tx2);border-bottom:2px solid var(--tx2);transform:rotate(45deg);margin:-4px 2px 0 0;transition:transform .2s}.se99[open]>summary i{transform:rotate(-135deg);margin-top:4px}
.se99-c{padding:0 0 6px}:root.nuevo .se99-c>.card{margin:0;border-radius:0;padding-top:4px}:root.nuevo .se99-c>.item{margin:0;border-radius:0;border-top:1px solid var(--line)}.se99-c>.row,.se99-c>.sub,.se99-c>.ex99{margin:6px 16px}.se99-c .btn{background:var(--card2)}.se99-c>.dia{margin:16px 16px 6px}.se99-c>.btn{width:calc(100% - 32px);margin:8px 16px}
.ex99{margin:8px 0}.ex99>summary{display:inline-flex;align-items:center;min-height:36px;padding:0 14px;border-radius:18px;background:var(--card2);color:var(--tx2);font-size:14px;font-weight:600}.ex99[open]>summary{color:var(--tx)}.ex99 .sub{margin:8px 0 0!important}
.mn99{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.mn99 button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-width:0;min-height:104px;padding:12px 6px;border:0;border-radius:20px;background:var(--card);color:var(--tx);font:inherit;cursor:pointer;text-align:center}.mn99 svg{width:28px;height:28px;color:var(--ac)}.mn99 b{font-size:14px;line-height:1.2;font-weight:600;overflow-wrap:anywhere}
.bi99{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 4px}.bi99 span{flex:1 0 72px;border-radius:12px;padding:8px 6px;text-align:center;color:#fff;background:#6B6B73}.bi99 b{display:block;font-size:24px;line-height:1.1}.bi99 small{font-size:14px;color:#fff}.bi99 .b20000{background:#B4500F}.bi99 .b10000{background:#1F5FA8}.bi99 .b5000{background:#A8323E}.bi99 .b2000{background:#5C3C99}.bi99 .b1000{background:#1f7a42}
#app .item .d{overflow-wrap:anywhere}
@media (prefers-reduced-motion:reduce){.se99>summary i{transition:none}}
</style>`);
render();
