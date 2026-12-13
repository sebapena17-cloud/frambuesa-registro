'use strict';
// v27: combustible claro: ruta tramo por tramo, litros y costo; el flete es solo combustible.

if (!S.cfg.soloComb) { S.cfg.desgaste = 0; S.cfg.soloComb = true; guardar(); }

// Ruta con tramos
rutaKm = async function (P) {
  try {
    const x = await (await fetch(`https://router.project-osrm.org/route/v1/driving/${P.map(p => p[1] + ',' + p[0]).join(';')}?overview=false`)).json();
    return { km: Math.round(x.routes[0].distance / 100) / 10, calles: true, tramos: x.routes[0].legs.map(l => Math.round(l.distance / 100) / 10) };
  } catch (e) {
    const t = P.slice(1).map((p, i) => Math.round(distKm({ la: P[i][0], lo: P[i][1] }, { la: p[0], lo: p[1] }) * 1.3 * 10) / 10);
    return { km: Math.round(t.reduce((a, b) => a + b, 0) * 10) / 10, calles: false, tramos: t };
  }
};
const kmTxt = n => String(Math.round(num(n) * 10) / 10).replace('.', ',') + ' km';
const combDe = km => { const v = vehAct(), l = num(km) / (num(v.rend) || 1); return { l, $: Math.round(l * precioDe(v)), v }; };

kmAuto = async function () {
  if (!F || !F._carga) return;
  const k = cargas().find(x => x.id === F.id), box = $('#kmAuto'); if (!k || !box) return;
  const { P, N, falta } = puntosCarga(k, F.compId);
  if (P.length < 3) { box.innerHTML = `Para calcular los km solos falta marcar: <b>${falta.map(esc).join(', ') || 'más paradas'}</b>.${falta.includes('tu casa') ? ' Tu casa se guarda en Calcular con mapa, con Guardar mi casa.' : ''}`; return; }
  box.innerHTML = 'Calculando la ruta…';
  const r = await rutaKm(P);
  if (!$('#kmAuto') || !F || F.id !== k.id) return;
  const c = combDe(r.km);
  box.innerHTML = `<b>Recorrido del día</b>${r.tramos.map((t, i) => `<div style="display:flex;justify-content:space-between"><span>${esc(N[i])} → ${esc(N[i + 1])}</span><span>${kmTxt(t)}</span></div>`).join('')}
  <div style="display:flex;justify-content:space-between;border-top:1px solid var(--line);margin-top:4px;padding-top:4px"><b>Total ${r.calles ? 'por calles' : 'aprox.'}</b><b>${kmTxt(r.km)}</b></div>
  <div style="margin-top:6px">${esc(c.v.nombre)}: ${kmTxt(r.km)} ÷ ${String(num(c.v.rend)).replace('.', ',')} km/l = <b>${c.l.toFixed(1).replace('.', ',')} litros</b> × ${clp(precioDe(c.v))} = <b>${clp(c.$)}</b> de combustible</div>
  ${falta.length ? `<div style="color:var(--bad)">Sin ubicación: ${falta.map(esc).join(', ')}</div>` : ''}`;
  if (!num(F.km) || F.kmFuente === 'auto') ponerKm(r.km, 'auto');
  else box.insertAdjacentHTML('beforeend', `<div style="margin-top:6px">Tienes anotados ${kmTxt(F.km)}${F.kmFuente === 'gps' ? ' del GPS' : F.kmFuente === 'mapa' ? ' del mapa' : ' a mano'}.</div><button type="button" class="btn s" style="margin-top:6px" onclick="ponerKm(${r.km},'auto')">Usar ${kmTxt(r.km)} de la ruta</button>`);
};

// Etiqueta más clara y litros en el cálculo de la carga
const _cc27 = cerrarCarga;
cerrarCarga = function (kid) {
  _cc27(kid);
  const i = $('#f_km'), l = i && i.previousElementSibling;
  if (l && l.tagName === 'LABEL') l.innerHTML = 'Km del recorrido completo <small>casa → productores → planta → casa</small>';
  const lab = [...document.querySelectorAll('#sheetIn label')].find(x => x.textContent === 'A qué empresa'), se = lab && lab.nextElementSibling;
  if (se && se.tagName === 'SELECT') { se.id = 'f_compId'; se.value = F.compId || ''; se.addEventListener('change', () => setTimeout(kmAuto, 0)); }
};
const _ck27 = calcK;
calcK = function () {
  _ck27.apply(this, arguments);
  const b = $('#calcK'); if (!b || !F || !num(F.km)) return;
  const c = combDe(F.km);
  b.insertAdjacentHTML('afterbegin', `Combustible: <b>${c.l.toFixed(1).replace('.', ',')} litros</b> de ${c.v.tipo.toLowerCase()} = <b>${clp(c.$)}</b><br>`);
};

// Desgaste opcional en Vehículo y combustible
const _hv27 = hojaVeh;
hojaVeh = function () {
  _hv27();
  $('#vehCalc')?.insertAdjacentHTML('beforebegin', `<label>Desgaste por km <small>opcional; déjalo en 0 para cobrar solo el combustible</small></label><input inputmode="decimal" value="${esc(S.cfg.desgaste || 0)}" onchange="S.cfg.desgaste=num(this.value);guardar();pintarVehCalc()">`);
};

render();
