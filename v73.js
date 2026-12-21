'use strict';
// v73: revisar sobres "listos" que en realidad ya no corresponden: el productor ya está pagado (el pago ya se
// anotó y sus billetes ya se descontaron) o hay dos sobres para la misma persona. Esos sobres dejaban
// billetes apartados dos veces y la app decía que no alcanzaba.
function sobresRaros() {
  const deuda = {}; finanzas().pagar.forEach(x => deuda[x.pid] = (deuda[x.pid] || 0) + x.monto);
  const vistos = {}, R = [];
  sobresListos().slice().sort((a, b) => (a.ts || '').localeCompare(b.ts || '')).forEach(s => {
    if (!(deuda[s.pid] > 1)) R.push({ s, por: 'pagado' });
    else if (vistos[s.pid]) R.push({ s, por: 'repetido' });
    vistos[s.pid] = 1;
  });
  return R;
}
function marcarEntregadoSinPago(sid) {
  const s = S.cfg.sobres.find(x => x.id === sid); if (!s) return;
  if (!confirm(`¿Marcar como entregado el sobre de ${s.nombre} (${clp(s.monto)})? El pago ya estaba anotado, así que no se anota de nuevo.`)) return;
  s.estado = 'entregado'; s.entregado = HOY(); s.motivo = 'El pago ya estaba anotado';
  anotar('Sobre entregado', `${s.nombre}: ${clp(s.monto)} (pago ya anotado)`); guardar(); hojaSobres();
}
function bloqueRaros() {
  const R = sobresRaros(); if (!R.length) return '';
  return `<div class="aviso bad"><b>Revisa estos sobres.</b> Tienen billetes apartados que no corresponden, por eso la app cree que te faltan billetes.</div>
  ${R.map(({ s, por }) => `<div class="card sob67"><div class="t"><b>${esc(s.nombre)}</b> · ${clp(s.monto)}</div>
   <div class="sub">${por === 'pagado' ? 'Esta persona ya no tiene deuda: el pago ya está anotado.' : 'Ya hay otro sobre listo para esta persona.'}</div>
   <div class="row">${por === 'pagado' ? `<div><button class="btn p" onclick="marcarEntregadoSinPago('${s.id}')">Ya se lo entregué</button></div>` : ''}<div><button class="btn" onclick="deshacerSobre('${s.id}')">Desarmar</button></div></div></div>`).join('')}`;
}
const _hs73 = hojaSobres;
hojaSobres = function () {
  _hs73.apply(this, arguments);
  const b = bloqueRaros(); if (b) document.querySelector('#sheetIn h3')?.insertAdjacentHTML('afterend', b);
};
const _hdp73 = hojaDiaPago;
hojaDiaPago = function () {
  _hdp73.apply(this, arguments);
  const n = sobresRaros().length;
  if (n) document.querySelector('#sheetIn h3')?.insertAdjacentHTML('afterend', `<div class="aviso bad">${n} sobre${n > 1 ? 's' : ''} con billetes apartados de más. <button class="btn s" onclick="hojaSobres()">Revisar sobres</button></div>`);
};
// Armar: si ya hay sobre listo para esa persona, mostrarlo en vez de armar otro
const _as73 = armarSobre;
armarSobre = function (pid) { const s = sobreDe(pid); if (s) return verSobre(s.id); return _as73.apply(this, arguments); };
// En el aviso de "faltan", botón para revisar
const _as73b = armarSobre;
armarSobre = function (pid) {
  _as73b.apply(this, arguments);
  const av = document.querySelector('#sheetIn .aviso.bad'); if (av && sobresListos().length) av.insertAdjacentHTML('beforeend', '<button class="btn s" style="margin-top:8px" onclick="hojaSobres()">Ver sobres listos</button>');
};
