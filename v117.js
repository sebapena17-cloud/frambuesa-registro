'use strict';
// v117: nombre completo y RUT de cada productor. Recibir los pide una sola vez, al elegir a quien le falten, y salen en el Excel.
// El nombre corto sigue siendo el que se ve en la app. El RUT nunca va a la IA.
const rutOk117 = r => { const x = rutLimpio(r); if (!/^\d{7,8}[\dK]$/.test(x)) return false; let s = 0, m = 2; for (let i = x.length - 2; i >= 0; i--) { s += x[i] * m; m = m === 7 ? 2 : m + 1; } const d = 11 - s % 11; return x.slice(-1) === (d === 11 ? '0' : d === 10 ? 'K' : String(d)); };
const rutLindo117 = r => { const x = rutLimpio(r); return x.length > 1 ? x.slice(0, -1).replace(/\B(?=(\d{3})+$)/g, '.') + '-' + x.slice(-1) : x; };
const falta117 = p => !!p && !(p.completo && p.rut);
const campos117 = p => `<label for="nc117">Nombre y apellidos</label><input id="nc117" autocomplete="off" autocapitalize="words" value="${esc(p.completo || p.nombre.trim())}"><label for="ru117">RUT</label><input id="ru117" autocomplete="off" autocapitalize="characters" placeholder="12.345.678-9" value="${esc(p.rut ? rutLindo117(p.rut) : '')}" onblur="if(this.value.trim())this.value=rutLindo117(this.value)">`;
function toma117(pid) {   // guarda lo escrito, o avisa qué está malo
  const p = S.productores.find(x => x.id === pid), n = $('#nc117').value.trim().replace(/\s+/g, ' '), r = $('#ru117').value; if (!p) return false;
  if (n.split(' ').length < 2) { toast('Falta el apellido'); return false; } if (!rutOk117(r)) { toast('Revisa el RUT, no calza'); return false; }
  const otro = S.productores.find(x => x.id !== pid && x.rut && rutLimpio(x.rut) === rutLimpio(r)); if (otro) { toast(`Ese RUT ya es de ${otro.nombre.trim()}`); return false; }
  p.completo = n; p.rut = rutLindo117(r); p._mod = new Date().toISOString(); guardar(); try { sonar('ok'); } catch { } return true;
}
function pide117() {
  const v = F && F._nuevo && F._prodOk && 'bandejas' in F && $('#f_bDejadas') && !esSec(), p = v ? S.productores.find(x => x.id === F.prodId) : null; let c = $('#dat117');
  if (!falta117(p) || F._no117 === p.id) { c?.remove(); return; }
  if (c?.dataset.p === p.id) return;   // no borrar lo que está escribiendo
  c?.remove(); c = document.createElement('section'); c.id = 'dat117'; c.dataset.p = p.id;
  c.innerHTML = `<b>Pídele su nombre completo y RUT</b><p>Se anota una sola vez.</p>${campos117(p)}<div><button type="button" class="btn p" onclick="if(toma117('${p.id}')){toast('Datos guardados');pide117()}">Guardar datos</button><button type="button" class="btn" onclick="F._no117='${p.id}';pide117()">Ahora no</button></div>`;
  // Si completa los dos y sigue de largo, se guardan igual
  c.addEventListener('change', () => { if ($('#nc117').value.trim().includes(' ') && rutOk117($('#ru117').value) && toma117(p.id)) { toast('Datos guardados'); setTimeout(pide117, 350); } });
  const a = $('#rec109') || $('.rom108'), b = $('#chipsProd') || $('#buscaProd'); a ? a.before(c) : b?.after(c);
}
const seguro117 = () => { try { pide117(); } catch (e) { console.error('v117', e); } };
const _cc117 = calcC; calcC = function () { const r = _cc117.apply(this, arguments); seguro117(); return r; };
const _ec117 = editCompra; editCompra = function () { const r = _ec117.apply(this, arguments); seguro117(); return r; };
const _el117 = elegirProd; elegirProd = function () { const r = _el117.apply(this, arguments); seguro117(); return r; };
// Para corregirlos o ver a quién le faltan: desde Planilla Excel
function hojaDatos117() { hoja(`<h3>Nombres y RUT</h3><p class="sub">Toca uno para anotarlo o corregirlo.</p>${lista111().map(p => `<button type="button" class="p98" onclick="dato117('${p.id}')"><span><b>${esc(p.completo || p.nombre.trim())}</b><small>${falta117(p) ? 'Falta' : esc(p.rut)}</small></span></button>`).join('')}<button class="btn" onclick="cerrar()">Cerrar</button>`); }
function dato117(pid) { const p = prod(pid); hoja(`<h3>${esc(p.nombre.trim())}</h3>${campos117(p)}<button class="btn p" onclick="if(toma117('${pid}')){toast('Datos guardados');hojaDatos117()}">Guardar datos</button><button class="btn" onclick="hojaDatos117()">Volver</button>`); }
const _hx117 = hojaExcel106; hojaExcel106 = function () { const r = _hx117.apply(this, arguments); if (!esSec()) { const n = S.productores.filter(falta117).length; $('#sheetIn .dos106')?.insertAdjacentHTML('afterend', `<button class="btn" onclick="hojaDatos117()">Nombres y RUT${n ? `, faltan ${n}` : ''}</button>`); } return r; };
document.head.insertAdjacentHTML('beforeend', `<style>#dat117{margin:14px;padding:16px;border-radius:18px;background:color-mix(in srgb,var(--tx) 7%,transparent)}#dat117>b{font-size:19px}#dat117 p{margin:4px 0 6px;color:var(--tx2);font-size:15px}#dat117>div{display:grid;grid-template-columns:1.5fr 1fr;gap:8px;margin-top:12px}#dat117 .btn{margin:0}</style>`);
