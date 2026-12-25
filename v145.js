'use strict';
// v145: cada vez que sale efectivo, por lo que sea, la app pregunta con qué billetes. Si diste de más, anota el vuelto.
const BI145 = { base: null, m: 0, out: {} };
const foto145 = () => { const x = dif144(); return x && { ...x, q: (S.cfg.cuadres.find(c => c.caja === 'efectivo') || {}).ts || '', n: S.movs.length + S.gastos.length + suma(S.compras, c => (c.pagos || []).length) + suma(S.ventas, v => (v.cobros || []).length), S }; };
function mira145() {
  if (esSec() || document.getElementById('bi145')) return; const a = BI145.base, x = foto145(); BI145.base = x; if (!a || !x || a.S !== x.S || a.q !== x.q || Math.abs(x.n - a.n) > 8) return;
  const sale = a.c - x.c, sin = Math.round((x.d - a.d) / 10) * 10;   // plata que salió de la caja y que no trae billetes
  if (sale >= 10 && sin >= 10 && x.n >= a.n) return abre145(sin);
  // Se borró un movimiento cuyos billetes ya estaban anotados: esos billetes vuelven
  if (sale <= -10 && x.n < a.n) { const i = S.cfg.billLog.map(l => l.auto145 || 0).lastIndexOf(Math.round(-sale / 10) * 10); if (i >= 0 && S.cfg.billLog[i].ts > a.q) { S.cfg.billLog.splice(i, 1); guardar(); render(); } }
}
let _t145 = 0;
guardar = (_g => function () { const r = _g.apply(this, arguments); clearTimeout(_t145); _t145 = setTimeout(() => { try { mira145(); } catch (e) { console.error('v145', e); } }, 700); return r; })(guardar);
const total145 = b => suma(DEN65, d => num(b[d]) * d);
function abre145(m) {
  const st = stockBill(); if (!st) return; const g = desglose(m, st); BI145.m = m; BI145.out = g.resto ? {} : Object.fromEntries(g.out); document.getElementById('bi145')?.remove();
  document.body.insertAdjacentHTML('beforeend', '<div id="bi145" role="dialog" aria-modal="true" aria-label="Qué billetes sacaste"><div></div></div>'); pinta145();
}
function pinta145() {
  const st = stockBill(), L = DEN65.filter(d => num(st[d]) > 0), t = total145(BI145.out), v = t - BI145.m, vu = v > 0 ? desglose(v).out : [], c = document.querySelector('#bi145>div'), y = c.scrollTop;
  c.innerHTML = `<h3>¿Qué billetes sacaste?</h3><p class="sub">Salieron ${clp(BI145.m)} de tu efectivo. Cambia lo que no calce.</p>
   <div class="li145">${L.map(d => { const n = num(BI145.out[d]); return `<div class="${n ? 'on' : ''}"><span class="fj109">${plata109(d)}</span><small>Tienes ${num(st[d])}</small><div class="st143"><button type="button" aria-label="Menos de ${clp(d)}" onclick="pon145(${d},-1)">−</button><b>${n}</b><button type="button" aria-label="Más de ${clp(d)}" onclick="pon145(${d},1)">+</button></div></div>`; }).join('')}</div>
   <p class="to145 ${v < 0 ? 'mal' : ''}">${v < 0 ? `Faltan ${clp(-v)}` : v > 0 ? `Te dieron ${clp(v)} de vuelto<small>${vu.map(([d, n]) => `${n} de ${clp(d)}`).join(', ')}</small>` : 'Justo'}</p>
   <button type="button" class="btn p" ${v < 0 ? 'disabled' : ''} onclick="listo145()">Listo</button><button type="button" class="btn" onclick="fin145()">Ahora no</button>`;
  c.scrollTop = y;
}
function pon145(d, k) { const h = Math.max(0, num(stockBill()[d])), n = num(BI145.out[d]) + k; if (n > h) return toast(`Solo tienes ${h} de ${clp(d)}`); BI145.out[d] = Math.max(0, n); pinta145(); }
function fin145() { document.getElementById('bi145')?.remove(); BI145.base = foto145(); render(); }
function listo145() {
  const v = total145(BI145.out) - BI145.m; if (v < 0) return; const bill = {}; DEN65.forEach(d => { if (num(BI145.out[d])) bill[d] = num(BI145.out[d]); }); if (v > 0) desglose(v).out.forEach(([d, n]) => { bill[d] = num(bill[d]) - n; });
  bill.monedas = coinVal(bill); S.cfg.billLog.push({ ts: ahora65(), fecha: HOY(), bill, nota: `Salieron ${clp(BI145.m)}`, auto145: BI145.m }); fin145(); guardar(); try { sonar('ok'); } catch { } toast('Billetes anotados');
}
document.head.insertAdjacentHTML('beforeend', `<style>
#toast{z-index:9100}#bi145{position:fixed;inset:0;z-index:9000;display:flex;align-items:flex-end;background:rgba(0,0,0,.6)}#bi145>div{width:100%;max-width:560px;margin:0 auto;max-height:90dvh;overflow:auto;-webkit-overflow-scrolling:touch;background:var(--bg);color:var(--tx);border-radius:26px 26px 0 0;padding:24px 16px calc(20px + env(safe-area-inset-bottom));box-sizing:border-box}#bi145 h3{margin:0;font-size:24px}#bi145 .btn[disabled]{opacity:.4}
.li145{display:grid;gap:8px;margin-top:14px}.li145>div{display:flex;align-items:center;gap:12px;background:var(--card);border-radius:18px;padding:10px 12px;opacity:.7}.li145>div.on{opacity:1}.li145 .fj109{flex:none;width:86px;margin:0;text-align:center}.li145 .fj109 svg{display:block;margin:0 auto}.li145 .bl109{width:86px}.li145 .mn109{width:46px;height:46px}.li145 small{flex:1;font-size:14px;color:var(--tx2)}
.to145{margin:16px 0 10px;font-size:22px;font-weight:700;color:var(--ok)}.to145.mal{color:var(--bad)}.to145 small{display:block;font-size:15px;font-weight:500;color:var(--tx2)}
</style>`);
setTimeout(() => { BI145.base = foto145(); }, 1500);
