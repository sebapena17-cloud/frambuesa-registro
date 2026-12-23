'use strict';
// v119: transferir rápido. Los datos del productor se pegan una vez (el mensaje completo), cada uno se copia con un toque
// y el botón del banco copia el monto redondeado y abre Banco Falabella. Los datos viven solo en el teléfono y su respaldo.
const BANCOS119 = ['Mercado Pago', 'BancoEstado', 'Banco Falabella', 'Banco de Chile', 'Banco Edwards', 'Santander', 'BCI', 'Scotiabank', 'Itaú', 'Banco Ripley', 'Banco Security', 'Banco Consorcio', 'Banco BICE', 'Banco Internacional', 'Coopeuch', 'Tenpo', 'MACH', 'Copec Pay', 'Prepago Los Héroes', 'La Polar', 'Tapp', 'Global66'];
const sinT119 = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), junto119 = t => sinT119(t).replace(/[^a-z0-9]/g, '');
function lee119(txt) {   // entiende el mensaje como lo mandan: con o sin "RUT:", "Banco:", etc.
  const r = { nombre: '', rut: '', banco: '', tipo: '', cuenta: '', correo: '' }, L = String(txt || '').split(/\r?\n|;/).map(x => x.replace(/[*_]/g, m => m === '*' ? '' : m).trim()).filter(Boolean);
  for (const l of L) {
    const s = sinT119(l), v = l.replace(/^[^:]{2,28}:\s*/, '').trim(), mail = l.match(/[^\s:<>,]+@[^\s:<>,]+\.[a-z]{2,}/i);
    if (mail) { r.correo ||= mail[0]; continue; }
    const tp = s.match(/cuenta\s*(vista|corriente|rut|de ahorro)|chequera electronica|\b(vista|corriente)\b/); if (tp && !r.tipo) r.tipo = /rut/.test(tp[0]) ? 'Cuenta RUT' : /corriente/.test(tp[0]) ? 'Cuenta Corriente' : /ahorro/.test(tp[0]) ? 'Cuenta de Ahorro' : /chequera/.test(tp[0]) ? 'Chequera Electrónica' : 'Cuenta Vista';
    const b = BANCOS119.find(x => junto119(l).includes(junto119(x)) || (x.startsWith('Banco ') && /banco/.test(s) && junto119(l).includes(junto119(x.slice(6).replace(/^de /, ''))))); if (b && !r.banco) r.banco = b; else if (!r.banco && /^banco\s*:/.test(s)) r.banco = v;
    const num0 = v.replace(/[.\s-]/g, ''), esR = /^r\.?u\.?[tn]\b/.test(s), cand = (l.match(/\d[\d.]{5,11}-?[\dkK]\b/) || [])[0] || '';
    if (!r.rut && (esR || (!/cuenta|cta|n[°ºu]/.test(s) && rutOk117(cand)))) { const c = cand || num0; if (c) { r.rut = rutLindo117(c); continue; } }
    const dig = (v.match(/\d[\d\s.-]{4,}\d/) || [])[0]; if (!r.cuenta && dig && !esR) { r.cuenta = dig.replace(/\D/g, ''); continue; }
    if (!r.nombre && !b && !tp && !/\d/.test(l) && !/^(banco|tipo|rut|correo|email|mail|datos|cuenta|numero)\b/.test(s) && v.split(/\s+/).length >= 2) r.nombre = v;
  }
  if (r.tipo === 'Cuenta RUT' && !r.cuenta && r.rut) r.cuenta = rutLimpio(r.rut).slice(0, -1); return r;
}
let T119 = null;   // { pid, ronda, d }
const tiene119 = p => !!(p.nCta && p.banco), monto119 = pid => (pagosTocan().find(x => x.pid === pid) || {}).monto || 0;
function transferir119(pid, ronda) { if (!ronda) DIA = null; T119 = { pid, ronda: !!ronda }; tiene119(prod(pid)) ? datosT119() : pegar119(); }
function pegar119() {
  const p = prod(T119.pid);
  hoja(`<h3>Datos de ${esc(p.nombre.trim().split(' ')[0])}</h3><p class="sub">Pega el mensaje que te mandó. Se guarda y no lo pones más.</p><textarea id="tx119" rows="6" placeholder="Nombre, RUT, banco, tipo y número de cuenta" oninput="llena119(this.value)"></textarea><button class="btn" onclick="portapapeles119()">Pegar lo que copié</button><div id="ca119"></div>
   <button class="btn p" onclick="guarda119()">Guardar datos</button><button class="btn" onclick="vuelve119()">Volver</button>`); campos119({ nombre: p.completo || p.nombre.trim(), rut: p.rut || '', banco: p.banco || '', tipo: p.tipoCta || '', cuenta: p.nCta || '', correo: p.correo || '' });
}
const CAM119 = [['nombre', 'Nombre completo'], ['rut', 'RUT'], ['banco', 'Banco'], ['tipo', 'Tipo de cuenta'], ['cuenta', 'Número de cuenta'], ['correo', 'Correo, si tiene']];
function campos119(d) { $('#ca119').innerHTML = CAM119.map(([k, t]) => `<label for="t119${k}">${t}</label><input id="t119${k}" autocomplete="off" value="${esc(d[k] || '')}" ${k === 'cuenta' ? 'inputmode="numeric"' : ''}>`).join(''); }
function llena119(t) { const d = lee119(t); CAM119.forEach(([k]) => { if (d[k]) $('#t119' + k).value = d[k]; }); }
async function portapapeles119() { try { const t = await navigator.clipboard.readText(); if (!t.trim()) return toast('No hay nada copiado'); $('#tx119').value = t; llena119(t); toast('Revisa que esté bien'); } catch { $('#tx119').focus(); toast('Mantén apretado el cuadro y toca Pegar'); } }
function guarda119() {
  const g = k => $('#t119' + k).value.trim(), p = S.productores.find(x => x.id === T119.pid), n = g('cuenta').replace(/\D/g, ''); if (!p) return;
  if (!g('banco')) return toast('Falta el banco'); if (n.length < 5) return toast('Revisa el número de cuenta'); if (!rutOk117(g('rut'))) return toast('Revisa el RUT, no calza');
  Object.assign(p, { completo: g('nombre').replace(/\s+/g, ' '), rut: rutLindo117(g('rut')), banco: g('banco'), tipoCta: g('tipo'), nCta: n, correo: g('correo'), pago: 'Transferencia', _mod: new Date().toISOString() }); guardar(); try { sonar('ok'); } catch { } toast('Datos guardados'); datosT119();
}
function vuelve119() { T119?.ronda && DIA ? siguientePago() : hojaDiaPago(); }
const FALA119 = 'https://www.bancofalabella.cl/pagar-servicios', FALB119 = 'https://apps.apple.com/cl/app/banco-falabella-chile/id447266660';
function copia119(t, que) { const fin = () => { try { navigator.vibrate?.(8); } catch { } toast(`${que} copiado`); }; try { navigator.clipboard.writeText(t).then(fin, () => copiaB119(t) && fin()); } catch { copiaB119(t) && fin(); } }
function copiaB119(t) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; (document.querySelector('dialog[open]') || document.body).appendChild(a); a.select(); let k = false; try { k = document.execCommand('copy'); } catch { } a.remove(); return k; }
const filas119 = p => [['Nombre', p.completo || p.nombre.trim()], ['RUT', p.rut || ''], ['Banco', p.banco || ''], ['Tipo de cuenta', p.tipoCta || ''], ['Número de cuenta', p.nCta || ''], ['Correo', p.correo || '']].filter(x => x[1]);
function copiaDato119(i) { const [t, v] = filas119(prod(T119.pid))[i]; copia119(t === 'RUT' ? rutLimpio(v) : v, t); }
function copiaTodo119() { copia119(filas119(prod(T119.pid)).map(x => x.join(': ')).join('\n'), 'Todo'); }
function datosT119() {
  const p = prod(T119.pid), m = monto119(p.id);
  hoja(`<h3>Transferir a ${esc(p.nombre.trim().split(' ')[0])}</h3><button type="button" class="mo119" onclick="copia119('${m}','Monto')"><b>${clp(m)}</b><span>Tocar para copiar</span></button>
   <a class="btn p ab119" href="${FALA119}" target="_blank" rel="noopener" onclick="copia119('${m}','Monto')">Copiar monto y abrir Falabella</a>
   <p class="sub ce119">¿No se abrió la app? <a href="${FALB119}" target="_blank" rel="noopener">Ábrela desde aquí</a></p>
   <h2>Sus datos</h2><div class="da119">${filas119(p).map(([t, v], i) => `<button type="button" onclick="copiaDato119(${i})"><span><small>${t}</small><b>${esc(v)}</b></span><i>Copiar</i></button>`).join('')}</div><button class="btn" onclick="copiaTodo119()">Copiar todos los datos</button>
   <button class="btn p" onclick="hecha119()">Ya transferí ${clp(m)}</button><button class="btn" onclick="pegar119()">Cambiar sus datos</button><button class="btn" onclick="vuelve119()">Volver</button>`);
}
function hecha119() { TRA_PEND = true; pagarProductor(T119.pid); }
transferirA = function (pid) { transferir119(pid); };
// Al registrar, el monto va redondeado igual que lo transferido
const _hp119 = hojaPago; hojaPago = function (o) { if (TRA_PEND && o.total >= 10) o.total = Math.floor(o.total / 10) * 10; return _hp119.apply(this, arguments); };
// Quien todavía figura en efectivo también se puede pasar a transferencia desde Día de pago
const _hd119 = hojaDiaPago; hojaDiaPago = function () {
  const r = _hd119.apply(this, arguments); if (esSec()) return r;
  document.querySelectorAll('#sheetIn .dp71b').forEach(d => { const a = d.querySelector('[onclick^="armarSobre"]'); if (!a) return; const pid = a.getAttribute('onclick').match(/'([^']*)'/)[1]; a.insertAdjacentHTML('afterend', `<button class="btn" onclick="transferir119('${pid}')">Transferir</button>`); d.classList.add('tr119'); }); return r;
};
const _sp119 = siguientePago; siguientePago = function () {
  const r = _sp119.apply(this, arguments); if (!DIA || DIA.i >= DIA.cola.length) return r; const pid = DIA.cola[DIA.i], m = monto119(pid), c = $('#sheetIn .calc'), g = [...document.querySelectorAll('#sheetIn b')].find(b => /^\$[\d.]+$/.test(b.textContent.trim())); if (g && m && Math.abs(num(g.textContent.replace(/\D/g, '')) - m) < 10) g.textContent = clp(m); if (tiene119(prod(pid)) && c && /Transferencia a/.test(c.textContent)) c.insertAdjacentHTML('afterend', `<button class="btn p" onclick="transferir119('${pid}',true)">Copiar datos y abrir el banco</button>`); return r;
};
document.head.insertAdjacentHTML('beforeend', `<style>
.mo119{display:block;width:100%;margin:14px 0 10px;padding:20px 16px;border:0;border-radius:20px;background:color-mix(in srgb,var(--tx) 7%,transparent);color:var(--tx);font:inherit;text-align:center;cursor:pointer}.mo119 b{display:block;font-size:44px;line-height:1;letter-spacing:-.03em}.mo119 span{display:block;margin-top:8px;font-size:15px;color:var(--tx2)}
.ab119{display:flex;align-items:center;justify-content:center;text-decoration:none}.ce119{text-align:center;margin:8px 0 18px}.ce119 a{color:var(--tx);display:inline-block;padding:8px 2px}
.da119 button{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:58px;padding:8px 0;border:0;border-top:1px solid var(--line);background:none;color:var(--tx);font:inherit;text-align:left;cursor:pointer}.da119 small{display:block;font-size:14px;color:var(--tx2)}.da119 b{display:block;font-size:17px;overflow-wrap:anywhere}.da119 i{font-style:normal;font-size:15px;color:var(--tx2);flex:none}.da119 button:active{opacity:.55}
.dp71b.tr119 .btn{padding:10px 6px;font-size:15px}#tx119{width:100%;margin-bottom:8px}
</style>`);
