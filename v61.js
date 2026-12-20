'use strict';
// v61: Mi sueldo. Plata que Sebastián saca del negocio para él, o que pone de su bolsillo.
// Se guarda como movimiento de caja marcado "personal": baja o sube el banco o el efectivo,
// no cuenta como gasto del negocio ni como capital.

const esPers = m => m && m.personal;
const yoNombre = () => (S.cfg.nombre || 'Sebastián').split(' ')[0];
function sueldoResumen() {
  const M = S.movs.filter(esPers), saco = suma(M.filter(m => m.tipo === 'retiro'), m => num(m.monto)), puso = suma(M.filter(m => m.tipo === 'aporte'), m => num(m.monto));
  const gan = Math.round(resumen(enTemporada).gan);
  return { M, saco, puso, neto: saco - puso, gan, libre: Math.max(0, gan - (saco - puso)) };
}
function hojaSueldo() {
  const R = sueldoResumen(), s = saldos(), M = R.M.slice().sort((a, b) => b.fecha.localeCompare(a.fecha));
  hoja(`<h3>Mi sueldo</h3><p class="sub">La plata que sacas del negocio para ti, ${esc(yoNombre())}, y la que pones de tu bolsillo.</p>
  <div class="card" style="text-align:center"><span class="sub">Puedes sacar sin tocar la plata del negocio</span><br><b style="font-size:34px;color:${R.libre > 0 ? 'var(--ok)' : 'var(--warn)'}">${clp(R.libre)}</b>
  <div class="sub">Es la ganancia de la temporada menos lo que ya sacaste.</div></div>
  <div class="card"><table class="res">
  <tr><td>Ganancia de la temporada</td><td style="text-align:right">${clp(R.gan)}</td></tr>
  <tr><td>Sacaste para ti</td><td style="text-align:right">−${clp(R.saco)}</td></tr>
  ${R.puso ? `<tr><td>Pusiste de tu bolsillo</td><td style="text-align:right">+${clp(R.puso)}</td></tr>` : ''}
  <tr><td><b>Te queda por sacar</b></td><td style="text-align:right"><b>${clp(R.gan - R.neto)}</b></td></tr></table>
  ${R.gan - R.neto < 0 ? `<div class="aviso bad" style="margin-top:8px">Has sacado ${clp(R.neto - R.gan)} más de lo que ganaste: estás usando plata del negocio o del capital.</div>` : ''}
  <p class="sub" style="margin:8px 0 0">En la caja hay ${clp(s.banco)} en el banco y ${clp(s.efectivo)} en efectivo.</p></div>
  <div class="row"><div><button class="btn p" onclick="editSueldo(null,'retiro')">Sacar para mí</button></div><div><button class="btn" onclick="editSueldo(null,'aporte')">Poner de mi plata</button></div></div>
  ${M.length ? `<label>Movimientos</label>${M.map(m => `<div class="item" onclick="editSueldo('${m.id}')"><div><div class="t">${m.tipo === 'retiro' ? 'Sacaste' : 'Pusiste'}</div><div class="d">${fec(m.fecha)} · ${m.medio === 'transferencia' ? 'banco' : 'efectivo'}${m.nota ? ' · ' + esc(m.nota) : ''}</div></div><div class="m" style="color:${m.tipo === 'retiro' ? 'var(--bad)' : 'var(--ok)'}">${m.tipo === 'retiro' ? '−' : '+'}${clp(num(m.monto))}</div></div>`).join('')}` : '<p class="sub">Todavía no has sacado plata para ti.</p>'}
  <button class="btn" onclick="cerrar()">Cerrar</button>`);
}
function editSueldo(mid, tipo) {
  const m = mid ? S.movs.find(x => x.id === mid) : null;
  F = m ? structuredClone(m) : { id: id(), fecha: HOY(), tipo: tipo || 'retiro', personal: true, monto: '', medio: 'efectivo', nota: '', fotos: [] };
  pintarSueldo(!!m);
}
function pintarSueldo(existe) {
  const sa = F.tipo === 'retiro', R = sueldoResumen();
  hoja(`<h3>${sa ? 'Sacar plata para mí' : 'Poner plata de mi bolsillo'}</h3>
  <p class="sub">${sa ? `Baja la caja del negocio. Ahora puedes sacar hasta ${clp(R.libre)} sin tocar la plata del negocio.` : 'Sube la caja del negocio. Se descuenta de lo que has sacado.'}</p>
  ${inp('monto', 'Monto')}${inp('fecha', 'Fecha', { t: 'date' })}
  <label>${sa ? 'De dónde la sacas' : 'Dónde la pones'}</label><div class="seg"><button type="button" class="${F.medio !== 'transferencia' ? 'on' : ''}" onclick="F.medio='efectivo';pintarSueldo(${existe})">Efectivo</button><button type="button" class="${F.medio === 'transferencia' ? 'on' : ''}" onclick="F.medio='transferencia';pintarSueldo(${existe})">Banco</button></div>
  ${inp('nota', 'Para qué', { t: 'txt', ph: 'Opcional' })}
  <div id="fotosBox" data-t="mov"></div>
  ${pie('guardarSueldo()', existe ? `quitar(S.movs,'${F.id}','este movimiento');hojaSueldo()` : '')}
  <button class="btn" onclick="hojaSueldo()">Volver</button>`);
  repintarFotos();
}
function guardarSueldo() {
  const v = num(F.monto); if (v <= 0) return toast('Escribe el monto');
  if (F.tipo === 'retiro') {
    const s = saldos(), previo = S.movs.find(x => x.id === F.id), devuelve = previo && previo.medio === F.medio ? num(previo.monto) : 0;
    const caja = (F.medio === 'transferencia' ? s.banco : s.efectivo) + devuelve;
    if (v > caja + 1 && !confirm(`La app dice que hay ${clp(caja)} en ${F.medio === 'transferencia' ? 'el banco' : 'efectivo'} y vas a sacar ${clp(v)}. ¿Seguir igual?`)) return;
    const libre = sueldoResumen().libre + (previo ? num(previo.monto) : 0);
    if (v > libre + 1 && !confirm(`Vas a sacar ${clp(v - libre)} más de lo que has ganado. Esa plata es del negocio o del capital. ¿Seguir igual?`)) return;
  }
  F.monto = v; F.personal = true; if (!F.nota) F.nota = F.tipo === 'retiro' ? 'Para ' + yoNombre() : 'De ' + yoNombre();
  upsert(S.movs, F); anotar(F.tipo === 'retiro' ? 'Sacó para él' : 'Puso de su plata', clp(v)); guardar();
  toast(F.tipo === 'retiro' ? `Sacaste ${clp(v)}` : `Pusiste ${clp(v)}`); hojaSueldo();
}

// Acceso: en Caja y en Más
const _caja61 = V.caja;
V.caja = () => {
  const R = sueldoResumen();
  return _caja61().replace('<main>', `<main><div class="item" onclick="hojaSueldo()"><div><div class="t">Mi sueldo</div><div class="d">Sacado para ti ${clp(R.saco)} · puedes sacar ${clp(R.libre)}</div></div><div class="m">›</div></div>`);
};
const _mas61 = V.mas;
V.mas = a => a ? _mas61(a) : _mas61(a).replace('<main>', `<main><div class="item" onclick="hojaSueldo()"><div><div class="t">Mi sueldo</div><div class="d">Sacar plata para ti o poner de tu bolsillo</div></div></div>`);

// En Plata e IVA, separar tu sueldo de los retiros del negocio
const _pl61 = V.m_plata;
V.m_plata = () => {
  const [f] = periodoF(sub.pl || 'mes'), M = S.movs.filter(m => esPers(m) && f(m));
  const sa = suma(M.filter(m => m.tipo === 'retiro'), m => num(m.monto)), pu = suma(M.filter(m => m.tipo === 'aporte'), m => num(m.monto));
  const h = _pl61();
  return sa || pu ? h.replace('<div class="card"><b>Pendiente</b>', `<div class="card"><b>Tu sueldo en este período</b><table class="res"><tr><td>Sacaste para ti</td><td style="text-align:right">${clp(sa)}</td></tr>${pu ? `<tr><td>Pusiste de tu bolsillo</td><td style="text-align:right">${clp(pu)}</td></tr>` : ''}</table><p class="sub" style="margin:8px 0 0">Ya está dentro de "Retiros" y "Capital y aportes" de arriba.</p></div><div class="card"><b>Pendiente</b>`) : h;
};
