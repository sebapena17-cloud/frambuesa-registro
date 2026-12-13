'use strict';
// v29: km fijos por tramo (ej. casa → Vitafood) que tú escribes; la ruta los respeta.

S.cfg.tramos ||= {};
const llaveT = (a, b) => [a, b].sort().join('~');
const kmFijo = (a, b) => (S.cfg.tramos ||= {})[llaveT(a, b)];
puntosCarga = function (k, compId) {
  const P = [], N = [], K = [], falta = [];
  if (S.cfg.casa) { P.push(S.cfg.casa); N.push('Casa'); K.push('casa'); } else falta.push('tu casa');
  ordenCarga(k).forEach(pid => {
    const p = prod(pid), c = comprasDe(k).find(x => x.prodId === pid && x.ubic && !cercaCasa(x.ubic)), u = (p.ubic && !cercaCasa(p.ubic) ? p.ubic : null) || (c && c.ubic);
    if (!u) { falta.push(p.nombre); return; }
    P.push(u); N.push(nomCorto(p.nombre)); K.push('p:' + pid);
  });
  const e = S.compradores.find(x => x.id === compId);
  if (e && e.ubic) { P.push(e.ubic); N.push(e.fantasia || e.nombre); K.push('e:' + e.id); } else if (e) falta.push('la planta ' + (e.fantasia || e.nombre));
  if (S.cfg.casa && P.length > 1) { P.push(S.cfg.casa); N.push('Casa'); K.push('casa'); }
  return { P, N, K, falta };
};
function fijarTramo(a, b, actual) {
  const v = prompt('¿Cuántos km hay en este tramo? Déjalo vacío para que lo calcule el mapa.', kmFijo(a, b) ?? String(actual).replace('.', ','));
  if (v === null) return;
  const n = num(String(v).replace(',', '.'));
  if (n > 0) S.cfg.tramos[llaveT(a, b)] = Math.round(n * 10) / 10; else delete S.cfg.tramos[llaveT(a, b)];
  guardar(); if (F && F.kmFuente !== 'manual') F.kmFuente = 'auto'; kmAuto();
}
kmAuto = async function () {
  if (!F || !F._carga) return;
  const k = cargas().find(x => x.id === F.id), box = $('#kmAuto'); if (!k || !box) return;
  const { P, N, K, falta } = puntosCarga(k, F.compId);
  if (P.length < 3) { box.innerHTML = `Para calcular los km solos falta marcar: <b>${falta.map(esc).join(', ') || 'más paradas'}</b>.${falta.includes('tu casa') ? ' Tu casa se guarda en Calcular con mapa, con Guardar mi casa.' : ''}`; return; }
  box.innerHTML = 'Calculando la ruta…';
  const r = await rutaKm(P);
  if (!$('#kmAuto') || !F || F.id !== k.id) return;
  const T = r.tramos.map((t, i) => { const f = kmFijo(K[i], K[i + 1]); return { km: f ?? t, fijo: f != null, mapa: t }; });
  const total = Math.round(T.reduce((s, t) => s + t.km, 0) * 10) / 10, c = combDe(total);
  box.innerHTML = `<b>Recorrido del día</b> <small class="sub">toca los km de un tramo para corregirlos</small>
  ${T.map((t, i) => `<div style="display:flex;justify-content:space-between;padding:3px 0" onclick="fijarTramo('${K[i]}','${K[i + 1]}',${t.km})"><span>${esc(N[i])} → ${esc(N[i + 1])}</span><span style="text-decoration:underline dotted">${kmTxt(t.km)}${t.fijo ? ' <small style="color:var(--ok)">fijo</small>' : ''}</span></div>`).join('')}
  <div style="display:flex;justify-content:space-between;border-top:1px solid var(--line);margin-top:4px;padding-top:4px"><b>Total</b><b>${kmTxt(total)}</b></div>
  <div style="margin-top:6px">${esc(c.v.nombre)}: ${kmTxt(total)} ÷ ${String(num(c.v.rend)).replace('.', ',')} km/l = <b>${c.l.toFixed(1).replace('.', ',')} litros</b> × ${clp(precioDe(c.v))} = <b>${clp(c.$)}</b> de combustible</div>
  ${falta.length ? `<div style="color:var(--bad)">Sin ubicación: ${falta.map(esc).join(', ')}</div>` : ''}`;
  if (!num(F.km) || F.kmFuente === 'auto') ponerKm(total, 'auto');
  else box.insertAdjacentHTML('beforeend', `<div style="margin-top:6px">Tienes anotados ${kmTxt(F.km)}${F.kmFuente === 'gps' ? ' del GPS' : F.kmFuente === 'mapa' ? ' del mapa' : ' a mano'}.</div><button type="button" class="btn s" style="margin-top:6px" onclick="ponerKm(${total},'auto')">Usar ${kmTxt(total)} de la ruta</button>`);
  if (ordenCarga(k).length > 1) box.insertAdjacentHTML('beforeend', `<button type="button" class="btn s btnOrden" style="margin-top:8px" onclick="hojaOrden('${k.id}')">Cambiar el orden de los productores</button>`);
};

// En la ficha de la empresa: km desde tu casa
const _ec29 = editComp;
editComp = function (cid, luego, pre) {
  _ec29(cid, luego, pre);
  const e = F && F.id ? F : null, i = $('#f_precio'); if (!e || !i || $('#f_kmCasa')) return;
  const v = kmFijo('casa', 'e:' + e.id);
  i.insertAdjacentHTML('afterend', `<label>Km de tu casa a la planta <small>solo ida</small></label><input id="f_kmCasa" inputmode="decimal" placeholder="Lo calcula el mapa" value="${v != null ? String(v).replace('.', ',') : ''}" onchange="const n=num(this.value.replace(',','.'));if(n>0)S.cfg.tramos[llaveT('casa','e:${e.id}')]=Math.round(n*10)/10;else delete S.cfg.tramos[llaveT('casa','e:${e.id}')];guardar();toast('Km guardados')">`);
};

render();
