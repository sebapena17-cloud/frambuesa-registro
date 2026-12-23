'use strict';
// v116: precios a productores. Recomienda cuánto pagarle a cada uno y por qué, y qué contestar cuando alguien pide más.
// Regla: a quien junta 50 kilos en la semana, $100 menos que la planta; al resto, $150 menos. La subida nunca se ofrece: solo si la piden.
const META116 = 50, baja10 = n => Math.floor(n / 10) * 10, KG116 = n => `${Math.round(n * 10) / 10}`.replace('.', ',') + ' kilos';
function planta116() {   // la planta que más fruta recibió en los últimos 14 días
  const V = S.ventas.filter(v => v.fecha <= HOY() && num(v.precio) > 0).sort((a, b) => b.fecha.localeCompare(a.fecha)); if (!V.length) return null;
  const G = {}; V.filter(v => v.fecha >= masDias(V[0].fecha, -14)).forEach(v => G[v.compId] = (G[v.compId] || 0) + (num(v.kgEnv) || num(v.cajas)));
  const i = Object.keys(G).sort((a, b) => G[b] - G[a])[0], c = comp(i); return { c, precio: num(c.precio) || num(V.find(v => v.compId === i).precio) };
}
const kilos116 = pid => { const l = lunes(HOY()), k = (a, b) => suma(S.compras.filter(c => c.prodId === pid && c.fecha >= a && c.fecha <= b), kgNeto); return Math.max(k(l, HOY()), k(masDias(l, -7), masDias(l, -1))); };
// Un precio acordado "desde el lunes" queda esperando y entra solo ese día
function aplica116() { if (esSec()) return; const L = S.productores.filter(p => p.prox && p.prox.desde <= HOY()); if (!L.length) return; L.forEach(p => { p.precio = p.prox.precio; delete p.prox; p._mod = new Date().toISOString(); }); guardar(); }
function datos116(p) {
  const P = planta116(); if (!P) return null; const k = kilos116(p.id), hoy = num(p.precio) || num(S.cfg.precioKg), prox = p.prox, grande = k >= META116, meta = baja10(P.precio - (grande ? 100 : 150));
  const tope = baja10(P.precio - (grande ? 80 : 120));   // solo conviene bajar a quien está sobre el límite
  return { p, nom: p.nombre.trim(), P: P.precio, planta: P.c.nombre.trim(), k, hoy, prox, grande, meta, tope, rec: hoy > tope && !prox ? Math.max(meta, hoy - 50) : hoy };
}
const lista116 = () => S.productores.map(datos116).filter(d => d && d.k > 0 && d.hoy).sort((a, b) => (b.hoy - b.rec) * b.k - (a.hoy - a.rec) * a.k || b.k - a.k);
const sem116 = n => clp(Math.round(n / 10) * 10), prox116 = () => largo98(masDias(lunes(HOY()), 7));
const _ai116 = armarInicio;
armarInicio = function () {
  aplica116(); const r = _ai116.apply(this, arguments); if (esSec()) return r; const main = document.querySelector('#app main'), L = lista116(); if (!main || !L.length || main.querySelector('.pr116')) return r;
  const n = L.filter(d => d.rec < d.hoy).length, h = `<section class="cj93 pr116"><span class="cj93-h"><b>Precios a productores</b><button type="button" onclick="hojaPrecios116()">Ver ›</button></span><p>${n ? `${n} ${n === 1 ? 'recomendación' : 'recomendaciones'}` : 'Están bien así'}</p><button type="button" class="btn" onclick="quien116()">Me pidieron más precio</button></section>`;
  const c = main.querySelector('.t111'); c ? c.insertAdjacentHTML('afterend', h) : main.insertAdjacentHTML('beforeend', h); return r;
};
function hojaPrecios116() {
  const L = lista116(); if (!L.length) return; const g = suma(L, d => (d.hoy - d.rec) * d.k);
  hoja(`<h3>Precios a productores</h3><p class="sub">${esc(L[0].planta)} te paga ${clp(L[0].P)} el kilo. Míralo a solas, sale lo que ganas.</p>${g > 0 ? `<div class="n116"><b>${sem116(g)}</b><span>más a la semana si haces estos cambios</span></div>` : ''}
   ${L.map(d => `<div class="ln98" onclick="detalle116('${d.p.id}')"><span><b>${esc(d.nom)}</b><small>${KG116(d.k)} a la semana</small></span><span class="f116"><b class="${d.rec < d.hoy ? 'baja' : ''}">${d.rec < d.hoy ? `Baja a ${clp(d.rec)}` : `${d.prox ? '' : 'Deja '}${clp(d.hoy)}`}</b>${d.rec < d.hoy ? `<small>hoy ${clp(d.hoy)}</small>` : d.prox ? `<small>${clp(d.prox.precio)} desde el ${dm98(d.prox.desde)}</small>` : ''}</span></div>`).join('')}
   <button class="btn p" onclick="quien116()">Me pidieron más precio</button><button class="btn" onclick="cerrar()">Cerrar</button>`);
}
const por116 = L => `<ul class="q116">${L.filter(Boolean).map(x => `<li>${x}</li>`).join('')}</ul>`, decir116 = t => `<h2>Qué decirle</h2><blockquote class="d116">${t}</blockquote>`;
function detalle116(pid) {
  const d = datos116(prod(pid)), baja = d.rec < d.hoy, gana = x => clp(d.P - x);
  const porq = [`Hoy te deja ${gana(d.hoy)} por kilo, unos ${sem116((d.P - d.hoy) * d.k)} a la semana.`,
    baja ? `A ${clp(d.rec)} te dejaría ${gana(d.rec)}, unos ${sem116((d.P - d.rec) * d.k)}.` : '',
    d.grande ? 'Junta 50 kilos o más, por eso le puedes pagar mejor que al resto.' : `Junta ${KG116(d.k)}. El precio más alto es para quien llega a 50.`,
    !baja && d.hoy < d.meta ? 'Hay espacio para subir, pero no lo ofrezcas. Espera a que lo pida.' : '',
    `Si pide más, tu límite es ${clp(Math.max(d.tope, d.rec))}.`];
  hoja(`<h3>${esc(d.nom)}</h3><div class="n116"><b>${clp(d.rec)}</b><span>${baja ? `desde el lunes ${prox116()}, hoy le pagas ${clp(d.hoy)}` : d.prox ? `cambia solo a ${clp(d.prox.precio)} el ${largo98(d.prox.desde)}` : 'déjalo como está'}</span></div><h2>Por qué</h2>${por116(porq)}
   ${baja ? decir116(`Le quería avisar con tiempo: desde el lunes le puedo pagar ${clp(d.rec)} el kilo. A ${clp(d.hoy)} no me están dando los números. ¿Le parece?`) + `<p class="sub">Dilo antes de que coseche, nunca pesando.</p><button class="btn p" onclick="lunes116('${pid}',${d.rec})">Aceptó ${clp(d.rec)}</button>` : ''}
   <button class="btn" onclick="pide116('${pid}')">Me pidió más precio</button><button class="btn" onclick="hojaPrecios116()">Volver</button>`);
}
function quien116() { const L = lista116(); hoja(`<h3>¿Quién te pidió más?</h3>${L.map(d => `<button type="button" class="p98" onclick="pide116('${d.p.id}')"><span><b>${esc(d.nom)}</b><small>Hoy ${clp(d.hoy)}</small></span></button>`).join('')}<button class="btn" onclick="cerrar()">Cerrar</button>`); }
function pide116(pid) {
  const d = datos116(prod(pid));
  hoja(`<h3>${esc(d.nom)} pide más</h3><label for="px116">Cuánto pide por kilo</label><input id="px116" inputmode="numeric" placeholder="${d.hoy + 50}" onkeydown="if(event.key==='Enter')ver116('${pid}')"><label>¿Otro comprador le ofrece ese precio?</label><div class="seg" id="ot116">${['No', 'Sí'].map((t, i) => `<button type="button" class="${i ? '' : 'on'}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===this))">${t}</button>`).join('')}</div>
   <button class="btn p" onclick="ver116('${pid}')">Qué hago</button><button class="btn" onclick="cerrar()">Cerrar</button>`); setTimeout(() => $('#px116')?.focus(), 80);
}
const val116 = i => Number(String($(i).value).replace(/\D/g, ''));
function ver116(pid) { const x = val116('#px116'); if (x < 1000 || x > 9999) return toast('Escribe el precio, por ejemplo 2650'); resp116(pid, x, $('#ot116 .on').textContent === 'Sí'); }
function decide116(d, x, otro) {
  const tope = d.tope + (otro ? 30 : 0), m0 = d.P - d.hoy, m = d.P - x, extra = (x - d.hoy) * d.k, gr = baja10(d.P - 100);
  const cuesta = `Subirle te cuesta ${sem116(extra)} a la semana.`, queda = m > 0 ? `A ${clp(x)} ganas ${clp(m)} por kilo. Hoy ganas ${clp(m0)}.` : `A ${clp(x)} ${m < 0 ? `pierdes ${clp(-m)} por kilo` : 'no ganas nada'}: la planta te paga ${clp(d.P)}.`;
  const igual = m > 0 && m0 > m ? `Para ganar lo mismo que hoy, tendría que juntar ${KG116(Math.ceil(d.k * m0 / m))} a la semana. Hoy junta ${KG116(d.k)}.` : '', pierde = m0 > 0 ? `Si se va, dejas de ganar ${sem116(m0 * d.k)} a la semana.` : '';
  const junte = d.grande ? '' : ` Pero si me junta 50 kilos en la semana, le pago ${clp(gr)}.`;
  if (x <= d.hoy) return { c: 'si', tit: 'Ya le pagas eso', sub: `Hoy le pagas ${clp(d.hoy)}`, fin: d.hoy, porq: ['No hay nada que subir.'], di: `Ya le estoy pagando ${clp(d.hoy)}, estamos bien ahí.` };
  if (x <= d.meta) return { c: 'si', tit: 'Dile que sí', sub: 'Pero pídele algo a cambio', fin: x, porq: [queda, cuesta, 'Sigue siendo un buen precio para ti.'], di: `Ya, le dejo el kilo a ${clp(x)}. A cambio necesito que me entregue toda su fruta a mí.` };
  if (x <= tope) { const a = Math.max(d.hoy, d.meta), sube = a > d.hoy;
    return { c: 'neg', tit: sube ? `Ofrécele ${clp(a)} primero` : `Primero mantén ${clp(d.hoy)}`, sub: `Si insiste, puedes llegar a ${clp(x)}`, fin: a, porq: [queda, cuesta, otro ? pierde + ' Por eso vale la pena ceder un poco.' : 'Nadie más le ofrece eso, así que no hay apuro en ceder.'], di: sube ? `A ${clp(x)} quedo muy justo. Le puedo llegar a ${clp(a)} si me asegura toda la fruta de la semana.` : `Por ahora no puedo subir de ${clp(d.hoy)}.${junte || ' Si me asegura más kilos, lo conversamos.'}` }; }
  const a = Math.max(d.hoy, d.meta), max = Math.max(d.hoy, tope), sube = a > d.hoy;
  return { c: 'no', tit: 'Dile que no', sub: max > a ? `Parte en ${clp(a)}. Tu máximo es ${clp(max)}, no se lo digas` : `Quédate en ${clp(a)}`, fin: a, porq: [queda, igual, pierde, otro ? `Si de verdad le pagan ${clp(x)}, deja que venda allá. Es mejor que trabajar casi gratis.` : ''], di: `A ${clp(x)} no me dan los números. ${sube ? `Le puedo llegar a ${clp(a)}` : `Le mantengo los ${clp(a)}`}, con el pago todos los lunes.${a < gr ? junte : ''}` };
}
function resp116(pid, x, otro) {
  const d = datos116(prod(pid)), r = decide116(d, x, otro);
  hoja(`<h3>${esc(d.nom)} pide ${clp(x)}</h3><div class="n116 ${r.c}"><b>${r.tit}</b><span>${r.sub}</span></div>${decir116(r.di)}<h2>Por qué</h2>${por116(r.porq)}
   <label for="fin116">En cuánto quedaron</label><input id="fin116" inputmode="numeric" value="${r.fin}"><button class="btn p" onclick="cierra116('${pid}',0,${x})">Guardar precio</button><button class="btn" onclick="pide116('${pid}')">Volver</button>`);
}
function lunes116(pid, x) {
  const p = S.productores.find(q => q.id === pid), desde = masDias(lunes(HOY()), 7); if (!p) return;
  (p.tratos ||= []).push({ fecha: HOY(), antes: num(p.precio) || num(S.cfg.precioKg), pidio: '', quedo: x, desde }); p.prox = { precio: x, desde }; p._mod = new Date().toISOString(); guardar(); hojaPrecios116(); render(); try { sonar('ok'); } catch { } toast(`${p.nombre.trim()}: ${clp(x)} desde el lunes ${largo98(desde)}`);
}
function cierra116(pid, x, pidio) {
  x = x || val116('#fin116'); if (x < 1000 || x > 9999) return toast('Revisa el precio'); const p = S.productores.find(q => q.id === pid), P = planta116().precio; if (!p) return;
  if (x >= P && !confirm(`La planta te paga ${clp(P)}. A ${clp(x)} no ganas nada con ${p.nombre.trim()}. ¿Guardar igual?`)) return;
  (p.tratos ||= []).push({ fecha: HOY(), antes: num(p.precio) || num(S.cfg.precioKg), pidio: pidio || '', quedo: x }); p.precio = x; delete p.prox; p._mod = new Date().toISOString(); guardar(); cerrar(); render(); try { sonar('ok'); } catch { } toast(`${p.nombre.trim()}: ${clp(x)} en las próximas compras`);
}
const _td116 = todo107; todo107 = function () { const r = _td116.apply(this, arguments); if (esSec() || typeof r !== 'string') return r; const L = lista116(); return L.length ? `PRECIOS RECOMENDADOS A PRODUCTORES (${L[0].planta} paga ${clp(L[0].P)}; la subida no se ofrece, solo se conversa si la piden): ${L.map(d => `${d.nom}: hoy ${clp(d.hoy)}, recomendado ${clp(d.rec)}, límite si pide ${clp(Math.max(d.tope, d.rec))}, ${KG116(d.k)} a la semana`).join('; ')}. En Inicio, Precios a productores está el detalle y el botón Me pidieron más precio.\n` + r : r; };
document.head.insertAdjacentHTML('beforeend', `<style>
.pr116 .cj93-h button{min-height:44px;margin:-12px 0;padding:0;border:0;background:none;color:var(--tx2);font:inherit;font-size:15px;cursor:pointer}.pr116 p{margin:8px 0 12px;font-size:17px;color:var(--tx2)}.pr116 .btn{margin:0;background:color-mix(in srgb,var(--tx) 8%,transparent)}
.n116{margin:14px 0;padding:18px;border-radius:18px;background:color-mix(in srgb,var(--tx) 7%,transparent)}.n116 b{display:block;font-size:32px;line-height:1.05;letter-spacing:-.02em}.n116 span{display:block;margin-top:6px;font-size:16px;color:var(--tx2)}.n116.si b{color:var(--ok)}.n116.no b{color:var(--bad)}
.f116{text-align:right}.f116 .baja{color:var(--ok)}.q116{margin:0;padding:0;list-style:none}.q116 li{padding:11px 0;border-top:1px solid var(--line);font-size:16px;line-height:1.35}.d116{margin:0;padding:15px 17px;border-radius:18px 18px 18px 5px;background:color-mix(in srgb,var(--ok) 14%,transparent);font-size:17px;line-height:1.4}
</style>`);
render();
