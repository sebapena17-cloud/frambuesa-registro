'use strict';
// v25: empresa simple: nombre, ubicación y precio. Lo demás en "Más datos".

editComp = function (cid, luego, pre) {
  const p = cid ? S.compradores.find(x => x.id === cid) : null;
  F = pre ? pre : p ? structuredClone(p) : { id: id(), nombre: '', fantasia: '', tipo: 'Congeladora / IQF', rut: '', giro: '', dir: '', comuna: '', contacto: '', cargo: '', tel: '', correo: '', diasPago: '', sag: '', km: '', precio: '', nota: '' };
  const Vv = p ? S.ventas.filter(v => v.compId === p.id) : [], debe = suma(Vv, debeVenta);
  const mas = !!(F.rut || F.contacto || F.tel || F.diasPago);
  hoja(`<h3>${p ? esc(p.nombre) : 'Nueva empresa'}</h3><p class="sub">La planta a la que le vendes la fruta.</p>
  ${p ? `<div class="grid2" style="margin:12px 0"><div class="k"><span>Kilos vendidos</span><b>${kg(suma(Vv, kgRecibidos))}</b></div><div class="k"><span>Te debe</span><b style="color:${debe > 1 ? 'var(--bad)' : 'var(--ok)'}">${clp(debe)}</b></div></div>` : ''}
  ${inp('nombre', 'Nombre', { t: 'txt', ph: 'Ej: Vitafood' })}
  <label>Ubicación de la planta</label><div class="item" onclick="ubicEmpresa()"><div><div class="t" id="ubicTxt">${F.ubic ? 'Marcada en el mapa' : 'Sin marcar'}</div><div class="d">${F.ubic ? 'Se usa para calcular los km solos' : 'Tócala para marcarla en el mapa'}</div></div><div class="m">${F.ubic ? 'Cambiar' : 'Marcar'}</div></div>
  ${inp('precio', 'Precio que te paga por kilo', { ph: 'Ej: 2900' })}
  <details ${mas ? 'open' : ''} style="margin-top:14px"><summary class="btn">Más datos</summary>
  ${inp('fantasia', 'Nombre corto', { t: 'txt' })}${inp('rut', 'RUT', { t: 'txt' })}${inp('comuna', 'Comuna', { t: 'txt' })}
  <div class="row"><div>${inp('contacto', 'Contacto', { t: 'txt' })}</div><div>${inp('tel', 'Teléfono', { t: 'txt' })}</div></div>
  ${inp('correo', 'Correo', { t: 'txt' })}${inp('diasPago', 'Días que tarda en pagar', { ph: 'Ej: 30' })}
  ${inp('nota', 'Notas', { t: 'txt', ph: 'Horario de recepción, exigencias...' })}</details>
  ${p && debe > 1 && p.tel ? `<a class="btn wa" href="${wa(p.tel, `Hola, les escribo por el pago pendiente de ${clp(debe)} por la frambuesa entregada. ¡Gracias!`)}" target="_blank">WhatsApp: cobrar ${clp(debe)}</a>` : ''}
  ${pie(`guardarComp(${!!luego})`, p ? `borrarComp('${p.id}')` : '')}`);
};
const _gco25 = guardarComp;
guardarComp = function (luego) { if (!String(F.nombre || '').trim()) return toast('Falta el nombre'); return _gco25(luego); };

function ubicGuardar() {
  const p = MP.pts[0]; mpCerrar(); if (!p || !UB) return;
  const e = S.compradores.find(x => x.id === UB.id); if (e) { e.ubic = p; guardar(); }
  UB.ubic = p; editComp(e ? e.id : null, false, UB); toast('Ubicación guardada');
}

// Más: acceso directo a las empresas
const _vmas25 = V.mas;
V.mas = a => a ? _vmas25(a) : _vmas25(a).replace('<main>', () => `<main><div class="item" onclick="sub.vender='compradores';ir('vender')"><div><div class="t">Empresas a las que vendo</div><div class="d">Nombre, ubicación y precio por kilo</div></div><div class="m">›</div></div>`);

render();
