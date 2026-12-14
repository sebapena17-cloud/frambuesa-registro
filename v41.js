'use strict';
// v41: "Dejar cajas" también anota el viaje (km y petróleo) si fuiste solo a eso.
const _dc41 = dejarCajas;
dejarCajas = function (pid) {
  _dc41(pid);
  F.viaje = 'solo'; F.km = '';
  const nota = $('#f_nota'), lab = nota && nota.previousElementSibling;
  const box = document.createElement('div'); box.id = 'dcViaje';
  (lab || nota || $('#fotosBox')).insertAdjacentElement('beforebegin', box);
  const q = $('#dcQ'); if (q) q.addEventListener('blur', () => { const p = S.productores.find(x => normP(x.nombre) === normP(q.value)); if (p && !num(F.km)) calcKmDejar(p); });
  pintarDcViaje();
};
function pintarDcViaje() {
  const b = $('#dcViaje'); if (!b) return;
  const solo = F.viaje === 'solo', km = num(F.km);
  b.innerHTML = `<label>¿Fuiste solo a dejar las cajas?</label>
   <div class="seg"><button type="button" class="${solo ? 'on' : ''}" onclick="F.viaje='solo';pintarDcViaje()">Sí, fui solo a eso</button><button type="button" class="${solo ? '' : 'on'}" onclick="F.viaje='paso';pintarDcViaje()">Pasé de camino</button></div>
   ${solo ? `<label>Km ida y vuelta <small id="dcKmFuente"></small></label><input id="dcKm" inputmode="decimal" value="${km || ''}" placeholder="Elige el productor y se calcula" oninput="F.km=this.value;pintarDcCosto()"><div class="calc" id="dcCosto"></div>` : '<p class="sub">No se anota petróleo: el viaje ya se cuenta en la otra salida.</p>'}`;
  pintarDcCosto();
}
function pintarDcCosto() { const c = $('#dcCosto'); if (c) c.innerHTML = num(F.km) ? `Petróleo y desgaste del viaje: <b>${clp(flete(num(F.km)))}</b>` : ''; }
async function calcKmDejar(p) {
  if (!p || !F || F.viaje !== 'solo') return;
  let km = null, fuente = '';
  const fijo = typeof kmFijo === 'function' ? kmFijo('casa', 'p:' + p.id) : null;
  if (num(fijo)) { km = num(fijo) * 2; fuente = 'los km que fijaste'; }
  else if (num(p.km)) { km = num(p.km); fuente = 'de su ficha'; }
  else if (S.cfg.casa && p.ubic) { const r = await rutaKm([S.cfg.casa, p.ubic, S.cfg.casa]); km = r.km; fuente = r.calles ? 'por calles' : 'aproximado'; }
  if (km == null) { const f = $('#dcKmFuente'); if (f) f.textContent = 'escríbelos: falta su ubicación'; return; }
  F.km = Math.round(km * 10) / 10;
  const i = $('#dcKm'); if (i) i.value = F.km; const f = $('#dcKmFuente'); if (f) f.textContent = fuente;
  pintarDcCosto();
}
const _dct41 = dcTomar;
dcTomar = function (pid) { _dct41(pid); calcKmDejar(S.productores.find(x => x.id === pid)); };
const _gd41 = guardarDejar;
guardarDejar = function () {
  const km = F.viaje === 'solo' ? num(F.km) : 0, fecha = F.fecha, nom = String(F.nombreP || '').trim();
  const nCajas = S.cajas.length;
  _gd41();
  if (S.cajas.length > nCajas && km > 0) {
    S.viajes.push({ id: id(), fecha, km, fleteMonto: flete(km), nota: `Dejar cajas a ${titulo(nom)}` });
    guardar(); render();
  }
};
