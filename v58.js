'use strict';
// v58: la IA mira la fruta. En cada compra se saca una foto a una bandeja desde arriba y la IA estima
// cuánta fruta es buena (IQF), cuánta va a block y cuánta a descarte, con los defectos y un consejo para el productor.

const PROMPT_FRUTA = `Eres analista de calidad de frambuesa para congelado IQF en Chile (como una planta tipo Vitafood).
La foto muestra una o más bandejas de frambuesa recién cosechada. Mira SOLO la fruta que se ve y estima, como lo haría la planta:
- buena (IQF): entera, firme, roja pareja, sin cáliz pegado, sin daño.
- block: sobre madura (blanda, oscura, brillante de jugo), rota o aplastada, inmadura (verde o rosada), con cáliz pegado, con drupéolos blancos, muy chica.
- descarte: podrida, con moho o pelusa, con insectos o larvas; también hojas, palos o basura.
Responde solo JSON: {"es_frambuesa": true|false, "frutas_aprox": número de frutas que se ven, "buena_pct": n, "block_pct": n, "descarte_pct": n (los tres suman 100),
"defectos": [{"nombre": uno de "Sobre madurez", "Rota o aplastada", "Inmadura", "Con cáliz", "Drupéolos blancos", "Moho o pudrición", "Insectos", "Hojas o basura", "pct": n}] solo los que veas,
"marcas": [{"t": "block"|"descarte", "d": nombre del defecto, "b": [ymin, xmin, ymax, xmax] en escala 0 a 1000 sobre la foto}] marca cada fruta mala que veas (máximo 30), ajustando el cuadro a esa fruta,
"consejo": una frase corta y concreta para el productor, en español de Chile, "confianza": "alta"|"media"|"baja" (baja si la foto está borrosa, oscura o se ve poca fruta)}`;

const notaFruta = b => b == null ? '' : b >= 70 ? 'Buena' : b >= 60 ? 'Regular' : 'Mala';
const clsFruta = b => b == null ? '' : b >= 70 ? 'bien' : b >= 60 ? 'reg' : 'mal';
function revHTML(r) {
  if (!r) return '';
  if (r.es_frambuesa === false) return `<div class="rv-msg">En la foto no se ve frambuesa. Saca otra, desde arriba y con luz.</div>`;
  const b = n56(r.buena_pct);
  return rvFoto(r) + `<div class="rv-top"><div class="rv-big ${clsFruta(b)}">${pct(b)}<span>buena · ${notaFruta(b)}</span></div>
    <div class="rv-mini"><div><span>Block</span><b>${pct(n56(r.block_pct))}</b></div><div><span>Descarte</span><b>${pct(n56(r.descarte_pct))}</b></div></div></div>
    ${(r.defectos || []).filter(d => n56(d.pct) > 0).sort((a, c) => n56(c.pct) - n56(a.pct)).map(d => `<div class="an-f"><span>${esc(d.nombre)}</span><b>${pct(n56(d.pct))}</b></div>`).join('')}
    ${r.consejo ? `<div class="rv-con">Para el productor: ${esc(r.consejo)}</div>` : ''}
    <div class="rv-pie">Estimado por IA con ${r.frutas_aprox ? 'unas ' + esc(String(r.frutas_aprox)) + ' frutas' : 'la foto'} · confianza ${esc(r.confianza || 'media')}. Solo ve la fruta de arriba.</div>`;
}
function pintarRev() {
  const b = $('#revIA'); if (!b || !F) return;
  b.innerHTML = `<div class="rv-h"><b>Cómo viene la fruta</b><span>la IA mira una bandeja</span></div>
    <div id="revRes">${F.revIA ? revHTML(F.revIA) : '<p class="sub" style="margin:4px 0 8px">Saca una foto a una bandeja abierta, desde arriba y con luz. La IA estima cuánta fruta es buena, como la planta.</p>'}</div>
    <div class="g59w" style="margin-top:8px"><label class="btn ${F.revIA ? '' : 'p'} an-sub">${F.revIA ? 'Revisar otra vez' : 'Revisar la fruta con IA'}<input type="file" accept="image/*" capture="environment" data-g59="1" hidden onchange="revisarFruta(this.files[0])"></label><label class="btn g59">Galería<input type="file" accept="image/*" data-g59="1" hidden onchange="revisarFruta(this.files[0])"></label></div>`;
}
async function revisarFruta(file) {
  if (!file || !F) return;
  const yo = F;
  $('#revRes').innerHTML = '<p class="sub" style="margin:4px 0 8px">Mirando la fruta...</p>';
  const d = await comprimir(file, 1600), k = 'f' + id(); await fotoGuardar(k, d);
  (yo.fotos ||= []).push({ id: k, tipo: 'Fruta', ts: new Date().toISOString() }); if (F === yo) repintarFotos();
  try {
    const t = await llamarGemini([{ text: PROMPT_FRUTA }, { inline_data: { mime_type: 'image/jpeg', data: d.split(',')[1] } }]);
    const r = JSON.parse(String(t).replace(/^```json\s*|```$/g, '') || '{}'); r.fotoId = k; r.ts = new Date().toISOString();
    yo.revIA = r;
    try { sonar(n56(r.buena_pct) >= 60 ? 'ok' : 'error'); } catch (e) {}
  } catch (e) { toast(msgError(e)); }
  if (F === yo) pintarRev();
}
const _ec58 = editCompra;
editCompra = function () {
  const r = _ec58.apply(this, arguments);
  if (F && $('#fotosBox') && !$('#revIA') && F.prodId !== undefined) { $('#fotosBox').insertAdjacentHTML('beforebegin', '<div id="revIA" class="card"></div>'); pintarRev(); }
  return r;
};
// En el comprobante de la compra: página con la revisión
const _vr58 = verRegistro;
verRegistro = function (tipo, rid) {
  const r = _vr58.apply(this, arguments);
  if (tipo !== 'compra') return r;
  const c = S.compras.find(x => x.id === rid), P = $('#bolPags'); if (!c?.revIA || !P) return r;
  P.querySelector('.bol')?.insertAdjacentHTML('afterend', `<article class="pag an-res"><div class="an-k">Revisión de la fruta con IA</div><div class="an-t">${esc(prod(c.prodId).nombre)}</div><div class="an-d">${fec(c.fecha)}</div><div style="margin-top:12px">${revHTML(c.revIA)}</div></article>`);
  const dots = $('#bolDots'); if (dots) dots.innerHTML = [...P.children].map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('');
  return r;
};
// En Análisis de calidad: cómo viene cada productor según la IA en la compra
function revPorProductor() {
  const M = {};
  S.compras.filter(c => c.revIA && n56(c.revIA.buena_pct) != null && c.revIA.es_frambuesa !== false).forEach(c => {
    const n = prod(c.prodId).nombre, m = M[n] ||= { n, s: 0, k: 0, ult: null };
    m.s += n56(c.revIA.buena_pct); m.k++; if (!m.ult || c.fecha > m.ult.fecha) m.ult = c;
  });
  return Object.values(M).map(m => ({ ...m, prom: m.s / m.k })).sort((a, b) => a.prom - b.prom);
}
const _ha58 = hojaAnalisis;
hojaAnalisis = function () {
  _ha58.apply(this, arguments);
  const L = revPorProductor(); if (!L.length) return;
  const html = `<div class="card c57"><div class="c57-t">Cómo viene cada productor</div><p class="sub" style="margin:0 0 4px">Según la IA, con las fotos de la fruta al comprar. Esto sí es de cada productor.</p>
    ${L.map(m => `<div class="c57-p"><div><b>${esc(m.n)}</b><small>${m.k} revisión${m.k === 1 ? '' : 'es'} · última ${fec(m.ult.fecha)}: ${notaFruta(n56(m.ult.revIA.buena_pct))}</small></div><div class="c57-pv ${clsFruta(m.prom)}">${pct(m.prom)}<small>buena</small></div></div>`).join('')}</div>`;
  const c = document.querySelector('#sheetIn .c57');
  c ? c.insertAdjacentHTML('afterend', html) : (document.querySelector('#sheetIn .row55')?.insertAdjacentHTML('afterend', html));
};
if (!document.getElementById('css58')) document.head.insertAdjacentHTML('beforeend', `<style id="css58">
#revIA{padding:14px}.rv-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.rv-h span{font-size:12.5px;color:var(--tx2,#888)}
.rv-top{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;margin:10px 0 6px}
.rv-big{font-size:40px;font-weight:700;line-height:1;display:flex;flex-direction:column}.rv-big span{font-size:13px;font-weight:600;margin-top:4px}
.rv-mini{display:flex;gap:14px}.rv-mini div{display:flex;flex-direction:column;text-align:right}.rv-mini span{font-size:12px;color:var(--tx2,#888)}.rv-mini b{font-size:17px}
.reg{color:#c27c0e}.rv-con{margin-top:10px;padding:10px 12px;border-radius:12px;background:var(--card2,#f2f2f5);font-size:14px}
.rv-pie{font-size:11.5px;color:var(--tx2,#888);margin-top:8px}.rv-msg{padding:10px 0;font-size:14px}
</style>`);
