'use strict';
// v24: km de la carga calculados solos: casa → productores → planta → casa.

// ---------- Ubicación del huerto ----------
const _pp24 = pintarProd;
pintarProd = function (existe, luego) {
  _pp24(existe, luego);
  const i = $('#f_sector'); if (!i) return;
  i.insertAdjacentHTML('afterend', `<label>Ubicación del huerto</label><div class="item" onclick="ubicProd(${!!existe},${!!luego})"><div><div class="t">${F.ubic ? 'Marcada en el mapa' : 'Sin marcar'}</div><div class="d">${F.ubic ? 'Se usa para calcular los km solos' : 'Se marca sola la primera vez que le compras, o tócala para marcarla'}</div></div><div class="m">${F.ubic ? 'Cambiar' : 'Marcar'}</div></div>`);
};
let UBP = null;
async function ubicProd(existe, luego) {
  UBP = { F: structuredClone(F), existe, luego };
  await mapaKm(); if (!MP) return;
  MP.pick = true; MP.marks.forEach(m => MP.m.removeLayer(m)); MP.marks = []; MP.pts = [];
  if (MP.linea) { MP.m.removeLayer(MP.linea); MP.linea = null; }
  $('#mpQ').value = [UBP.F.sector, 'Coihueco'].filter(Boolean).join(' ');
  $('#mapaFr .pie').innerHTML = `<p class="sub" id="mpInfo" style="margin:0 0 8px">Toca el mapa donde está el huerto, o toca Estoy aquí si estás ahí.</p>
  <div class="row"><button class="btn s" onclick="mpAqui()">Estoy aquí</button></div>
  <div class="row" style="margin-top:6px"><button class="btn p s" id="mpOk" onclick="ubicProdGuardar()" disabled>Guardar ubicación</button><button class="btn s" onclick="mpCerrar()">Cancelar</button></div>`;
  if (UBP.F.ubic) { mpAgregar(UBP.F.ubic[0], UBP.F.ubic[1]); MP.m.setView(UBP.F.ubic, 16); }
}
function ubicProdGuardar() {
  const p = MP.pts[0]; mpCerrar(); if (!p || !UBP) return;
  const e = S.productores.find(x => x.id === UBP.F.id); if (e) { e.ubic = p; guardar(); }
  F = UBP.F; F.ubic = p; pintarProd(UBP.existe, UBP.luego); toast('Ubicación guardada');
}

// ---------- Cada recepción guarda dónde se hizo (y marca el huerto la primera vez) ----------
const _gc24 = guardarCompra;
guardarCompra = function () {
  const nuevo = F && !S.compras.some(c => c.id === F.id), cid = F && F.id;
  const r = _gc24.apply(this, arguments);
  if (nuevo && navigator.geolocation && S.compras.some(c => c.id === cid)) {
    navigator.geolocation.getCurrentPosition(pos => {
      const c = S.compras.find(x => x.id === cid); if (!c) return;
      const pt = [pos.coords.latitude, pos.coords.longitude]; if (cercaCasa(pt)) return; c.ubic = pt;
      const p = prod(c.prodId); if (p && p.id && !p.ubic) p.ubic = pt;
      guardar();
    }, () => { }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  }
  return r;
};

// ---------- Km automáticos de la carga ----------
const nomCorto = n => String(n || '').split(' ')[0];
function puntosCarga(k, compId) {
  const P = [], N = [], falta = [];
  if (S.cfg.casa) { P.push(S.cfg.casa); N.push('Casa'); } else falta.push('tu casa');
  const C = comprasDe(k).slice().sort((a, b) => num(a.folio) - num(b.folio));
  let ult = null;
  C.forEach(c => {
    const p = prod(c.prodId), u = c.ubic || p.ubic;
    if (!u) { if (!falta.includes(p.nombre)) falta.push(p.nombre); return; }
    if (ult && p.id === ult) return; ult = p.id;
    P.push(u); N.push(nomCorto(p.nombre));
  });
  const e = S.compradores.find(x => x.id === compId);
  if (e && e.ubic) { P.push(e.ubic); N.push(e.fantasia || e.nombre); } else if (e) falta.push('la planta ' + (e.fantasia || e.nombre));
  if (S.cfg.casa && P.length > 1) { P.push(S.cfg.casa); N.push('Casa'); }
  return { P, N, falta };
}
async function rutaKm(P) {
  try {
    const x = await (await fetch(`https://router.project-osrm.org/route/v1/driving/${P.map(p => p[1] + ',' + p[0]).join(';')}?overview=false`)).json();
    return { km: Math.round(x.routes[0].distance / 100) / 10, calles: true };
  } catch (e) {
    return { km: Math.round(P.slice(1).reduce((s, p, i) => s + distKm({ la: P[i][0], lo: P[i][1] }, { la: p[0], lo: p[1] }), 0) * 1.3 * 10) / 10, calles: false };
  }
}
async function kmAuto() {
  if (!F || !F._carga) return;
  const k = cargas().find(x => x.id === F.id); if (!k) return;
  const box = $('#kmAuto'); if (!box) return;
  const { P, N, falta } = puntosCarga(k, F.compId);
  if (P.length < 3) { box.innerHTML = `Para calcular los km solos falta marcar: <b>${falta.map(esc).join(', ') || 'más paradas'}</b>.${falta.includes('tu casa') ? ' Tu casa se guarda en Calcular con mapa, con Guardar mi casa.' : ''}`; return; }
  box.innerHTML = 'Calculando la ruta…';
  const r = await rutaKm(P);
  if (!$('#kmAuto') || !F || F.id !== k.id) return;
  box.innerHTML = `Ruta: ${N.map(esc).join(' → ')}<br><b>${String(r.km).replace('.', ',')} km</b>${r.calles ? ' por calles' : ' aprox.'}${falta.length ? `<br><span style="color:var(--bad)">Sin ubicación: ${falta.map(esc).join(', ')}</span>` : ''}`;
  if (!num(F.km) || F.kmFuente === 'auto') { ponerKm(r.km, 'auto'); }
  else box.insertAdjacentHTML('beforeend', `<br><button type="button" class="btn s" style="margin-top:6px" onclick="ponerKm(${r.km},'auto')">Usar ${String(r.km).replace('.', ',')} km</button>`);
}
const _cc24 = cerrarCarga;
cerrarCarga = function (kid) {
  _cc24(kid);
  const i = $('#f_km'); if (!i) return;
  const ay = i.parentElement.querySelector('.kmAyuda');
  (ay || i).insertAdjacentHTML('afterend', `<div class="calc" id="kmAuto" style="margin-top:8px"></div>`);
  $('#f_compId')?.addEventListener('change', () => setTimeout(kmAuto, 0));
  kmAuto();
};

render();
