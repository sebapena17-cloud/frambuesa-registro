'use strict';
// v10: diseño nuevo. Claro para usar a pleno sol, letra condensada tipo etiqueta de pesa,
// la carga del día como un vale de talonario, y "Recibir" siempre al centro.

document.head.insertAdjacentHTML('beforeend', `<style>
:root,:root.claro{--bg:#F1F4EE;--card:#FFFFFF;--card2:#E6EBE2;--tx:#18211A;--tx2:#5E6B60;--ac:#C2185B;--ac2:#C2185B;--hoja:#21402D;--ok:#2B8A55;--warn:#B86E00;--bad:#C62828;--line:#D6DDD2;--r:14px;color-scheme:light}
html,body{font-family:Archivo,system-ui,-apple-system,"Segoe UI",sans-serif;font-stretch:100%;font-weight:500;-webkit-font-smoothing:antialiased}
body{padding-bottom:calc(96px + env(safe-area-inset-bottom))}
input,select,textarea,button,.btn,.seg button,.tabs button,.chips button,nav button{font-family:inherit}
.n,.big,.k b,.item .m,.calc b,td:last-child,.cifra{font-variant-numeric:tabular-nums}

/* Encabezado */
header{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;padding:20px 18px 10px}
header h1{font-size:34px;font-weight:850;font-stretch:72%;letter-spacing:-.2px;line-height:1}
header .sub{font-size:15px;margin-top:6px}
.masBtn{flex:none;width:48px;height:48px;border-radius:50%;border:1px solid var(--line);background:var(--card);display:grid;place-items:center;color:var(--tx)}
.masBtn svg{width:22px;height:22px}

/* Botones */
.btn{border-radius:14px;font-weight:750;font-size:17px;background:var(--card);border:1.5px solid var(--line);min-height:56px}
.btn.p{background:var(--ac);border-color:var(--ac);color:#fff;box-shadow:0 2px 0 #8E0F42}
.btn.p:active{transform:translateY(2px);box-shadow:none}
.btn.wa{border-color:#1fa855}
.seg button.on,.tabs button.on,.chips button.on{background:var(--hoja);border-color:var(--hoja);color:#fff}
input,select,textarea{background:#fff;border:1.5px solid var(--line);font-weight:600}
input:focus,select:focus,textarea:focus{outline:3px solid #C2185B33;border-color:var(--ac)}
:focus-visible{outline:3px solid var(--ac);outline-offset:2px}
.card,.k,.item{box-shadow:none}
.item{border-radius:12px}
.calc{background:#fff;border:1.5px dashed var(--line)}
#sheet{background:#18211A99}
#sheet .in{background:var(--bg);border-radius:20px 20px 0 0}
#sheet h3{font-size:28px;font-weight:850;font-stretch:72%}
#toast{background:var(--hoja);color:#fff}

/* Barra de abajo: Recibir al centro */
nav{background:var(--card);border-top:1px solid var(--line);padding-top:4px;overflow:visible}
nav button{color:var(--tx2);font-weight:700;font-size:12px}
nav button.on{color:var(--ac)}
nav button.recibir{position:relative;top:-18px;flex:1.15}
nav button.recibir .o{width:62px;height:62px;border-radius:50%;background:var(--ac);color:#fff;display:grid;place-items:center;box-shadow:0 3px 0 #8E0F42,0 0 0 5px var(--bg)}
nav button.recibir .o svg{width:30px;height:30px}
nav button.recibir span{color:var(--ac);font-weight:850}

/* Inicio */
.fecha{color:var(--tx2);font-size:15px;text-transform:none}
.recibe{display:flex;align-items:center;gap:16px;width:100%;text-align:left;background:var(--ac);color:#fff;border:0;border-radius:18px;padding:20px 18px;margin:6px 0 14px;box-shadow:0 3px 0 #8E0F42;cursor:pointer}
.recibe:active{transform:translateY(3px);box-shadow:none}
.recibe .ic{flex:none;width:60px;height:60px;border-radius:50%;background:#ffffff24;display:grid;place-items:center}
.recibe .ic svg{width:32px;height:32px}
.recibe b{display:block;font-size:30px;font-weight:850;font-stretch:70%;line-height:1}
.recibe small{display:block;font-size:15px;opacity:.9;margin-top:6px}
.vale2{position:relative;background:#fff;border-radius:6px 6px 14px 14px;padding:22px 16px 14px;margin:8px 0 14px;border:1.5px solid var(--line);border-top:0}
.vale2:before{content:"";position:absolute;left:-1.5px;right:-1.5px;top:-8px;height:16px;background:radial-gradient(circle at 8px 0,var(--bg) 6px,transparent 6.5px) repeat-x;background-size:16px 16px;border-top:1.5px dashed var(--line)}
.vale2 .tit{display:flex;justify-content:space-between;align-items:baseline;font-weight:800;color:var(--hoja)}
.vale2 .tit span{font-size:14px;color:var(--tx2);font-weight:600}
.vale2 .cifras{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:12px 0 4px}
.vale2 .cifras div{border-left:2px solid var(--card2);padding-left:8px}
.vale2 .cifras b{display:block;font-size:26px;font-weight:850;font-stretch:68%}
.vale2 .cifras small{color:var(--tx2);font-size:13px}
.dos{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.dos .btn{margin:0;flex-direction:column;gap:2px;min-height:76px;font-size:16px}
.dos .btn svg{width:24px;height:24px;color:var(--hoja)}
.libro{background:#fff;border:1.5px solid var(--line);border-radius:14px;margin:16px 0;overflow:hidden}
.libro .f{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 16px;border-top:1px solid var(--card2);cursor:pointer}
.libro .f:first-child{border-top:0}
.libro .f span{color:var(--tx2)}
.libro .f b{font-size:21px;font-weight:850;font-stretch:80%}
.libro .f.total{background:var(--hoja);color:#fff}
.libro .f.total span{color:#ffffffc0}.libro .f.total b{font-size:30px;font-stretch:70%}
h2.sec{font-size:22px;font-weight:850;font-stretch:75%;margin:22px 2px 8px}
.al{background:#fff;border:1.5px solid var(--line);border-left:5px solid var(--warn)}
.al.bad{border-left-color:var(--bad)}
.oblig{background:#C2185B12;border:1.5px solid #C2185B55;border-radius:12px;padding:12px 14px;margin:10px 0;font-size:15px}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
</style>`);
document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#F1F4EE');

// Barra de abajo
const ICONO = {
  ...ICON,
  camara: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.6"/>',
  fabrica: '<path d="M3 20V10l6 3V10l6 3V6h4v14z"/><path d="M3 20h18"/>',
  boleta: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'
};
const svgI = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONO[k]}</svg>`;
render = function () {
  document.documentElement.classList.add('claro');
  const top = vista.split('/')[0];
  const b = (k, t) => `<button class="${top === k ? 'on' : ''}" onclick="ir('${k}')">${svgI(k)}${t}</button>`;
  $('#nav').innerHTML = b('inicio', 'Inicio') + b('comprar', 'Compras') +
    `<button class="recibir" onclick="nuevaRecepcion()" aria-label="Recibir frambuesa"><span class="o">${svgI('camara')}</span><span>Recibir</span></button>` +
    b('vender', 'Ventas') + b('caja', 'Caja');
  const [v, a] = vista.split('/');
  $('#app').innerHTML = (V[v] || V.inicio)(a);
};
head = (t, s) => `<header><div><h1>${t}</h1>${s ? `<p class="sub">${s}</p>` : ''}</div>${vista.split('/')[0] === 'mas' ? '' : `<button class="masBtn" onclick="ir('mas')" aria-label="Más opciones">${svgI('mas')}</button>`}</header>`;

// Inicio
V.inicio = () => {
  const s = saldos(), k = cargaAbierta(), al = alertas(), r = resumen(x => delMes(x, HOY().slice(0, 7)));
  const porPagar = porPagarNeto(), porCobrar = suma(S.ventas, v => Math.max(0, debeVenta(v)));
  const hoyTxt = new Date().toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
  let carga = '';
  if (k) {
    const c = resumenCarga(k), vieja = k.fecha < HOY();
    carga = `<div class="vale2"><div class="tit">Carga ${vieja ? 'del ' + fec(k.fecha) : 'de hoy'}<span>${c.prods} ${c.prods === 1 ? 'productor' : 'productores'}</span></div>
     <div class="cifras"><div><b>${kg(c.neto)}</b><small>netos</small></div><div><b>${c.cajas}</b><small>cajas</small></div><div><b>${clp(c.total)}</b><small>a pagar</small></div></div>
     ${vieja ? '<p class="sub" style="color:var(--bad)">Quedó abierta. Ciérrala antes de empezar otra.</p>' : ''}
     <div class="dos" style="margin-top:12px"><button class="btn" style="min-height:56px" onclick="cerrarCarga('${k.id}')">Cerrar la carga</button><button class="btn" style="min-height:56px" onclick="avisoEntrega('${k.id}')">Avisar a la planta</button></div></div>`;
  }
  return `<header><div><p class="fecha">${hoyTxt.charAt(0).toUpperCase() + hoyTxt.slice(1)}</p><h1>Hola, ${esc(S.cfg.nombre)}</h1></div><button class="masBtn" onclick="ir('mas')" aria-label="Más opciones">${svgI('mas')}</button></header><main>
  <button class="recibe" onclick="nuevaRecepcion()"><span class="ic">${svgI('camara')}</span><span><b>${k ? 'Recibir del siguiente productor' : 'Recibir frambuesa'}</b><small>Foto del vale, pesadas y lo que le pagas</small></span></button>
  ${carga}
  <div class="dos">
   <button class="btn" onclick="editVenta()">${svgI('fabrica')}Vender a la planta</button>
   <button class="btn" onclick="editGasto()">${svgI('boleta')}Gasto o boleta</button>
  </div>
  <h2 class="sec">Cómo va el negocio</h2>
  <div class="libro">
   <div class="f total" onclick="ir('caja')"><span>Tu plata</span><b>${clp(s.banco + s.efectivo)}</b></div>
   <div class="f" onclick="ir('mas/finanzas')"><span>Debes a productores</span><b style="color:${porPagar > 1 ? 'var(--bad)' : 'inherit'}">${clp(porPagar)}</b></div>
   <div class="f" onclick="ir('mas/finanzas')"><span>Te deben las plantas</span><b style="color:var(--ok)">${clp(porCobrar)}</b></div>
   <div class="f" onclick="ir('vender')"><span>Fruta sin vender</span><b>${kg(suma(S.compras, kgQueda))}</b></div>
   <div class="f" onclick="ir('mas/envases')"><span>Cajas en tu poder</span><b>${cajasEnMano()}</b></div>
   <div class="f" onclick="ir('mas/ganancia')"><span>Ganancia del mes</span><b style="color:${r.gan >= 0 ? 'var(--ok)' : 'var(--bad)'}">${clp(r.gan)}</b></div>
  </div>
  ${al.length ? '<h2 class="sec">Avisos</h2>' + al.map(a => `<div class="al ${a[0]}">${a[1]}</div>`).join('') : ''}
  </main>`;
};

// Sin foto no se guarda: toda compra, venta y gasto nuevo lleva su respaldo
const esNuevo = (lista, o) => !lista.some(x => x.id === o.id);
const tieneFoto = o => !!(o.fotoVale || (o.fotos || []).length);
const pideFoto = que => { toast('Falta la foto: ' + que); const b = $('#fotosBox') || $('#valeBox'); b?.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
const _gc10 = guardarCompra;
guardarCompra = function () { if (F && esNuevo(S.compras, F) && !tieneFoto(F)) return pideFoto('saca foto al vale o a la pesa'); return _gc10.apply(this, arguments); };
const _gv10 = guardarVenta;
guardarVenta = function () { if (F && esNuevo(S.ventas, F) && !tieneFoto(F)) return pideFoto('saca foto a la guía o a la carga entregada'); return _gv10.apply(this, arguments); };
const _eg10 = editGasto;
editGasto = function (...a) {
  _eg10.apply(this, a);
  const b = [...document.querySelectorAll('#sheetIn .btn.p')].find(x => x.textContent.trim() === 'Guardar'); if (!b) return;
  const h = b.onclick; b.onclick = function (e) { if (F && esNuevo(S.gastos, F) && !tieneFoto(F)) return pideFoto('saca foto a la boleta o factura'); return h.call(this, e); };
};

// Recibir: la foto es obligatoria
nuevaRecepcion = function () {
  F = null;
  hoja(`<h3>Recibir frambuesa</h3><p class="sub">Sácale foto a la copia del vale. Es tu respaldo y la app lo anota sola; tú revisas y guardas.</p>
  <label class="btn p" style="min-height:72px;font-size:19px">Sacar foto del vale<input type="file" accept="image/*" capture="environment" hidden onchange="fotoNueva(this.files[0])"></label>
  <label class="btn">Elegir foto de la galería<input type="file" accept="image/*" hidden onchange="fotoNueva(this.files[0])"></label>
  <div class="oblig">Sin foto no se puede guardar. Si el productor no tiene vale, saca foto a la pesa o a las cajas.</div>
  <button class="btn" onclick="editCompra()">Anotar primero y sacar la foto después</button>
  ${iaKey() ? '' : '<div class="aviso">Para que la app lea el vale sola, pega tu clave de Gemini en <b>Más Configuración</b>.</div>'}
  <button class="btn" onclick="cerrar()">Cancelar</button>`);
};

render();
