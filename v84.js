'use strict';
// v84: "¿Cuánto me quedó?": cada entrega a la planta con lo que te pagan, lo que te costó esa fruta,
// el combustible que pusiste tú (buscar y entregar) y lo que te quedó. Los fletes se tocan para cambiar quién pagó.
const PER84 = { p: 'temporada' };
function cargasDeVenta(v) { const ids = new Set(); Object.keys(v.lotes || {}).forEach(cid => { const c = S.compras.find(x => x.id === cid); if (c && c.cargaId) ids.add(c.cargaId); }); return [...ids].map(id => cargas().find(k => k.id === id)).filter(Boolean); }
function quedo84(v) {
  const m = compraDeVenta(v), neto = netoReal(v), baja = kgBajaVenta(v), flE = fleteDe(v), g = neto - m.pagado - m.fl - flE;
  return { neto, fruta: m.pagado, flB: m.fl, flE, gan: g, kg: baja ? num(v.kgRec) : kgFacturados(v) || m.kgs, baja, bajaP: baja * num(v.precio), subeP: kgSubeVenta(v) * num(v.precio), cob: cobradoVenta(v), debe: debeVenta(v), iva: ivaVenta(v) };
}
V.m_quedo = () => {
  const [ff, tit] = filtro80(PER84.p), Vs = S.ventas.filter(v => ff(v.fecha)).sort((a, b) => b.fecha.localeCompare(a.fecha)), R = Vs.map(v => ({ v, r: quedo84(v) }));
  const viajesOtros = S.viajes.filter(x => ff(x.fecha)), flO = suma(viajesOtros, fleteDe);
  const gas = suma(S.gastos.filter(x => ff(x.fecha) && x.cat !== 'Combustible' && esPropio(x)), x => num(x.monto));
  const T = k => suma(R, x => x.r[k]), total = T('gan') - flO - gas;
  const f = (a, b, o = {}) => `<div class="f84 ${o.c || ''}" ${o.on ? `onclick="${o.on}"` : ''}><span>${a}${o.on ? ' <i class="fl79">›</i>' : ''}</span><b>${b}</b></div>`;
  const quien = o => { const q = lblQ(o.comb); return q === 'Yo' ? 'pagaste tú' : q === 'Mi tata' ? 'puso tu tata' : 'a medias'; };
  return head('¿Cuánto me quedó?', 'Lo que te pagan menos lo que te costó.') + `<main>${volver}
  <div class="chips">${[['semana', 'Semana'], ['mes', 'Mes'], ['temporada', 'Temporada']].map(([k, t]) => `<button class="${PER84.p === k ? 'on' : ''}" onclick="PER84.p='${k}';render()">${t}</button>`).join('')}</div>
  <div class="card c84"><span class="sub">${tit} · ${R.length} entrega${R.length === 1 ? '' : 's'} · ${kg(T('kg'))}</span>
   <div class="big84 ${total >= 0 ? 'ok' : 'bad'}">${clp(total)}</div><div class="sub" style="text-align:center;margin-bottom:8px">te quedó</div>
   ${f('La planta te paga (sin IVA)', clp(T('neto')))}
   ${f('Lo que pagaste por esa fruta', '− ' + clp(T('fruta')))}
   ${f('Combustible para buscarla', '− ' + clp(T('flB')))}
   ${f('Combustible para entregarla', '− ' + clp(T('flE')))}
   ${flO ? f('Otros viajes', '− ' + clp(flO)) : ''}${gas ? f('Otros gastos (boletas)', '− ' + clp(gas)) : ''}
   ${f('Te quedó', clp(total), { c: 'tot84' })}${T('bajaP') + T('subeP') > 50 ? `<p class="sub" style="margin:8px 0 0">Va con el peso más bajo, para no ilusionarte hasta que paguen.</p>${T('subeP') > 50 ? f('Si pagan los kilos de la planta', clp(total + T('subeP'))) : ''}${T('bajaP') > 50 ? f('Si pagan los kilos de tu guía', clp(total + T('bajaP'))) : ''}` : ''}
   <p class="sub" style="margin:8px 0 0">${T('debe') > 1 ? `La planta todavía te debe ${clp(T('debe'))} de estas entregas. ` : 'Las plantas ya te pagaron todo. '}El 5 % de IVA que te pagan no es tuyo: lo pagas al SII.</p>
   <button class="btn" onclick="ir('mas/flete')">Revisar quién pagó cada viaje</button></div>
  ${R.map(({ v, r }) => { const K = cargasDeVenta(v);
    return `<div class="card c84"><div class="h84"><b>${esc(comp(v.compId).nombre)}</b><span class="sub">${fec(v.fecha)}${v.guia ? ' · guía ' + esc(v.guia) : ''}</span></div>
    <div class="sub">${kg(r.kg)}${r.kg ? ' · ' + clp(r.neto / r.kg) + '/kg' : ''}</div>
    ${f('Te pagan (sin IVA)', clp(r.neto))}
    ${f('Pagaste por la fruta', '− ' + clp(r.fruta))}
    ${K.length ? K.map(k => f(`Buscar fruta ${fec(k.fecha).slice(0, 5)} · ${quien(k)}`, '− ' + clp(Math.round(r.flB * (suma(K, x => num(x.fleteMonto)) > 0 ? num(k.fleteMonto) / suma(K, x => num(x.fleteMonto)) : 1 / K.length))), { on: `editQuien80('carga','${k.id}')` })).join('') : (r.flB ? f('Buscar fruta', '− ' + clp(r.flB)) : '')}
    ${num(v.km) || num(v.fleteMonto) || v.fleteFull != null ? f(`Entregar · ${quien(v)}`, '− ' + clp(r.flE), { on: `editQuien80('venta','${v.id}')` }) : f('Entregar', '$0')}
    ${f('Te quedó', clp(Math.round(r.gan)), { c: 'tot84 ' + (r.gan >= 0 ? 'ok' : 'bad') })}
    ${r.debe > 1 ? `<div class="sub" style="color:var(--warn)">Falta que te paguen ${clp(r.debe)}</div>` : '<div class="sub" style="color:var(--ok)">Ya te pagaron</div>'}</div>`; }).join('') || '<p class="empty">No hay entregas en este período.</p>'}
  </main>`;
};
const _caja84 = V.caja;
V.caja = (...a) => {
  const h = _caja84(...a), [ff] = filtro80('temporada'), R = S.ventas.filter(v => ff(v.fecha)).map(quedo84);
  const tot = suma(R, r => r.gan) - suma(S.viajes.filter(x => ff(x.fecha)), fleteDe) - suma(S.gastos.filter(x => ff(x.fecha) && x.cat !== 'Combustible' && esPropio(x)), x => num(x.monto));
  const card = `<div class="card c84 top84" onclick="ir('mas/quedo')"><span class="sub">¿Cuánto me quedó esta temporada?</span><div class="big84 ${tot >= 0 ? 'ok' : 'bad'}" style="font-size:30px">${clp(tot)}</div><span class="sub">Toca para ver cada entrega y los fletes ›</span></div>`;
  return h.replace('<h2 class="sec75">Te deben', card + '<h2 class="sec75">Te deben');
};
document.head.insertAdjacentHTML('beforeend', `<style>
.c84 .f84{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--line,rgba(0,0,0,.07));font-size:16px}
.c84 .f84[onclick]{cursor:pointer}.c84 .f84[onclick]:active{background:rgba(59,91,171,.08)}
.c84 .tot84{border-bottom:0;font-size:18px;font-weight:700}.c84 .tot84.ok b{color:var(--ok)}.c84 .tot84.bad b{color:var(--bad)}
.big84{font-size:40px;font-weight:800;text-align:center;margin-top:6px}.big84.ok{color:var(--ok)}.big84.bad{color:var(--bad)}
.h84{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.top84{text-align:center;cursor:pointer}
</style>`);
