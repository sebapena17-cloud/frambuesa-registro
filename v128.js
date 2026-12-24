'use strict';
// v128: Sí o No claro, con las horas, el porqué y a quién llamar primero. La regla está en el núcleo de v112 y en la nube.
DIC112.tarde = 'Sí'; DIC112.duda = 'Espera';
const FER128 = { '12-25': 'Navidad', '01-01': 'Año Nuevo' };
acuerdo121 = function (d) { const a = 'ac' in d ? d.ac : d.n - d.mal, p = a / d.n; return { a, t: p >= .85 && diasEntre(HOY(), d.f) <= 3 ? 'Casi seguro' : p >= .65 ? 'Lo más probable' : 'Puede cambiar' }; };
function decide128(d, x) {
  const si = d.v === 'si' || d.v === 'tarde', esp = d.v === 'duda', a = acuerdo121(d), dia = d.f === HOY() ? 'Hoy' : d.f === tMas(HOY(), 1) ? 'Mañana' : cap112(tNom(d.f)), hs = si && d.va && !d.visto ? `de ${d.va[0]} a ${d.v === 'tarde' ? Math.min(d.va[1], d.hora || 15) : d.va[1]}` : '';
  return `<div class="sn128 ${si ? 'si' : esp ? 'es' : 'no'}"><strong>${si ? 'Sí' : esp ? 'Espera' : 'No'}</strong><span><b>${dia}${hs ? ', ' + hs : si ? ' se cosecha' : esp ? '' : ' no se cosecha'}</b><small>${d.visto ? 'Lo dice el productor' : `${a.t}, ${a.a} de ${d.n} de acuerdo`}</small></span></div>
   <p class="qh127">${x.c}</p>${FER128[d.f.slice(5)] ? `<p class="fe128">Es ${FER128[d.f.slice(5)]}. Llama antes a la planta y pregunta si recibe.</p>` : ''}
   <div class="hr128" role="img" aria-label="Horas secas para cosechar">${[7, 8, 9, 10, 11, 12, 13, 14].map(h => `<span class="${d.sec[h] / d.n >= .6 ? 's' : 'm'}"><i></i><small>${h}</small></span>`).join('')}</div><div class="le127"><span><i class="v"></i>Seca</span><span><i class="a"></i>Mojada o lloviendo</span></div>`;
}
// Días desde la última compra y cajas que suele entregar
function ritmo128(p, f) {
  const C = S.compras.filter(c => c.prodId === p.id).sort((a, b) => a.fecha < b.fecha ? 1 : -1); if (!C.length) return null;
  const X = {}; C.forEach(c => { X[c.fecha] = (X[c.fecha] || 0) + num(c.bandejas); }); const V = Object.values(X).slice(0, 3);
  return { d: diasEntre(C[0].fecha, f), cj: Math.round(V.reduce((a, b) => a + b, 0) / V.length) };
}
function quien128(d) {
  const si = d.v === 'si' || d.v === 'tarde', obj = si ? d : dias112().find(x => x.f > d.f && (x.v === 'si' || x.v === 'tarde')); if (!obj) return `<button type="button" class="btn p" onclick="avisa112('${d.f}')">Avisar a los productores</button>`;
  const L = lista111().map(p => ({ p, r: ritmo128(p, obj.f) })).filter(e => e.r).sort((a, b) => b.r.d - a.r.d || b.r.cj - a.r.cj);
  return `<section class="cj93 qn128"><h2>${si ? 'A quién llamar primero' : `Para el ${tNom(obj.f)}, a quién primero`}</h2>${L.map(({ p, r }, i) => { const n = num111(p.tel), nom = esc(p.nombre.trim().split(' ')[0]); return `<div><em>${i + 1}</em><span><b>${nom}</b><small>${r.d} días sin comprarle, cerca de ${r.cj} cajas</small></span>${n ? `<a href="https://wa.me/${n.slice(1)}?text=${encodeURIComponent(msj112(p, d))}" target="_blank" rel="noopener">Avisar</a>` : `<button type="button" onclick="tel111('${p.id}')">Poner número</button>`}</div>`; }).join('')}
   ${L.some(e => e.r.d > 3) ? '<p>Con más de 3 días, pregunta si ya cosechó y si la fruta sigue firme.</p>' : ''}</section>`;
}
document.head.insertAdjacentHTML('beforeend', `<style>
.sn128{display:flex;align-items:center;gap:16px}.sn128>strong{flex:none;min-width:104px;padding:10px 14px;border-radius:20px;text-align:center;font-size:52px;line-height:1.05;letter-spacing:-.03em;color:#fff;background:#D93025}.sn128.si>strong{background:#16935A}.sn128.es>strong{font-size:28px;background:#9A6700}.sn128 b{display:block;font-size:21px;line-height:1.2}.sn128 small{display:block;margin-top:3px;font-size:15px;color:var(--tx2)}
.g127 .fe128{margin-top:10px;padding:10px 12px;border-radius:12px;font-size:16px;font-weight:600;background:color-mix(in srgb,#F3B229 22%,transparent)}
.hr128{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin-top:14px}.hr128 span{display:block;text-align:center}.hr128 i{display:block;height:26px;border-radius:8px;background:#4A90E2}.hr128 .s i{background:#16935A}.hr128 small{font-size:13px;color:var(--tx2)}.le127 .v{background:#16935A}
.qn128>div{display:flex;align-items:center;gap:12px;min-height:58px;border-top:1px solid var(--line)}.qn128 em{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:700;font-size:15px;background:color-mix(in srgb,var(--tx) 10%,transparent)}.qn128 span{flex:1;min-width:0}.qn128 span b{display:block;font-size:17px}.qn128 span small{display:block;font-size:14px;line-height:1.25;color:var(--tx2)}.qn128 a,.qn128 button{flex:none;display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border:0;border-radius:13px;font:inherit;font-size:15px;font-weight:700;color:#fff;background:#1F8F4E;text-decoration:none}.qn128 button{color:var(--tx);background:color-mix(in srgb,var(--tx) 10%,transparent)}.qn128 p{margin:8px 0 0;font-size:14px;color:var(--tx2)}
</style>`);
render();
