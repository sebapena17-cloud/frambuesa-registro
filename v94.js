'use strict';
// v94: Cierre de temporada. Por productor y por color: las cajas SUYAS que hay que devolverle, y las tuyas que tiene él.
// Durante la temporada el saldo se lleva sin color; al cerrar, cada caja vuelve a su dueño en su mismo color.
const saldoCol94 = pid => Object.fromEntries(COL91().map(c => [c, saldoTipo('p:' + pid, c)]));
const cuenta94 = (o, signo) => COL91().map(c => [c, Math.max(0, signo * o[c])]).filter(x => x[1] > 0);
const nCol94 = (c, n) => `${n} ${n === 1 ? c.toLowerCase() : plural91(c)}`;
const chips94 = L => L.map(([c, n]) => `<span class="ch94"><i class="p91 ${c}"></i>${nCol94(c, n)}</span>`).join('');
// Entregas sueltas anotadas antes de que la app preguntara el color: quedaban como "Verde" solas
const dudosas94 = () => S.cajas.filter(m => m.mov === 'entregue' && m.quien?.startsWith('p:') && m.tipo === 'Verde' && m.fecha < '2026-12-22' && !m.colOk);

function hojaCierre() {
  const P = S.productores.map(p => { const o = saldoCol94(p.id); return { p, dar: cuenta94(o, -1), rec: cuenta94(o, 1) }; });
  const pend = P.filter(x => x.dar.length || x.rec.length), dia = P.filter(x => !x.dar.length && !x.rec.length), D = dudosas94(), s = stockCajas();
  const tot = k => COL91().map(c => [c, suma(pend, x => (x[k].find(y => y[0] === c) || [0, 0])[1])]).filter(x => x[1] > 0);
  const td = tot('dar'), tr = tot('rec');
  const falta = s.col ? td.map(([c, n]) => [c, n - Math.max(0, s.col[c])]).filter(x => x[1] > 0) : [];
  hoja(`<h3>Cierre de temporada</h3><p class="sub">Cada caja vuelve a su dueño, en su mismo color. Si entregó en cajas tuyas, esas no se le devuelven.</p>
  ${D.length ? `<div class="card rv94"><b>Primero confirma el color</b><p class="sub">La app anotó estas entregas como verdes sin preguntarte. De esto depende la cuenta de abajo.</p>
   ${D.map(m => `<div class="rf94"><span>Le dejaste ${num(m.n)} a ${esc(nomQ(m.quien))}<small>${fec(m.fecha)}</small></span><div class="row"><button class="btn s" onclick="color94('${m.id}','Verde')">Eran verdes</button><button class="btn s" onclick="color94('${m.id}','Azul')">Eran azules</button></div></div>`).join('')}</div>` : ''}
  ${pend.length ? `<div class="card"><div class="ln94"><span>Devuelves en total</span><div>${chips94(td) || 'Nada'}</div></div><div class="ln94"><span>Te devuelven en total</span><div>${chips94(tr) || 'Nada'}</div></div>
   ${falta.length ? `<p class="sub mal94">En la casa te faltan ${falta.map(([c, n]) => nCol94(c, n)).join(' y ')} para devolverlas todas.</p>` : ''}</div>` : '<p class="empty">Todas las cajas están devueltas.</p>'}
  ${pend.map(x => `<div class="card"><b class="nm94">${esc(x.p.nombre)}</b>
   ${x.dar.length ? `<div class="ln94"><span>Le devuelves</span><div>${chips94(x.dar)}</div></div>` : ''}${x.rec.length ? `<div class="ln94"><span>Te devuelve</span><div>${chips94(x.rec)}</div></div>` : ''}
   <button class="btn" onclick="hojaDevolver94('${x.p.id}')">Anotar lo devuelto</button></div>`).join('')}
  ${dia.length ? `<p class="sub">Al día: ${dia.map(x => esc(x.p.nombre.trim())).join(', ')}.</p>` : ''}
  <button class="btn" onclick="cerrar()">Cerrar</button>`);
}
function color94(mid, c) {
  const m = S.cajas.find(x => x.id === mid); if (!m) return;
  m.tipo = c; m.colOk = true; m._mod = new Date().toISOString();
  anotar('Confirmó color', `${num(m.n)} cajas ${plural91(c)} a ${nomQ(m.quien)}`); guardar(); render(); hojaCierre();
}
function hojaDevolver94(pid) {
  const o = saldoCol94(pid), campo = (k, c, n) => `<div><label><i class="p91 ${c}"></i> ${plural91(c).replace(/^./, x => x.toUpperCase())}</label><input inputmode="numeric" data-v94="${k}|${esc(c)}" value="${n || ''}" placeholder="0"></div>`;
  const caja = (k, t, s) => `<label>${t}</label><div class="cnt91">${COL91().map(c => campo(k, c, Math.max(0, s * o[c]))).join('')}</div>`;
  hoja(`<h3>Cajas de ${esc(prod(pid).nombre)}</h3><p class="sub">Viene con lo que falta. Si fue otra cantidad, cámbiala.</p>
  <label>Fecha</label><input type="date" id="f94" value="${HOY()}">
  ${caja('entregue', 'Le devolviste', -1)}${caja('recibi', 'Te devolvió', 1)}
  <button class="btn p" onclick="guardarDevolver94('${pid}')">Guardar</button><button class="btn" onclick="hojaCierre()">Volver</button>`);
}
function guardarDevolver94(pid) {
  const fecha = $('#f94').value || HOY(), L = [...document.querySelectorAll('[data-v94]')].map(i => [...i.dataset.v94.split('|'), num(i.value)]).filter(x => x[2] > 0);
  if (!L.length) return toast('Escribe cuántas cajas se devolvieron');
  const ts = new Date().toISOString();
  L.forEach(([mov, tipo, n]) => S.cajas.push({ id: id(), fecha, quien: 'p:' + pid, mov, n: String(n), tipo, nota: 'Cierre de temporada', cierre: true, colOk: true, _creado: ts, _mod: ts }));
  const o = saldoCol94(pid), listo = COL91().every(c => !o[c]);
  anotar('Devolución de cajas', `${prod(pid).nombre}: ${L.map(([m, c, n]) => (m === 'entregue' ? 'le devolví ' : 'me devolvió ') + nCol94(c, n)).join(', ')}`);
  guardar(); render(); hojaCierre(); toast(listo ? `${prod(pid).nombre} quedó al día` : 'Anotado');
}
const _env94 = V.m_envases;
V.m_envases = function () {
  return _env94.apply(this, arguments).replace(/<h2[^>]*>Por persona<\/h2>/, m => `<div class="item" onclick="hojaCierre()"><div><div class="t">Cierre de temporada</div><div class="d">Qué cajas devolverle a cada uno, por color</div></div><div class="m">›</div></div>${m}`);
};
document.head.insertAdjacentHTML('beforeend', `<style>
.ln94{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:6px 0}.ln94>span{color:var(--tx2);font-size:15px}.ln94>div{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px 14px;font-weight:700}
.ch94{display:inline-flex;align-items:center;gap:7px;white-space:nowrap}.nm94{display:block;font-size:17px;margin-bottom:4px}.mal94{color:var(--bad)!important;margin:8px 0 0}
.rf94{padding:10px 0 2px;border-top:1px solid var(--line)}.rf94>span{display:block;font-weight:600}#sheetIn .card .btn[onclick*="94("]{background:var(--card2)}body.ro88 [onclick*="94("],body.ro88 .rv94{display:none!important}
.rf94 small{display:block;font-weight:400;color:var(--tx2)}
</style>`);
render();
