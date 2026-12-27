'use strict';
// v76: (1) Libro de pagos: todos los pagos de la semana, el mes, el año o todo, como un libro que se pasa de lado,
// con el detalle de cada vale (kilos, cajas, precio) y todas las fotos (pesa, fruta, vale, entrega). Se pueden
// quitar fotos equivocadas y compartir como documento.
// (2) Si después de pagar quedan menos de $10 (no hay moneda), se cierran solos a tu favor.

// ---------- El pago semanal se redondea y lo que sobra se cierra solo ----------
// En efectivo se paga en centenas, así no hay que juntar monedas de $10 ni $50. Con cuenta en el banco, en decenas.
function autoRedondeo76() {
  const P = {}, k = cortePago(); S.compras.forEach(c => { const d = debeCompra(c); if (d > 0.5) (P[c.prodId + (c.fecha < k ? '|cerrada' : '')] ||= []).push(c); }); // cada semana por separado
  let n = 0;
  Object.values(P).forEach(L => {
    const tot = suma(L, debeCompra); if (!(tot > 0.5 && tot < paso76(L[0].prodId))) return;
    if (!L.some(c => (c.pagos || []).length)) return; // solo si ya se le pagó algo
    L.forEach(c => { const d = Math.round(debeCompra(c) * 100) / 100; if (d > 0) { (c.descPlanta ||= []).push({ fecha: HOY(), monto: d, redondeo: true, nota: 'Redondeo del pago, sin monedas chicas' }); c._mod = new Date().toISOString(); n++; } });
  });
  if (n) guardar();
  return n;
}
const _cp76 = confirmarPago;
confirmarPago = function () { _cp76.apply(this, arguments); if (!PAGO) autoRedondeo76(); };
const _ent76 = entregado75;
entregado75 = function () { _ent76.apply(this, arguments); autoRedondeo76(); };
setTimeout(() => { if (autoRedondeo76()) render(); }, 800);

// ---------- Libro de pagos ----------
const LIB = { per: 'mes' };
function filtroLib(p) {
  const h = HOY();
  if (p === 'semana') { const i = lunes(h), fin = masDias(i, 6); return [f => f >= i && f <= fin, `Semana del ${fec(i)} al ${fec(fin)}`]; }
  if (p === 'mes') return [f => f.slice(0, 7) === h.slice(0, 7), 'Mes ' + h.slice(5, 7) + '-' + h.slice(0, 4)];
  if (p === 'anio') return [f => f.slice(0, 4) === h.slice(0, 4), 'Año ' + h.slice(0, 4)];
  return [() => true, 'Todos los pagos'];
}
const pagosLib = p => { const [f] = filtroLib(p); return gruposPagos().filter(g => f(g.fecha)).sort((a, b) => a.fecha.localeCompare(b.fecha)); };
function fotosDeGrupo(g) {
  const C = [...g.cs], vistas = new Set(), L = [];
  const add = (f, t) => { if (f && f.id && !vistas.has(f.id)) { vistas.add(f.id); L.push({ id: f.id, tipo: t || f.tipo || 'Foto' }); } };
  C.forEach(c => (c.fotos || []).forEach(f => add(f)));
  S.cfg.sobres.filter(s => s.pid === g.pid && (s.entregado === g.fecha || s.fecha === g.fecha)).forEach(s => (s.fotos || []).forEach(f => add(f, 'Sobre')));
  return L;
}
function hojaLibro(p) {
  if (p) LIB.per = p;
  const G = pagosLib(LIB.per), [, tit] = filtroLib(LIB.per);
  hoja(`<h3>Libro de pagos</h3><p class="sub">Cada pago como una página: los vales, los kilos, las cajas y todas las fotos. Se pasa de lado como un libro.</p>
  <div class="chips">${[['semana', 'Semana'], ['mes', 'Mes'], ['anio', 'Año'], ['todo', 'Todo']].map(([k, t]) => `<button class="${LIB.per === k ? 'on' : ''}" onclick="hojaLibro('${k}')">${t}</button>`).join('')}</div>
  <div class="card" style="text-align:center"><span class="sub">${tit}</span><br><b style="font-size:34px">${clp(suma(G, g => g.efe + g.tra))}</b><div class="sub">${G.length} pago${G.length === 1 ? '' : 's'} · ${kg3(suma(G, g => suma([...g.cs], kgNeto)))}</div></div>
  ${G.length ? `<button class="btn p" onclick="abrirLibro()">Abrir libro</button><button class="btn" onclick="compartirLibro()">Compartir como documento</button>` : '<p class="empty">No hay pagos en este período.</p>'}
  <button class="btn" onclick="cerrar()">Cerrar</button>`);
}
function paginaPago76(g, i, n, conFotos) {
  const C = [...g.cs].sort((a, b) => a.fecha.localeCompare(b.fecha)), nombre = prod(g.pid).nombre;
  const sob = S.cfg.sobres.find(s => s.pid === g.pid && s.estado === 'entregado' && s.entregado === g.fecha);
  const fila = (a, b) => `<div class="fila55"><span>${a}</span><b>${b}</b></div>`;
  const vales = C.map(c => { const tara = num(c.tara ?? S.cfg.taraBandeja), caj = num(c.bandejas);
    return `<div class="vale75"><div class="vh75"><b>Vale N° ${esc(c.folio || 's/n')}</b><span>${fec(c.fecha)}</span></div>
     ${fila('Kilos brutos', kg3(num(c.bruto)))}${fila(`${caj} caja${caj === 1 ? '' : 's'} × ${String(tara).replace('.', ',')} kg`, '− ' + kg3(caj * tara))}${fila('Kilos netos', kg3(kgNeto(c)))}
     ${fila(`${kg3(kgPagar(c))} × ${clp(num(c.precio))}`, clp(totalCompra(c)))}
     ${(c.descPlanta || []).filter(d => d.redondeo).map(d => fila('Redondeo, sin monedas chicas', '− ' + clp(num(d.monto)))).join('')}</div>`; }).join('');
  const F = fotosDeGrupo(g);
  return `<section class="pg76"><div class="pgin76">
   <div class="sub">Pago ${i} de ${n} · ${fec(g.fecha)}</div>
   <h2 class="h76">${esc(nombre)}</h2>
   <div class="big76">${clp(g.efe + g.tra)}</div>
   <div class="sub">${g.efe ? 'Efectivo ' + clp(g.efe) : ''}${g.efe && g.tra ? ' · ' : ''}${g.tra ? 'Transferencia ' + clp(g.tra) : ''} · ${kg3(suma(C, kgNeto))} netos · ${suma(C, c => num(c.bandejas))} cajas</div>
   ${vales}
   ${sob ? `<div class="sub" style="margin-top:6px">Sobre: ${billTxt(Object.assign({ mon: 0 }, sob.bill))}</div>` : ''}
   <h3 class="h76s">Fotos (${F.length})</h3>
   ${F.length ? `<div class="fot76">${F.map(f => conFotos ? `<figure><img src="${conFotos[f.id] || ''}"><figcaption>${esc(f.tipo)}</figcaption></figure>`
      : `<figure><img data-f="${f.id}" onclick="verFoto('${f.id}')" alt=""><figcaption>${esc(f.tipo)} <button class="x76" onclick="quitarFotoLib('${f.id}')">Quitar</button></figcaption></figure>`).join('')}</div>` : '<p class="sub">Este pago no tiene fotos.</p>'}
  </div></section>`;
}
function portada76(G, tit) {
  const P = {}; G.forEach(g => { const x = P[g.pid] ||= { n: prod(g.pid).nombre, m: 0, kg: 0 }; x.m += g.efe + g.tra; x.kg += suma([...g.cs], kgNeto); });
  return `<section class="pg76"><div class="pgin76"><div class="sub">${esc((S.cfg.empresa || {}).nombre || 'Mi Frambuesa')}</div><h2 class="h76">Libro de pagos</h2><div class="sub">${tit}</div>
   <div class="big76">${clp(suma(G, g => g.efe + g.tra))}</div><div class="sub">${G.length} pagos · ${kg3(suma(G, g => suma([...g.cs], kgNeto)))} netos</div>
   <div style="margin-top:12px">${Object.values(P).sort((a, b) => b.m - a.m).map(x => `<div class="fila55"><span>${esc(x.n)} · ${kg3(x.kg)}</span><b>${clp(x.m)}</b></div>`).join('')}</div>
   <p class="sub" style="margin-top:16px">Pasa a la derecha para ver cada pago.</p></div></section>`;
}
function abrirLibro(irA) {
  const G = pagosLib(LIB.per), [, tit] = filtroLib(LIB.per);
  document.getElementById('lib76')?.remove();
  const d = document.createElement('div'); d.id = 'lib76';
  d.innerHTML = `<div class="bar76"><span id="pos76">1 de ${G.length + 1}</span><button onclick="document.getElementById('lib76').remove()" aria-label="Cerrar">✕</button></div>
   <div class="pags76" id="pags76">${portada76(G, tit)}${G.map((g, i) => paginaPago76(g, i + 1, G.length)).join('')}</div>
   <button class="fl76 l" onclick="pasarLib(-1)" aria-label="Anterior">‹</button><button class="fl76 r" onclick="pasarLib(1)" aria-label="Siguiente">›</button>`;
  document.body.appendChild(d);
  const pg = d.querySelector('#pags76');
  pg.addEventListener('scroll', () => { const i = Math.round(pg.scrollLeft / pg.clientWidth); document.getElementById('pos76').textContent = `${i + 1} de ${G.length + 1}`; cargarFotosLib(i); }, { passive: true });
  if (irA) pg.scrollLeft = irA * pg.clientWidth;
  cargarFotosLib(irA || 0);
}
function pasarLib(s) { const pg = document.getElementById('pags76'); if (pg) pg.scrollBy({ left: s * pg.clientWidth, behavior: 'smooth' }); }
function cargarFotosLib(i) {
  const ps = document.querySelectorAll('#pags76 .pg76');
  [i - 1, i, i + 1].forEach(k => ps[k] && ps[k].querySelectorAll('img[data-f]:not([src])').forEach(im => fotoLeer(im.dataset.f).then(v => { if (v) im.src = v; })));
}
function quitarFotoLib(fid) {
  event && event.stopPropagation();
  if (!confirm('¿Quitar esta foto del registro? No se puede deshacer.')) return;
  S.compras.forEach(c => { if ((c.fotos || []).some(f => f.id === fid)) { c.fotos = c.fotos.filter(f => f.id !== fid); c._mod = new Date().toISOString(); } });
  S.cfg.sobres.forEach(s => { if ((s.fotos || []).some(f => f.id === fid)) s.fotos = s.fotos.filter(f => f.id !== fid); });
  anotar('Quitó foto', 'del libro de pagos'); guardar(); toast('Foto quitada');
  const pg = document.getElementById('pags76'), i = pg ? Math.round(pg.scrollLeft / pg.clientWidth) : 0;
  abrirLibro(i);
}
async function compartirLibro() {
  const G = pagosLib(LIB.per), [, tit] = filtroLib(LIB.per);
  toast('Armando el documento...');
  const fotos = {};
  for (const g of G) for (const f of fotosDeGrupo(g)) if (!fotos[f.id]) fotos[f.id] = await fotoChica(f.id);
  const css = document.getElementById('css76').textContent + document.getElementById('css75').textContent + `body{margin:0;font-family:-apple-system,system-ui,sans-serif;background:#f4f4f6}.fila55{display:flex;justify-content:space-between;gap:10px;padding:4px 0}.sub{color:#666;font-size:14px}#lib76{position:static}`;
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Libro de pagos · ${tit}</title><style>${css}</style></head><body>
   <div id="lib76" style="position:fixed"><div class="bar76"><span>${esc(tit)}</span></div><div class="pags76" id="pags76">${portada76(G, tit)}${G.map((g, i) => paginaPago76(g, i + 1, G.length, fotos)).join('')}</div>
   <button class="fl76 l" onclick="p(-1)">‹</button><button class="fl76 r" onclick="p(1)">›</button></div>
   <script>function p(s){var g=document.getElementById('pags76');g.scrollBy({left:s*g.clientWidth,behavior:'smooth'})}document.addEventListener('keydown',function(e){if(e.key==='ArrowRight')p(1);if(e.key==='ArrowLeft')p(-1)})<\/script></body></html>`;
  const nombre = 'libro-de-pagos-' + HOY() + '.html', file = new File([html], nombre, { type: 'text/html' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) return await navigator.share({ files: [file], title: 'Libro de pagos' }); } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = nombre; a.click();
}
// Accesos
const _caja76 = V.caja;
V.caja = (...a) => _caja76(...a).replace('<button class="btn" onclick="hojaPagosHechos()">Pagos hechos</button>', '<div class="row"><div><button class="btn" onclick="hojaLibro()">Libro de pagos</button></div><div><button class="btn" onclick="hojaPagosHechos()">Pagos hechos</button></div></div>');
const _hph76 = hojaPagosHechos;
hojaPagosHechos = function () { _hph76.apply(this, arguments); document.querySelector('#sheetIn h3')?.insertAdjacentHTML('afterend', '<button class="btn p" style="margin:6px 0 10px" onclick="hojaLibro()">Abrir libro de pagos</button>'); };
if (!document.getElementById('css76')) document.head.insertAdjacentHTML('beforeend', `<style id="css76">
#lib76{position:fixed;inset:0;z-index:15;background:var(--bg,#f4f4f6);display:flex;flex-direction:column}
.bar76{display:flex;justify-content:space-between;align-items:center;padding:calc(10px + env(safe-area-inset-top)) 16px 10px;font-weight:600}
.bar76 button{border:0;background:var(--card,#fff);width:44px;height:44px;border-radius:22px;font-size:18px}
.pags76{flex:1;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch}
.pg76{flex:0 0 100%;scroll-snap-align:start;overflow-y:auto}
.pgin76{max-width:560px;margin:0 auto;padding:4px 16px 90px}
.h76{font-size:26px;margin:4px 0 2px}.h76s{font-size:16px;margin:18px 0 8px}
.big76{font-size:38px;font-weight:800;margin:6px 0 2px}
.fot76{display:grid;grid-template-columns:1fr 1fr;gap:8px}.fot76 figure{margin:0}.fot76 img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:12px;background:#ddd}
.fot76 figcaption{font-size:13px;display:flex;justify-content:space-between;align-items:center;padding:2px}
.x76{border:0;background:none;color:var(--bad,#c33);font-size:13px;padding:4px}
.fl76{position:absolute;bottom:calc(18px + env(safe-area-inset-bottom));width:52px;height:52px;border-radius:26px;border:0;background:var(--card,#fff);box-shadow:0 2px 10px rgba(0,0,0,.15);font-size:28px}
.fl76.l{left:16px}.fl76.r{right:16px}
</style>`);
