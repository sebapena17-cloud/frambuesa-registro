'use strict';
// v33: capital de inversión aparte: quién pone plata (tú, tu abuelo, otros), si es inversión o préstamo, y lo devuelto.

const esCap = m => m && m.capital;
function capitalResumen() {
  const P = {};
  S.movs.filter(esCap).forEach(m => {
    const q = m.quien || 'Yo', p = P[q] ||= { quien: q, puso: 0, devuelto: 0, prest: 0, prestamo: false };
    if (m.tipo === 'aporte') { p.puso += num(m.monto); if (m.clase === 'prestamo') { p.prestamo = true; p.prest += num(m.monto); } } else p.devuelto += num(m.monto);
  });
  const L = Object.values(P).sort((a, b) => b.puso - a.puso);
  return { L, puso: suma(L, p => p.puso), devuelto: suma(L, p => p.devuelto), porDevolver: suma(L.filter(p => p.prestamo), p => Math.max(0, p.prest - p.devuelto)) };   // solo se devuelve lo prestado, no lo que puso como inversión
}
function hojaCapital() {
  const R = capitalResumen(), M = S.movs.filter(esCap).sort((a, b) => b.fecha.localeCompare(a.fecha));
  hoja(`<h3>Capital de inversión</h3><p class="sub">La plata que se pone para partir y para pagar a los productores mientras la planta te paga a 30 días. Va aparte de las ventas.</p>
  <div class="card" style="text-align:center"><span class="sub">Capital puesto</span><br><b style="font-size:32px">${clp(R.puso - R.devuelto)}</b>
   <div class="sub">Entró ${clp(R.puso)}${R.devuelto ? ' · devuelto ' + clp(R.devuelto) : ''}${R.porDevolver ? ' · <b>falta devolver ' + clp(R.porDevolver) + '</b>' : ''}</div></div>
  ${R.L.length ? `<label>Quién ha puesto plata</label>${R.L.map(p => `<div class="item"><div><div class="t">${esc(p.quien)}</div><div class="d">${p.prestamo ? p.puso - p.prest > .5 ? `Préstamo de ${clp(p.prest)} e inversión de ${clp(p.puso - p.prest)}` : 'Préstamo' : 'Inversión'} · puso ${clp(p.puso)}${p.devuelto ? ' · devuelto ' + clp(p.devuelto) : ''}</div></div><div class="m">${clp(p.puso - p.devuelto)}</div></div>`).join('')}` : `<div class="aviso">Todavía no anotas capital. Empieza con la plata con que partes.</div>`}
  <div class="row"><div><button class="btn p" onclick="editCapital(null,'aporte')">Agregar capital</button></div><div><button class="btn" onclick="editCapital(null,'retiro')">Devolver plata</button></div></div>
  ${M.length ? `<label>Movimientos</label>${M.map(m => `<div class="item" onclick="editCapital('${m.id}')"><div><div class="t">${m.tipo === 'aporte' ? 'Entró de ' : 'Devuelto a '}${esc(m.quien || 'Yo')}</div><div class="d">${fec(m.fecha)} · ${m.medio === 'transferencia' ? 'banco' : 'efectivo'}${m.nota ? ' · ' + esc(m.nota) : ''}${(m.fotos || []).length ? ' · foto' : ''}</div></div><div class="m" style="color:var(--${m.tipo === 'aporte' ? 'ok' : 'bad'})">${m.tipo === 'aporte' ? '+' : '−'}${clp(m.monto)}</div></div>`).join('')}` : ''}
  <button class="btn" onclick="cerrar()">Cerrar</button>`);
}
function editCapital(mid, tipo) {
  const m = mid ? S.movs.find(x => x.id === mid) : null;
  F = m ? structuredClone(m) : { id: id(), fecha: HOY(), tipo: tipo || 'aporte', capital: true, quien: '', clase: 'inversion', monto: '', medio: 'efectivo', nota: '', fotos: [] };
  pintarCapital(!!m);
}
function pintarCapital(existe) {
  const nombres = [...new Set(['Yo', ...S.movs.filter(esCap).map(m => m.quien).filter(Boolean)])];
  const ap = F.tipo === 'aporte';
  hoja(`<h3>${ap ? 'Agregar capital' : 'Devolver plata'}</h3>
  <p class="sub">${ap ? 'Plata que entra para invertir: tuya, de tu abuelo o de otra persona.' : 'Plata del capital que le devuelves a quien la puso.'}</p>
  <label>${ap ? '¿Quién la pone?' : '¿A quién se la devuelves?'}</label>
  <input id="f_quien" value="${esc(F.quien)}" placeholder="Ej: Mi abuelo" autocomplete="off" oninput="F.quien=this.value">
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${nombres.map(n => `<button type="button" class="btn s" style="width:auto;padding:0 12px" onclick="F.quien='${esc(n)}';$('#f_quien').value=F.quien">${esc(n)}</button>`).join('')}</div>
  ${inp('monto', 'Monto')}${inp('fecha', 'Fecha', { t: 'date' })}
  <label>Cuenta</label><div class="seg"><button type="button" class="${F.medio !== 'transferencia' ? 'on' : ''}" onclick="F.medio='efectivo';pintarCapital(${existe})">Efectivo</button><button type="button" class="${F.medio === 'transferencia' ? 'on' : ''}" onclick="F.medio='transferencia';pintarCapital(${existe})">Banco</button></div>
  ${ap ? `<label>¿Hay que devolverla?</label><div class="seg"><button type="button" class="${F.clase !== 'prestamo' ? 'on' : ''}" onclick="F.clase='inversion';pintarCapital(${existe})">No, es inversión</button><button type="button" class="${F.clase === 'prestamo' ? 'on' : ''}" onclick="F.clase='prestamo';pintarCapital(${existe})">Sí, es préstamo</button></div>` : ''}
  ${inp('nota', 'Detalle', { t: 'txt', ph: 'Opcional' })}
  <div id="fotosBox" data-t="mov"></div>
  ${pie('guardarCapital()', existe ? `quitar(S.movs,'${F.id}','este movimiento');hojaCapital()` : '')}`);
  repintarFotos();
}
function guardarCapital() {
  F.quien = String(F.quien || '').trim().replace(/\s+/g, ' ') || 'Yo';
  if (!num(F.monto)) return toast('Escribe el monto');
  if (F.tipo === 'retiro') { const p = capitalResumen().L.find(x => x.quien === F.quien), m = S.movs.find(x => x.id === F.id); if (p && num(F.monto) > p.puso - p.devuelto + (m ? num(m.monto) : 0) && !confirm(`${F.quien} ha puesto ${clp(p.puso - p.devuelto)}. ¿Devolver más que eso?`)) return; }
  if (F.medio === 'efectivo' && F.tipo === 'retiro' && num(F.monto) > saldos().efectivo + (S.movs.some(x => x.id === F.id) ? num(F.monto) : 0) && !confirm('No te alcanza el efectivo según la app. ¿Anotarlo igual?')) return;
  const o = { ...F, capital: true, monto: Math.abs(num(F.monto)), motivo: '', nota: F.nota };
  o.nota = (o.quien === 'Yo' ? (o.tipo === 'aporte' ? 'Capital propio' : 'Retiro de capital propio') : (o.tipo === 'aporte' ? 'Capital de ' : 'Devolución a ') + o.quien) + (F.nota ? ' · ' + F.nota : '');
  o.detalle = F.nota; upsert(S.movs, o); anotar(o.tipo === 'aporte' ? 'Capital' : 'Devolución de capital', o.quien + ' ' + clp(o.monto)); guardar(); render(); hojaCapital(); toast('Guardado');
}
// Al editar desde Caja un movimiento de capital, abrir su ficha
const _em33 = editMov;
editMov = function (mid, tipo) { const m = mid && S.movs.find(x => x.id === mid); if (esCap(m)) { F = structuredClone(m); F.nota = m.detalle || ''; return pintarCapital(true); } return _em33(mid, tipo); };
const _ec33 = editCapital;
editCapital = function (mid, tipo) { const m = mid && S.movs.find(x => x.id === mid); if (m) { F = structuredClone(m); F.nota = m.detalle || ''; return pintarCapital(true); } return _ec33(mid, tipo); };

// Accesos: Caja y Más
const _caja33 = V.caja;
V.caja = () => _caja33().replace(`<button class="btn" onclick="ir('mas/finanzas')">`, () => { const R = capitalResumen(); return `<button class="btn" onclick="hojaCapital()">Capital de inversión: ${clp(R.puso - R.devuelto)}${R.porDevolver ? ' · falta devolver ' + clp(R.porDevolver) : ''}</button><button class="btn" onclick="ir('mas/finanzas')">`; });
const _vmas33 = V.mas;
V.mas = a => a ? _vmas33(a) : _vmas33(a).replace('<main>', () => `<main><div class="item" onclick="hojaCapital()"><div><div class="t">Capital de inversión</div><div class="d">La plata que pones tú, tu abuelo u otros</div></div><div class="m">›</div></div>`);

render();
