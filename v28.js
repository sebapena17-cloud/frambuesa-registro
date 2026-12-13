'use strict';
// v28: el orden del recorrido: en qué orden fuiste a cada productor. Se puede cambiar.

const horaDe = c => { const t = parseInt(String(c.id).slice(0, 8), 36); return t > 1.6e12 && t < 2.2e12 ? new Date(t).toTimeString().slice(0, 5) : ''; };
function ordenCarga(k) {
  const C = comprasDe(k).slice().sort((a, b) => num(a.folio) - num(b.folio));
  const ids = [...new Set(C.map(c => c.prodId))], o = (k.orden || []).filter(id => ids.includes(id));
  return [...o, ...ids.filter(id => !o.includes(id))];
}
puntosCarga = function (k, compId) {
  const P = [], N = [], falta = [];
  if (S.cfg.casa) { P.push(S.cfg.casa); N.push('Casa'); } else falta.push('tu casa');
  ordenCarga(k).forEach(pid => {
    const p = prod(pid), c = comprasDe(k).find(x => x.prodId === pid && x.ubic), u = (c && c.ubic) || p.ubic;
    if (!u) { falta.push(p.nombre); return; }
    P.push(u); N.push(nomCorto(p.nombre));
  });
  const e = S.compradores.find(x => x.id === compId);
  if (e && e.ubic) { P.push(e.ubic); N.push(e.fantasia || e.nombre); } else if (e) falta.push('la planta ' + (e.fantasia || e.nombre));
  if (S.cfg.casa && P.length > 1) { P.push(S.cfg.casa); N.push('Casa'); }
  return { P, N, falta };
};
function hojaOrden(kid) {
  const k = cargas().find(x => x.id === kid); if (!k) return;
  if (F && F._carga && F.id === kid) { Object.assign(k, { compId: F.compId, fotos: F.fotos || k.fotos || [], nota: F.nota, kgEntregar: F.kgEntregar }); guardar(); }
  const O = ordenCarga(k);
  hoja(`<h3>¿En qué orden fuiste?</h3><p class="sub">Ordénalos como hiciste el recorrido: el primero es al que fuiste primero desde tu casa. Después del último vas a la planta.</p>
  ${O.map((pid, i) => { const cs = comprasDe(k).filter(c => c.prodId === pid), h = cs.map(horaDe).filter(Boolean)[0];
    return `<div class="item"><div style="width:28px;font-weight:700;color:var(--ac)">${i + 1}</div><div><div class="t">${esc(prod(pid).nombre)}</div><div class="d">${h ? 'Anotado a las ' + h : ''}</div></div><div class="m" style="display:flex;gap:6px">
    <button class="btn s" style="width:44px;padding:0" ${i ? '' : 'disabled'} onclick="moverOrden('${kid}',${i},-1)">↑</button><button class="btn s" style="width:44px;padding:0" ${i < O.length - 1 ? '' : 'disabled'} onclick="moverOrden('${kid}',${i},1)">↓</button></div></div>`; }).join('')}
  <button class="btn p" style="margin-top:12px" onclick="cerrarCarga('${kid}')">Listo, calcular los km</button>`);
}
function moverOrden(kid, i, d) {
  const k = cargas().find(x => x.id === kid), O = ordenCarga(k), j = i + d; if (j < 0 || j >= O.length) return;
  [O[i], O[j]] = [O[j], O[i]]; k.orden = O;
  if (F && F._carga && F.id === kid) F.orden = O;
  guardar(); hojaOrden(kid);
}
// Botón en el recorrido del día
const _ka28 = kmAuto;
kmAuto = async function () {
  await _ka28.apply(this, arguments);
  const b = $('#kmAuto'); if (!b || !F || !F._carga) return;
  const k = cargas().find(x => x.id === F.id); if (!k || ordenCarga(k).length < 2) return;
  if (!b.querySelector('.btnOrden')) b.insertAdjacentHTML('beforeend', `<button type="button" class="btn s btnOrden" style="margin-top:8px" onclick="hojaOrden('${k.id}')">Cambiar el orden de los productores</button>`);
};

render();
