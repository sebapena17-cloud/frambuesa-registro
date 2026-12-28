'use strict';
// v186: (1) el vale de la app tiene las mismas 5 líneas que el talonario Torre, con lo que va en cada una; abajo día, mes, año y firma en sus casillas.
// (2) "Ver sus datos" en la ficha del productor: nombre completo, RUT y contacto, para copiar o corregir.
// 1 nombre | 2 cajas y kilos brutos | 3 descuento | 4 kilos netos | 5 precio y total. La resta queda una cifra bajo la otra.
// En el vale va el primer nombre y el primer apellido, aunque esté anotado con los cuatro
const nom186 = p => { const w = String(p?.completo || p?.nombre || '').trim().split(/\s+/); return w.length > 3 ? `${w[0]} ${w[w.length - 2]}` : w.join(' '); };
function papel186({ fol, nom, cj, br, de, ne, pre, tot, dia }) {
  const D = dia || ['', '', ''], c = (t, id, v) => `<span><small>${t}</small><b id="${dia ? '' : id}">${v}</b></span>`.replace(' id=""', '');
  return `<div class="h186"><b>VALE <i>POR</i></b><label>N° ${fol}</label></div>
   <div class="p186"><div class="r186">${nom}</div>
    <div class="r186"><span>${cj}</span><span class="k186"><em>Kilos brutos</em>${br}</span></div>
    <div class="r186"><span class="k186"><em>Descuento</em>${de}</span></div>
    <div class="r186 s186"><span class="k186"><em>Kilos netos</em>${ne}</span></div>
    <div class="r186 t186"><span><em>Precio</em>${pre}</span><span><em>Total</em>${tot}</span></div>
    <div class="f186">${c('DÍA', 'd186', D[0])}${c('MES', 'm186', D[1])}${c('AÑO', 'a186', D[2])}<span class="fi"><small>FIRMA</small></span></div></div>`;
}

// ---------- Los datos del productor ----------
const cam186 = p => [['Nombre completo', p.completo || ''], ['RUT', p.rut ? rutLindo117(p.rut) : ''], ['Teléfono', p.tel || ''], ['Sector', p.sector || ''], ['Le pagas en', p.pago || ''], ['Banco', p.banco || ''], ['Tipo de cuenta', p.tipoCta || ''], ['Número de cuenta', p.nCta || ''], ['Correo', p.correo || '']];
function datos186(pid) {
  const p = S.productores.find(x => x.id === pid); if (!p) return; const sec = esSec();
  const L = cam186(p).map(([t, v], i) => ({ t, v: String(v).trim(), i })).filter(x => x.v || x.i < 3);
  hoja(`<div class="fi142 da186"><header>${cara142(p)}<div><h3>Datos de ${esc(nom142(p))}</h3></div></header>
   <div class="li142">${L.map(x => x.i === 4 ? `<button type="button" disabled><span><small>${x.t}</small><b>${esc(x.v)}</b></span></button>` : x.v ? `<button type="button" onclick="copia186('${pid}',${x.i})"><span><small>${x.t}</small><b>${esc(x.v)}</b></span><i>Copiar</i></button>`
    : `<button type="button" ${sec ? 'disabled' : `onclick="${x.i < 2 ? `anota186('${pid}')` : `editProd('${pid}')`}"`}><span><small>${x.t}</small><b class="mal">Falta</b></span>${sec ? '' : '<i>Anotar</i>'}</button>`).join('')}</div>
   ${sec ? '' : `<button type="button" class="btn p" onclick="anota186('${pid}')">${falta117(p) ? 'Anotar nombre y RUT' : 'Corregir nombre y RUT'}</button>`}
   <button type="button" class="btn" onclick="fichaProd('${pid}')">Volver</button></div>`);
}
function copia186(pid, i) { const p = prod(pid), [t, v] = cam186(p)[i]; copia119(String(v).trim(), t); }
function anota186(pid) {
  const p = prod(pid);
  hoja(`<h3>Datos de ${esc(nom142(p))}</h3>${campos117(p)}<button type="button" class="btn p" onclick="guarda186('${pid}')">Guardar datos</button><button type="button" class="btn" onclick="datos186('${pid}')">Volver</button>`);
}
// Si todavía no tiene el RUT a mano, el nombre se guarda igual
function guarda186(pid) {
  if ($('#ru117').value.trim()) { if (toma117(pid)) { toast('Datos guardados'); datos186(pid); } return; }
  const p = S.productores.find(x => x.id === pid), n = $('#nc117').value.trim().replace(/\s+/g, ' '); if (!p) return;
  if (n.split(' ').length < 2) return toast('Falta el apellido'); if (p.rut) return toast('Falta el RUT');
  p.completo = n; p._mod = new Date().toISOString(); guardar(); toast('Nombre guardado, falta el RUT'); datos186(pid);
}
document.head.insertAdjacentHTML('beforeend', `<style>
#sheet.rec108 .vale108,.vguia.pap186{position:relative;padding:14px 12px 16px;margin-left:10px;margin-right:10px;background:#fff;color:#24428F;border:0;border-radius:4px;box-shadow:0 10px 24px rgba(40,20,10,.18)}.vguia.pap186{margin:10px 0 6px}.vale108:before{display:none}.pap77 .vguia.pap186{zoom:.82;margin:8px -16px 0;padding:12px 8px 14px}
.vguia.pap186>small{margin:0 0 8px;font-size:14px;color:#4a5f9c}
.h186{display:flex;justify-content:space-between;align-items:flex-end}.h186>b,.vguia .h186>b{padding:5px 14px 3px 12px;background:#DCE5F8;border:1.5px solid #24428F;border-bottom:0;border-radius:9px 9px 0 0;font-size:22px;line-height:1.2;margin-bottom:-2px;position:relative;z-index:1}.h186 i{font-style:normal;font-size:14px}
.h186 label{display:flex;align-items:center;gap:6px;margin:0 2px 5px;font-size:20px;font-weight:700;color:#24428F}
.p186{background:#DCE5F8;border:1.5px solid #24428F;border-radius:0 9px 9px 9px;overflow:hidden}
.r186{display:flex;justify-content:space-between;align-items:flex-end;gap:4px;height:43px;padding:0 8px 3px;border-bottom:1px solid #7F97D3;white-space:nowrap}
.r186,.r186 b,.r186 em,.f186 b{font-family:"Bradley Hand","Segoe Print","Noteworthy","Comic Sans MS",cursive;font-style:normal;font-weight:700;color:#17348C;line-height:1.15}
#sheet.rec108 .vale108 #v1{font-size:21px;margin:0}.vale108~#r10n{margin:8px 20px 0;font-size:15px;color:var(--tx2)}.r186 b{font-size:21px;font-variant-numeric:tabular-nums}.r186 em{font-size:16.5px;margin-right:6px}.r186>span{display:flex;align-items:baseline;flex:none}.r186 .k186{margin-left:auto}.r186 .k186 b{min-width:92px;text-align:right}
.s186 .k186{border-top:2.5px solid #17348C;padding-top:3px;margin-bottom:0}.r186.s186 b{font-size:23px}.r186.t186 b{font-size:23px}.t186{border-bottom:1.5px solid #24428F}
.f186{display:grid;grid-template-columns:1fr 1fr 1fr 2.6fr}.f186 span{height:46px;padding:3px 7px}.f186 span+span{border-left:1.5px solid #24428F}.f186 small,.vguia .f186 small{display:block;margin:0;font-size:11px;font-weight:700;line-height:1.1;color:#24428F}.f186 b{display:block;font-size:21px}
#sheet.rec108 .vale108 #pre108{display:flex;gap:2px;font-size:21px}#sheet.rec108 .vale108 #pre108 input{width:74px;height:34px;min-height:34px;padding:0 5px;background:#fff;font-size:21px;text-align:left}#sheet.rec108 .vale108 #fol108 input{width:58px;height:34px;min-height:34px;font-size:22px;background:#EEF2FB}
.vd186{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:64px;margin:0 0 14px;padding:10px 18px;border:0;border-radius:20px;background:var(--card);color:var(--tx);font:inherit;text-align:left;cursor:pointer}.vd186 b{display:block;font-size:18px}.vd186 small{font-size:15px;color:var(--tx2)}.vd186 i{width:10px;height:10px;border:solid var(--tx2);border-width:2.5px 2.5px 0 0;transform:rotate(45deg);margin-right:4px}
.da186 .li142{margin-top:18px}.da186 .li142 b{font-size:19px;white-space:normal;overflow-wrap:anywhere}.da186 .li142 i{font-style:normal;font-size:15px;font-weight:600;color:var(--tx2);flex:none}.da186 .btn.p{margin-top:18px}.da186 .btn+.btn{margin-top:10px}
</style>`);
