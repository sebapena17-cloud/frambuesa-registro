'use strict';
// v36: marcador propio del mapa (el de Leaflet salía como "?").
document.head.insertAdjacentHTML('beforeend', `<style>
.pinF{background:none;border:0}
.pinF span{display:block;width:26px;height:26px;margin:0 auto;background:#C2185B;border:3px solid #fff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 2px 6px #0006}
</style>`);
function pinFix() { if (window.L && !L._pinF) { L._pinF = true; L.Marker.prototype.options.icon = L.divIcon({ className: 'pinF', html: '<span></span>', iconSize: [30, 34], iconAnchor: [15, 34], tooltipAnchor: [0, -32] }); } }
const _cl36 = cargarLeaflet;
cargarLeaflet = function () { const p = _cl36.apply(this, arguments); return p && p.then ? p.then(r => { pinFix(); return r; }) : p; };
pinFix();
