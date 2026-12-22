'use strict';
// v100: cuánto se gana por el peso de la caja: lo que se le descuenta al productor menos lo que descuenta la planta.
// Las hojas de Vitafoods del 14, 17 y 18-12 dan 0,23 kg por caja (bruto − neto ÷ cajas); la app traía 0,35 de fábrica.
if (!S.cfg.taraPl100) { if (num(S.cfg.taraPlanta) === 0.35) S.cfg.taraPlanta = 0.23; S.cfg.taraPl100 = true; }
const g100 = x => Math.round(num(x) * 1000).toLocaleString('es-CL') + ' g';
function peso100(L) {
  const r = { n: 0, kg: 0, p: 0 };
  L.forEach(c => { const n = num(c.bandejas), k = n * (num(c.tara ?? S.cfg.taraBandeja) - num(S.cfg.taraPlanta)); r.n += n; r.kg += k; r.p += k * num(c.precio) * (1 - num(c.desc) / 100); });
  r.p = Math.round(r.p); return r;
}
const verbo100 = r => r.p >= 0 ? 'Ganado' : 'Perdido';
const _caja100 = V.caja;
V.caja = (...a) => {
  const h = _caja100(...a), r = peso100(S.compras.filter(enTemporada)); if (!r.n) return h;
  const card = `<div class="card c84 top84" id="peso100" onclick="hojaPeso100()"><span class="sub">${verbo100(r)} por el peso de la caja, esta temporada</span><div class="big84 ${r.p >= 0 ? 'ok' : 'bad'}" style="font-size:26px">${clp(Math.abs(r.p))}</div><span class="sub">${r.n} cajas, ${kg(Math.abs(r.kg))} ›</span></div>`;
  return h.replace('<h2 class="sec75">Te deben', card + '<h2 class="sec75">Te deben');
};
function hojaPeso100() {
  const C = S.compras.filter(enTemporada), r = peso100(C), tb = num(S.cfg.taraBandeja), tp = num(S.cfg.taraPlanta);
  const P = [...new Set(C.map(c => c.prodId))].map(id => ({ n: prod(id).nombre, r: peso100(C.filter(c => c.prodId === id)) })).sort((a, b) => b.r.p - a.r.p), mx = Math.max(...P.map(x => Math.abs(x.r.p)), 1);
  hoja(`<h3>${verbo100(r)} por el peso de la caja</h3>
  <div class="big84 ${r.p >= 0 ? 'ok' : 'bad'}">${clp(Math.abs(r.p))}</div><p class="sub" style="text-align:center">${kg(Math.abs(r.kg))} en ${r.n} cajas. Ya está dentro de tu ganancia.</p>
  <div class="card c84"><div class="f84"><span>Descuentas por caja</span><b>${g100(tb)}</b></div><div class="f84"><span>Te descuenta la planta</span><b>${g100(tp)}</b></div><div class="f84 tot84 ${tb >= tp ? 'ok' : 'bad'}"><span>Diferencia por caja</span><b>${g100(tb - tp)}</b></div></div>
  <div class="card">${P.map(x => `<div class="pp100"><div><span>${esc(x.n)}</span><b>${clp(x.r.p)}</b></div><i style="width:${Math.max(3, Math.abs(x.r.p) / mx * 100)}%"></i><small>${x.r.n} cajas</small></div>`).join('')}</div>
  <button class="btn" onclick="cerrar();ir('mas/pesocajas')">Cambiar los pesos</button>`);
}
document.head.insertAdjacentHTML('beforeend', `<style>.pp100{padding:8px 0}.pp100>div{display:flex;justify-content:space-between;gap:10px}.pp100 i{display:block;height:8px;border-radius:4px;background:var(--ok);margin:5px 0 3px}.pp100 small{color:var(--mut,inherit);opacity:.8}</style>`);
render();
