'use strict';
// v12: estilo limpio como las apps nativas del iPhone: letra del sistema, listas agrupadas,
// iconos de línea finos en vez de emojis y un solo color de acento.

document.head.insertAdjacentHTML('beforeend', `<style>
:root,:root.claro{--bg:#F2F2F4;--card:#FFFFFF;--card2:#EDEDF0;--tx:#111114;--tx2:#6E6E76;--ac:#B3124F;--ac2:#B3124F;--hoja:#1D3A2A;--ok:#1F8A4C;--warn:#A86400;--bad:#C4261D;--line:#E2E2E6;--r:16px}
html,body{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,sans-serif;font-stretch:100%;letter-spacing:-.01em}
*{font-stretch:100%!important}
header{padding:18px 20px 8px}
header h1,#sheet h3,.pregunta h3{font-weight:700;letter-spacing:-.03em}
header h1{font-size:32px}
#sheet h3{font-size:26px}
h2,h2.sec{font-size:13px;font-weight:600;color:var(--tx2);letter-spacing:0;margin:26px 6px 8px;text-transform:none}
.sub{font-size:15px}
main{padding:0 16px}

/* Superficies: blancas, sin bordes duros */
.card,.k,.item,.libro,.vale2,.al,.calc,.chk,input,select,textarea{border:0!important;box-shadow:none}
.card,.k,.libro,.vale2{border-radius:var(--r)}
.item{border-radius:0;margin:0;background:var(--card);padding:14px 16px;border-top:.5px solid var(--line)!important}
.item:first-of-type{border-top:0!important}
main>.item:first-of-type,h2+.item,.tabs+.item,.chips+.item,.btn+.item,.dia+.item{border-radius:var(--r) var(--r) 0 0}
.item:has(+ :not(.item)),.item:last-child{border-radius:0 0 var(--r) var(--r)}
h2+.item:has(+ :not(.item)),.dia+.item:has(+ :not(.item)),.btn+.item:has(+ :not(.item)),.tabs+.item:has(+ :not(.item)){border-radius:var(--r)}
.item .t{font-weight:600}.item .m{font-weight:600}
.k b,.libro .f b,.vale2 .cifras b{font-weight:700;letter-spacing:-.02em}
input,select,textarea{background:var(--card);border-radius:12px;font-weight:500}
input:focus,select:focus,textarea:focus{outline:2px solid var(--ac);outline-offset:0}
label{font-weight:600;font-size:14px;color:var(--tx2)}
.calc{background:var(--card);border-radius:12px}
.tag{font-weight:600}

/* Botones */
.btn{background:var(--card);border:0;border-radius:14px;font-weight:600;font-size:17px;color:var(--tx);min-height:54px;box-shadow:none}
.btn.p{background:var(--ac);color:#fff;box-shadow:none}
.btn.p:active,.btn:active{opacity:.75;transform:none}
.btn.s{min-height:44px;font-size:15px}
.btn svg,.ico{width:22px;height:22px;flex:none}
.seg button,.tabs button,.chips button{border:0;background:var(--card);font-weight:600;color:var(--tx)}
.seg{background:var(--card2);border-radius:12px;padding:3px;gap:3px;flex-wrap:nowrap}
.seg button{min-height:42px;border-radius:10px;background:transparent;font-size:15px}
.seg button.on{background:var(--card);color:var(--tx);box-shadow:0 1px 3px #0000001f}
.tabs button.on,.chips button.on{background:var(--tx);color:#fff}

/* Barra de abajo */
nav{background:#FFFFFFEE;backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border-top:.5px solid var(--line)}
nav button{font-weight:500;font-size:11px;color:#8E8E93}
nav button.on{color:var(--ac)}
nav svg{width:25px;height:25px;stroke-width:1.7}
nav button.recibir{top:-12px}
nav button.recibir .o{width:54px;height:54px;box-shadow:0 0 0 5px var(--bg)}
nav button.recibir .o svg{width:26px;height:26px}
nav button.recibir span{font-weight:600}
.masBtn{border:0;width:40px;height:40px}

/* Inicio */
.recibe{border-radius:20px;box-shadow:none;padding:18px}
.recibe:active{transform:none;opacity:.85}
.recibe b{font-size:24px;font-weight:700;letter-spacing:-.02em}
.recibe .ic{width:52px;height:52px;background:#FFFFFF22}
.dos .btn{min-height:84px;font-size:15px;align-items:flex-start;justify-content:space-between;flex-direction:column;padding:14px}
.dos .btn svg{color:var(--ac)}
.libro .f{border-top:.5px solid var(--line);padding:15px 16px}
.libro .f span{color:var(--tx)}
.libro .f b{font-size:17px}
.libro .f.total{background:var(--card)}
.libro .f.total span{color:var(--tx2);font-size:14px}
.libro .f.total b{font-size:30px;color:var(--tx)}
.libro .f:after{content:"";width:7px;height:7px;border-right:2px solid #C4C4C8;border-top:2px solid #C4C4C8;transform:rotate(45deg);margin-left:8px;flex:none}
.libro .f b{margin-left:auto}
.vale2{border-radius:var(--r)!important}
.vale2:before{display:none}
.vale2 .tit{color:var(--tx)}
.vale2 .cifras b{font-size:22px}
.vale2 .btn,.card .btn:not(.p){background:var(--card2)}
.al{border-radius:12px;border-left:3px solid var(--warn)!important;font-size:15px}
.al.bad{border-left-color:var(--bad)!important}
.viaje{border-radius:var(--r);background:var(--hoja)}
.viaje b{font-weight:700}
.btnIco{display:flex;align-items:center;gap:10px;justify-content:flex-start;padding:0 16px}
.btnIco svg{color:var(--ac)}

/* Caja */
.acc3 button,.acc3 label{border:0;background:var(--card);font-weight:600;font-size:13px;min-height:78px;gap:6px;border-radius:14px}
.acc3 b{display:none}
.acc3 svg{width:24px;height:24px;color:var(--ac)}
.cta .k.on{outline:2px solid var(--ac)}
.dia{font-size:13px;margin:20px 6px 6px}
.oblig{background:var(--card);border:0;border-left:3px solid var(--ac);border-radius:12px}
.kmAyuda .btn{font-size:14px;color:var(--ac)}
</style>`);

Object.assign(ICONO, {
  auto: '<path d="M5 17h14M6 17l1.5-6h9L18 17"/><circle cx="8" cy="17.5" r="1.5"/><circle cx="16" cy="17.5" r="1.5"/><path d="M7.5 11 9 7h6l1.5 4"/>',
  entra: '<path d="M12 5v14M5 12h14"/>',
  sale: '<path d="M5 12h14"/>',
  traspaso: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
  banco: '<path d="M3 10 12 4l9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
  billete: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
  mapa: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  gps: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7"/>'
});
const ico = k => svgI(k).replace('<svg ', '<svg class="ico" ');

// Inicio: botón de viaje con icono
const _ini12 = V.inicio;
V.inicio = a => _ini12(a).replace(/<button class="btn" style="margin:0 0 14px" onclick="iniciarViaje\(\)">[^<]*<\/button>/,
  `<button class="btn btnIco" style="margin:0 0 12px" onclick="iniciarViaje()">${ico('auto')}Iniciar viaje con GPS</button>`);

// Caja: iconos de línea en las seis acciones
const _caja12 = V.caja;
V.caja = () => {
  let h = _caja12();
  [['aporte', 'entra'], ['retiro', 'sale'], ['deposito', 'traspaso']].forEach(([t, i]) => { h = h.replace(`onclick="editMov(null,'${t}')"><b></b>`, `onclick="editMov(null,'${t}')">${ico(i)}`); });
  h = h.replace(`onclick="editGasto()"><b></b>`, `onclick="editGasto()">${ico('boleta')}`)
    .replace(`onclick="cuadrar('banco')"><b></b>`, `onclick="cuadrar('banco')">${ico('banco')}`)
    .replace(`onclick="cuadrar('efectivo')"><b></b>`, `onclick="cuadrar('efectivo')">${ico('billete')}`);
  return h;
};

render();
