'use strict';
// v4: cajas verdes/azules con su peso real, pallets, guías de la planta, IVA y lectura de guías con IA.

// Migración: los tipos de caja viejos pasan a Verde / Azul
if (JSON.stringify(S.cfg.tiposCaja) === JSON.stringify(['Bandeja', 'Caja cosechera'])) { S.cfg.tiposCaja = ['Verde', 'Azul']; guardar(); }
S.cfg.pesoCaja ||= {}; S.cfg.taraPlanta ??= 0.35;

document.head.insertAdjacentHTML('beforeend', `<style>
.cxt{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px}
.cxt div{background:var(--card2,rgba(127,127,127,.08));border-radius:12px;padding:8px 10px}
.cxt label{margin:0 0 4px;font-size:14px}.cxt input{margin:0}
.dot{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:5px;vertical-align:-1px}
table.res td.r{text-align:right}
</style>`);

const COLOR_CAJA = t => /verde/i.test(t) ? '#2f9e44' : /azul/i.test(t) ? '#1c7ed6' : /pallet/i.test(t) ? '#a0703c' : '#888';
const dot = t => t === 'Cajas' ? '' : `<span class="dot" style="background:${COLOR_CAJA(t)}"></span>`;
const pesoReal = t => num(S.cfg.pesoCaja[t]);
const coma = x => String(Math.round(x * 1000) / 1000).replace('.', ',');
const pl = t => { if (t === 'Pallet') return 'pallets'; if (t === 'Cajas') return 'cajas'; t = t.toLowerCase(); return /[aeiou]$/.test(t) ? t + 's' : t + 'es'; };
// efecto de una compra (c) o venta (v) en el saldo de un color
const efC1 = (x, t) => x ? -num(cxtDe(x)[t]) + (tipoC(x.tipoDej || x.tipoCaja) === t ? num(x.bDejadas) : 0) - (tipoC(x.tipoDev || x.tipoCaja) === t ? num(x.bDevueltas) : 0) : 0;
// Con los productores las cajas se cuentan sin color: 'Cajas' es el total
const coloresDe = q => q && String(q).startsWith('p:') ? ['Cajas'] : [...S.cfg.tiposCaja, 'Pallet'];
const falto4 = (x, t) => x && x.prodId && typeof falto95 === 'function' ? num((falto95(x).find(y => y[0] === t) || [])[1]) : 0; // cajas tuyas que faltó anotar (v95)
const efC = (x, t) => t === 'Cajas' ? suma(S.cfg.tiposCaja, c => efC(x, c)) : efC1(x, t) + falto4(x, t);
const efV = (x, t) => x ? (t === 'Pallet' ? num(x.pallets) : num(cxtDe(x, 'cajas')[t])) : 0;
const txtSaldos = (q, f) => coloresDe(q).map(t => [t, f(t)]).filter(x => x[1]).map(([t, n]) => dot(t) + (n > 0 ? `${esc(nomQ(q))} tiene <b>${n}</b> ${pl(t)} tuy${t === 'Pallet' ? 'os' : 'as'}` : `tienes <b>${-n}</b> ${pl(t)} de ${esc(nomQ(q))}`)).join('<br>') || 'Cajas al día';
const saldoTipo = (q, t) => t === 'Cajas' ? suma(S.cfg.tiposCaja, c => saldoTipo(q, c)) : suma(movsCajas().filter(m => (!q || m.q === q) && m.tipo === t), m => m.n);

// ---------- Bloque de cajas por color ----------
function cxtHTML(k) {
  const o = cxtDe(F, k);
  return `<label>Cajas por color <small>cuántas de cada una</small></label><div class="cxt">${S.cfg.tiposCaja.map(t =>
    `<div><label>${dot(t)}${esc(t)}</label><input inputmode="numeric" data-t="${esc(t)}" value="${num(o[t]) || ''}" placeholder="0" oninput="cxtSet('${k}',this)"></div>`).join('')}</div>`;
}
function cxtSet(k, el) {
  F.cxt = { ...cxtDe(F, k) }; F.cxt[el.dataset.t] = num(el.value);
  const tot = suma(Object.values(F.cxt), num); F[k] = tot || ''; const i = $('#f_' + k); if (i) i.value = F[k];
  (k === 'bandejas' ? calcC : calcV)();
}
function ponerCxt(k) {
  const lab = [...document.querySelectorAll('#sheetIn label')].find(l => l.textContent.trim() === 'Tipo de caja');
  if (!lab) return; const s = lab.nextElementSibling; lab.insertAdjacentHTML('beforebegin', `<div id="cxtBox">${cxtHTML(k)}</div>`); s.remove(); lab.remove();
}
const repintarCxt = k => { const b = $('#cxtBox'); if (b) b.innerHTML = cxtHTML(k); };

// Ganancia o pérdida por el peso real de las cajas
// Al comprar: se descuenta la tara fija; si la caja pesa menos que la tara, pagas menos fruta (ganas).
function difCompra(c) {
  let kgDif = 0, falta = [];
  Object.entries(cxtDe(c)).forEach(([t, n]) => { if (!num(n)) return; if (!pesoReal(t)) falta.push(t); else kgDif += num(n) * (num(c.tara ?? S.cfg.taraBandeja) - pesoReal(t)); });
  return { kg: kgDif, plata: Math.round(kgDif * num(c.precio) * (1 - num(c.desc) / 100)), falta };
}
// Al vender: la planta descuenta su tara; si la caja pesa más que esa tara, te pagan plástico como fruta (ganas).
function difVenta(v) {
  let kgDif = 0, falta = [];
  Object.entries(cxtDe(v, 'cajas')).forEach(([t, n]) => { if (!num(n)) return; if (!pesoReal(t)) falta.push(t); else kgDif += num(n) * (pesoReal(t) - num(S.cfg.taraPlanta)); });
  return { kg: kgDif, plata: Math.round(kgDif * num(v.precio)), falta };
}
const txtDif = (d, que) => d.falta.length && !d.kg ? `<br><small>Pesa una caja ${d.falta.join(' y ')} vacía y anótala en Cajas Peso real para ver si ganas o pierdes con ${que}.</small>`
  : `<br>Por el peso real de las cajas: <b style="color:${d.kg >= 0 ? 'var(--ok)' : 'var(--bad)'}">${d.kg >= 0 ? 'ganas' : 'pierdes'} ${kg(Math.abs(d.kg))} (${clp(Math.abs(d.plata))})</b>${d.falta.length ? ` <small>falta el peso de ${d.falta.join(', ')}</small>` : ''}`;

// ---------- Compra ----------
const _ec4 = editCompra;
editCompra = function (cid, pidPre, pre) {
  _ec4(cid, pidPre, pre); if (!F || !$('#f_bruto')) return;
  ponerCxt('bandejas');
  F.tipoDej ||= S.cfg.tiposCaja[S.cfg.tiposCaja.length - 1]; F.tipoDev ||= S.cfg.tiposCaja[0];
  const r = $('#f_bDejadas') && $('#f_bDejadas').closest('.row');
  if (r) r.insertAdjacentHTML('afterend', `<div class="row"><div>${seg('tipoDej', 'Color de las que le dejé', S.cfg.tiposCaja, 'calcC()')}</div><div>${seg('tipoDev', 'Color de las que devolvió', S.cfg.tiposCaja, 'calcC()')}</div></div>`);
  calcC();
};
const _cc4 = calcC;
calcC = function () {
  _cc4(); const el = $('#calcC'); if (!el || !F) return;
  const o = cxtDe(F), tot = suma(Object.values(o), num);
  if (F.cxt && tot && num(F.bandejas) && tot !== num(F.bandejas)) el.insertAdjacentHTML('afterbegin', `<div class="aviso bad">Las cajas por color suman ${tot}, pero el total dice ${num(F.bandejas)}.</div>`);
  if (num(F.bandejas)) el.insertAdjacentHTML('beforeend', txtDif(difCompra(F), 'estas cajas'));
  const q = 'p:' + F.prodId, o0 = S.compras.find(c => c.id === F.id);
  el.innerHTML = el.innerHTML.replace(/Cajas después de esta compra:[^<]*(<b>[^<]*<\/b>[^<]*)*(<br>)?/, '');
  el.insertAdjacentHTML('beforeend', `<br><b>Cajas después de esta compra:</b><br>${txtSaldos(q, t => saldoTipo(q, t) - efC(o0 && o0.prodId === F.prodId ? o0 : null, t) + efC(F, t))}`);
};
const _act4 = actPesadas;
actPesadas = function () { _act4(); if (F && !F.cxt) repintarCxt('bandejas'); };

// ---------- Venta ----------
const TIPOS_VENTA = [['Guía de despacho', ''], ['Guía de pesaje', ''], ['Análisis', ''], ['Otra', '']];
const _rf4 = repintarFotos;
repintarFotos = function () {
  const b = $('#fotosBox'); if (!b || b.dataset.t !== 'venta') return _rf4();
  b.innerHTML = tiraFotos(TIPOS_VENTA); b.querySelectorAll('img[data-f]').forEach(i => fotoLeer(i.dataset.f).then(v => { if (v) i.src = v; }));
};
const _ev4 = editVenta;
editVenta = function (vid) {
  _ev4(vid); if (!F || !$('#f_kgEnv')) return;
  ponerCxt('cajas');
  const g = $('#f_guia'); if (g) { g.previousElementSibling.textContent = 'N° de tu guía de despacho'; g.insertAdjacentHTML('afterend', `
  <div class="row"><div>${inp('guiaPesaje', 'N° guía de pesaje', { t: 'txt' })}</div><div>${inp('lotePlanta', 'Lote de la planta', { t: 'txt' })}</div></div>
  <div class="row"><div>${inp('kBrutos', 'Kilos brutos de tu guía', { re: 'calcV()' })}</div><div>${inp('pallets', 'Pallets entregados', { re: 'calcV()' })}</div></div>
  <label>Precio</label><div class="seg"><button type="button" class="${F.iva ? '' : 'on'}" onclick="F.iva=false;this.nextElementSibling.classList.remove('on');this.classList.add('on');calcV()">Sin IVA</button><button type="button" class="${F.iva ? 'on' : ''}" onclick="F.iva=true;this.previousElementSibling.classList.remove('on');this.classList.add('on');calcV()">Con factura + IVA</button></div>
  <label class="btn" style="margin-top:12px">Leer guía con IA<input type="file" accept="image/*" hidden onchange="leerGuia(this.files[0])"></label>
  <div id="fotosBox" data-t="venta"></div>`); repintarFotos(); }
  calcV();
};
const _cv4 = calcV;
calcV = function () {
  _cv4(); const el = $('#calcV'); if (!el || !F) return;
  const q = 'e:' + F.compId, o0 = S.ventas.find(v => v.id === F.id);
  el.innerHTML = el.innerHTML.replace(/Cajas después de esta venta:[^<]*(<b>[^<]*<\/b>[^<]*)*(<br>)?/, '');
  if (F.iva) el.innerHTML = el.innerHTML.replace(/Total a cobrar: <b>[^<]*<\/b>(<br>)?/, '');
  el.insertAdjacentHTML('beforeend', `<br><b>Cajas después de esta venta:</b><br>${txtSaldos(q, t => saldoTipo(q, t) - efV(o0 && o0.compId === F.compId ? o0 : null, t) + efV(F, t))}`);
  if (F.iva) el.insertAdjacentHTML('afterbegin', `Neto: <b>${clp(totalVenta(F))}</b> · IVA 19%: <b>${clp(ivaVenta(F))}</b><br>Total factura: <b>${clp(brutoVenta(F))}</b> <small>(el IVA se le paga al SII, no es ganancia)</small><br>`);
  if (num(F.kBrutos) && num(F.kgEnv) && num(F.cajas)) el.insertAdjacentHTML('beforeend', `<br>Tara de tu guía: <b>${coma((num(F.kBrutos) - num(F.kgEnv)) / num(F.cajas))} kg</b> por caja`);
  if (num(F.cajas)) el.insertAdjacentHTML('beforeend', txtDif(difVenta(F), 'estas cajas'));
};
const _ml4 = marcarLote;
marcarLote = function (cid, on) {
  _ml4(cid, on); const o = {};
  Object.keys(F.lotes || {}).forEach(k => { const c = S.compras.find(x => x.id === k); if (c) Object.entries(cxtDe(c)).forEach(([t, n]) => o[t] = (o[t] || 0) + num(n)); });
  if (suma(Object.values(o), num)) { F.cxt = o; F.cajas = suma(Object.values(o), num); $('#f_cajas').value = F.cajas; repintarCxt('cajas'); calcV(); }
};

// Leer guía de pesaje / despacho / anexo con IA
async function leerGuia(file) {
  if (!file || !F) return;
  const d = await comprimir(file, 1600), k = 'f' + id(); await fotoGuardar(k, d); (F.fotos ||= []).push({ id: k, tipo: 'Guía', ts: new Date().toISOString() }); repintarFotos();
  toast('Leyendo la guía...');
  try {
    const t = await llamarGemini([{ text: `Eres asistente de un comprador de frambuesas en Chile. La foto es un documento de una planta o empresa de fruta: guía de pesaje, anexo de recepción de materia prima o guía de despacho electrónica (SII). Lee SOLO lo que se ve. En Chile la coma es decimal y el punto separa miles, pero en guías de pesaje "48,480 kg" suele ser 48.48 kg: decide por el contexto (una entrega de un camión chico pesa entre 10 y 3000 kg). Devuelve JSON con: tipo_doc ("pesaje"|"anexo"|"despacho"|"otro"), n_guia_despacho (número de la guía de despacho del productor o la tuya), n_guia_pesaje, fecha (YYYY-MM-DD), kilos_netos (número), kilos_brutos (número), bandejas (número), color_bandeja ("verde"|"azul"|""), pallets (número), lote, precio_kg (número), neto, iva, total (números en pesos). Usa null si no aparece.` }, { inline_data: { mime_type: 'image/jpeg', data: d.split(',')[1] } }]);
    const r = JSON.parse(t.replace(/^```json\s*|```$/g, '') || '{}'), set = (k, v) => { if (v != null && v !== '' && !num(F[k]) && !F[k]) { F[k] = v; const i = $('#f_' + k); if (i) i.value = v; } };
    if (r.tipo_doc === 'despacho') { set('guia', r.n_guia_despacho); set('kgEnv', r.kilos_netos); set('kBrutos', r.kilos_brutos); set('precio', r.precio_kg); if (r.iva) { F.iva = true; } }
    else { set('guiaPesaje', r.n_guia_pesaje); set('guia', r.n_guia_despacho); set('kgRec', r.kilos_netos); set('lotePlanta', r.lote); }
    set('pallets', r.pallets); if (r.fecha) { F.fecha = r.fecha; $('#f_fecha').value = r.fecha; }
    if (num(r.bandejas) && !num(F.cajas)) { const t2 = S.cfg.tiposCaja.find(x => x.toLowerCase() === String(r.color_bandeja || '').toLowerCase()) || S.cfg.tiposCaja[0]; F.cxt = { [t2]: num(r.bandejas) }; F.cajas = num(r.bandejas); $('#f_cajas').value = F.cajas; repintarCxt('cajas'); }
    calcV(); toast('Guía leída. Revisa los datos.');
  } catch (e) { toast(e.message === 'sin_clave' ? 'Foto guardada. Agrega tu clave de Gemini para leer guías solas.' : msgError(e)); }
}

// ---------- Movimiento de cajas (con pallets, guía y saldo inicial) ----------
editCajaMov = function (mid, qPre, movPre) {
  const m = mid ? S.cajas.find(x => x.id === mid) : null;
  const ops = [...S.productores.map(p => ['p:' + p.id, 'Productor: ' + p.nombre]), ...S.compradores.map(e => ['e:' + e.id, 'Empresa: ' + e.nombre])];
  if (!ops.length) return toast('Primero agrega un productor o una empresa');
  F = m ? structuredClone(m) : { id: id(), fecha: HOY(), quien: qPre || ops[0][0], mov: movPre || 'entregue', n: '', tipo: S.cfg.tiposCaja[0], guia: '', nota: '' };
  const M = [['entregue', 'Yo le entregué vacías'], ['recibi', 'Me entregó vacías'], ['inicial', 'Saldo inicial']];
  hoja(`<h3>Movimiento de cajas</h3><p class="sub">Cajas o pallets vacíos que pasan de mano sin compra ni venta. Ej: la empresa te presta bandejas azules y pallets con una guía.</p>
  ${inp('fecha', 'Fecha', { t: 'date' })}${sel('quien', 'Con quién', ops)}${sel('mov', 'Qué pasó', M)}${seg('tipo', 'Qué es', [...S.cfg.tiposCaja, 'Pallet'])}${inp('n', 'Cantidad')}
  ${inp('guia', 'N° de guía', { t: 'txt', ph: 'si vino con guía' })}${inp('nota', 'Detalle', { t: 'txt', ph: 'Ej: consignación' })}
  <div id="fotosBox" data-t="venta"></div>
  ${pie(`if(!num(F.n))return toast('Falta la cantidad');upsert(S.cajas,F);cerrar();toast('Anotado')`, m ? `quitar(S.cajas,'${m.id}','este movimiento')` : '')}`);
  repintarFotos();
};

// ---------- Pantalla de cajas por color ----------
V.m_envases = () => {
  const tipos = [...S.cfg.tiposCaja, 'Pallet'], qs = [...S.productores.map(p => 'p:' + p.id), ...S.compradores.map(e => 'e:' + e.id)];
  const filas = qs.map(q => ({ q, s: coloresDe(q).map(t => [t, saldoTipo(q, t)]).filter(x => x[1]) })).filter(x => x.s.length);
  const qsP = qs.filter(q => q.startsWith('p:')), qsE = qs.filter(q => q.startsWith('e:'));
  const resumen = [['Con productores', 'Cajas', qsP], ...tipos.map(t => [t, t, qsE])];
  const L = movsCajas();
  return head('Cajas', 'Con los productores se cuentan las cajas sin color. Con la planta, por color y pallets.') + `<main>${volver}
  <div class="card"><table class="res"><tr><td></td><td class="r"><small>Te deben</small></td><td class="r"><small>Debes tú</small></td></tr>
  ${resumen.map(([nom, t, Q]) => { const f = suma(Q, q => Math.max(0, saldoTipo(q, t))), a = -suma(Q, q => Math.min(0, saldoTipo(q, t))); return f || a || t === 'Cajas' || (t !== 'Pallet' && (f || a)) ? `<tr><td>${t === 'Cajas' ? '' : dot(t)}<b>${esc(t === 'Cajas' ? nom : 'Planta · ' + t)}</b></td><td class="r" style="color:var(--warn)">${f}</td><td class="r" style="color:var(--warn)">${a}</td></tr>` : ''; }).join('')}</table></div>
  <div class="row"><button class="btn p" onclick="editCajaMov()">Movimiento</button><button class="btn" onclick="editCajaMov(null,null,'inicial')">Saldo inicial</button></div>
  <button class="btn" onclick="ir('mas/pesocajas')">Peso real de las cajas</button>
  <h2 style="margin-left:4px">Por persona</h2>
  ${filas.map(x => `<div class="item" onclick="${x.q.startsWith('p:') ? `fichaProd('${x.q.slice(2)}')` : `editComp('${x.q.slice(2)}')`}"><div><div class="t">${esc(nomQ(x.q))}</div><div class="d">${x.s.map(([t, n]) => dot(t) + (n > 0 ? `te debe ${n} ${pl(t)}` : `le debes ${-n} ${pl(t)}`)).join(' · ')}</div></div></div>`).join('') || '<p class="empty">Todas las cajas al día.</p>'}
  <h2 style="margin-left:4px">Movimientos</h2>
  ${L.slice(0, 100).map(m => `<div class="item" onclick="${m.ref}"><div><div class="t">${dot(m.tipo)}${esc(nomQ(m.q))}</div><div class="d">${fec(m.f)} · ${esc(m.tipo)} · ${esc(m.t)}</div></div><div class="m" style="color:${m.n > 0 ? 'var(--warn)' : 'var(--ok)'}">${m.n > 0 ? '−' + m.n : '+' + -m.n}</div></div>`).join('') || '<p class="empty">Sin movimientos.</p>'}
  <p class="sub">"Te deben" = cajas tuyas que tiene otro. "Debes tú" = cajas de otro que tienes tú (por ejemplo, las azules que te prestó la planta).</p></main>`;
};

// ---------- Peso real de las cajas ----------
V.m_pesocajas = () => {
  const tara = num(S.cfg.taraBandeja), tp = num(S.cfg.taraPlanta);
  const C = S.compras.filter(enTemporada), Vv = S.ventas.filter(enTemporada);
  const dc = C.reduce((a, c) => { const d = difCompra(c); a.kg += d.kg; a.p += d.plata; return a; }, { kg: 0, p: 0 });
  const dv = Vv.reduce((a, v) => { const d = difVenta(v); a.kg += d.kg; a.p += d.plata; return a; }, { kg: 0, p: 0 });
  const g = x => `<b style="color:${x >= 0 ? 'var(--ok)' : 'var(--bad)'}">${x >= 0 ? '+' : '−'}${Math.round(Math.abs(x) * 1000)} g</b>`;
  return head('Peso real de las cajas', `A todas las cajas se les descuenta ${coma(tara)} kg. Si la caja pesa distinto, alguien gana unos gramos.`) + `<main>${volver}
  ${S.cfg.tiposCaja.map(t => `<div class="card"><b>${dot(t)}Caja ${esc(t)}</b>
    <label>Peso de UNA caja vacía (kg)</label><input inputmode="decimal" value="${pesoReal(t) ? coma(pesoReal(t)) : ''}" placeholder="Ej: 0,32" onchange="S.cfg.pesoCaja['${t}']=num(this.value);anotar('editó','Peso caja ${t}');guardar();render()">
    <div class="row"><input id="pk_${t}" inputmode="decimal" placeholder="Kilos de varias juntas"><input id="pn_${t}" inputmode="numeric" placeholder="Cuántas" style="max-width:110px"><button class="btn s" style="max-width:110px" onclick="const k=num($('#pk_${t}').value),n=num($('#pn_${t}').value);if(!k||!n)return toast('Escribe kilos y cantidad');S.cfg.pesoCaja['${t}']=Math.round(k/n*1000)/1000;guardar();render();toast('Una caja pesa '+coma(k/n)+' kg')">Calcular</button></div>
    <small>Más exacto: pesa 10 o 20 vacías juntas y divide.</small>
    ${pesoReal(t) ? `<p style="margin:8px 0 0">Al <b>comprar</b>: ${g(tara - pesoReal(t))} por caja · Al <b>entregar a la planta</b>: ${g(pesoReal(t) - tp)} por caja</p>` : ''}</div>`).join('')}
  <div class="card"><label>Tara que descuenta la planta por caja (kg)</label><input inputmode="decimal" value="${coma(tp)}" onchange="S.cfg.taraPlanta=num(this.value);guardar();render()"></div>
  <div class="card"><b>Esta temporada</b><br>Comprando: ${dc.kg >= 0 ? 'ganaste' : 'perdiste'} <b>${kg(Math.abs(dc.kg))}</b> (${clp(Math.abs(dc.p))})<br>Entregando: ${dv.kg >= 0 ? 'ganaste' : 'perdiste'} <b>${kg(Math.abs(dv.kg))}</b> (${clp(Math.abs(dv.p))})
  <p class="sub" style="margin:8px 0 0">Para <b>recibir</b> fruta del productor te conviene la caja <b>más liviana</b> (pagas menos plástico). Para <b>entregar</b> a la planta te conviene la <b>más pesada</b> (te pagan unos gramos de más).</p></div></main>`;
};
const _vmas4 = V.mas;
V.mas = a => a ? _vmas4(a) : _vmas4(a).replace(/(<\/main>)\s*$/, `<div class="item" onclick="ir('mas/pesocajas')"><div><div class="t">Peso real de las cajas</div><div class="d">Verde vs azul: cuál te conviene</div></div></div>$1`);

// ---------- Combustible: viajes compartidos (fruta del abuelo) ----------
const COMB = { 'Todo yo': 1, 'A medias': 0.5, 'Gratis, iba igual': 0 };
const factorComb = x => COMB[x && x.comb] ?? 1;
const segComb = re => seg('comb', '¿Quién pone el combustible?', Object.keys(COMB), re);
function ponerComb(re) {
  const km = $('#f_km'); if (!km || $('#combBox')) return; F.comb ||= num(F.fleteMonto) > 0 || typeof combDe96 !== 'function' ? 'Todo yo' : combDe96();
  (km.closest('.row') || km).insertAdjacentHTML('afterend', `<div id="combBox">${segComb(re)}<small>Si vas igual a dejar fruta de tu abuelo, elige "Gratis": el viaje no le cobra flete a esta fruta.</small></div>`);
}
const conKm = fn => { const k0 = F.km; F.km = k0 === '' || k0 == null ? k0 : num(k0) * factorComb(F); try { return fn(); } finally { if (F) F.km = k0; } };
const _cK4 = cerrarCarga;
cerrarCarga = function (kid) { _cK4(kid); if (F) { ponerComb('calcK()'); calcK(); } };
const _calcK4 = calcK;
calcK = function () { conKm(_calcK4); if (factorComb(F) < 1 && num(F.km)) $('#calcK').insertAdjacentHTML('beforeend', `<br>Ahorras en combustible: <b style="color:var(--ok)">${clp(flete(F.km) * (1 - factorComb(F)))}</b>`); };
const _gK4 = guardarCarga;
guardarCarga = function (c, r) {
  const kid = F.id, km = F.km, comb = F.comb; conKm(() => _gK4(c, r));
  const k = cargas().find(x => x.id === kid); if (k) { k.km = km; k.comb = comb; guardar(); render(); }
};
const _ev4b = editVenta;
editVenta = function (vid) { _ev4b(vid); if (F && $('#f_km')) { ponerComb('calcV()'); calcV(); } };
const _cv4b = calcV;
calcV = function () { if (!F) return; conKm(_cv4b); if (factorComb(F) < 1 && num(F.km)) $('#calcV').insertAdjacentHTML('beforeend', `<br>Ahorras en combustible: <b style="color:var(--ok)">${clp(flete(F.km) * (1 - factorComb(F)))}</b>`); };
const _gv4 = guardarVenta;
guardarVenta = function () {
  const vid = F.id, km = F.km; conKm(_gv4);
  const v = S.ventas.find(x => x.id === vid); if (v) { v.km = km; guardar(); render(); }
};

// ---------- Cuenta del vale, grande y al tiro ----------
const _cc4b = calcC;
calcC = function () {
  _cc4b(); const el = $('#calcC'); if (!el || !F) return;
  const cj = num(F.bandejas), ta = num(F.tara ?? S.cfg.taraBandeja), b = num(F.bruto), p = num(F.precio);
  if (!b) return el.insertAdjacentHTML('afterbegin', `<div class="aviso">Escribe las cajas y los kilos brutos: el resultado sale al tiro.</div>`);
  const neto = kgNeto(F), pagar = kgPagar(F), tot = totalCompra(F);
  el.insertAdjacentHTML('afterbegin', `<div class="card" style="margin:0 0 10px;font-size:17px;line-height:1.5">
  <b>Para el vale</b><br>${kg(b)} brutos − ${cj} cajas × ${coma(ta)} = <b>${kg(neto)} netos</b>${num(F.desc) ? `<br>− ${num(F.desc)}% fruta mala = <b>${kg(pagar)}</b>` : ''}<br>
  ${kg(pagar)} × ${clp(p)} (precio de ${esc(prod(F.prodId).nombre.split(' ')[0])}) =<br><b style="font-size:30px">${clp(tot)}</b></div>`);
};

// Volver a dibujar con todo lo de v2–v4 cargado
render();
