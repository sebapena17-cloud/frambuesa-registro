'use strict';
// v37: El Diario de la Frambuesa: noticias del rubro cada mañana, como un periódico.

document.head.insertAdjacentHTML('beforeend', `<style>
.dia-papel{background:#FBF8F1;color:#1B1A17;border-radius:16px;padding:18px 16px 8px;margin:10px 0;box-shadow:0 1px 0 #0000000d;font-family:Georgia,"Times New Roman",serif}
:root.oscuro .dia-papel{background:#1E1C19;color:#EEE8DC}
.dia-cab{text-align:center;border-bottom:3px double currentColor;padding-bottom:8px}
.dia-cab h1{font:900 30px/1 Georgia,"Times New Roman",serif;letter-spacing:-.5px;margin:4px 0}
.dia-cab .lin{display:flex;justify-content:space-between;font:600 11px system-ui;opacity:.7;border-top:1px solid currentColor;padding-top:5px;margin-top:6px;text-transform:none}
.dia-tit{font:800 26px/1.12 Georgia,serif;margin:14px 0 6px}
.dia-baj{font:400 17px/1.4 Georgia,serif;opacity:.85;margin:0 0 10px}
.dia-sec{font:800 12px system-ui;color:var(--ac);margin:16px 0 6px;border-top:1px solid #0000001f;padding-top:10px}
:root.oscuro .dia-sec{border-color:#ffffff22}
.dia-rec{border:1.5px solid currentColor;border-radius:10px;padding:10px 12px;margin:10px 0}
.dia-rec b{font:800 18px Georgia,serif}
.dia-num{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0}
.dia-num div{border-top:2px solid currentColor;padding-top:4px}
.dia-num span{display:block;font:600 11px system-ui;opacity:.7}
.dia-num b{font:800 19px Georgia,serif}
.dia-num small{display:block;font:500 10px system-ui;opacity:.6}
.dia-not{display:block;color:inherit;text-decoration:none;padding:10px 0;border-bottom:1px solid #0000001a}
:root.oscuro .dia-not{border-color:#ffffff1a}
.dia-not h4{font:700 17px/1.25 Georgia,serif;margin:0 0 3px}
.dia-not p{font:400 15px/1.35 Georgia,serif;margin:0 0 3px;opacity:.85}
.dia-not em{font:600 11px system-ui;font-style:normal;opacity:.6}
.dia-mini{cursor:pointer}
.dia-mini .t{font-family:Georgia,serif;font-size:18px}
</style>`);

const DIA_KEY = 'frambuesa-diario';
let DIARIO = (() => { try { return JSON.parse(localStorage.getItem(DIA_KEY)) || null; } catch { return null; } })();
let DIA_IDX = null;
async function cargarDiario(fecha) {
  try {
    if (!DIA_IDX) DIA_IDX = await (await fetch('diario/indice.json?t=' + Date.now(), { cache: 'no-store' })).json();
    const f = fecha || DIA_IDX.ediciones[0];
    const d = await (await fetch('diario/' + f + '.json?t=' + Date.now(), { cache: 'no-store' })).json();
    if (!fecha) { DIARIO = d; localStorage.setItem(DIA_KEY, JSON.stringify(d)); }
    return d;
  } catch { return fecha ? null : DIARIO; }
}
const fechaLarga = f => new Date(f + 'T12:00').toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
function papel(d) {
  if (!d) return `<div class="dia-papel"><div class="dia-cab"><h1>El Diario de la Frambuesa</h1></div><p class="dia-baj" style="margin-top:12px">Todavía no llega la edición. Se publica cada mañana con el computador prendido.</p></div>`;
  const n = DIA_IDX ? DIA_IDX.ediciones.length - DIA_IDX.ediciones.indexOf(d.fecha) : '';
  const grupos = {}; (d.noticias || []).forEach(x => (grupos[x.seccion || 'Noticias'] ||= []).push(x));
  return `<div class="dia-papel">
  <div class="dia-cab"><h1>El Diario de la Frambuesa</h1><div class="lin"><span>${esc(fechaLarga(d.fecha))}</span><span>${n ? 'Edición N° ' + n : ''}</span></div></div>
  <div class="dia-tit">${esc(d.titular || '')}</div>
  ${d.bajada ? `<p class="dia-baj">${esc(d.bajada)}</p>` : ''}
  ${(d.importante || []).length ? `<div class="dia-sec">Lo más importante</div>${d.importante.map(t => `<p class="dia-baj" style="margin:0 0 8px">• ${esc(t)}</p>`).join('')}` : ''}
  ${d.recomendacion ? `<div class="dia-rec"><span class="dia-sec" style="border:0;padding:0;margin:0">¿Qué hago con mis precios?</span><br><b>${esc(d.recomendacion.accion || '')}</b><p class="dia-baj" style="margin:4px 0 0;font-size:15px">${esc(d.recomendacion.texto || '')}</p></div>` : ''}
  ${(d.numeros || []).length ? `<div class="dia-sec">Números del día</div><div class="dia-num">${d.numeros.map(x => `<div><span>${esc(x.nombre)}</span><b>${esc(x.valor)}</b>${x.fuente ? `<small>${esc(x.fuente)}</small>` : ''}</div>`).join('')}</div>` : ''}
  ${Object.entries(grupos).map(([s, L]) => `<div class="dia-sec">${esc(s)}</div>${L.map(x => `<a class="dia-not" href="${esc(x.url)}" target="_blank" rel="noopener"><h4>${esc(x.titulo)}</h4><p>${esc(x.resumen || '')}</p><em>${esc(x.fuente || '')}${x.fecha ? ' · ' + esc(x.fecha) : ''} · Leer ›</em></a>`).join('')}`).join('')}
  ${d.nota ? `<p class="dia-baj" style="font-size:13px;margin-top:10px">${esc(d.nota)}</p>` : ''}
  </div>`;
}
async function hojaDiario(fecha) {
  hoja(`<div id="diaBox">${papel(fecha ? null : DIARIO)}</div>`);
  const d = await cargarDiario(fecha); if (!$('#diaBox')) return;
  $('#diaBox').innerHTML = papel(d) + (DIA_IDX && DIA_IDX.ediciones.length > 1 ? `<label>Ediciones anteriores</label><select onchange="hojaDiario(this.value)">${DIA_IDX.ediciones.map(f => `<option value="${f}" ${f === (d && d.fecha) ? 'selected' : ''}>${esc(fechaLarga(f))}</option>`).join('')}</select>` : '') + `<button class="btn" style="margin-top:12px" onclick="cerrar()">Cerrar</button>`;
  render();
}
// Tarjeta en Inicio y acceso en Más
const _vi37 = V.inicio;
V.inicio = function () {
  const h = _vi37.apply(this, arguments), d = DIARIO;
  const card = `<div class="item dia-mini" onclick="hojaDiario()"><div><div class="d">El Diario de la Frambuesa${d ? ' · ' + esc(fec(d.fecha).slice(0, 5)) : ''}</div><div class="t">${esc(d ? d.titular : 'Las noticias del rubro, cada mañana')}</div></div><div class="m">›</div></div>`;
  return h.replace(/(<h2[^>]*>Cómo va el negocio)/, m => card + m);
};
const _vmas37 = V.mas;
V.mas = a => a ? _vmas37(a) : _vmas37(a).replace('<main>', () => `<main><div class="item" onclick="hojaDiario()"><div><div class="t">El Diario de la Frambuesa</div><div class="d">Noticias, precios y el dólar, cada mañana</div></div><div class="m">›</div></div>`);
cargarDiario().then(() => render());
render();
