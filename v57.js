'use strict';
// v57: "Cómo va la fruta" en Análisis de calidad: el IQF en el tiempo (con la línea del 70%),
// kilos de la temporada por categoría y cómo viene la fruta de cada productor.

function graficoIQF(L) {
  const P = L.filter(a => a.res?.iqf != null).sort((x, y) => (x.fecha || '').localeCompare(y.fecha || ''));
  if (P.length < 1) return '';
  const W = 340, H = 150, pl = 30, pr = 10, pt = 12, pb = 24;
  const ys = P.flatMap(a => [a.res.iqf, a.res.block || 0]), lo = Math.max(0, Math.min(60, ...ys) - 5), hi = Math.min(100, Math.max(80, ...ys) + 3);
  const x = i => P.length === 1 ? (pl + W - pr) / 2 : pl + i * (W - pl - pr) / (P.length - 1), y = v => pt + (hi - v) * (H - pt - pb) / (hi - lo);
  const linea = (f, cls) => P.length > 1 ? `<polyline class="${cls}" points="${P.map((a, i) => x(i).toFixed(1) + ',' + y(f(a)).toFixed(1)).join(' ')}"/>` : '';
  const ticks = [lo, MIN_IQF, hi].map(v => Math.round(v));
  return `<svg class="g57" viewBox="0 0 ${W} ${H}" role="img" aria-label="IQF por análisis">
    ${ticks.map(v => `<text x="${pl - 6}" y="${y(v) + 4}" text-anchor="end">${v}%</text>`).join('')}
    <line class="g57-70" x1="${pl}" x2="${W - pr}" y1="${y(MIN_IQF)}" y2="${y(MIN_IQF)}"/>
    ${linea(a => a.res.block || 0, 'g57-bl')}${linea(a => a.res.iqf, 'g57-iq')}
    ${P.map((a, i) => `<circle class="${a.res.iqf >= MIN_IQF ? 'g57-ok' : 'g57-mal'}" cx="${x(i)}" cy="${y(a.res.iqf)}" r="4.5"/>`).join('')}
    ${P.map((a, i) => (P.length <= 6 || i === 0 || i === P.length - 1 || i % Math.ceil(P.length / 5) === 0) ? `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${(a.fecha || '').slice(8, 10)}/${(a.fecha || '').slice(5, 7)}</text>` : '').join('')}
  </svg><div class="g57-ley"><span><i class="iq"></i>IQF</span><span><i class="bl"></i>Block</span><span><i class="l70"></i>Mínimo ${MIN_IQF}%</span></div>`;
}
function porProductor(L) {
  const M = {};
  L.filter(a => a.res?.iqf != null).forEach(a => {
    const v = ventaDe(a); if (!v) return;
    Object.entries(v.lotes || {}).forEach(([cid, k]) => {
      const c = S.compras.find(x => x.id === cid); if (!c || !num(k)) return;
      const n = prod(c.prodId).nombre, m = M[n] ||= { n, kg: 0, iqfKg: 0, blKg: 0, ent: 0, bajo: 0 };
      m.kg += num(k); m.iqfKg += num(k) * a.res.iqf; m.blKg += num(k) * (a.res.block || 0); m.ent++; if (a.res.iqf < MIN_IQF) m.bajo++;
    });
  });
  return Object.values(M).map(m => ({ ...m, iqf: m.iqfKg / m.kg, block: m.blKg / m.kg })).sort((a, b) => a.iqf - b.iqf);
}
function comoVaHTML() {
  const L = S.analisis.filter(a => a.res);
  if (!L.length) return '';
  const T = { iqf: 0, block: 0, descarte: 0, rec: 0 };
  L.forEach(a => { T.iqf += a.res.kg?.iqf || 0; T.block += a.res.kg?.block || 0; T.descarte += a.res.kg?.descarte || 0; T.rec += a.res.kgRec || 0; });
  const tot = T.iqf + T.block + T.descarte || 1, pr = porProductor(L);
  const ult = L.slice().sort((x, y) => (y.fecha || '').localeCompare(x.fecha || '')).filter(a => a.res.iqf != null);
  const tend = ult.length >= 2 ? ult[0].res.iqf - ult[1].res.iqf : null;
  // causa que más se repite
  const C = {}; L.forEach(a => (a.res.defectos || []).forEach(d => { C[d.n] = (C[d.n] || 0) + (d.pct || 0); }));
  const causas = Object.entries(C).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return `<div class="card c57">
    <div class="c57-t">Cómo va la fruta</div>
    ${tend != null ? `<div class="c57-tend ${tend >= 0 ? 'bien' : 'mal'}">El último análisis ${tend >= 0 ? 'subió' : 'bajó'} ${pct(Math.abs(tend))} respecto al anterior</div>` : ''}
    ${graficoIQF(L)}
    <div class="an-sec">Kilos de la temporada según la planta</div>
    <div class="c57-barra"><i class="iq" style="width:${T.iqf / tot * 100}%"></i><i class="bl" style="width:${T.block / tot * 100}%"></i><i class="de" style="width:${T.descarte / tot * 100}%"></i></div>
    <div class="an-kg">${[['IQF', T.iqf], ['Block', T.block], ['Descarte', T.descarte]].map(([t, k]) => `<div><span>${t} · ${pct(k / tot * 100)}</span><b>${kgs(k)}</b></div>`).join('')}<div><span>Recibidos</span><b>${kgs(T.rec)}</b></div></div>
    ${causas.length ? `<div class="an-sec">Lo que más baja tu fruta</div>${causas.map(([n, p]) => `<div class="an-f"><span>${esc(n)}</span><b>${pct(p / L.length)} prom.</b></div>`).join('')}` : ''}
    ${pr.length ? `<div class="an-sec">Por productor</div><p class="sub" style="margin:0 0 4px">IQF de las entregas donde iba su fruta, según los kilos que puso.</p>
      ${pr.map(m => `<div class="c57-p"><div><b>${esc(m.n)}</b><small>${m.ent} entrega${m.ent === 1 ? '' : 's'} · ${kgs(m.kg)}${m.bajo ? ` · ${m.bajo} bajo ${MIN_IQF}%` : ''}</small></div><div class="c57-pv ${m.iqf >= MIN_IQF ? 'bien' : 'mal'}">${pct(m.iqf)}<small>block ${pct(m.block)}</small></div></div>`).join('')}` : ''}
  </div>`;
}
const _ha57 = hojaAnalisis;
hojaAnalisis = function () {
  _ha57.apply(this, arguments);
  const t = document.querySelector('#sheetIn .an-tot') || document.querySelector('#sheetIn .row55');
  t && t.insertAdjacentHTML('afterend', comoVaHTML());
};
if (!document.getElementById('css57')) document.head.insertAdjacentHTML('beforeend', `<style id="css57">
.c57{padding:14px;margin:12px 0}.c57-t{font-size:17px;font-weight:700;margin-bottom:6px}
.c57-tend{font-size:13.5px;font-weight:600;margin-bottom:6px}
.g57{width:100%;height:auto;display:block;margin-top:4px}.g57 text{font-size:10px;fill:var(--tx2,#888)}
.g57 polyline{fill:none;stroke-width:2.5;stroke-linejoin:round;stroke-linecap:round}.g57-iq{stroke:var(--ok,#1f8a4c)}.g57-bl{stroke:#d99a1e;stroke-dasharray:4 3}
.g57-70{stroke:var(--bad,#c62828);stroke-width:1;stroke-dasharray:3 3;opacity:.7}
.g57-ok{fill:var(--ok,#1f8a4c)}.g57-mal{fill:var(--bad,#c62828)}
.g57-ley{display:flex;gap:14px;font-size:12px;color:var(--tx2,#888);margin:4px 0 2px}.g57-ley i{display:inline-block;width:14px;height:3px;border-radius:2px;margin-right:5px;vertical-align:middle}
.g57-ley .iq{background:var(--ok,#1f8a4c)}.g57-ley .bl{background:#d99a1e}.g57-ley .l70{background:var(--bad,#c62828)}
.c57-barra{display:flex;height:12px;border-radius:7px;overflow:hidden;background:var(--card2,#eee);margin-bottom:8px}.c57-barra i{display:block;height:100%}
.c57-barra .iq{background:var(--ok,#1f8a4c)}.c57-barra .bl{background:#d99a1e}.c57-barra .de{background:var(--bad,#c62828)}
.c57-p{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid color-mix(in srgb,currentColor 8%,transparent)}
.c57-p small{display:block;font-size:12px;color:var(--tx2,#888)}.c57-pv{text-align:right;font-weight:700;font-size:17px}.c57-pv small{font-weight:400}
</style>`);
