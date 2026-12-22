'use strict';
// v89: "Ver como la secretaria": vista previa en tu propio teléfono, sin correo. No guarda ni cambia nada.
const PREV89 = sessionStorage.getItem('fr-prev-sec') === '1';
function verComoSecretaria() { sessionStorage.setItem('fr-prev-sec', '1'); location.reload(); }
function salirVistaSec() { sessionStorage.removeItem('fr-prev-sec'); location.reload(); }
if (PREV89) {
  document.body.classList.add('ro88');
  guardar = function () { };
  document.head.insertAdjacentHTML('beforeend', `<style>
  #prev89{position:fixed;left:0;right:0;top:0;z-index:13;background:#1d3270;color:#fff;font-size:12px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:10px;padding:calc(4px + env(safe-area-inset-top)) 10px 4px}
  #prev89 button{background:#fff;color:#1d3270;border:0;border-radius:8px;padding:4px 10px;font-weight:700;font-size:12px}
  #nubeCard{display:none!important}</style>`);
  const b = document.createElement('div'); b.id = 'prev89';
  b.innerHTML = '<span>Así lo ve la secretaria · solo lectura</span><button onclick="salirVistaSec()">Salir</button>';
  document.body.appendChild(b);
}
const _tn89 = tarjetaNube;
tarjetaNube = function () {
  const h = _tn89();
  if (PREV89 || !/Respaldo en internet/.test(h)) return h;
  return h.replace(/<\/div>\s*$/, '<button class="btn ro-ok" onclick="verComoSecretaria()">Ver como la secretaria</button></div>');
};
// Para la secretaria (real o vista previa): sin botón de recibir ni avisos de "empieza aquí"
document.head.insertAdjacentHTML('beforeend', '<style>body.ro88 nav .recibir{visibility:hidden;pointer-events:none}body.ro88 .tip,body.ro88 [class*="empieza"]{display:none!important}</style>');
if (document.body.classList.contains('ro88') || PREV89) { const _ns89 = window.nuevaRecepcion; window.nuevaRecepcion = () => toast('Solo lectura'); }
