'use strict';
// v171: devolverle cajas al tata en un toque, y el vale ordenado como una resta, para que lo entienda cualquiera.

// ---------- Cajas de vuelta al tata ----------
// Si devuelve de un color que no debe, igual se descuentan de lo que debe: el color de verdad queda anotado y "por" dice de cuál bajan.
const _mc171 = movsCajas;
movsCajas = function () {
  const P = new Map(S.cajas.filter(m => m.por).map(m => [`editCajaMov('${m.id}')`, m.por])), L = _mc171.apply(this, arguments);
  return P.size ? L.map(m => P.has(m.ref) ? { ...m, tipo: P.get(m.ref) } : m) : L;
};
const debo171 = () => Object.fromEntries(tata115()?.debo || []), tot171 = o => suma(Object.values(o), num);
// Reparte lo devuelto: primero su mismo color, lo que sobra al otro color que debe
function reparte171(dev) {
  const D = { ...debo171() }, R = [], T = Object.keys(dev).filter(t => num(dev[t]) > 0), queda = {};
  T.forEach(t => { const n = Math.min(num(dev[t]), D[t] || 0); if (n) { R.push({ tipo: t, n }); D[t] -= n; } queda[t] = num(dev[t]) - n; });
  T.forEach(t => { Object.keys(D).forEach(o => { const n = Math.min(queda[t], D[o]); if (n > 0) { R.push({ tipo: t, n, por: o }); D[o] -= n; queda[t] -= n; } }); if (queda[t] > 0) { const x = R.find(r => r.tipo === t && !r.por); x ? x.n += queda[t] : R.push({ tipo: t, n: queda[t] }); } });
  return { R, D, sobra: tot171(queda) };
}
function anotaTata171(dev) {
  const c = vita115(); if (!c) return null; const antes = tot171(debo171()), X = reparte171(dev);
  X.R.forEach(r => upsert(S.cajas, { id: id(), fecha: HOY(), quien: 'e:' + c.id, mov: 'entregue', n: String(r.n), tipo: r.tipo, ...(r.por ? { por: r.por } : {}), guia: '', nota: 'De vuelta a mi tata' }));
  guardar(); return { n: tot171(dev), antes, queda: tot171(debo171()) };
}
let DV171 = {};
function vuelve171() {
  if (!tata115()) return toast('Primero agrega Vitafood en Ventas'); DV171 = {};
  hoja(`<h3>Devolverle cajas a mi tata</h3><div class="dv171">${S.cfg.tiposCaja.slice().reverse().map(t => `<div>${caja108(...COL108(t))}<b>${esc(pl(t).replace(/^./, x => x.toUpperCase()))}</b><span><button type="button" aria-label="Quitar una" onclick="mas171('${esc(t)}',-1)">−</button><input inputmode="numeric" aria-label="Cuántas ${esc(pl(t))}" data-d171="${esc(t)}" placeholder="0" oninput="DV171['${esc(t)}']=num(this.value);pinta171()"><button type="button" aria-label="Agregar una" onclick="mas171('${esc(t)}',1)">+</button></span></div>`).join('')}</div>
   <div class="qd171" id="qd171"></div><button class="btn p" onclick="guarda171()">Guardar</button><button class="btn" onclick="hojaTata115()">Ver sus cajas</button>`); pinta171();
}
function mas171(t, n) { DV171[t] = Math.max(0, num(DV171[t]) + n); const i = document.querySelector(`[data-d171="${t}"]`); if (i) i.value = DV171[t] || ''; pinta171(); }
function pinta171() {
  const e = $('#qd171'); if (!e) return; const a = tot171(debo171()), n = tot171(DV171), X = reparte171(DV171), cr = X.R.filter(r => r.por);
  e.innerHTML = `<div><span><small>Le debes</small><b>${a}</b></span><i>${n ? '›' : ''}</i><span class="${n ? 'si' : 'no'}"><small>Te quedan</small><b>${Math.max(0, a - n)}</b></span></div>${cr.map(r => `<p>${r.n} ${esc(r.n === 1 ? r.tipo.toLowerCase() : pl(r.tipo))} se ${r.n === 1 ? 'descuenta' : 'descuentan'} de las ${esc(pl(r.por))} que le debes.</p>`).join('')}${X.sobra ? `<p>Son ${X.sobra} más de las que le debes. Revisa la cantidad.</p>` : ''}`;
}
function guarda171() {
  if (!tot171(DV171)) return toast('Escribe cuántas cajas'); const r = anotaTata171(DV171); if (!r) return; cerrar(); render(); try { sonar('ok'); } catch { }
  toast(r.queda ? `Anotado. Le debes ${r.queda} cajas` : 'Anotado. Ya no le debes cajas');
}
mueve115 = (_m => function (mov) { return mov === 'entregue' ? vuelve171() : _m.apply(this, arguments); })(mueve115);
hojaTata115 = (_h => function () { const r = _h.apply(this, arguments), b = [...document.querySelectorAll('#sheetIn .btn')].find(x => x.textContent === 'Le devolví vacías'), p = [...document.querySelectorAll('#sheetIn .btn')].find(x => x.textContent === 'Saqué cajas'); if (b && p) { b.textContent = 'Devolverle cajas'; b.classList.add('p'); p.classList.remove('p'); p.before(b); } S.cajas.filter(m => m.por).forEach(m => { const e = document.querySelector(`#sheetIn .ln98[onclick*="${m.id}"]>b`); if (e) e.textContent = `${num(m.n)} ${num(m.n) === 1 ? m.tipo.toLowerCase() : pl(m.tipo)}`; }); return r; })(hojaTata115);
hojaStock = (_h => function () { const r = _h.apply(this, arguments), b = [...document.querySelectorAll('#sheetIn .btn')].find(x => x.textContent === 'Contar cajas'); if (b && !esSec() && tata115()) b.insertAdjacentHTML('afterend', '<button class="btn" onclick="vuelve171()">Devolverle cajas a mi tata</button>'); return r; })(hojaStock);
armarInicio = (_a => function () {
  const r = _a.apply(this, arguments), t = document.querySelector('#app main .ta115'); if (!t || esSec() || t.closest('.ta171')) return r;
  const s = document.createElement('section'); s.className = 'cj93 ta171'; t.replaceWith(s); t.classList.remove('cj93'); s.append(t); s.insertAdjacentHTML('beforeend', '<button type="button" class="btn" onclick="vuelve171()">Devolverle cajas</button>'); return r;
})(armarInicio);

// Dicho en el chat o en la llamada: "le devolví 10 cajas azules a mi tata"
let UL171 = null;
function sabe171(q) {
  if (esSec()) return null; const t = llano101(q), k = t; if (UL171 && UL171.k === k && Date.now() - UL171.t < 12e4) return UL171.r;
  if (!/\b(tata|abuelo)\b/.test(t) || !/\b(cajas?|bandejas?|azul(es)?|verdes?)\b/.test(t) || !/\b(devolvi|devuelvo|devolvemos|devolvimos|devolver(le|selas|las)?|de vuelta|deje|dejo|entregue)\b/.test(t) || /\b(debo|falta|faltan|me (dejo|entrego|devolvio|dio))\b/.test(t)) return null;
  const hip = /\b(si|cuando) (yo )?(le |las |les |se las )?(devuelv|dej|entreg)|\bno (le |las |les |se las )?(devolvi|deje|entregue)|\b(voy a|quiero|puedo|podria|debo|tengo que|hay que) (devolver|dejar|entregar)/.test(t); if (!hip && /\bcuant[ao]s?\b/.test(t)) return null;
  const como = /\b(como|donde)\b/.test(t), N = w => /^\d+$/.test(w) ? +w : NUM166[w] || 0, dev = {}, G = Object.keys(NUM166).join('|');
  const re = new RegExp(`\\b(\\d{1,3}|${G})( cajas?| bandejas?)?( vacias?)?( (?:de )?(?:las )?(azul|verde)(?:es|s)?)?\\b`, 'g'); let m;
  while (!como && (m = re.exec(t))) { if (!m[2] && !m[5]) continue; const T = S.cfg.tiposCaja, D = debo171(), c = m[5] ? T.find(x => llano101(x).startsWith(m[5])) : /\bverdes?\b/.test(t) && !/\bazul/.test(t) ? T.find(x => /verd/i.test(x)) : /\bazul/.test(t) && !/\bverde/.test(t) ? T.find(x => /azul/i.test(x)) : Object.keys(D).sort((a, b) => D[b] - D[a])[0] || T[T.length - 1]; if (c) dev[c] = (dev[c] || 0) + N(m[1]); }
  if (!como && !tot171(dev)) { const u = t.split(' ').map(N).filter(x => x > 1); if (u.length === 1) { const D = debo171(), T = S.cfg.tiposCaja, v = /\bverdes?\b/.test(t), z = /\bazul/.test(t), c = v && !z ? T.find(x => /verd/i.test(x)) : z && !v ? T.find(x => /azul/i.test(x)) : Object.keys(D).sort((x, y) => D[y] - D[x])[0]; if (c) dev[c] = u[0]; } }
  const n = tot171(dev), a = tot171(debo171()); if (hip || !n) return { t: 'Cajas de vuelta a tu tata', n: `Le debes ${a}`, L: [], nota: n ? `Si le devuelves ${n}, te quedan ${Math.max(0, a - n)} por devolver.` : 'Dime cuántas y de qué color, o anótalas en Inicio, Cajas de mi tata.', dir: 1 };
  const r = anotaTata171(dev); setTimeout(render, 0);
  const R = { t: 'Anotado, cajas de vuelta a tu tata', n: `${n} ${n === 1 ? 'caja' : 'cajas'}`, L: Object.entries(dev).map(([c, x]) => [pl(c).replace(/^./, y => y.toUpperCase()), x]), nota: r.queda ? `Le debías ${r.antes}. Te quedan ${r.queda} por devolver.` : 'Ya no le debes cajas.', dir: 1 };
  UL171 = { k, t: Date.now(), r: R }; return R;
}
const con171 = _f => function (q) { try { const r = sabe171(q); if (r) return r; } catch (e) { console.error('v171', e); } return _f.apply(this, arguments); };
exacto148 = con171(exacto148); local101 = con171(local101); sabe165 = con171(sabe165);
situ166 = (_s => function (raw) { try { if (sabe171(raw)) return null; } catch (e) { console.error('v171', e); } return _s.apply(this, arguments); })(situ166);

// ---------- El vale, también en el cuaderno: una línea por dato y la resta a la vista ----------
valeGuiaHTML = function () {
  if (!F) return ''; const n = num(F.bandejas), br = num(F.bruto), pc = n * num(F.tara), neto = kgNeto(F), des = num(F.desc), d = String(F.fecha || '').split('-'), r2 = x => Math.round(x * 100) / 100;
  const dec = Math.max(1, ...[br, pc, neto].map(x => (String(r2(x)).split('.')[1] || '').length)), k = x => r2(x).toLocaleString('es-CL', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + ' Kg', l = (a, b, c) => `<div class="v171 ${c || ''}"><span>${a}</span><b>${b}</b></div>`;
  return `<div class="vguia"><small>Así llenas el vale</small><div class="h"><b>VALE POR</b><span>N° ${String(Math.round(num(F.folio)) || '').padStart(2, '0')}</span></div><div class="nm171">${esc((prod(F.prodId)?.nombre || '').trim())}</div>
   ${l('Cajas', n || 0)}${l('Kilos brutos', k(br))}${l('Descuento', '− ' + k(pc), 'raya')}${l('Kilos netos', k(neto) + (des ? ` menos ${des}%` : ''), 'f')}${l('Precio', num(F.precio) ? clp(num(F.precio)).replace('$', '$ ') : 'Por definir', 'raya')}${l('Total', num(F.precio) ? clp(totalCompra(F)).replace('$', '$ ') : 'Por definir', 't')}
   <div class="p"><span>Día ${d[2] || ''}  Mes ${d[1] || ''}  Año ${(d[0] || '').slice(2)}</span><span>Firma</span></div></div>`;
};
document.head.insertAdjacentHTML('beforeend', `<style>
#sheet.rec108 .vale108 span.mano{font-size:23px}#sheet.rec108 .vale108 .l b.mano{font-size:25px}#sheet.rec108 .vale108 .f b.mano{font-size:26px}#sheet.rec108 .vale108 .t b.mano{font-size:33px}#sheet.rec108 .vale108 .l{gap:8px}.vale108 .l b.mano{white-space:nowrap}.vale108 .raya{border-bottom:2.5px solid #24428F!important}#sheet.rec108 .vale108 .l{min-height:38px}#sheet.rec108 .vale108 .l.nm{min-height:36px}.vale108 .nm b.mano{font-size:25px;text-align:left;overflow:hidden;text-overflow:ellipsis}.vale108 .nm:has(#v0:empty){display:none}.vale108 .t{border-bottom:0!important}
.nm171{padding:3px 2px 7px;border-bottom:1px solid #b7c4e6;font-size:21px;font-weight:700;color:#111}.v171{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:7px 2px;border-bottom:1px solid #b7c4e6;font-size:18px;color:#1d3270}.v171 b{font-size:20px;color:#111;white-space:nowrap;font-variant-numeric:tabular-nums}.v171.raya{border-bottom:2.5px solid #3b5bab}.v171.f b{font-size:23px}.v171.t{border:0;font-weight:700}.v171.t b{font-size:27px}
.ta171 .ta115{padding:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer}.ta171>.btn{margin:16px 0 0;background:color-mix(in srgb,var(--tx) 9%,transparent)}
.dv171{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:16px 0 10px}.dv171>div{display:grid;justify-items:center;gap:6px;padding:16px 8px;border-radius:22px;background:var(--card)}.dv171 svg{width:92px}.dv171 .fr{display:none}.dv171 b{font-size:18px}.dv171 span{display:flex;align-items:center;gap:4px}.dv171 button{flex:none;width:44px;height:44px;border:0;border-radius:23px;background:color-mix(in srgb,var(--tx) 10%,transparent);color:var(--tx);font-size:26px;line-height:1;cursor:pointer}.dv171 input{width:52px!important;min-height:52px;margin:0!important;padding:0!important;border:0!important;background:none!important;text-align:center;font-size:36px!important;font-weight:700;color:var(--tx)}
.qd171{margin:0 0 6px;padding:14px 18px;border-radius:22px;background:var(--card)}.qd171>div{display:flex;align-items:center;justify-content:space-around;text-align:center}.qd171 small{display:block;font-size:15px;color:var(--tx2)}.qd171 b{font-size:44px;line-height:1.1;letter-spacing:-.03em}.qd171 i{font-style:normal;font-size:30px;color:var(--tx2)}.qd171 .si b{color:var(--ok)}.qd171 .no{opacity:.35}.qd171 p{margin:8px 0 0;font-size:15px;color:var(--tx2)}
</style>`);
render();
