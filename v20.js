'use strict';
// v20: vehículos de la app del carbón (Peugeot Partner y H100), foto de cada vehículo y fondo.

// ---------- Traer los vehículos del carbón (solo si aún está el de ejemplo) ----------
function vehDelCarbon() {
  const L = S.cfg.vehiculos || [];
  if (S.cfg.vehCarbon || !(L.length === 1 && L[0].id === 'v1' && L[0].nombre === 'Mi camioneta')) return;
  const pat = L[0].patente || (S.cfg.chofer || {}).patente || '';
  S.cfg.vehiculos = [
    { id: 'v1', nombre: 'Furgón Peugeot Partner', patente: pat, tipo: 'Diésel', rend: 15.4 },
    { id: 'vh100', nombre: 'Hyundai H100 Chea', patente: '', tipo: 'Diésel', rend: 8 }
  ];
  S.cfg.precioDiesel = 1480; S.cfg.desgaste = 50; S.cfg.vehCarbon = true;
  aplicarVeh(); guardar();
}
vehDelCarbon();

// ---------- Foto del vehículo ----------
const fotosVeh = {};
async function fotoVeh(v) {
  if (!v.foto) return '';
  if (!(v.foto in fotosVeh)) fotosVeh[v.foto] = (await fotoLeer(v.foto)) || '';
  return fotosVeh[v.foto];
}
const miniVeh = v => `<span class="vehFoto" data-veh="${v.id}">${v.foto ? '' : svgI('auto')}</span>`;
function pintarFotosVeh() {
  document.querySelectorAll('.vehFoto[data-veh]').forEach(async el => {
    const v = (S.cfg.vehiculos || []).find(x => x.id === el.dataset.veh); if (!v || !v.foto) return;
    const src = await fotoVeh(v); if (src) el.innerHTML = `<img src="${src}" alt="">`;
  });
}
async function ponerFotoVeh(file) {
  if (!file) return;
  let d; try { d = await comprimir(file); } catch (e) { return toast(e.message); }
  const fid = 'veh' + id(); await fotoGuardar(fid, d); fotosVeh[fid] = d;
  window._VE.foto = fid; const b = $('#vehFotoBox'); if (b) b.innerHTML = `<img src="${d}" alt="">`;
}
const _hv20 = hojaVeh;
hojaVeh = function () {
  _hv20();
  document.querySelectorAll('#sheetIn .item[onclick^="elegirVeh"]').forEach(it => {
    const vid = it.getAttribute('onclick').match(/'([^']+)'/)[1], v = S.cfg.vehiculos.find(x => x.id === vid);
    if (v) it.insertAdjacentHTML('afterbegin', miniVeh(v));
  });
  pintarFotosVeh();
};
const _ev20 = editVeh;
editVeh = function (vid) {
  _ev20(vid);
  const v = window._VE, lbl = $('#sheetIn label');
  lbl?.insertAdjacentHTML('beforebegin', `<div class="vehFotoGr" id="vehFotoBox">${v.foto ? '' : svgI('auto')}</div>
  <label class="btn s" style="margin-bottom:10px">${v.foto ? 'Cambiar foto' : 'Agregar foto'}<input type="file" accept="image/*" hidden onchange="ponerFotoVeh(this.files[0])"></label>`);
  if (v.foto) fotoVeh(v).then(s => { const b = $('#vehFotoBox'); if (b && s) b.innerHTML = `<img src="${s}" alt="">`; });
};

// Inicio: foto chica del vehículo en la fila
const _ini20 = V.inicio;
V.inicio = a => _ini20(a).replace('<div class="item" style="margin:0 0 12px" onclick="hojaVeh()">', () => `<div class="item" style="margin:0 0 12px" onclick="hojaVeh()">${miniVeh(vehAct())}`);
const _r20 = render;
render = function () { const r = _r20.apply(this, arguments); pintarFotosVeh(); return r; };

// ---------- Fondo ----------
document.head.insertAdjacentHTML('beforeend', `<style>
body{background:
  radial-gradient(120% 60% at 100% 0%, #F7D3DF 0%, rgba(247,211,223,0) 60%),
  radial-gradient(90% 50% at 0% 100%, #DCE8D6 0%, rgba(220,232,214,0) 65%),
  linear-gradient(180deg,#FBF1F4 0%,#F3F5F0 55%,#EEF2EA 100%);
  background-attachment:fixed;min-height:100dvh}
body::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:-1;opacity:.5;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cg fill='%23B3124F' fill-opacity='.05'%3E%3Ccircle cx='20' cy='22' r='3'/%3E%3Ccircle cx='26' cy='22' r='3'/%3E%3Ccircle cx='23' cy='27' r='3'/%3E%3Ccircle cx='83' cy='78' r='3'/%3E%3Ccircle cx='89' cy='78' r='3'/%3E%3Ccircle cx='86' cy='83' r='3'/%3E%3C/g%3E%3Cg fill='%231D3A2A' fill-opacity='.05'%3E%3Cpath d='M23 17c2-4 6-5 9-4-2 3-5 5-9 4z'/%3E%3Cpath d='M86 73c2-4 6-5 9-4-2 3-5 5-9 4z'/%3E%3C/g%3E%3C/svg%3E")}
#app,main{background:transparent}
.vehFoto{width:44px;height:44px;border-radius:12px;flex:none;margin-right:12px;background:var(--card2);display:grid;place-items:center;overflow:hidden;color:var(--tx2)}
.vehFoto img{width:100%;height:100%;object-fit:cover}.vehFoto svg{width:22px;height:22px}
.vehFotoGr{height:150px;border-radius:16px;background:var(--card2);display:grid;place-items:center;overflow:hidden;margin:4px 0 8px;color:var(--tx2)}
.vehFotoGr img{width:100%;height:100%;object-fit:cover}.vehFotoGr svg{width:40px;height:40px}
</style>`);

render();
