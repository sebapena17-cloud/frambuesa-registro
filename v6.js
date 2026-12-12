'use strict';
// v6: pesadas por partes del mismo productor (kilos + cajas por color + hora), con totales al tiro.

document.head.insertAdjacentHTML('beforeend', `<style>
.pz{display:grid;grid-template-columns:1.4fr repeat(var(--n),1fr) 56px;gap:6px;align-items:end}
.pz input{margin:0;padding:0 8px}.pz small{display:block;font-size:12px;margin-bottom:3px}
.pzL{width:100%;border-collapse:collapse;margin:6px 0;font-size:15px}.pzL td{padding:6px 4px;border-bottom:1px solid var(--line,rgba(127,127,127,.2))}
.pzL td.r{text-align:right}.pzL tr.tot td{font-weight:800;border-bottom:0}
</style>`);

const cxPz = x => x.cx && suma(Object.values(x.cx), num) ? x.cx : { [S.cfg.tiposCaja[0]]: num(x.cajas) };
pesadasHTML = function () {
  const P = F.pesadas || [], T = S.cfg.tiposCaja;
  const tot = T.map(t => [t, suma(P, x => num(cxPz(x)[t]))]);
  return `<label>Pesadas <small>si pesas por partes, agrega cada una: se suman solas</small></label>
  ${P.length ? `<table class="pzL">${P.map((x, i) => `<tr><td>${i + 1}.${x.h ? ' <span class="sub">' + x.h + '</span>' : ''}</td><td class="r"><b>${kg(num(x.kg))}</b></td><td class="r">${T.map(t => num(cxPz(x)[t]) ? dot(t) + num(cxPz(x)[t]) : '').join(' ')}</td><td class="r"><button type="button" class="btn s" style="width:auto;min-height:0;padding:4px 10px" onclick="F.pesadas.splice(${i},1);actPesadas()">✕</button></td></tr>`).join('')}
  <tr class="tot"><td>Total</td><td class="r">${kg(suma(P, x => num(x.kg)))}</td><td class="r">${tot.filter(x => x[1]).map(([t, n]) => dot(t) + n).join(' ')}</td><td></td></tr></table>` : ''}
  <div class="pz" style="--n:${T.length}"><div><small>Kilos en la pesa</small><input id="pzKg" inputmode="decimal" placeholder="Ej: 10,5" onkeydown="if(event.key==='Enter')agregarPesada()"></div>
  ${T.map((t, i) => `<div><small>${dot(t)}${esc(t)}</small><input id="pzC${i}" inputmode="numeric" placeholder="0" onkeydown="if(event.key==='Enter')agregarPesada()"></div>`).join('')}
  <button type="button" class="btn p" style="min-height:48px;padding:0" onclick="agregarPesada()"></button></div>`;
};
agregarPesada = function () {
  const k = num($('#pzKg').value); if (!k) return toast('Escribe los kilos de la pesa');
  const cx = {}; S.cfg.tiposCaja.forEach((t, i) => { const n = num($('#pzC' + i).value); if (n) cx[t] = n; });
  const n = suma(Object.values(cx), num); if (n && n * num(F.tara ?? S.cfg.taraBandeja) >= k) return toast('Revisa: las cajas pesan más que los kilos');
  (F.pesadas ||= []).push({ kg: k, cajas: n, cx, h: new Date().toTimeString().slice(0, 5) });
  actPesadas(); toast(`Pesada ${F.pesadas.length}: ${kg(k)} anotada`); $('#pzKg').focus();
};
actPesadas = function () {
  const P = F.pesadas || [];
  if (P.length) {
    F.bruto = Math.round(suma(P, x => num(x.kg)) * 100) / 100; $('#f_bruto').value = F.bruto;
    const o = {}; P.forEach(x => Object.entries(cxPz(x)).forEach(([t, n]) => o[t] = (o[t] || 0) + num(n)));
    const tot = suma(Object.values(o), num); if (tot) { F.cxt = o; F.bandejas = tot; $('#f_bandejas').value = tot; repintarCxt('bandejas'); }
  }
  $('#pesadas').innerHTML = pesadasHTML(); calcC();
};

// Comprobante para el productor con cada pesada
const _cc6 = comprobanteCompra;
comprobanteCompra = function (c) {
  const P = c.pesadas || [], L = _cc6(c).split('\n'), q = 'p:' + c.prodId;
  const col = Object.entries(cxtDe(c)).filter(x => num(x[1])).map(([t, n]) => num(n) + ' ' + pl(t)).join(', ');
  const iS = L.map((x, j) => x.startsWith('Cajas:') ? j : -1).filter(j => j >= 0);
  if (iS.length > 1) { const sal = coloresDe(q).map(t => [t, saldoTipo(q, t)]).filter(x => x[1]); L[iS[iS.length - 1]] = 'Saldo de cajas: ' + (sal.length ? sal.map(([t, n]) => n > 0 ? `tienes ${n} ${pl(t)} mías` : `te debo ${-n} ${pl(t)}`).join(' · ') : 'al día'); }
  if (col) L[iS[0]] = L[iS[0]].replace(/^Cajas: \d+/, 'Cajas: ' + col);
  if (P.length < 2) return L.join('\n');
  const i = iS[0];
  const det = ['Pesadas:', ...P.map((x, j) => `  ${j + 1}) ${kg(num(x.kg))} · ${S.cfg.tiposCaja.map(tp => num(cxPz(x)[tp]) ? num(cxPz(x)[tp]) + ' ' + pl(tp) : '').filter(Boolean).join(', ') || num(x.cajas) + ' cajas'}`)];
  L.splice(i < 0 ? 4 : i, 0, ...det); return L.join('\n');
};

render();
