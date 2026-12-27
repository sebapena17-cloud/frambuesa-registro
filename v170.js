'use strict';
// v170: (1) Adelantos: se paga una parte cuando la piden y el resto se suma solo al próximo pago. (2) Recibir más rápido: las fotos y los
// datos que faltan están siempre abajo, y avisa antes de guardar. (3) Lo que el productor cuenta de su fruta cambia las cajas y los kilos, y el equipo dice qué conviene.

// ---------- Adelantos ----------
// Es un pago normal de sus compras, marcado con `adelanto`. Lo que pasa de la deuda queda a favor en su última compra y se descuenta de lo que venga.
function adel170(pid) {   // los que todavía no se cierran con un pago completo
  const G = {}; let fin = ''; S.compras.forEach(c => { if (c.prodId === pid) (c.pagos || []).forEach(p => { if (p.adelanto) (G[p.adelanto] ||= { id: p.adelanto, f: p.fecha, ts: p.ts || p.fecha, m: 0, cs: new Set() }, G[p.adelanto].m += num(p.monto), G[p.adelanto].cs.add(c)); else if (num(p.monto) && p.fecha > fin) fin = p.fecha; }); });
  const debe = S.compras.some(c => c.prodId === pid && Math.abs(debeCompra(c)) >= 10); return debe ? Object.values(G).filter(a => a.f >= fin).sort((a, b) => a.ts.localeCompare(b.ts)) : [];
}
const debe170 = pid => suma(S.compras.filter(c => c.prodId === pid && Math.abs(debeCompra(c)) > 1), debeCompra), n170 = p => p.nombre.trim().split(' ')[0];
function cuenta170(pid) { const A = adel170(pid), m = suma(A, a => a.m), C = S.compras.filter(c => c.prodId === pid && (debeCompra(c) > 1 || A.some(a => a.cs.has(c)))), queda = debe170(pid); return { A, m, C, kg: suma(C, kgNeto), queda, fruta: queda + m }; }
const prox170f = () => { const k = cortePago(); return hayAtraso() ? HOY() : masDias(k, 7); };   // cuándo se le paga el resto
const dia170 = f => f === HOY() ? 'hoy' : `el ${tNom(f)}`;
function quien170() {
  const L = S.productores.map(p => ({ p, d: debe170(p.id), u: S.compras.some(c => c.prodId === p.id) })).filter(x => x.u).sort((a, b) => b.d - a.d);
  hoja(`<h3>¿A quién le das el adelanto?</h3>${L.map(x => `<button type="button" class="p98" onclick="adelanto170('${x.p.id}')"><span><b>${esc(x.p.nombre.trim())}</b><small>${x.d >= 10 ? 'Le debes ' + clp(x.d) : x.d <= -10 ? `Ya le adelantaste ${clp(-x.d)}` : 'No le debes nada'}</small></span></button>`).join('') || '<p class="empty">Todavía no compras fruta.</p>'}<button class="btn" onclick="cerrar()">Cerrar</button>`);
}
function adelanto170(pid) {
  const p = prod(pid), s = sobreDe(pid), d = Math.floor(debe170(pid) / 10) * 10, st = stockPago(), libre = Math.min(saldos().efectivo, st ? Infinity : saldos().efectivo) - suma(sobresListos(), x => x.monto);
  if (s) return hoja(`<h3>Adelanto a ${esc(n170(p))}</h3><p class="ad170g">Ya tiene un sobre listo con ${clp(s.monto)}. Entrégale ese sobre, o desármalo para darle solo una parte.</p><button class="btn p" onclick="entregarSobre('${s.id}')">Entregar el sobre</button><button class="btn" onclick="deshacerSobre('${s.id}')">Desarmar el sobre</button><button class="btn" onclick="cerrar()">Cerrar</button>`);
  F = { ad170: pid, monto: '', medio: tiene119(p) ? 'transferencia' : 'efectivo', debe: d, libre: Math.max(0, libre) };
  const T = [10000, 20000, 30000, 50000].filter(x => x < d).slice(0, 3); if (d >= 10) T.push(pago76(pid, d));
  hoja(`<h3>Adelanto a ${esc(n170(p))}</h3><div class="ad170"><span><small>Le debes</small><b>${d >= 10 ? clp(d) : 'Nada'}</b></span><span><small>Tienes en efectivo</small><b>${clp(F.libre)}</b></span></div>
   <label for="m170">Cuánto le das</label><input id="m170" class="gr170" inputmode="numeric" autocomplete="off" placeholder="0" oninput="F.monto=this.value.replace(/\\D/g,'');this.value=F.monto?num(F.monto).toLocaleString('es-CL',{useGrouping:'always'}):'';ve170()">
   ${T.length ? `<div class="ch170">${T.map(x => `<button type="button" onclick="pon170(${x})">${x === pago76(pid, d) ? 'Todo' : clp(x)}</button>`).join('')}</div>` : ''}
   <div class="seg" id="me170">${[['efectivo', 'Efectivo'], ['transferencia', 'Transferencia']].map(([k, t]) => `<button type="button" class="${F.medio === k ? 'on' : ''}" data-k="${k}" onclick="F.medio='${k}';ve170()">${t}</button>`).join('')}</div>
   <div id="r170"></div><button class="btn p" id="b170" onclick="da170()">Anotar adelanto</button><button class="btn" onclick="cerrar()">Cancelar</button>`); ve170();
}
function pon170(n) { F.monto = String(n); $('#m170').value = n.toLocaleString('es-CL', { useGrouping: 'always' }); ve170(); }
function ve170() {
  if (!F?.ad170 || !$('#r170')) return; const m = num(F.monto), q = F.debe - m, p = prod(F.ad170), st = stockPago(); document.querySelectorAll('#me170 button').forEach(b => b.classList.toggle('on', b.dataset.k === F.medio));
  $('#b170').textContent = m ? `Anotar adelanto de ${clp(m)}` : 'Anotar adelanto'; if (!m) { $('#r170').innerHTML = ''; return; }
  const D = F.medio === 'efectivo' && st ? desglose(m, st) : null;
  $('#r170').innerHTML = `<div class="qu170"><small>${q >= 10 ? `Le queda para ${prox170f() === HOY() ? 'hoy' : `el ${tNom(prox170f())}`}` : q > -10 ? 'Queda' : 'Le adelantas de la próxima fruta'}</small><b>${q >= 10 ? clp(q) : q > -10 ? 'Todo pagado' : clp(-q)}</b><p>${q >= 10 ? 'Lo que te entregue antes se le suma solo.' : q > -10 ? '' : 'Todavía no te entrega esa fruta. Se le descuenta sola de lo que te traiga.'}</p></div>${F.medio === 'efectivo' && m > F.libre ? `<div class="aviso bad">Tienes ${clp(F.libre)} en efectivo.</div>` : ''}${D && D.out.length ? `<label>${D.resto ? 'Con tus billetes alcanzas a juntar' : 'Dale estos billetes'}</label>${fajo109(D.out)}${D.resto ? `<div class="aviso bad">Faltan ${clp(D.resto)} para el monto exacto. Dale ${clp(m - D.resto)} o cambia billetes.</div>` : ''}` : ''}`;
}
function da170() {
  const pid = F?.ad170, m = num(F?.monto), medio = F?.medio, p = pid && prod(pid); if (!pid) return; if (m < 100) return toast('Escribe cuánto le das');
  if (medio === 'efectivo' && m > F.libre + 1 && !confirm(`La app dice que tienes ${clp(F.libre)} en efectivo. ¿Anotarlo igual?`)) return;
  if (m > F.debe + 9 && !confirm(`Son ${clp(m - Math.max(0, F.debe))} más de lo que le debes. ¿Se los adelantas de la próxima fruta?`)) return;
  const st = stockPago(), a = 'a' + id(), ex = { adelanto: a, ts: new Date().toISOString() }, C = S.compras.filter(c => c.prodId === pid), L = C.filter(c => debeCompra(c) > 1), fecha = HOY(); if (!C.length) return toast('Primero anota una compra');
  if (L.length) aplicarCredito(pid, L);
  const va = Math.min(m, Math.round(suma(L.filter(c => debeCompra(c) > 1), debeCompra))), ef = medio === 'efectivo';
  if (va > 0) repartirPago(L.filter(c => debeCompra(c) > 1), ef ? va : 0, ef ? 0 : va, fecha, ex);
  const pago = C.flatMap(c => c.pagos || []).filter(x => x.adelanto === a), sobra = m - suma(pago, x => x.monto);
  if (sobra > 0) { const u = C.slice().sort((x, y) => x.fecha.localeCompare(y.fecha) || num(x.folio) - num(y.folio)).pop(); (u.pagos ||= []).push({ fecha, monto: sobra, medio, ...ex }); u._mod = ex.ts; }
  anotar('Adelanto', `${clp(m)} a ${p.nombre.trim()}, ${medio}`); if (ef && st) gastarBill(st, m); guardar(); autoRedondeo76(); try { sonar('ok'); } catch { }
  const q = Math.floor(debe170(pid) / 10) * 10; DIA = null; fotoDelPago(C.filter(c => (c.pagos || []).some(x => x.adelanto === a)).map(c => c.id), m, p.nombre.trim());
  const h = $('#sheetIn h3'), s = $('#sheetIn .sub'); if (h) h.textContent = 'Adelanto anotado'; if (s) s.outerHTML = `<div class="qu170"><small>${q >= 10 ? `Le queda para ${prox170f() === HOY() ? 'hoy' : `el ${tNom(prox170f())}`}` : q <= -10 ? 'Se descuenta de su próxima fruta' : 'Queda'}</small><b>${q >= 10 ? clp(q) : q <= -10 ? clp(-q) : 'Todo pagado'}</b><p>Le diste ${clp(m)} a ${esc(p.nombre.trim())}. Sácale una foto de respaldo.</p></div>`;
  setTimeout(render, 0);
}
verPagoHecho = (_v => function (k) {
  const r = _v.apply(this, arguments), g = gruposPagos().find(x => x.k === k); if (!g || ![...g.cs].every(c => c.pagos.filter(p => p.fecha === g.fecha).every(p => p.adelanto))) return r;
  const s = $('#sheetIn'), h = s.querySelector('h3'), n = s.querySelector('.card .sub'); if (h) h.textContent = `Adelanto a ${prod(g.pid).nombre.trim()}`; if (n) n.textContent = 'Se descuenta de su próximo pago'; s.querySelectorAll('.btn').forEach(b => { if (/^Aún no lo entrego/.test(b.textContent)) b.remove(); }); return r;
})(verPagoHecho);
const fila170 = c => `Fruta ${clp(c.fruta)}, menos ${clp(c.m)} que ya le diste ${c.A.length > 1 ? `en ${c.A.length} adelantos` : dia170(c.A[0].f)}`;
// En el sobre y en la hoja de pago se ve la cuenta entera, para que le calce con sus vales
armarSobre = (_a => function (pid) {
  const r = _a.apply(this, arguments), c = cuenta170(pid); if (!c.m || !F || F.pid !== pid) return r; F.kg = c.kg; F.vales = c.C.map(x => x.folio || 's/n');
  const s = $('#sheetIn .card .sub'), b = s?.querySelector('b'); if (b) b.textContent = `${prod(pid).nombre} · ${kg3(c.kg)} · ${clp(F.monto + (F.falta || 0))}`; s?.closest('.card').insertAdjacentHTML('afterend', `<p class="ad170g">${fila170(c)}.</p>`); return r;
})(armarSobre);
armarSobre = (_a => function (pid) {   // el redondeo se dice, no se esconde
  const r = _a.apply(this, arguments); if (!F || F.pid !== pid || !F.bill) return r; const L = S.compras.filter(c => c.prodId === pid && debeCompra(c) > 1 && tocaPagar(c)), t = Math.round(suma(L, debeCompra) - Math.max(0, Math.min(-suma(creditosDe(pid), debeCompra), suma(L, debeCompra)))), m = F.monto + (F.falta || 0);
  if (t - m >= 1 && t - m < 100) $('#sheetIn .card')?.insertAdjacentHTML('afterend', `<p class="ad170g">Le debes ${clp(t)}. Redondeado a ${clp(m)}, sin monedas chicas. Díselo al pagarle.</p>`); return r;
})(armarSobre);
hojaPago = (_h => function (o) { const r = _h.apply(this, arguments), i = S.productores.find(p => o.titulo === 'Pagar a ' + p.nombre.split(' ')[0] && adel170(p.id).length); if (i) { const d = $('#sheetIn .calc'), c = cuenta170(i.id); if (d) { d.innerHTML = d.innerHTML.replace('Descuento de la planta:', 'Adelanto que ya le diste:'); d.insertAdjacentHTML('beforebegin', `<p class="ad170g">${fila170(c)}.</p>`); } } return r; })(hojaPago);
hojaDiaPago = (_h => function () {
  const r = _h.apply(this, arguments); if (esSec()) return r; const s = $('#sheetIn');
  s.querySelectorAll('.dp71b').forEach(d => { const pid = d.innerHTML.match(/(?:pagarProductor|transferir\w*|armarSobre)\('([^']*)'/)?.[1], o = d.querySelector('[onclick*="pagarProductor"]'); if (!pid) return; if (o) { o.textContent = 'Adelanto'; o.setAttribute('onclick', `adelanto170('${pid}')`); } const c = cuenta170(pid); if (c.m) d.closest('.item')?.querySelector('.d')?.insertAdjacentHTML('beforeend', `<br><b class="ya170">Ya le diste ${clp(c.m)}</b>`); });
  const g = [...s.querySelectorAll('.btn')].find(b => /^Armar sobres/.test(b.textContent)); (g || s.querySelector('.card'))?.insertAdjacentHTML('afterend', '<button class="btn" onclick="quien170()">Dar un adelanto</button>'); return r;
})(hojaDiaPago);
V.caja = (_c => function () { const h = _c.apply(this, arguments); if (esSec()) return h; const t = document.createElement('template'); t.innerHTML = h; let b = t.content.querySelector('[onclick="hojaPagosHechos()"]'); if (!b) return h; while (b.parentElement && !b.parentElement.matches('.c75')) b = b.parentElement; b.insertAdjacentHTML('beforebegin', '<button class="btn" onclick="quien170()">Dar un adelanto</button>'); return t.innerHTML; })(V.caja);
fichaProd = (_f => function (pid) {
  const r = _f.apply(this, arguments); if (esSec()) return r; const a = $('.fi142 .ac142'), k = $('.fi142 .gr142 .k142'); if (!S.compras.some(c => c.prodId === pid)) return r;
  const c = cuenta170(pid); a?.insertAdjacentHTML('afterend', `<button type="button" class="btn ad170b" onclick="adelanto170('${pid}')">Darle un adelanto</button>`);
  if (c.m && k) { const b = k.querySelector('b'), s = k.querySelector('span'); if (c.queda <= -10) { k.querySelector('small').textContent = 'Le adelantaste'; b.textContent = clp(-c.queda); s.textContent = 'Se descuenta de su fruta'; } else s.textContent = `Ya le diste ${clp(c.m)}`; } return r;
})(fichaProd);

// ---------- Recibir: lo que falta, siempre a la vista ----------
const CAM170 = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3.6L9.3 4.600h5.400L16.400 7H20a1.500 1.500 0 0 1 1.500 1.500v9.500A1.500 1.500 0 0 1 20 19.500H4A1.500 1.500 0 0 1 2.500 18V8.500A1.500 1.500 0 0 1 4 7z"/><circle cx="12" cy="13" r="3.700"/></svg>', OK170 = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
const foto170 = k => k === 'vale' ? F.fotoVale : (F.fotos || []).filter(f => f.tipo === (k === 'pesa' ? 'Pesa' : 'Fruta')).pop()?.id;
function pide170() {   // en el orden en que se hace
  if (!F) return []; const p = S.productores.find(x => x.id === F.prodId), v = F.sinVale ? 'Cuaderno' : 'Vale', L = [['pesa', 'Pesa', 'Foto de la pesa'], ['fruta', 'Fruta', 'Foto de la fruta'], ['vale', v, `Foto del ${v.toLowerCase()}`]].map(([k, t, l]) => ({ k, t, l, ok: !!foto170(k) }));
  if (F._prodOk && falta117(p)) L.push({ k: 'rut', t: p.rut ? 'Nombre' : 'RUT', l: p.rut ? `Nombre completo de ${n170(p)}` : `Nombre completo y RUT de ${n170(p)}`, ok: false }); return L;
}
const bot170 = (x, c) => x.k === 'rut' ? `<button type="button" class="${c}" onclick="datos170()"><i><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.500" r="3.800"/><path d="M4.500 20c.8-4 3.800-6 7.500-6s6.700 2 7.500 6"/></svg></i><b>${c === 'f170' ? x.l : x.t}</b></button>` : `<label class="${c} ${x.ok ? 'ok' : ''}"><i data-p170="${x.ok && foto170(x.k) || ''}">${x.ok ? OK170 : CAM170}</i><b>${c === 'f170' ? x.l : x.t}</b><input type="file" accept="image/*" capture="environment" data-g59="1" hidden onchange="saca170('${x.k}',this.files[0])"></label>`;
async function saca170(k, file) {
  if (!file || !F) return; const yo = F; try { if (k === 'vale') await fotoEnCompra(file); else if (k === 'fruta') revisa170(file); else await agregarFotos([file], 'Pesa'); } catch (e) { console.error('v170', e); return toast('No se guardó la foto, sácala de nuevo'); }
  if (F === yo) { setTimeout(() => { barra170(); borrador108(); }, 60); setTimeout(barra170, 900); }
}
async function revisa170(file, igual) {   // la foto se guarda al tiro y la IA la mira mientras sigue llenando
  const yo = F, n = (yo.fotos || []).length; await revisarFruta(file, igual); if (F !== yo) return; const m = !igual && (yo.fotos || []).length === n && $('#revRes .ma131');
  if (m) { capa170('ma170', `<h4>${esc(m.querySelector('b').textContent)}</h4><p>${esc(m.querySelector('p').textContent)}</p><label class="btn p">Sacar otra<input type="file" accept="image/*" capture="environment" data-g59="1" hidden onchange="document.getElementById('ma170').remove();saca170('fruta',this.files[0])"></label><button type="button" class="btn" onclick="document.getElementById('ma170').remove();revisa170(ARCH131,true);setTimeout(barra170,900)">Usar esta igual</button>`); }
  barra170();
}
function barra170() {
  const i = $('.ir108'); if (!i || !F?._nuevo || !$('#rec108')) return; const L = pide170(), h = L.map(x => bot170(x, 'p170')).join(''); let b = $('#ba170'); if (!b) { b = document.createElement('div'); b.id = 'ba170'; i.prepend(b); }
  b.hidden = !F._prodOk; b.style.gridTemplateColumns = `repeat(${L.length},1fr)`; if (b._h !== h) { b.innerHTML = h; b._h = h; mini170(b); } const g = $('#gu170'); if (g) listo170();
}
function mini170(r) { r.querySelectorAll('[data-p170]').forEach(async e => { if (!e.dataset.p170) return; try { const v = await fotoLeer(e.dataset.p170); if (v) e.style.backgroundImage = `url(${v})`; } catch { } }); }
function capa170(id0, h) { document.getElementById(id0)?.remove(); const d = document.createElement('div'); d.id = id0; d.className = 'cp170'; d.innerHTML = `<div role="dialog" aria-modal="true">${h}</div>`; ($('#sheet') || document.body).append(d); return d; }
function datos170() {
  const p = S.productores.find(x => x.id === F?.prodId); if (!p) return; $('#dat117')?.remove();
  capa170('da170', `<h4>${p.rut ? 'Su nombre completo' : 'Su nombre completo y RUT'}</h4><p>Se anota una sola vez.</p>${campos117(p)}<button type="button" class="btn p" onclick="if(toma117('${p.id}')){toast('Datos guardados');document.getElementById('da170').remove();pinta108();barra170()}">Guardar datos</button><button type="button" class="btn" onclick="document.getElementById('da170').remove()">Volver</button>`); if (p.rut) setTimeout(() => $('#nc117')?.focus(), 60);
}
pide117 = function () { $('#dat117')?.remove(); try { barra170(); } catch { } };   // ya no ocupa la mitad de la pantalla: está abajo, y se pide antes de guardar
function listo170() { const L = pide170(), n = L.filter(x => !x.ok).length, g = $('#gu170 .li170'); if (!g) return; const h = L.map(x => bot170(x, 'f170')).join(''); if (g._h !== h) { g.innerHTML = h; g._h = h; mini170(g); } $('#gu170 h4').textContent = n ? (n === 1 ? 'Te falta una cosa' : `Te faltan ${n} cosas`) : 'Está todo'; const b = $('#gu170 .fi170'); b.textContent = n ? 'Guardar así' : 'Guardar vale'; b.classList.toggle('p', !n); }
function falta170() { capa170('gu170', '<h4></h4><div class="li170"></div><button type="button" class="btn fi170" onclick="sigue170()"></button><button type="button" class="btn" onclick="document.getElementById(\'gu170\').remove()">Volver al vale</button>'); listo170(); }
function sigue170() { $('#gu170')?.remove(); if (!F) return; F._ok170 = 1; if (!F.fotoVale) { F.sinFotoOk = true; F.fotoPend = F.sinVale ? 'del cuaderno' : 'del vale'; } guardarCompra(); }

guardarCompra = (_g => function () {
  const f = F, nueva = f && f._nuevo && $('#rec108') && !S.compras.some(c => c.id === f.id);
  if (nueva && f._prodOk && num(f.bruto) && num(f.bandejas) && !f._ok170 && pide170().some(x => !x.ok)) return falta170();
  const est = f?.fru170, cj = num(f?.que170), r = _g.apply(this, arguments), c = f && S.compras.find(x => x.id === f.id); if (c) delete c._ok170; else if (F) delete F._ok170;
  if (nueva && c && est && !esSec()) { anota170(c.prodId, est, cj); guardar(); setTimeout(render, 0); } return r;
})(guardarCompra);

// ---------- Lo que dice de su fruta ----------
const FR170 = [['normal', 'Normal'], ['mas', 'Viene más'], ['poca', 'Queda poca'], ['acaba', 'Se le acaba'], ['fin', 'Nada hasta la segunda flor']], N170 = { normal: 0, mas: 1, poca: -1, acaba: -2 };
const men170 = (pid, k) => [k === 'baja' ? { t: 'b', pid } : k === 'fin' ? { t: 'p', pid } : { t: 'fr', pid, n: N170[k], f: HOY() }];
function anota170(pid, k, cj) { aplica166(men170(pid, k)); const x = fru167().find(x => x.pid === pid && x.f === HOY()); if (x && k === 'acaba' && cj) x.cj = cj; }
const nota170 = pid => { const u = ult166(pid); return fru167().filter(x => x.pid === pid && u <= x.f && diasEntre(x.f, HOY()) <= 7).at(-1); };
ritmo110 = (_r => function (pid) {   // la fruta que viene no es la de antes si ya avisó que cambia
  const R = _r.apply(this, arguments), x = R && nota170(pid); if (!x || !x.n) return R; const ts = R.tasa * ({ '-2': .4, '-1': .7, 1: 1.25, 2: 1.4 })[x.n], u = R.D[R.D.length - 1].f, N = necesita169(ts, R.reserva, u, R.V); return { ...R, tasa: ts, vis: N.vis, meta: x.cj ? Math.min(N.meta, x.cj) : N.meta, avisa: x.n };
})(ritmo110);
const prox170 = () => F && F.fecha === HOY() && !retiros169(lunes(HOY())).some(f => f > HOY());   // al último retiro de la semana ya se cuenta la que viene
function fin170() {   // se le acabó: no se dejan cajas, se recogen
  if (!F?._nuevo || !F._prodOk || F.fru170 !== 'fin') return ''; const q = Math.max(0, tiene98(F.prodId) - (de95(F) === 'el' ? 0 : num(F.bandejas))), d = num(F.bDevueltas);
  return `<div class="ok ya"><b>No le dejes cajas</b><span>${d ? `Te devolvió ${d}` : q ? `Recógele ${q === 1 ? 'la que tiene' : `las ${q} que tiene`}` : 'No tiene ninguna tuya'}</span></div>`;
}
rec109 = (_r => function () {
  const k = F?._nuevo && F._prodOk && F.fru170; if (!k || k === 'fin' || k === 'baja') return _r.apply(this, arguments); const v = S.cfg.fru167, g = fru167();
  S.cfg.fru167 = [...g.filter(x => x.pid !== F.prodId), { f: HOY(), pid: F.prodId, n: N170[k], ...(k === 'acaba' && num(F.que170) ? { cj: num(F.que170) } : {}) }]; try { return _r.apply(this, arguments); } finally { if (v) S.cfg.fru167 = v; else delete S.cfg.fru167; }
})(rec109);
function fruta170() {
  const o = $('#fr170'), v = $('.vale108'); if (!F?._nuevo || !v || esSec()) return; let s = o; if (!s) { s = document.createElement('section'); s.id = 'fr170'; s.className = 'blq108'; ($('#pdef108') || v).after(s); }
  s.hidden = !F._prodOk; const h = `<h4>¿Cómo viene su fruta?</h4><div>${FR170.map(([k, t]) => `<button type="button" class="${F.fru170 === k ? 'on' : ''}" onclick="F.fru170=F.fru170==='${k}'?'':'${k}';calcC();fruta170();borrador108()">${t}</button>`).join('')}</div>${F.fru170 === 'acaba' ? `<label for="q170">Cuántas cajas le quedan, si te dijo</label><input id="q170" inputmode="numeric" placeholder="No sabe" value="${esc(F.que170 || '')}" oninput="F.que170=this.value.replace(/\\D/g,'');calcC();borrador108()">` : ''}`;
  const k = `${F.prodId}|${F.fru170 || ''}`; if (s._k !== k) { s.innerHTML = h; s._k = k; }
}
// Lo que se usa poco queda en una línea que dice lo que tiene
function orden170() {
  const b = $('#rec108'); if (!b || !F?._nuevo || b._o170) return; b._o170 = 1; const x = (k, t) => { const s = $('#b-' + k), h = s?.querySelector('h4'); if (!s || !h) return; const d = document.createElement('details'), m = document.createElement('summary'); m.textContent = t; h.remove(); d.append(m, ...s.childNodes); s.append(d); s.classList.add('do170'); return s; };
  const L = [x('pes', 'Pesar por partes'), x('vac', 'Cajas vacías'), x('dat', 'Fecha y tipo de fruta'), x('mas', 'Otros datos')].filter(Boolean), fin = $('.ir108'), pv = $('.pa135'); $('#b-pago') && fin.before($('#b-pago')); L.forEach(e => fin.before(e)); if (pv) fin.before(pv); const vz = $('#b-vac'); if (vz) $('#b-vale').before(vz);
}
const pon170r = () => { try { orden170(); fruta170(); barra170(); } catch (e) { console.error('v170', e); } };
editCompra = (_e => function () { const r = _e.apply(this, arguments); pon170r(); return r; })(editCompra);
elegirProd = (_e => function () { if (F) { F.fru170 = ''; F.que170 = ''; } const r = _e.apply(this, arguments); pon170r(); return r; })(elegirProd);
calcC = (_c => function () { const r = _c.apply(this, arguments); if ($('#rec108')) { try { fruta170(); barra170(); } catch (e) { console.error('v170', e); } } return r; })(calcC);

// ---------- Qué conviene: lo decide el equipo, a solas ----------
const est170 = pid => { const x = nota170(pid); return fuera166(pid, HOY()) === 'p' ? 'fin' : typeof hay183 === 'function' && hay183(pid) ? 'baja' : x?.n ? (x.n > 0 ? 'mas' : x.n === -2 ? 'acaba' : 'poca') : ''; };
const TX170 = { baja: 'va a sacar pocas cajas hasta la segunda flor', fin: 'no tiene más hasta la segunda flor', acaba: 'se le está acabando', poca: 'le queda poca', mas: 'le viene más' };
function conviene170(pid, k = est170(pid)) {
  const p = prod(pid), d = datos116(p); if (!k || !d) return null; const c = cor153(p.nombre), ti = tiene98(pid), W = semana165(true).P.find(x => x.p.id === pid), ne = k === 'fin' ? 0 : W ? W.meta : 0, x = nota170(pid), kc = kc169(pid) || 2.2, ks = k === 'fin' ? 0 : x?.cj ? x.cj * kc : W ? W.R.tasa * 6 * kc : 0, an = d.k, sobra = Math.max(0, ti - ne), lleva = Math.max(0, ne - ti), aho = Math.round(ks * 50 / 10) * 10, gan = d.P - d.hoy;
  const P = k === 'mas' ? { n: 'Deja el precio igual', w: `Le pagas ${clp(d.hoy)} y te quedan ${clp(gan)} por kilo, así que con más kilos ganas más sin subirle. Si pide más, tu límite es ${clp(Math.max(d.tope, d.rec))}.` }
    : k === 'fin' ? { n: 'No le toques el precio', w: `Ahora no hay kilos que rebajar. ${d.hoy > d.meta ? `Cuando vuelva la segunda flor, acuerda ${clp(d.meta)} antes de la primera entrega.` : `Cuando vuelva la segunda flor, parte con los mismos ${clp(d.hoy)}.`}` }
    : { n: 'No le bajes el precio', w: `Bajarle $50 te ahorra apenas ${clp(aho)} en la semana, y te arriesgas a que la segunda flor se la venda a otro. ${d.hoy > d.meta ? `El precio nuevo, ${clp(d.meta)}, se conversa antes de la segunda flor.` : ''}`.trim() };
  const J = k === 'fin' ? (ti ? `Recógele ${ti === 1 ? 'la caja que tiene' : `las ${ti} cajas que tiene`}, que en otra casa sirven.` : 'No tiene cajas tuyas, así que no hay nada que recoger.') : lleva ? `Necesita ${cj165(ne)} para la otra semana y tiene ${ti}: llévale ${lleva}.` : sobra ? `Necesita ${cj165(ne)} para la otra semana y tiene ${ti}: tráete ${sobra}.` : `Con las ${ti} que tiene le alcanza.`;
  const G = k === 'fin' ? `De aquí a la segunda flor no cuentes con sus ${Math.round(an)} kilos por semana. ${FLOR170}` : k === 'mas' ? `Cuenta con unos ${Math.round(ks)} kilos la otra semana.` : `Cuenta con unos ${Math.round(ks)} kilos la otra semana${an > ks + 1 ? `, venía dando ${Math.round(an)}` : ''}. ${FLOR170}`;
  const E = k === 'mas' ? '' : Math.round((an - ks) * gan) > 0 ? `En la semana dejas de ganar unos ${clp(Math.round((an - ks) * gan / 100) * 100)} con ${c}. Eso se compensa con más kilos de otro, no apretándole el precio.` : '';
  const di = k === 'mas' ? 'Qué bueno. Yo le compro todo lo que salga, y le dejo las cajas para que no le falten.' : k === 'fin' ? `Tranquilo, me avisa cuando venga la segunda flor y le traigo las cajas. Yo se la compro.` : `No se preocupe, lo que le salga se lo compro igual y al mismo precio. Cuando venga la segunda flor me avisa.`;
  const dice = `${P.n}. ${P.w}`; return { dir: 1, k154: 'raul', solo: 1, t: `${p.nombre.trim()}: ${TX170[k]}`, n: P.n, L: [], nota: `${P.w} ${J}`, di, P, J, G, E, k, T: [['raul', dice], ['bruno', J], ['gabriel', G], ...(E ? [['elena', E]] : [])], voz: `NÚMERO QUE PIDE: ${dice} ${J} ${G}` };
}
const FLOR170 = 'La segunda flor suele traer fruta de nuevo hacia febrero.';
function hoja170(pid) {
  const r = conviene170(pid); if (!r) return toast('No hay nada nuevo de su fruta');
  hoja(`<h3>${esc(prod(pid).nombre.trim())}</h3><p class="sub">Dijo que ${TX170[r.k]}. Míralo a solas.</p><div class="qu170 co170"><b>${r.P.n}</b></div>${r.T.map(([k, t]) => `<div class="eq170"><i style="background:${EQ134[k].ropa}">${EQ134[k].n[0]}</i><p><b>${EQ134[k].n}, ${EQ134[k].c.toLowerCase()}</b>${esc(k === 'raul' ? r.P.w : t)}</p></div>`).join('')}<h2>Qué decirle</h2><blockquote class="d116">${esc(r.di)}</blockquote>
   <button class="btn p" onclick="equipo170('${pid}')">Preguntarle más al equipo</button><button class="btn" onclick="olvida170('${pid}')">Ya no es así</button><button class="btn" onclick="cerrar()">Cerrar</button>`);
}
function equipo170(pid) { const k = est170(pid), n = prod(pid).nombre.trim(); hojaEquipo(); entra156('grupo'); pregunta134(`¿Qué nos conviene hacer con ${n}, que ${TX170[k]}?`); }
function olvida170(pid) { aplica166([{ t: 'x', pid }, { t: 'fr', pid, n: 0, f: HOY() }]); S.cfg.fru167 = fru167().filter(x => x.pid !== pid); guardar(); cerrar(); render(); toast('Vuelve a contarse normal'); }
listo = (_l => function (c) {   // el productor está al lado: aquí no se muestra lo que conviene
  const r = _l.apply(this, arguments); if (esSec() || !c) return r; const g = [...document.querySelectorAll('#sheetIn .btn')].find(b => b.textContent.trim() === 'Siguiente productor'); g?.insertAdjacentHTML('afterend', `<button class="btn" onclick="adelanto170('${c.prodId}')">Darle un adelanto</button>`); return r;
})(listo);
armarInicio = (_a => function () {
  const r = _a.apply(this, arguments); if (esSec()) return r; try {
    const m = document.querySelector('#app main'), a = m?.querySelector('.oc169'); if (!a || m.querySelector('.fr170i')) return r; const h = HOY(), L = S.productores.filter(p => { const k = est170(p.id), c = cos129()[p.id]; return k && (k !== 'fin' || c && diasEntre(c.t, h) <= 7) && (k !== 'baja' || diasEntre(hay183(p.id).f, h) <= 7) && conviene170(p.id, k); }); if (!L.length) return r;
    a.insertAdjacentHTML('afterend', `<section class="cj93 oc169 fr170i"><div class="ca169"><span><b>Avisaron de su fruta</b><small>Toca para ver qué te conviene</small></span></div><div class="li169">${L.map(p => { const q = conviene170(p.id); return `<button type="button" onclick="hoja170('${p.id}')"><span><b>${esc(p.nombre.trim())}</b><small>${cap112(TX170[q.k])}</small></span><strong class="fl170">${q.P.n}</strong></button>`; }).join('')}</div></section>`);
  } catch (e) { console.error('v170', e); } return r;
})(armarInicio);

// ---------- El equipo lo sabe ----------
function sabe170(q) {
  if (esSec()) return null; const t = llano101(q), N = prods169(t), p = N.length === 1 ? N[0] : null; if (!(p && est170(p.id)) && /\b(discut\w+|debat\w+|entre ustedes)\b/.test(t)) return null;
  if (/\b(adelant\w+|abon\w+)\b/.test(t) && !/\b(me (pag|abon|adelant)\w*|vitafood|huerto|planta|cosecha|tata)\b/.test(t)) {
    if (!p) { const L = S.productores.map(p => ({ p, c: cuenta170(p.id) })).filter(x => x.c.m); if (N.length || /\b(le doy|pued\w+|conviene|deberia)\b/.test(t)) return null; const s = suma(L, x => x.c.m), T = L.length ? `Has dado ${clp(s)} en adelantos: ${y165(L.map(x => `${clp(x.c.m)} a ${cor153(x.p.nombre)}`))}. Se descuentan solos en el próximo pago.` : 'No hay adelantos pendientes de descontar.'; return { dir: 1, k154: 'elena', solo: 1, t: 'Adelantos', n: clp(s), L: L.map(x => [cor153(x.p.nombre), `${clp(x.c.m)}, le quedan ${clp(Math.max(0, x.c.queda))}`]), nota: '', T: [['elena', T]], voz: `NÚMERO QUE PIDE: ${T}` }; }
    const c = cuenta170(p.id), n = cor153(p.nombre), d = Math.floor(c.queda / 10) * 10, m = (t.replace(/[.,](?=\d{3})/g, '').match(/\b(\d+)\s*(mil|lucas?)?\b/) || []), pi = m[1] ? +m[1] * (m[2] ? 1000 : +m[1] < 1000 ? 1000 : 1) : 0, ef = Math.max(0, saldos().efectivo - suma(sobresListos(), x => x.monto)), f = dia170(prox170f());
    const ya = c.m ? ` Ya le diste ${clp(c.m)}.` : '', T = d < 10 ? `A ${n} no le debes nada ahora.${ya} Si le das plata, es adelanto de fruta que todavía no te entrega, así que dale poco y anótalo.` : !pi ? `Sí, puedes darle hasta ${clp(d)}, que es lo que ya le debes por su fruta.${ya} Lo que quede se lo pagas ${f}.` : pi <= d ? `Sí, dale los ${clp(pi)}. Le debes ${clp(d)}, así que le quedan ${clp(d - pi)} para ${f.replace(/^el /, 'el ')}.${ya}` : `Dale hasta ${clp(d)}, que es lo que le debes. Los otros ${clp(pi - d)} serían por fruta que todavía no te entrega.${ya}`;
    return { dir: 1, k154: 'elena', solo: 1, t: `Adelanto a ${p.nombre.trim()}`, n: d < 10 ? 'No le debes' : pi && pi <= d ? `Dale ${clp(pi)}` : `Hasta ${clp(d)}`, L: [['Le debes', clp(Math.max(0, d))], ['Tienes en efectivo', clp(ef)]], nota: 'Anótalo en Caja, Dar un adelanto.', T: [['elena', T]], voz: `NÚMERO QUE PIDE: ${T}` };
  }
  if (p && est170(p.id) && /\b(baj\w+|sub\w+|conviene|hacemos|hago|hacer|precio)\b/.test(t) && !/\b(pide|pidio|pidiendo|cajas?|kilos?|\d{4})\b/.test(t)) return conviene170(p.id); return null;
}
const con170 = _f => function (q) { try { const r = sabe170(q); if (r) return r; } catch (e) { console.error('v170', e); } return _f.apply(this, arguments); };
exacto148 = con170(exacto148); local101 = con170(local101); sabe165 = con170(sabe165);
// "A María se le está acabando, ¿le bajo el precio?": se anota y se contesta lo que conviene, en una sola respuesta
const dijo170 = t => /\b(si|suponiendo|cuando) (a |se |le |la |no )/.test(t) || !/\b(baj\w+|sub\w+|conviene|hacemos|hago|hacer|precio)\b/.test(t) ? '' : /\b(hasta la|para la) segunda flor|ya no (tiene|le queda)|se le (acabo|termino)\b/.test(t) ? 'fin' : /\bacab\w+|terminando\b/.test(t) ? 'acaba' : /\b(queda|tiene|sale|viene) (muy )?(poca|poco|menos)\b/.test(t) ? 'poca' : '';
situ166 = (_s => function (raw) {
  try { if (!esSec()) { const t = llano101(raw), N = prods169(t), k = N.length === 1 && dijo170(t); if (k && est170(N[0].id) !== k) { anota170(N[0].id, k, 0); guardar(); setTimeout(render, 0); } } if (sabe170(raw)) return null; } catch (e) { console.error('v170', e); } return _s.apply(this, arguments);
})(situ166);
hechos134 = (_h => function () {
  const r = _h.apply(this, arguments); if (esSec() || typeof r !== 'string') return r; try { const L = S.productores.map(p => ({ p, c: cuenta170(p.id) })).filter(x => x.c.m), Q = S.productores.map(p => est170(p.id) && conviene170(p.id)).filter(Boolean);
    return `${L.length ? `ADELANTOS YA PAGADOS, descontados de lo que les debes: ${L.map(x => `${cor153(x.p.nombre)} ${clp(x.c.m)}, le quedan ${clp(Math.max(0, x.c.queda))}`).join('; ')}.\n` : ''}${Q.length ? `LO QUE CONTARON DE SU FRUTA y la cuenta de qué conviene: ${Q.map(q => `${q.t}. ${q.P.n}. ${q.P.w} ${q.J} ${q.G}`).join(' | ')}\n` : ''}${r}`; } catch { return r; }
})(hechos134);
TEMA151.push([/adelant|abono|abona|plata|pago|pagar|deb/, /^ADELANTOS/], [/fruta|acab|flor|precio|baja|caja|kilos|conviene|productor/, /^LO QUE CONTARON/]);

document.head.insertAdjacentHTML('beforeend', `<style>
#sheet.rec108 .vale108{padding:9px 16px 10px}.vale108 .h b{font-size:23px;letter-spacing:.01em}.vale108 .h b i{font-style:normal;font-size:15px}.vale108 .mano{font-size:25px;text-align:left}.vale108 .l b.mano{font-size:29px;text-align:right}.vale108 .l{min-height:42px}.vale108 #v1{font-size:29px;margin-left:8px}.vale108 .l>span:first-child{flex:none;white-space:nowrap}.vale108 .nm{font-size:22px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vale108 .f b.mano{font-size:34px}.vale108 .l.t{border-bottom:2px solid #24428F}.vale108 .t span.mano{font-size:25px}.vale108 .t b.mano{font-size:36px}#sheet.con108 .foto108{height:104px}#sheet.rec108 .vale108 .pr input{font-size:28px;width:112px}
#ba170{display:grid;gap:8px;margin:0 0 9px}#ba170[hidden]{display:none}.p170{position:relative;display:grid;justify-items:center;align-content:center;gap:2px;min-height:62px;margin:0!important;padding:5px 4px;border:2px dashed color-mix(in srgb,var(--ac) 75%,transparent);border-radius:16px;background:var(--card);color:var(--tx);font:inherit;cursor:pointer}.p170 b{font-size:15px;font-weight:600;line-height:1.1}.p170 i,.f170 i{display:grid;place-items:center;width:30px;height:30px;border-radius:9px;background:center/cover;flex:none}.p170 svg,.f170 svg{width:25px;height:25px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.p170.ok,.f170.ok{border:2px solid var(--ok)}.p170.ok svg,.f170.ok svg{color:#fff;stroke-width:3.4;background:rgba(10,90,50,.72);border-radius:9px;width:100%;height:100%;padding:3px;box-sizing:border-box}
.pesa108 #ba170{display:none!important}
.cp170{position:fixed;inset:0;z-index:60;display:flex;align-items:flex-end;background:rgba(0,0,0,.6)}.cp170>div{width:100%;max-width:560px;max-height:92%;overflow:auto;margin:0 auto;box-sizing:border-box;padding:22px 16px calc(16px + env(safe-area-inset-bottom));border-radius:26px 26px 0 0;background:var(--bg);color:var(--tx)}.cp170 h4{margin:0 0 4px;font-size:25px;letter-spacing:-.02em}.cp170 p{margin:0 0 8px;color:var(--tx2)}
.li170{display:grid;gap:9px;margin:14px 0}.f170{display:flex;align-items:center;gap:14px;width:100%;box-sizing:border-box;min-height:66px;margin:0!important;padding:10px 14px;border:2px dashed color-mix(in srgb,var(--ac) 75%,transparent);border-radius:18px;background:var(--card);color:var(--tx);font:inherit;text-align:left;cursor:pointer}.f170 i{width:42px;height:42px;border-radius:12px}.f170 b{font-size:18px;font-weight:600}
#rec109 .ok.ya{display:block;padding:11px 16px;border-radius:18px}#rec109 .ok.ya b{display:block}#rec109 .ok.ya span{display:block;margin-top:2px;font-size:15px;color:var(--tx2)}
#fr170[hidden]{display:none}#fr170>div{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}#fr170 button{min-height:46px;padding:0 15px;border:0;border-radius:23px;background:color-mix(in srgb,var(--tx) 10%,transparent);color:var(--tx);font:inherit;font-size:16px;cursor:pointer}#fr170 button.on{background:var(--ac);color:#fff;font-weight:600}#fr170 label{margin-top:12px}
.do170{padding:0!important}.do170 summary{display:flex;align-items:center;justify-content:space-between;min-height:54px;padding:0 16px;font-size:17px;font-weight:600;list-style:none;cursor:pointer}.do170 summary::-webkit-details-marker{display:none}.do170 summary:after{content:"";width:9px;height:9px;border:solid var(--tx2);border-width:0 2px 2px 0;transform:rotate(45deg);margin:-5px 4px 0 0}.do170 details[open]>summary:after{transform:rotate(225deg);margin-top:5px}.do170 details[open]{padding:0 16px 16px}.do170 details[open]>summary{margin:0 -16px}
.ad170{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0 4px}.ad170 span{padding:13px 15px;border-radius:18px;background:var(--card2,var(--card))}.ad170 small,.qu170 small{display:block;font-size:15px;color:var(--tx2)}.ad170 b{display:block;margin-top:2px;font-size:25px;letter-spacing:-.02em}.gr170{font-size:34px!important;font-weight:700;text-align:center;min-height:70px!important}
.ch170{display:flex;gap:8px;margin:10px 0 12px}.ch170 button{flex:1;min-height:46px;padding:0 4px;border:0;border-radius:23px;background:color-mix(in srgb,var(--tx) 10%,transparent);color:var(--tx);font:inherit;font-size:16px;cursor:pointer}
.qu170{margin:14px 0;padding:16px;border-radius:20px;background:color-mix(in srgb,var(--ok) 17%,transparent)}.qu170 b{display:block;margin-top:2px;font-size:34px;line-height:1.1;letter-spacing:-.03em}.qu170 p{margin:5px 0 0;font-size:16px;color:var(--tx2)}.qu170 p:empty{display:none}.co170 b{margin:0;font-size:28px}
.ad170g{margin:10px 0;font-size:16px;line-height:1.35}.ya170{color:var(--ok)}.ad170b{margin-top:8px!important}
.eq170{display:flex;gap:12px;margin:14px 0}.eq170 i{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:50%;color:#fff;font-style:normal;font-weight:700}.eq170 p{margin:0;font-size:16px;line-height:1.38}.eq170 b{display:block;font-size:15px;color:var(--tx2)}
.fr170i .ca169{margin-bottom:10px}.li169 strong.fl170{font-size:15px;line-height:1.2;letter-spacing:0;text-align:right;max-width:46%}
</style>`);
render();
