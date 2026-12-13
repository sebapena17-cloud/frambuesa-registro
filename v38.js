'use strict';
// v38: diseño nuevo estilo app de banco moderna (Revolut / Monzo), sonido propio y efectos.
// Se puede volver al diseño anterior en Apariencia.

document.head.insertAdjacentHTML('beforeend', `<style>
:root.nuevo{--bg:#F2F2F7;--card:#FFFFFF;--card2:#EDEDF2;--tx:#1C1C1E;--tx2:#8A8A90;--ac:#D0185A;--ac2:#D0185A;--hoja:#1C1C1E;--ok:#16935A;--warn:#B86E00;--bad:#D93025;--line:#E6E6EB;--r:22px}
:root.nuevo.oscuro{--bg:#000000;--card:#1C1C1E;--card2:#2C2C2E;--tx:#F5F5F7;--tx2:#8E8E93;--ac:#F0447F;--ac2:#F0447F;--hoja:#F5F5F7;--ok:#34C774;--warn:#F2A33A;--bad:#FF5A4F;--line:#2C2C2E}
:root.nuevo body{background:var(--bg);font-family:-apple-system,"SF Pro Text",system-ui,sans-serif;letter-spacing:-.01em}
:root.nuevo body::before{display:none}
:root.nuevo h1,:root.nuevo h2,:root.nuevo h3,:root.nuevo .recibe b,:root.nuevo .vale2 .cifras b{font-stretch:100%;font-family:-apple-system,"SF Pro Display",system-ui,sans-serif}

/* Superficies planas, sin bordes, esquinas generosas */
:root.nuevo .card,:root.nuevo .k,:root.nuevo .item,:root.nuevo .libro,:root.nuevo .vale2,:root.nuevo .calc,:root.nuevo .chk{border:0;box-shadow:none;background:var(--card)}
:root.nuevo .card,:root.nuevo .libro{border-radius:22px}
:root.nuevo .item{border-radius:18px;padding:15px 16px}
:root.nuevo .item .t{font-weight:600}
:root.nuevo .item .m{font-weight:600}
:root.nuevo .libro .f{border-color:var(--line)}
:root.nuevo .libro .f b{font-weight:600;font-variant-numeric:tabular-nums}
:root.nuevo h2,:root.nuevo h2.sec{font-size:20px;font-weight:700;letter-spacing:-.02em;margin:26px 4px 10px;color:var(--tx);text-transform:none}
:root.nuevo .vale2{border-radius:22px;padding:18px 16px 14px}
:root.nuevo .vale2:before{display:none}
:root.nuevo .vale2 .tit{color:var(--tx)}
:root.nuevo .vale2 .cifras b{font-size:24px;font-weight:700;letter-spacing:-.02em}

/* Botones tipo píldora, sin efecto 3D */
:root.nuevo .btn{border:0;background:var(--card);border-radius:16px;font-weight:600;min-height:54px;transition:transform .12s ease,opacity .12s}
:root.nuevo .btn.p{background:var(--ac);color:#fff;box-shadow:none;border-radius:999px}
:root.nuevo .btn:active,:root.nuevo .item:active,:root.nuevo .accion:active .c{transform:scale(.96)}
:root.nuevo input,:root.nuevo select,:root.nuevo textarea{border:0;background:var(--card);border-radius:14px;font-weight:500}
:root.nuevo input:focus,:root.nuevo select:focus,:root.nuevo textarea:focus{outline:2px solid var(--ac);outline-offset:0}
:root.nuevo .seg{background:var(--card2);border-radius:12px;padding:3px;gap:2px}
:root.nuevo .seg button{border:0;background:transparent;border-radius:10px;font-weight:600;min-height:40px}
:root.nuevo .seg button.on{background:var(--card);color:var(--tx);box-shadow:0 1px 3px #0000001f}
:root.nuevo .tabs button{border:0;background:var(--card);font-weight:600}
:root.nuevo .tabs button.on{background:var(--tx);color:var(--bg)}

/* Cabecera con el saldo: lo único llamativo de la pantalla */
.hero{margin:0 0 6px;padding:calc(10px + env(safe-area-inset-top)) 18px 22px;background:linear-gradient(160deg,#5B0A2C 0%,#A3124A 55%,#D0185A 100%);color:#fff;border-radius:0 0 32px 32px}
:root.oscuro .hero{background:linear-gradient(160deg,#2A0516 0%,#6E0C33 60%,#A3124A 100%)}
.hero header{padding:8px 0 0}
.hero header h1{color:#fff;font-size:22px;font-weight:600}
.hero .fecha{color:#ffffffb3}
.hero .masBtn{background:#ffffff26;border:0;color:#fff;backdrop-filter:blur(8px)}
.hero .lbl{margin:22px 0 2px;font-size:15px;color:#ffffffcc}
.hero .saldo{font:700 46px/1.05 -apple-system,"SF Pro Display",system-ui,sans-serif;letter-spacing:-.035em;font-variant-numeric:tabular-nums}
.hero .cuentas{display:flex;gap:8px;margin-top:12px}
.hero .cuentas span{background:#ffffff26;border-radius:999px;padding:6px 12px;font-size:14px;font-variant-numeric:tabular-nums}
.acciones{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:24px}
.accion{background:none;border:0;color:#fff;display:flex;flex-direction:column;align-items:center;gap:7px;font:500 13px -apple-system,system-ui,sans-serif;cursor:pointer;padding:0}
.accion .c{width:54px;height:54px;border-radius:50%;background:#ffffff2b;display:grid;place-items:center;transition:transform .12s ease}
.accion.prin .c{background:#fff;color:#A3124A}
.accion svg{width:24px;height:24px}
:root.nuevo main{padding:0 14px}


/* Títulos grandes como en el iPhone */
:root.nuevo #app>header h1{font-size:34px;font-weight:700;letter-spacing:-.03em}
:root.nuevo #app>header .sub{font-size:15px}

/* Caja como una cuenta de banco */
.hero.caja{border-radius:28px;margin:6px 0 14px;padding:22px 20px}
.hero.caja .lbl{margin-top:0}
:root.nuevo .cta{gap:10px}
:root.nuevo .cta .k{border-radius:20px;padding:14px 16px}
:root.nuevo .cta .k b{font-size:22px;font-weight:700;letter-spacing:-.02em}
:root.nuevo .acc3{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 4px;background:none;border:0;margin:18px 0 6px}
:root.nuevo .acc3 button{background:none!important;border:0!important;display:flex;flex-direction:column;align-items:center;gap:7px;font-size:13px;font-weight:500;color:var(--tx);min-height:0;padding:0;box-shadow:none}
:root.nuevo .acc3 button svg{width:56px;height:56px;padding:16px;border-radius:50%;background:var(--card);color:var(--ac);transition:transform .12s ease}
:root.nuevo .acc3 button:active svg{transform:scale(.94)}
:root.nuevo .chips button{border:0;background:var(--card);font-weight:600;border-radius:999px}
:root.nuevo .chips button.on{background:var(--tx);color:var(--bg)}

/* Listas como el historial de una app de banco: círculo con iniciales */
.av{flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font:600 15px -apple-system,system-ui,sans-serif;color:#fff;letter-spacing:.02em}
:root.nuevo .item:has(.av){justify-content:flex-start}
:root.nuevo .item .av+div{flex:1;min-width:0}
:root.nuevo .item .d{color:var(--tx2)}

:root.nuevo .aviso,:root.nuevo .al{border:0;border-radius:20px;background:var(--card);box-shadow:inset 4px 0 0 var(--ac)}
:root.nuevo .aviso.ok{box-shadow:inset 4px 0 0 var(--ok)}
:root.nuevo .al.bad{box-shadow:inset 4px 0 0 var(--bad)}

/* Barra de abajo translúcida */
:root.nuevo nav{background:color-mix(in srgb,var(--card) 82%,transparent);backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);border-top:.5px solid var(--line)}
:root.nuevo nav button{font-weight:500}
:root.nuevo nav button.recibir .o{box-shadow:0 6px 18px #D0185A55,0 0 0 5px var(--bg)}

/* Hojas que suben con resorte */
:root.nuevo #sheet{background:#0006;backdrop-filter:blur(2px)}
:root.nuevo #sheet.on{animation:velo .25s ease both}
:root.nuevo #sheet.on .in{animation:sube .42s cubic-bezier(.2,.9,.25,1.05) both;border-radius:28px 28px 0 0}
:root.nuevo #sheet .in:before{content:"";display:block;width:38px;height:5px;border-radius:3px;background:var(--line);margin:-6px auto 12px}
:root.nuevo #sheet h3{font-size:26px;font-weight:700;letter-spacing:-.02em}
@keyframes velo{from{background:#0000}}
@keyframes sube{from{transform:translateY(100%)}}

/* Aviso de guardado */
:root.nuevo #toast{top:calc(12px + env(safe-area-inset-top));bottom:auto;background:var(--tx);color:var(--bg);border-radius:999px;padding:11px 18px 11px 14px;font-weight:600;align-items:center;white-space:nowrap;max-width:92vw;gap:8px;box-shadow:0 8px 24px #0003}
:root.nuevo #toast.on{animation:baja .35s cubic-bezier(.2,.9,.25,1.1) both}
#toast .chk2{width:22px;height:22px;flex:none}
#toast .chk2 path{stroke-dasharray:24;stroke-dashoffset:24;animation:traza .35s .12s ease-out forwards}
@keyframes baja{from{transform:translate(-50%,-140%);opacity:0}}
@keyframes traza{to{stroke-dashoffset:0}}

@media (prefers-reduced-motion:reduce){:root.nuevo *{animation:none!important;transition:none!important}}
</style>`);

// ---------- Preferencias ----------
S.cfg.diseno ||= 'nuevo';
if (S.cfg.sonidos === undefined) S.cfg.sonidos = true;
const disenoNuevo = () => S.cfg.diseno !== 'clasico';

// ---------- Sonido propio de la app ----------
let AC = null;
const audio = () => { try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch { AC = null; } return AC; };
document.addEventListener('pointerdown', audio, { once: true });
let SAL = null;
function salida() {   // compresor suave para que suene limpio y parejo
  if (SAL) return SAL;
  const c = AC.createDynamicsCompressor(); c.threshold.value = -18; c.ratio.value = 4; c.connect(AC.destination);
  return SAL = c;
}
function nota(f, t0, dur, vol, tipo = 'sine') {
  const a = AC, o = a.createOscillator(), g = a.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, a.currentTime + t0);
  g.gain.setValueAtTime(0, a.currentTime + t0);
  g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + .012);
  g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + t0 + dur);
  o.connect(g).connect(salida()); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + .05);
}
function campana(f, t0, vol) {   // tono de campana: fundamental + parciales que se apagan rápido
  nota(f, t0, .55, vol); nota(f * 2, t0, .25, vol * .28); nota(f * 2.76, t0, .12, vol * .12); nota(f * 4.07, t0, .06, vol * .05);
}
function sonar(tipo) {
  if (!S.cfg.sonidos || !audio()) return;
  if (tipo === 'ok') {            // sello Mi Frambuesa: dos notas que suben, suaves
    // campana corta y brillante, estilo pago aprobado: dos golpes rápidos que suben
    campana(1319, 0, .16); campana(1976, .085, .22);
  } else if (tipo === 'error') {  // dos notas que bajan, cortas
    nota(392, 0, .16, .14, 'triangle'); nota(311, .12, .24, .14, 'triangle');
  } else if (tipo === 'tap') {
    nota(1600, 0, .04, .04);
  }
}
const esError = t => /^(falta|no |primero|escribe|elige|marca|pon |te pasaste|sin |revisa|error)/i.test(String(t).trim());

// ---------- Aviso con check animado ----------
// toast() es constante: se mejora mirando el elemento cuando cambia su texto
new MutationObserver(() => {
  const e = $('#toast');
  if (!disenoNuevo() || e.firstElementChild) return;   // ya armado por nosotros: no repetir
  const t = e.textContent; if (!t || e.style.display === 'none') return;
  const mal = esError(t);
  e.innerHTML = (mal ? '' : `<svg class="chk2" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="11" fill="var(--ok)"/><path d="M7 12.5l3.2 3.2L17 9" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`) + `<span>${esc(t)}</span>`;
  e.style.display = 'flex'; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on');
  sonar(mal ? 'error' : 'ok');
}).observe($('#toast'), { childList: true });

// ---------- Cabecera de Inicio ----------
let SALDO_VISTO = null;
function contar(el, hasta) {
  const desde = SALDO_VISTO ?? 0; SALDO_VISTO = hasta;
  if (desde === hasta || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = clp(hasta); return; }
  const t0 = performance.now(), d = 700;
  const paso = ahora => { const p = Math.min(1, (ahora - t0) / d), e = 1 - Math.pow(1 - p, 3); el.textContent = clp(Math.round(desde + (hasta - desde) * e)); if (p < 1) requestAnimationFrame(paso); };
  requestAnimationFrame(paso);
}
function armarInicio() {
  const app = $('#app'), hd = app.querySelector(':scope > header'), main = app.querySelector('main');
  if (!hd || !main || app.querySelector('.hero')) return;
  const s = saldos(), gps = main.querySelector('button[onclick="iniciarViaje()"]');
  const recibe = main.querySelector('.recibe'), dos = [...main.querySelectorAll('.dos')].find(d => d.querySelector('[onclick^="editVenta"]'));
  const sigue = recibe && /siguiente/i.test(recibe.textContent);
  const acc = (fn, ic, t, prin) => `<button class="accion${prin ? ' prin' : ''}" onclick="${fn}"><span class="c">${svgI(ic)}</span>${t}</button>`;
  const hero = document.createElement('section'); hero.className = 'hero';
  hero.innerHTML = `<div class="lbl">Tu plata</div><div class="saldo">${clp(SALDO_VISTO ?? 0)}</div>
   <div class="cuentas"><span>Banco ${clp(s.banco)}</span><span>Efectivo ${clp(s.efectivo)}</span></div>
   <div class="acciones">${acc('nuevaRecepcion()', 'camara', sigue ? 'Siguiente' : 'Recibir', true)}${acc('editVenta()', 'fabrica', 'Vender')}${acc('editGasto()', 'boleta', 'Gasto')}${gps ? acc('iniciarViaje()', 'auto', 'Viaje') : acc("ir('caja')", 'banco', 'Caja')}</div>`;
  hero.prepend(hd);
  app.prepend(hero);
  recibe?.remove(); dos?.remove(); gps?.remove();
  main.querySelector('.libro .f.total')?.remove();   // el saldo ya está arriba
  contar(hero.querySelector('.saldo'), s.banco + s.efectivo);
}


// Caja: el saldo como tarjeta de cuenta
function armarCaja() {
  const main = $('#app main'); if (!main || main.querySelector('.hero')) return;
  const c = [...main.children].find(e => e.classList.contains('card') && /Tu plata/.test(e.textContent)); if (!c) return;
  const s = saldos(), h = document.createElement('section'); h.className = 'hero caja';
  h.innerHTML = `<div class="lbl">Tu plata</div><div class="saldo">${clp(s.banco + s.efectivo)}</div><div class="cuentas"><span>Banco ${clp(s.banco)}</span><span>Efectivo ${clp(s.efectivo)}</span></div>`;
  c.replaceWith(h);
}
// Iniciales con un color fijo por nombre
const TONOS = ['#A3124A', '#1E6B52', '#3A4F9C', '#8A5A12', '#6B3FA0', '#2E6E8E', '#9C3D2E', '#4F6B2A'];
const tono = t => TONOS[[...t].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7) % TONOS.length];
const iniciales = t => t.replace(/[^\p{L}\s]/gu, ' ').trim().split(/\s+/).filter(w => w.length > 1 || /^[A-ZÁÉÍÓÚÑ]$/.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '·';
function ponerIniciales() {
  $('#app main')?.querySelectorAll('.item').forEach(it => {
    if (it.querySelector('.av, svg, img') || it.classList.contains('dia-mini')) return;
    const t = it.querySelector('.t'); if (!t) return;
    const nom = t.textContent.split(/[·\-–]/)[0].trim(); if (!nom) return;
    it.insertAdjacentHTML('afterbegin', `<span class="av" style="background:${tono(nom)}">${esc(iniciales(nom))}</span>`);
  });
}

const _render38 = render;
render = function () {
  _render38.apply(this, arguments);
  document.documentElement.classList.toggle('nuevo', disenoNuevo());
  if (!disenoNuevo()) return;
  const top = vista.split('/')[0], sub = vista.split('/')[1];
  if (top === 'inicio') armarInicio();
  if (top === 'caja' && !sub) armarCaja();
  if (['comprar', 'vender', 'caja'].includes(top) || ['productores', 'compradores', 'finanzas', 'cargas'].includes(sub)) ponerIniciales();
};

// ---------- Apariencia: diseño y sonidos ----------
function elegirDiseno(d) { S.cfg.diseno = d; guardar(); render(); hojaTema(); }
function elegirSonido(v) { S.cfg.sonidos = v; guardar(); if (v) { audio(); sonar('ok'); } hojaTema(); }
hojaTema = function () {
  const seg = (id, ops, val, fn) => `<div class="seg" id="${id}">${ops.map(([k, t]) => `<button type="button" class="${val === k ? 'on' : ''}" onclick="${fn}(${JSON.stringify(k).replace(/"/g, "'")})">${t}</button>`).join('')}</div>`;
  hoja(`<h3>Apariencia</h3>
   <label>Diseño</label>${seg('disSeg', [['nuevo', 'Nuevo'], ['clasico', 'Anterior']], disenoNuevo() ? 'nuevo' : 'clasico', 'elegirDiseno')}
   <label>Modo</label>${segTema()}
   <p class="sub">Automático sigue el modo del iPhone.</p>
   <label>Sonidos</label>${seg('sonSeg', [[true, 'Con sonido'], [false, 'Sin sonido']], !!S.cfg.sonidos, 'elegirSonido')}
   <p class="sub">Suena al guardar algo. Si el iPhone está en silencio, no suena.</p>
   <button class="btn p" style="margin-top:18px" onclick="cerrar()">Listo</button>`);
};

render();
