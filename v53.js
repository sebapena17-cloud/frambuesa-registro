'use strict';
// v53: en cada gasto se anota PARA QUIÉN era (tu frambuesa, la Agrícola de tu tata u otro) y QUIÉN LO PAGÓ
// (caja de la frambuesa, tu plata, plata de BRASCO o la tarjeta de la empresa). Si uno pagó por otro, queda la deuda
// en "Cuentas pendientes", con sus abonos, para que no se pierda plata.

const MEDIO_YO = 'mi plata', MEDIO_TJ = 'tarjeta de la empresa', MEDIO_BR_OT = 'BRASCO por otro';
const deCaja = g => g.medio === 'efectivo' || g.medio === 'transferencia';
const paraDe = g => g.para || 'frambuesa';
const esPropio = g => paraDe(g) === 'frambuesa';
S.pagosCuenta ||= [];

// Ganancia e IVA: solo los gastos de la frambuesa. Caja: solo lo que salió de la caja de la frambuesa.
function conGastos(filtro, fn) { return function (...a) { const g = S.gastos; S.gastos = g.filter(filtro); try { return fn.apply(this, a); } finally { S.gastos = g; } }; }
resumen = conGastos(esPropio, resumen);
V.m_ganancia = conGastos(esPropio, V.m_ganancia);
saldos = conGastos(deCaja, saldos);
flujoSemanas = conGastos(deCaja, flujoSemanas);
const _mc53 = conGastos(g => deCaja(g) || g.medio === MEDIO_BR, movimientosCaja);
movimientosCaja = function () {
  const L = _mc53();
  S.gastos.filter(g => !deCaja(g) && g.medio !== MEDIO_BR).forEach(g => L.push({ f: g.fecha, t: g.cat + (g.nota ? ': ' + g.nota : '') + ' · ' + quienPago(g), b: 0, e: 0, ed: `editGasto('${g.id}')`, n: (g.fotos || []).length, ic: '' }));
  return L.sort((a, b) => a.f.localeCompare(b.f));
};

// ---------- Partes y deudas ----------
const nomParte = k => k === 'frambuesa' ? 'tu frambuesa' : k === 'agricola' ? 'la Agrícola de tu tata' : k === 'yo' ? 'ti' : k === 'brasco' ? 'BRASCO' : k.replace(/^otro:/, '');
const NomParte = k => { const n = nomParte(k); return k === 'yo' ? 'Tú' : n.charAt(0).toUpperCase() + n.slice(1); };
const parteDe = g => paraDe(g) === 'otro' ? 'otro:' + (g.paraNom || 'Otro').trim() : paraDe(g);
function quienPago(g) {
  return deCaja(g) ? 'pagado con la caja de la frambuesa' : g.medio === MEDIO_YO ? 'pagado con tu plata' : g.medio === MEDIO_TJ ? 'pagado con la tarjeta de ' + nomParte(parteDe(g))
    : g.medio === MEDIO_BR || g.medio === MEDIO_BR_OT ? 'pagado con plata de BRASCO' : 'pagado';
}
// Quién le debe a quién por un gasto (o null si nadie le debe a nadie)
function deudaDe(g) {
  const de = parteDe(g), m = num(g.monto); if (!m) return null;
  if (de === 'frambuesa') return g.medio === MEDIO_YO && g.devolver !== false ? { de, a: 'yo', m } : null; // BRASCO ya tiene su propia cuenta
  if (deCaja(g)) return { de, a: 'frambuesa', m };
  if (g.medio === MEDIO_YO) return g.devolver !== false ? { de, a: 'yo', m } : null;
  if (g.medio === MEDIO_BR_OT) return { de, a: 'brasco', m };
  return null;
}
function cuentas() {
  const C = {};
  const c = (de, a) => C[de + '>' + a] ||= { de, a, debe: 0, pagado: 0, L: [] };
  S.gastos.forEach(g => { const d = deudaDe(g); if (!d) return; const x = c(d.de, d.a); x.debe += d.m; x.L.push({ f: g.fecha, t: g.cat + (g.nota ? ': ' + g.nota : ''), m: d.m, ed: `cerrar();editGasto('${g.id}')`, foto: (g.fotos || []).length }); });
  S.pagosCuenta.forEach(p => { const x = c(p.de, p.a); x.pagado += num(p.monto); x.L.push({ f: p.fecha, t: p.nota || 'Abono', m: -num(p.monto), ed: `editPagoCuenta('${p.id}')`, foto: (p.fotos || []).length }); });
  return Object.values(C).map(x => (x.saldo = x.debe - x.pagado, x.L.sort((a, b) => b.f.localeCompare(a.f)), x)).sort((a, b) => b.saldo - a.saldo);
}
const txtCuenta = x => x.saldo > 0 ? `${NomParte(x.de)} le debe a ${nomParte(x.a)}` : x.saldo < 0 ? `${NomParte(x.a)} le debe a ${nomParte(x.de)} (pagó de más)` : `${NomParte(x.de)} y ${nomParte(x.a)}: al día`;
const pendientes = () => cuentas().filter(x => Math.abs(x.saldo) > 0.5);

function hojaCuentas() {
  const C = cuentas();
  hoja(`<h3>Cuentas pendientes</h3><p class="sub">Cuando una plata paga lo de otro: tu plata por la frambuesa, la caja de la frambuesa por la Agrícola de tu tata, BRASCO por la Agrícola. Toca un movimiento para ver su boleta.</p>
  ${C.length ? C.map((x, i) => `<div class="card cta53">
     <div class="cta53-h"><div><div class="t">${esc(txtCuenta(x))}</div><div class="d">${x.L.length} movimiento${x.L.length === 1 ? '' : 's'}</div></div><div class="big" style="color:${x.saldo > 0.5 ? 'var(--bad)' : x.saldo < -0.5 ? 'var(--ok)' : 'inherit'}">${clp(Math.abs(x.saldo))}</div></div>
     ${x.L.slice(0, 30).map(h => `<div class="item" onclick="${h.ed}"><div><div class="t">${esc(h.t)}</div><div class="d">${fec(h.f)}${h.foto ? ' · con foto' : ''}</div></div><div class="m">${h.m > 0 ? '+' : '−'}${clp(Math.abs(h.m))}</div></div>`).join('')}
     ${x.saldo > 0.5 ? `<button class="btn p" onclick="editPagoCuenta(null,'${x.de}','${x.a}')">${x.a === 'yo' ? 'Me devolvió plata' : 'Pagó o abonó'}</button>` : ''}
   </div>`).join('') : '<p class="empty">Nadie le debe a nadie. Cuando anotes un gasto pagado con otra plata o para otra empresa, aparece aquí.</p>'}
  <button class="btn" onclick="cerrar()">Cerrar</button>`);
}

// Abono o pago de una deuda. Si toca la caja de la frambuesa, también mueve la caja.
function editPagoCuenta(pid, de, a) {
  const p = pid ? S.pagosCuenta.find(x => x.id === pid) : null;
  if (p) { de = p.de; a = p.a; }
  const x = cuentas().find(c => c.de === de && c.a === a), toca = de === 'frambuesa' || a === 'frambuesa';
  F = p ? structuredClone(p) : { id: id(), fecha: HOY(), de, a, monto: x && x.saldo > 0 ? Math.round(x.saldo) : '', medio: 'efectivo', nota: '', fotos: [] };
  hoja(`<h3>${NomParte(de)} le pagó a ${nomParte(a)}</h3>
  <p class="sub">${x && x.saldo > 0 ? `Debe ${clp(x.saldo)}. Puede ser todo o un abono.` : ''}${toca ? (a === 'frambuesa' ? ' La plata entra a la caja de la frambuesa.' : ' La plata sale de la caja de la frambuesa.') : ' No toca la caja de la frambuesa.'}</p>
  ${inp('fecha', 'Fecha', { t: 'date' })}${inp('monto', 'Monto')}${toca ? seg('medio', a === 'frambuesa' ? 'Entró a' : 'Salió de', ['efectivo', 'transferencia']) : ''}${inp('nota', 'Detalle', { t: 'txt', ph: 'Opcional' })}
  ${pie('guardarPagoCuenta()', p ? `borrarPagoCuenta('${p.id}')` : '')}`);
}
function guardarPagoCuenta() {
  const m = num(F.monto); if (!m) return toast('Falta el monto');
  const toca = F.de === 'frambuesa' || F.a === 'frambuesa';
  F.nota = F.nota || (F.a === 'yo' ? 'Te devolvió' : 'Pagó o abonó');
  const o = structuredClone(F); upsert(S.pagosCuenta, o);
  S.movs = S.movs.filter(mv => mv.cuentaRef !== o.id);
  if (toca) S.movs.push({ id: id(), fecha: o.fecha, tipo: o.a === 'frambuesa' ? 'aporte' : 'retiro', medio: o.medio, monto: m, nota: `${NomParte(o.de)} → ${nomParte(o.a)}: ${o.nota}`, cuentaRef: o.id });
  guardar(); render(); try { sonar('ok'); } catch (e) {} toast('Pago anotado'); hojaCuentas();
}
function borrarPagoCuenta(pid) {
  if (!confirm('¿Borrar este pago?')) return;
  S.pagosCuenta = S.pagosCuenta.filter(x => x.id !== pid); S.movs = S.movs.filter(mv => mv.cuentaRef !== pid);
  guardar(); render(); hojaCuentas();
}
// Un movimiento de caja que viene de un pago de cuenta se edita desde la cuenta
const _em53 = editMov;
editMov = function (mid) { const m = mid && S.movs.find(x => x.id === mid); if (m && m.cuentaRef) return editPagoCuenta(m.cuentaRef); return _em53.apply(this, arguments); };

// ---------- Formulario del gasto ----------
function pintarPagoGasto() {
  const b = document.getElementById('pagoBox53'); if (!b || !F) return;
  const para = paraDe(F), propio = para === 'frambuesa';
  if (propio && F.medio === MEDIO_TJ) F.medio = 'efectivo';
  if (!propio && F.medio === MEDIO_BR) F.medio = MEDIO_BR_OT;
  if (propio && F.medio === MEDIO_BR_OT) F.medio = MEDIO_BR;
  const br = F.medio === MEDIO_BR || F.medio === MEDIO_BR_OT;
  const op = (k, t) => `<button type="button" class="${(k === 'br' ? br : F.medio === k) ? 'on' : ''}" onclick="F.medio='${k === 'br' ? (propio ? MEDIO_BR : MEDIO_BR_OT) : k}';pintarPagoGasto()">${t}</button>`;
  const quien = propio ? '' : nomParte(parteDe(F));
  let res = '';
  const d = deudaDe(F);
  if (F.medio === MEDIO_YO) res = `<label>¿Te lo tienen que devolver?</label><div class="seg"><button type="button" class="${F.devolver !== false ? 'on' : ''}" onclick="F.devolver=true;pintarPagoGasto()">Sí, me lo devuelven</button><button type="button" class="${F.devolver === false ? 'on' : ''}" onclick="F.devolver=false;pintarPagoGasto()">No, lo pongo yo</button></div>`;
  const txt = !num(F.monto) ? '' : d ? `Queda anotado: <b>${esc(NomParte(d.de))} le debe ${clp(d.m)} a ${esc(nomParte(d.a))}</b>.`
    : F.medio === MEDIO_TJ ? `Lo pagó ${esc(quien)} con su tarjeta: nadie le debe a nadie, queda guardada la boleta.`
    : F.medio === MEDIO_BR ? 'Queda como préstamo de BRASCO a la frambuesa, en la Cuenta con BRASCO.'
    : F.medio === MEDIO_YO && F.devolver === false ? (propio ? 'Queda como plata que pusiste tú, sin devolución.' : 'Lo pusiste tú y no te lo devuelven.')
    : propio ? 'Sale de la caja de la frambuesa.' : '';
  b.innerHTML = `<label>¿Quién lo pagó?</label><div class="seg seg53">
    ${op('efectivo', 'Caja frambuesa, efectivo')}${op('transferencia', 'Caja frambuesa, banco')}${op(MEDIO_YO, 'Mi plata')}${op('br', 'Plata de BRASCO')}${propio ? '' : op(MEDIO_TJ, 'Tarjeta de ' + (para === 'agricola' ? 'la Agrícola' : 'la empresa'))}</div>
    ${br && propio ? '<div id="brBox"></div>' : ''}${res}${txt ? `<p class="aviso53">${txt}</p>` : ''}`;
  if (br && propio) brCaja();
}
function pintarParaGasto() {
  const b = document.getElementById('paraBox53'); if (!b || !F) return;
  const op = (k, t) => `<button type="button" class="${paraDe(F) === k ? 'on' : ''}" onclick="F.para='${k}';pintarParaGasto();pintarPagoGasto()">${t}</button>`;
  b.innerHTML = `<label>¿Para quién era el gasto?</label><div class="seg seg53">${op('frambuesa', 'Mi frambuesa')}${op('agricola', 'Agrícola de mi tata')}${op('otro', 'Otro')}</div>
  ${paraDe(F) === 'otro' ? `<input id="f_paraNom" placeholder="Nombre (ej. Brasco, mi papá)" value="${esc(F.paraNom || '')}" oninput="F.paraNom=this.value;pintarPagoGasto()">` : ''}`;
}
const _eg53 = editGasto;
editGasto = function (gid) {
  _eg53.apply(this, arguments); if (!F) return;
  if (F.medio === MEDIO_BR_OT) {/* se pinta abajo */ }
  F.para ||= 'frambuesa';
  const lab = [...document.querySelectorAll('#sheetIn label')].find(l => l.textContent === 'Pagado con'); if (!lab) return;
  const seg = lab.nextElementSibling;
  document.getElementById('brBox')?.remove(); seg.remove();
  lab.insertAdjacentHTML('beforebegin', '<div id="paraBox53"></div><div id="pagoBox53"></div>'); lab.remove();
  pintarParaGasto(); pintarPagoGasto();
  document.getElementById('f_monto')?.addEventListener('input', () => setTimeout(pintarPagoGasto, 0));
};
// Al guardar: el gasto pagado con BRASCO para otro NO es préstamo a la frambuesa
const _up53 = upsert;
upsert = function (lista, obj) {
  if (lista === S.gastos && obj) {
    if (paraDe(obj) !== 'frambuesa' && obj.medio === MEDIO_BR) obj.medio = MEDIO_BR_OT;
    if (paraDe(obj) === 'otro' && !(obj.paraNom || '').trim()) obj.paraNom = 'Otro';
    if (obj.medio !== MEDIO_YO) delete obj.devolver;
  }
  return _up53.apply(this, arguments);
};

// Caja: botón a Cuentas pendientes
const _caja53 = V.caja;
V.caja = (...a) => {
  const P = pendientes(), h = _caja53(...a);
  const btn = `<button class="btn${P.length ? ' p' : ''}" onclick="hojaCuentas()">Cuentas pendientes${P.length ? ': ' + P.map(x => (x.saldo > 0 ? NomParte(x.de) + ' debe ' : NomParte(x.a) + ' debe ') + clp(Math.abs(x.saldo))).slice(0, 2).join(' · ') : ''}</button>`;
  return h.includes('onclick="hojaBrasco()"') ? h.replace('<button class="btn" onclick="hojaBrasco()">', btn + '<button class="btn" onclick="hojaBrasco()">') : h.replace('</main>', btn + '</main>');
};

// Boleta de un gasto: para quién y quién pagó
if (!document.getElementById('css53')) document.head.insertAdjacentHTML('beforeend', `<style id="css53">
.seg53{flex-wrap:wrap}.seg53 button{flex:1 1 45%}
.aviso53{margin:8px 0 0;padding:10px 12px;border-radius:12px;background:var(--card2,#f1f1f4);font-size:14px;line-height:1.35}
.cta53{padding:14px}.cta53-h{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px}.cta53 .big{font-size:22px;font-weight:700}
.cta53 .btn{margin-top:10px}
#f_paraNom{margin-top:8px}
</style>`);
