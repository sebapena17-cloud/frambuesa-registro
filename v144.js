'use strict';
// v144: cuando los billetes contados y la caja no dan lo mismo: se ve de dónde viene y se arregla con un toque.
// Además, corregir un billete ya no le quita plata a la caja si eso la aleja de lo que tienes de verdad.
const valBill144 = st => suma(DEN65, d => Math.max(0, num(st[d])) * d) + Math.max(0, num(st.mon));
const efe144 = () => Math.round(saldos().efectivo);
function dif144() { const st = stockBill(); if (!st) return null; const b = Math.round(valBill144(st)), c = efe144(); return { b, c, d: b - c, st }; }
// ¿La corrección es solo de billetes? Sí, cuando la caja y los billetes ya no calzaban y con esto quedan más cerca.
function soloBill144(dif) { const x = dif144(); return !!x && Math.abs(x.d) >= 1 && Math.abs(x.d + dif) < Math.abs(x.d); }
const _pc144 = pintarCorr68;
pintarCorr68 = function () {
  _pc144(); const el = document.getElementById('res68'); if (!el || F.real === '') return; const st = stockBill(), dif = (num(F.real) - Math.max(0, st[F.den] || 0)) * F.den;
  if (dif && soloBill144(dif)) el.innerHTML = 'Se corrigen solo los billetes. Tu caja no cambia, porque así queda más cerca de lo que tienes.';
};
const _gc144 = guardarCorr68;
guardarCorr68 = function () {
  const st = stockBill(); if (!st || F.real === '' || !String(F.nota || '').trim()) return _gc144(); const dif = (num(F.real) - Math.max(0, st[F.den] || 0)) * F.den;
  if (!dif || !soloBill144(dif)) return _gc144();
  const n = S.movs.length; _gc144(); if (S.movs.length > n) { S.movs.pop(); guardar(); render(); }
};
function hojaDif144() {
  if (esSec()) return; const x = dif144(); if (!x || !x.d) return toast('Tu caja ya cuadra');
  const mas = x.d > 0, ult = S.movs.filter(m => m.motivo === 'Caja igualada').map(tsMov).sort().pop() || masDias(HOY(), -14);
  const L = S.movs.filter(m => m.tipo === 'ajuste' && m.motivo === 'Corrección de billetes' && tsMov(m) > ult).sort((a, b) => Math.abs(num(b.monto)) - Math.abs(num(a.monto))), t = suma(L, m => num(m.monto)), ex = L.length && Math.sign(-t) === Math.sign(x.d);
  hoja(`<h3>${mas ? 'Tienes más que la caja' : 'Tienes menos que la caja'}</h3>
   <div class="d144"><div><small>Tus billetes</small><b>${clp(x.b)}</b></div><div><small>La caja dice</small><b>${clp(x.c)}</b></div></div>
   <p class="t144 ${mas ? '' : 'mal'}">${mas ? 'Sobran' : 'Faltan'} ${clp(Math.abs(x.d))}</p>
   ${ex ? `<h4>De dónde puede venir</h4><p class="sub">Al corregir billetes, la caja ${t < 0 ? 'bajó' : 'subió'} ${clp(Math.abs(t))} en total.</p>${L.slice(0, 4).map(m => `<div class="ln98"><span><b>${esc(String(m.nota || '').split('. ')[0])}</b><small>${dm98(m.fecha)}</small></span><b>${num(m.monto) < 0 ? '−' : '+'}${clp(Math.abs(num(m.monto)))}</b></div>`).join('')}` : '<p class="sub">Revisa si falta anotar un pago, una boleta o plata que entró.</p>'}
   <h4>¿Tienes en la mano ${clp(x.b)}?</h4>
   <button class="btn p" onclick="igualar144(${x.b},${x.c})">Sí, dejar la caja en ${clp(x.b)}</button><button class="btn" onclick="contarEfectivo()">No, contar de nuevo</button><button class="btn" onclick="cerrar()">Cerrar</button>`);
}
function igualar144(b, c) {
  const x = dif144(); if (!x || x.b !== b || x.c !== c) return hojaDif144(); const ts = ahora65(), bill = {}; DEN65.forEach(d => { if (x.st[d] > 0) bill[d] = x.st[d]; }); bill.monedas = coinVal(bill) + Math.max(0, num(x.st.mon));
  S.movs.push({ id: id(), fecha: HOY(), ts, tipo: 'ajuste', monto: x.d, medio: 'efectivo', motivo: 'Caja igualada', nota: `La caja decía ${clp(c)} y contaste ${clp(b)}`, fotos: [] });
  S.cfg.cuadres.unshift({ ts, fecha: HOY(), caja: 'efectivo', real: b, app: b, bill, fotos: [], ajustado: true, motivo: 'Caja igualada' });
  anotar('Igualó la caja', `de ${clp(c)} a ${clp(b)}`); guardar(); cerrar(); render(); try { sonar('ok'); } catch { } toast(`Listo, tu caja tiene ${clp(b)}`);
}
function pinta144() {
  if (esSec()) return; const x = dif144(); if (!x) return;
  document.querySelectorAll('#app .ds109').forEach(e => { e.outerHTML = `<button type="button" class="av144" onclick="hojaDif144()"><span><b>${x.d > 0 ? 'Sobran' : 'Faltan'} ${clp(Math.abs(x.d))}</b><small>La caja dice ${clp(x.c)} y tus billetes suman ${clp(x.b)}</small></span><i>Arreglar</i></button>`; });
  if (Math.abs(x.d) >= 1) document.querySelectorAll('#app small').forEach(e => { if (/^\s*Cuadrada /.test(e.textContent) && /Efectivo/.test(e.parentElement?.textContent || '')) e.textContent = `${x.d > 0 ? 'Sobran' : 'Faltan'} ${clp(Math.abs(x.d))}`; });
}
const _rn144 = render; render = function () { const r = _rn144.apply(this, arguments); try { pinta144(); } catch (e) { console.error('v144', e); } return r; };
document.head.insertAdjacentHTML('beforeend', `<style>
.av144{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;margin:14px 0 12px;padding:14px 16px;border:0;border-radius:18px;font:inherit;color:var(--tx);text-align:left;background:color-mix(in srgb,var(--bad) 18%,var(--card));cursor:pointer}.av144 b{display:block;font-size:19px}.av144 small{display:block;font-size:14px;color:var(--tx2);margin-top:2px}.av144 i{flex:none;font-style:normal;font-weight:700;font-size:16px;padding:11px 16px;border-radius:14px;background:var(--bad);color:#fff}
.d144{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}.d144 div{background:var(--card);border-radius:18px;padding:14px}.d144 small{display:block;font-size:14px;color:var(--tx2)}.d144 b{font-size:24px;letter-spacing:-.02em}.t144{margin:14px 0 0;font-size:24px;font-weight:700;color:var(--ok)}.t144.mal{color:var(--bad)}
</style>`);
render();
