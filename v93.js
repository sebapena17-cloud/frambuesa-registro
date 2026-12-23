'use strict';
// v93: Inicio más limpio. Arriba, las cajas de la casa por color, a la vista. Todos los avisos juntos en una sola
// línea que se abre hacia abajo, ordenados por tema, y cada uno se toca para ir a resolverlo.
let AVISOS93 = false;

function tarjetaCajas93() {
  const s = stockCajas(), min = num(S.cfg.cajasMin), poco = s.n !== null && s.n <= min;
  const pie = s.n === null ? 'Cuéntalas una vez y la app las va descontando sola' : !s.col ? 'Cuéntalas de nuevo para separar azules y verdes' : `Contadas el ${fec(s.con.fecha).slice(0, 5)}${poco ? ' · quedan pocas' : ''}`;
  return `<button type="button" class="cj93" onclick="hojaStock()"><span class="cj93-h"><b>Cajas en la casa</b><span>${s.n === null ? 'Contar' : s.n + ' en total'} ›</span></span>
   ${s.col ? `<span class="cj93-c">${COL91().slice().sort().map(c => `<span class="${c}"><b>${s.col[c]}</b><small>${plural91(c)}</small></span>`).join('')}</span>${s.sin ? `<span class="cj93-p">${Math.abs(s.sin)} ${s.sin > 0 ? 'más' : 'menos'} sin color anotado</span>` : ''}` : ''}
   <span class="cj93-p ${poco && s.col ? 'mal' : ''}">${pie}</span></button>`;
}

// ---- Avisos con destino ----
const plano93 = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.trim(); };
function avisos93() {
  const G = { Urgente: [], 'Por pagar': [], 'Por cobrar': [], 'Cajas por devolver': [], Otros: [] }, r = finanzas();
  pagosTocan().forEach(x => G['Por pagar'].push({ t: prod(x.pid).nombre, d: x.n === 1 ? '1 vale' : x.n + ' vales', m: clp(x.monto), on: 'hojaDiaPago()' }));
  r.cobrar.forEach(x => G['Por cobrar'].push({ t: comp(x.v.compId).nombre, d: `Entrega del ${fec(x.v.fecha).slice(0, 5)} · vence el ${fec(x.vence).slice(0, 5)}`, m: clp(x.monto), on: `editVenta('${x.v.id}')` }));
  const nubeOk = NB.rol === 'dueno' && NB.ult && Date.now() - new Date(NB.ult) < 7 * 864e5;
  alertas().forEach(([tipo, h]) => {
    const t = plano93(h); let m;
    if (/^Le debes \$/.test(t) || / te debe \$/.test(t)) return;            // ya van arriba, completos
    if (/descargado un respaldo/.test(t)) { if (!nubeOk) G.Urgente.push({ t: 'Tus datos no están respaldados', d: 'Activa el respaldo en internet', on: "ir('caja')" }); else G.Otros.push({ t: 'Guarda la copia de la semana', d: 'Un archivo con todo, para tu iCloud', on: 'hojaNube90()' }); return; }
    if ((m = t.match(/^Le debes a (.+): (.+)\.$/))) return G['Cajas por devolver'].push({ t: m[1], m: m[2], on: "ir('mas/envases')" });
    if ((m = t.match(/^Te quedan (-?\d+) cajas vacías/))) return G.Urgente.push({ t: `Quedan ${m[1]} cajas vacías`, d: 'Ve a buscar más antes de salir a comprar', on: 'hojaStock()' });
    const v = t.match(/^Falta la guía de la venta N° (\S+)/), venta = v && S.ventas.find(x => x.guiaPend && String(x.folio) === v[1]);
    const on = venta ? `editVenta('${venta.id}')` : /cuadras el banco/.test(t) ? "cuadrar('banco')" : /cuadras el efectivo/.test(t) ? "cuadrar('efectivo')" : /Finanzas|alcanza/.test(t) ? "ir('mas/finanzas')" : /sin vender/.test(t) ? "ir('vender')" : /cajas/.test(t) ? "ir('mas/envases')" : /SAG/.test(t) ? "ir('comprar')" : '';
    G[tipo === 'bad' ? 'Urgente' : 'Otros'].push({ t, on });
  });
  return G;
}
const _ai93 = armarInicio;
armarInicio = function () {
  _ai93.apply(this, arguments);
  const main = document.querySelector('#app main'); if (!main || main.querySelector('.cj93')) return;
  // Filas repetidas: las cajas ahora van en su tarjeta
  main.querySelectorAll('.libro .f').forEach(f => { if (/^Cajas (vacías en la casa|en tu poder)/.test(f.textContent.trim())) f.remove(); });
  // Sacar la lista larga y los avisos sueltos, y juntarlos
  const G = avisos93();
  main.querySelectorAll('.al').forEach(e => e.remove());
  main.querySelectorAll('h2').forEach(h => { if (h.textContent.trim() === 'Avisos') h.remove(); });
  main.querySelectorAll(':scope > .aviso[onclick]').forEach(e => { const [a, ...b] = e.textContent.split('·'); G.Urgente.push({ t: a.trim(), d: b.join('·').trim().replace(/^./, c => c.toUpperCase()), on: e.getAttribute('onclick') }); e.remove(); });
  const n = suma(Object.values(G), L => L.length), u = G.Urgente.length;
  const res = [u ? `${u} urgente${u === 1 ? '' : 's'}` : '', G['Por pagar'].length ? `${G['Por pagar'].length} por pagar` : '', G['Por cobrar'].length ? `${G['Por cobrar'].length} por cobrar` : '', G['Cajas por devolver'].length ? 'cajas por devolver' : ''].filter(Boolean).join(' · ');
  main.insertAdjacentHTML('afterbegin', tarjetaCajas93() + (n ? `<section class="av93 ${AVISOS93 ? 'ab' : ''}"><button type="button" class="av93-h" aria-expanded="${AVISOS93}" onclick="abrirAvisos93(this)"><span class="av93-n ${u ? 'mal' : ''}">${n}</span><span class="av93-t"><b>Avisos</b><small>${res}</small></span><i></i></button>
   <div class="av93-c"><div>${Object.entries(G).filter(([, L]) => L.length).map(([g, L]) => `<h4>${g}</h4>${L.map(x => `<button type="button" class="av93-f" ${x.on ? `onclick="${esc(x.on)}"` : 'disabled'}><span><b>${esc(x.t)}</b>${x.d ? `<small>${esc(x.d)}</small>` : ''}</span>${x.m ? `<em>${esc(x.m)}</em>` : ''}${x.on ? '<i>›</i>' : ''}</button>`).join('')}`).join('')}</div></div></section>` : ''));
  main.querySelector('.av93-c')?.toggleAttribute('inert', !AVISOS93);
};
function abrirAvisos93(b) {
  AVISOS93 = !AVISOS93; const s = b.parentNode;
  s.classList.toggle('ab', AVISOS93); b.setAttribute('aria-expanded', AVISOS93); s.querySelector('.av93-c').toggleAttribute('inert', !AVISOS93);
}
document.head.insertAdjacentHTML('beforeend', `<style>
.cj93{display:block;width:100%;text-align:left;font:inherit;color:var(--tx);background:var(--card);border:0;border-radius:20px;padding:16px;margin:0 0 12px;cursor:pointer}
.cj93-h{display:flex;justify-content:space-between;align-items:baseline;gap:12px}.cj93-h b{font-size:17px}.cj93-h span{color:var(--tx2);font-size:15px;white-space:nowrap}
.cj93-c{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.cj93-c>span{display:flex;align-items:baseline;gap:8px;border-radius:14px;padding:10px 14px;color:#fff}
.cj93-c .Azul{background:#2459bd}.cj93-c .Verde{background:#1f7a42}
.cj93-c b{font-size:32px;line-height:1.1;font-weight:700;letter-spacing:-.02em}.cj93-c small{font-size:15px;font-weight:600}
.cj93-p{display:block;color:var(--tx2);font-size:14px;margin-top:10px}.cj93-p.mal{color:var(--bad)}
.av93{background:var(--card);border-radius:20px;margin:0 0 12px;overflow:hidden}
.av93-h{display:flex;align-items:center;gap:12px;width:100%;padding:14px 16px;background:none;border:0;font:inherit;color:var(--tx);text-align:left;cursor:pointer}
.av93-n{min-width:30px;height:30px;padding:0 8px;border-radius:15px;background:var(--card2);display:grid;place-items:center;font-weight:700;font-size:15px}.av93-n.mal{background:var(--bad);color:#fff}
.av93-t{flex:1;min-width:0}.av93-t b{display:block;font-size:17px}.av93-t small{display:block;color:var(--tx2);font-size:14px}
.av93-h i{width:9px;height:9px;border-right:2px solid var(--tx2);border-bottom:2px solid var(--tx2);transform:rotate(45deg);transition:transform .25s;margin:-4px 4px 0 0}.av93.ab .av93-h i{transform:rotate(-135deg);margin-top:4px}
.av93-c{display:grid;grid-template-rows:0fr;transition:grid-template-rows .28s cubic-bezier(.2,.8,.2,1)}.av93.ab .av93-c{grid-template-rows:1fr}.av93-c>div{overflow:hidden;min-height:0}
.av93 h4{margin:0;padding:12px 16px 4px;font-size:14px;font-weight:600;color:var(--tx2)}
.av93-f{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:9px 16px;background:none;border:0;border-top:1px solid var(--line);font:inherit;color:var(--tx);text-align:left;cursor:pointer}
.av93 h4+.av93-f{border-top:0}.av93-f:active{background:var(--card2)}.av93-f>span{flex:1;min-width:0}.av93-f b{display:block;font-size:16px;font-weight:600}.av93-f small{display:block;color:var(--tx2);font-size:14px}
.av93-f em{font-style:normal;font-weight:700;font-size:16px;white-space:nowrap}.av93-f i{font-style:normal;color:var(--tx2)}
@media (prefers-reduced-motion:reduce){.av93-c,.av93-h i{transition:none}}
</style>`);
render();
