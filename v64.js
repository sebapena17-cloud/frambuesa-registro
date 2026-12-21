'use strict';
// v64: ver los cuadres anteriores (contar efectivo y cuadrar banco): cuántos billetes había de cada uno, solo para mirar.
function hojaCuadres(caja) {
  const L = S.cfg.cuadres.map((c, i) => ({ ...c, i })).filter(c => !caja || c.caja === caja);
  hoja(`<h3>Cuadres anteriores</h3><p class="sub">Cada vez que contaste el efectivo o cuadraste el banco. Toca uno para ver el detalle.</p>
  <div class="chips">${[['', 'Todos'], ['efectivo', 'Efectivo'], ['banco', 'Banco']].map(([k, t]) => `<button class="${(caja || '') === k ? 'on' : ''}" onclick="hojaCuadres('${k}')">${t}</button>`).join('')}</div>
  ${L.length ? L.map(c => { const d = c.real - c.app; return `<div class="item" onclick="verCuadre(${c.i})"><div><div class="t">${c.caja === 'banco' ? 'Banco' : 'Efectivo'}: ${clp(c.real)}</div>
    <div class="d">${fec(c.fecha)} · ${Math.abs(d) < 1 ? 'cuadró' : (d > 0 ? 'sobraban ' : 'faltaban ') + clp(Math.abs(d)) + (c.ajustado ? ', ajustado' : '')}${(c.fotos || []).length ? ' · con foto' : ''}</div></div></div>`; }).join('')
    : '<p class="empty">Todavía no hay cuadres. Usa "Contar efectivo" o "Cuadrar banco" en Caja.</p>'}
  <button class="btn" onclick="cerrar()">Cerrar</button>`);
}
function verCuadre(i) {
  const c = S.cfg.cuadres[i]; if (!c) return;
  const d = c.real - c.app, b = c.bill || {};
  const fila = (t, v, x) => `<div class="fila55"><span>${t}</span><b${x ? ` style="color:${x}"` : ''}>${v}</b></div>`;
  const filas = c.caja === 'efectivo' ? BILLETES.filter(v => num(b[v])).map(v => fila(`${num(b[v])} de ${clp(v)}`, clp(num(b[v]) * v))).join('') + (num(b.monedas) ? fila('Monedas', clp(num(b.monedas))) : '') : '';
  hoja(`<h3>${c.caja === 'banco' ? 'Cuadre del banco' : 'Conteo del efectivo'}</h3><p class="sub">${fec(c.fecha)}</p>
  <div class="card rec55">
   ${c.caja === 'efectivo' ? (filas || '<p class="sub">No quedó el detalle de billetes.</p>') + '<hr>' : ''}
   ${fila(c.caja === 'banco' ? 'Saldo en el banco' : 'Contaste', clp(c.real))}
   ${fila('Según la app', clp(c.app))}
   ${fila('Diferencia', Math.abs(d) < 1 ? 'Cuadró' : (d > 0 ? 'Sobraban ' : 'Faltaban ') + clp(Math.abs(d)), Math.abs(d) < 1 ? 'var(--ok)' : 'var(--bad)')}
   ${c.motivo ? fila('Motivo', esc(c.motivo)) : ''}${Math.abs(d) >= 1 ? fila('¿Se ajustó la caja?', c.ajustado ? 'Sí' : 'No') : ''}
  </div>
  ${(c.fotos || []).length ? `<div class="tira">${c.fotos.map(f => `<div class="ft" onclick="verFoto('${f.id}',true)"><img data-f="${f.id}" alt=""><span>${esc(f.tipo || '')}</span></div>`).join('')}</div>` : ''}
  <button class="btn" onclick="hojaCuadres()">Volver</button><button class="btn" onclick="cerrar()">Cerrar</button>`);
  document.querySelectorAll('#sheetIn img[data-f]').forEach(im => fotoLeer(im.dataset.f).then(v => { if (v) im.src = v; }));
}
// Botón en Caja y dentro de "Contar efectivo" / "Cuadrar banco"
const _caja64 = V.caja;
V.caja = (...a) => _caja64(...a).replace('<div class="chips">', '<button class="btn" onclick="hojaCuadres()">Cuadres anteriores</button><div class="chips">');
const _cq64 = cuadrar;
cuadrar = function (caja) {
  _cq64.apply(this, arguments);
  if (S.cfg.cuadres.some(c => c.caja === caja)) document.querySelector('#sheetIn h3')?.insertAdjacentHTML('afterend', `<button class="btn s" onclick="hojaCuadres('${caja}')">Ver cuadres anteriores</button>`);
};
contarEfectivo = () => cuadrar('efectivo');
