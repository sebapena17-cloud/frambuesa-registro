'use strict';
// v108: Recibir como en el campo: la foto de la fruta, la romana, las cajas y el vale que se escribe solo.
// Es el mismo formulario de siempre, con los mismos campos y las mismas cuentas, puesto en otro orden. Nada se quita.
// Si no le acomoda, abajo queda "Usar la pantalla antigua".
const REC_ANT = 'fr-rec-antigua', BORR = 'fr-rec-borrador';
const SEG108 = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
const TR108 = { a: 'M4 2h14l-3 4H7z', b: 'M20 4v15l-2 2-2-3V8z', c: 'M20 24v15l-4-4V26l2-3z', d: 'M4 41h14l-3-4H7z', e: 'M2 24v15l4-4V26l-2-3z', f: 'M2 4v15l2 2 2-3V8z', g: 'M4 21.5l3-2.2h8l3 2.2-3 2.2H7z' };
// Números de romana, firmes y sin sombras, para que se lean al sol
function lcd108(t) {
  let x = 0, s = '';
  for (const ch of String(t)) {
    if (ch === '.' || ch === ',') { s += `<circle cx="${x + 1}" cy="39.5" r="3"/>`; x += 7; continue; }
    if (!SEG108[ch]) continue;
    for (const k of SEG108[ch]) s += `<path transform="translate(${x} 0) skewX(-4)" d="${TR108[k]}"/>`; x += 27;
  }
  return `<svg viewBox="-4 0 ${Math.max(27, x) + 2} 43" preserveAspectRatio="xMaxYMid meet" aria-hidden="true">${s}</svg>`;
}
const caja108 = (col, osc) => `<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M3 6h58l-4 32H7z" fill="${col}"/><path d="M1 3h62v6H1z" fill="${osc}"/><g fill="${osc}" opacity=".75">${[0, 1, 2].map(r => [0, 1, 2, 3, 4, 5].map(c => `<rect x="${10 + c * 7.6}" y="${13 + r * 7.5}" width="5" height="4.6" rx="1"/>`).join('')).join('')}</g><path class="fr" d="M4 3q4-5 8 0 4-6 9 0 4-5 8 0 5-6 9 0 4-5 8 0 5-5 9 0 3-3 6 0z" fill="#C4143F"/></svg>`;
const COL108 = t => /verd/i.test(t) ? ['#2FA98A', '#1E7F67'] : /azul/i.test(t) ? ['#2F62D9', '#1E45A3'] : ['#8A7F78', '#5F5650'];

const _ec108 = editCompra;
editCompra = function (cid, pidPre, pre) {
  const r = _ec108.apply(this, arguments);
  if (F && $('#f_bruto') && $('#calcC') && $('#cxtBox')) { try { armar108(); } catch (e) { console.error('v108', e); $('#sheet').classList.remove('rec108'); } }
  return r;
};
function armar108() {
  const s = $('#sheetIn');
  if (localStorage.getItem(REC_ANT)) { s.insertAdjacentHTML('beforeend', '<button type="button" class="lk108" onclick="cambiar108(false)">Usar la pantalla nueva</button>'); return; }
  if ($('#rec108')) return;
  $('#sheet').classList.add('rec108');
  const nueva = !!F._nuevo, lab = e => e?.previousElementSibling?.tagName === 'LABEL' ? e.previousElementSibling : null;
  const campo = e => { const l = lab(e); return l ? [l, e] : [e]; }, porLabel = t => { const l = [...s.children].find(x => x.tagName === 'LABEL' && x.textContent.trim().startsWith(t)); return l ? [l, l.nextElementSibling] : []; };
  const viejos = [...s.children].filter(x => !x.classList.contains('xCerrar'));
  const box = document.createElement('div'); box.id = 'rec108';
  box.innerHTML = `<div class="foto108"><h3 id="nom108"></h3></div>
  <section class="rom108"><label class="pan108" for="f_bruto"><small>Peso con cajas</small><span id="lcd108"></span><i id="cur108"></i></label><div id="cj108"></div></section>
  <div id="av108"></div>
  <section class="vale108"><div class="h"><b>VALE <i>POR</i></b><label>N° <span id="fol108"></span></label></div>
   <div class="l nm"><b class="mano" id="v0"></b></div>
   <div class="l"><span class="mano">Cajas</span><b class="mano" id="v1"></b></div>
   <div class="l"><span class="mano">Kilos brutos</span><b class="mano" id="v2"></b></div>
   <div class="l raya"><span class="mano">Descuento</span><b class="mano" id="v3"></b></div>
   <div class="l f"><span class="mano">Kilos netos</span><b class="mano" id="v4"></b></div>
   <div class="l pr raya"><span class="mano">Precio</span><span id="pre108"></span></div>
   <div class="l t"><span class="mano">Total</span><b class="mano" id="v5"></b></div>
   <div class="d" id="v6"></div></section>
  <div id="pdef108"></div>
  <section class="blq108" id="b-vale"><h4>Foto del vale</h4></section>
  <section class="blq108" id="b-pes"><h4>Pesar por partes</h4></section>
  <section class="blq108" id="b-vac"><h4>Cajas vacías</h4></section>
  <section class="blq108" id="b-dat"><h4>Ya viene puesto</h4></section>
  <section class="blq108" id="b-pago"></section>
  <section class="blq108" id="b-fot"></section>
  <section class="blq108" id="b-mas"><h4>Otros datos</h4></section>
  <div class="ir108"><button type="button" class="btn p" id="g108"></button></div>`;
  s.append(box); if (!nueva) box.classList.add('ed');
  const B = k => $('#b-' + k), pon = (d, L) => L.flat().filter(Boolean).forEach(e => d.append(e)), row = id => $('#' + id)?.closest('.row');
  // 1. Quién
  const quien = document.createElement('div'); quien.id = 'quien108'; box.querySelector('.foto108').after(quien);
  pon(quien, [[$('#buscaProd'), $('#chipsProd')]]); if (!$('#buscaProd')) pon(quien, [campo($('#sheetIn select'))]);
  // 2. La romana y las cajas: los campos de verdad, con otra cara
  box.querySelector('.pan108').append($('#f_bruto')); $('#f_bruto').placeholder = ''; $('#f_bruto').setAttribute('aria-label', 'Peso con cajas');
  $('#cj108').append($('#cxtBox'));
  // 3. El vale: número y precio se escriben ahí mismo
  const rp = $('#f_precio'), rf = $('#f_folio'), chk = $('#chkPrecio');
  if (rf) { const l = lab(rf); $('#fol108').append(rf); l?.remove(); }
  { const l = lab(rp); $('#pre108').append(rp); l?.remove(); } if (chk) $('#pdef108').append(chk);
  // 4. Lo demás, a la vista y ya relleno
  const paso = [...s.querySelectorAll('.paso')].find(x => /vale/.test(x.textContent)); if (paso) paso.remove();
  pon(B('vale'), [$('#valeBox')]); pon(B('pes'), [$('#pesadas')]);
  if ($('#pesadas')) B('pes').querySelector('h4').insertAdjacentHTML('afterend', '<p class="sub">Anota cada pesada y se suman solas arriba.</p>');
  pon(B('vac'), [[$('#deboBox')], [row('f_bDejadas')], [[...s.querySelectorAll('.row')].find(x => /Color de las que le dejé/.test(x.textContent))]]);
  pon(B('dat'), [campo($('#f_fecha')), porLabel('Variedad'), porLabel('Para'), porLabel('Fruta')]);
  const ph = $('#f_pagoHoy'); if (ph) { const L = []; let e = lab(ph) || ($('#pagoInfo') ? $('#pagoInfo').previousElementSibling : ph); if ($('#pagoInfo') && $('#pagoInfo').previousElementSibling?.tagName === 'LABEL') e = $('#pagoInfo').previousElementSibling; while (e) { L.push(e); if (e.classList?.contains('seg')) break; e = e.nextElementSibling; if (L.length > 6) break; } pon(B('pago'), [L]); } else B('pago').remove();
  pon(B('fot'), [[$('#revIA')], [$('#fotosBox')]]);
  const lb = [...s.querySelectorAll('.row label')].find(x => x.textContent.trim() === 'Kilos brutos'); if (lb) lb.parentNode.style.display = 'none'; // ya está en la romana
  // Botones de guardar: el nuevo llama al mismo de siempre
  const g = [...s.querySelectorAll(':scope > .btn.p, :scope > .row .btn.p')].find(b => b.textContent.trim() === 'Guardar'), nb = $('#g108');
  nb.textContent = nueva ? 'Guardar vale' : 'Guardar cambios'; nb.onclick = () => { if (nb.disabled) return; nb.disabled = true; setTimeout(() => { nb.disabled = false; }, 900); guardarCompra(); };
  if (g) g.style.display = 'none';
  // Lo que quede del formulario antiguo sigue entero más abajo
  viejos.forEach(e => { if (e.parentNode !== s || e === box) return; if (e.tagName === 'H3' || (e.classList.contains('sub') && e.previousElementSibling?.tagName !== 'LABEL' && viejos.indexOf(e) < 3)) { e.style.display = 'none'; return; } if (e.id === 'calcC') return; B('mas').append(e); });
  const det = document.createElement('details'); det.className = 'cta108'; det.innerHTML = '<summary>Ver la cuenta completa</summary>'; det.append($('#calcC')); B('mas').querySelector('h4').after(det); $('#valeGuia')?.setAttribute('hidden', '');
  B('mas').insertAdjacentHTML('beforeend', '<button type="button" class="lk108" onclick="cambiar108(true)">Usar la pantalla antigua</button>');
  const fb = $('#f_bruto'); ['focus', 'blur', 'input', 'click', 'keyup'].forEach(ev => fb.addEventListener(ev, () => { $('#sheet').classList.toggle('pesa108', document.activeElement === fb); fb.setSelectionRange?.(99, 99); pinta108(); }));
  if (!s._r108) { s._r108 = 1; ['input', 'click', 'change'].forEach(e => s.addEventListener(e, () => setTimeout(() => { pinta108(); borrador108(); }, 0))); }
  pinta108(); foto108(); s.scrollTop = 0;
}
function cambiar108(ant) { ant ? localStorage.setItem(REC_ANT, '1') : localStorage.removeItem(REC_ANT); const f = F; if (!f) return; const ed = !f._nuevo; F = null; if (ed) { EDITAR51 = true; _ec108(f.id); armar108(); } else editCompra(null, null, f); }

function pinta108() {
  if (!F || !$('#rec108')) return;
  const ok = F._prodOk, p = prod(F.prodId), n = num(F.bandejas), br = num(F.bruto), pc = n * num(F.tara), neto = kgNeto(F), des = num(F.desc);
  $('#nom108').textContent = ok || !$('#buscaProd') ? p.nombre.trim() : '¿Quién te entrega?'; $('#sheet').classList.toggle('con108', !!ok);
  const cp = $('#chipsProd'); if (cp) cp.style.display = ok ? 'none' : '';
  const crudo = String($('#f_bruto').value || '').replace(/[^\d.,]/g, ''), foco = document.activeElement === $('#f_bruto');
  const h = lcd108(crudo && foco ? crudo : br ? br.toFixed(2).replace('.', ',') : crudo || '0,00'); if ($('#lcd108')._h !== h) { $('#lcd108').innerHTML = h; $('#lcd108')._h = h; } $('#lcd108').classList.toggle('cero', !crudo);
  document.querySelectorAll('#cj108 .cxt > div').forEach(d => { const i = d.querySelector('input'); if (!i) return; if (!d.querySelector('svg')) d.insertAdjacentHTML('afterbegin', caja108(...COL108(i.dataset.t))); d.classList.toggle('no', !num(i.value)); });
  const db = $('#deboBox'); if (db && !$('#b-vac').contains(db)) ($('#b-vac h4') || $('#b-vac summary')).after(db);
  const w = (k, t) => { const e = $('#' + k); if (e.textContent !== t) { e.textContent = t; } };
  const r2 = x => Math.round(x * 100) / 100, dec = Math.max(1, ...[br, pc, neto].map(x => (String(r2(x)).split('.')[1] || '').length)), k2 = x => r2(x).toLocaleString('es-CL', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + ' Kg'; // la resta tiene que dar exacta en el papel, con las comas una bajo la otra
    w('v0', ok ? (p.completo || p.nombre).trim().split(/\s+/).slice(0, 2).join(' ') : ''); w('v1', n ? String(n) : ''); w('v2', br ? k2(br) : ''); w('v3', n ? '− ' + k2(pc) : ''); w('v4', br && neto > 0 ? k2(neto) + (des ? ` menos ${des}%` : '') : '');
  w('v5', br && neto > 0 && num(F.precio) ? clp(totalCompra(F)).replace('$', '$ ') : num(F.precio) ? '' : 'Por definir');
  const d = String(F.fecha || '').split('-'); w('v6', `Día ${+d[2] || ''}   Mes ${+d[1] || ''}   Año ${(d[0] || '').slice(2)}`);
  // Avisos que importan, a la vista
  const A = [];
  if (br && n && pc >= br) A.push('Las cajas pesan más que el total. Revisa el peso o cuántas cajas son.');
  else if (br && n && neto / n > 9) A.push(`Son ${kg(neto / n)} de fruta por caja. Revisa el peso o cuántas cajas son.`);
  else if (br && n && pasa177(neto / n)) A.push(`Cajas muy llenas: ${kg98(neto / n)} por caja, y el máximo es ${kg98(tope177())}. Pídele que le eche menos, así no se aplasta.`);
  else if (br && !n) A.push('Falta anotar cuántas cajas son.');
  document.querySelectorAll('#calcC .aviso.bad, #calcC span[style*="--bad"]').forEach(e => { const t = e.textContent.trim(); if (t && !/peso real/i.test(e.closest('div')?.textContent.slice(0, 0) || '')) A.push(t); });
  // Lo ve el productor que está al lado: solo se pide revisar, sin decir cuánto se gana
  const pp = Math.max(0, ...S.compradores.map(x => num(x.precio))); if (num(F.precio) && pp && num(F.precio) >= pp) A.push('Revisa el precio por kilo antes de cerrar.');
  const ha = [...new Set(A)].map(t => `<div class="aviso bad">${esc(t)}</div>`).join(''), av = $('#av108'); if (av._h !== ha) { av.innerHTML = ha; av._h = ha; }
}
// Arriba, la fruta de esta compra si ya le sacaste foto
function foto108() { const f = (F.fotos || []).filter(x => x.tipo === 'Fruta').pop(), id0 = F.id; if (!f) return; fotoLeer(f.id).then(v => { const e = $('.foto108'); if (v && e && F && F.id === id0) e.style.backgroundImage = `url(${v})`; }); }
const _rf108 = repintarFotos; repintarFotos = function () { const r = _rf108.apply(this, arguments); if (F && $('#rec108')) foto108(); return r; };
const _cc108 = calcC; calcC = function () { const r = _cc108.apply(this, arguments); pinta108(); return r; };
const _hj108 = hoja; hoja = function () { $('#sheet').classList.remove('rec108', 'pesa108', 'con108'); return _hj108.apply(this, arguments); };

// ---------- Lo que alcanzaste a anotar no se pierde si cierras o entra una llamada ----------
function borrador108() {
  if (!F || !F._nuevo || !$('#rec108') || S.compras.some(c => c.id === F.id)) return;
  if (!num(F.bruto) && !num(F.bandejas) && !F.fotoVale && !(F.fotos || []).length) return;
  try { localStorage.setItem(BORR, JSON.stringify({ t: Date.now(), f: F })); } catch {}
}
const leeBorr108 = () => { try { const b = JSON.parse(localStorage.getItem(BORR) || 'null'); return b && b.f && Date.now() - b.t < 864e5 * 2 && !S.compras.some(c => c.id === b.f.id) ? b : null; } catch { return null; } };
const _nr108 = nuevaRecepcion;
nuevaRecepcion = function () {
  const b = leeBorr108(); if (!b) { localStorage.removeItem(BORR); return _nr108.apply(this, arguments); }
  const f = b.f;
  hoja(`<h3>Dejaste un vale a medias</h3><p class="sub">${f._prodOk ? esc(prod(f.prodId).nombre.trim()) + '. ' : ''}${num(f.bruto) ? kg(num(f.bruto)) + ' con cajas. ' : ''}${num(f.bandejas) ? num(f.bandejas) + ' cajas.' : ''}</p>
  <button class="btn p" onclick="seguir108()">Seguir ese vale</button><button class="btn" onclick="localStorage.removeItem('${BORR}');nuevaRecepcion()">Empezar uno nuevo</button>`);
};
function seguir108() { const b = leeBorr108(); if (!b) return nuevaRecepcion(); F = null; editCompra(null, null, b.f); }
const _gc108 = guardarCompra;
guardarCompra = function () { const i = F && F.id, r = _gc108.apply(this, arguments); if (i && S.compras.some(c => c.id === i)) localStorage.removeItem(BORR); return r; };

document.head.insertAdjacentHTML('beforeend', `<style id="css108">
#sheet.rec108 .in{padding:0 0 calc(12px + env(safe-area-inset-bottom));max-width:560px;margin:0 auto}
#sheet.rec108 .in:before{display:none!important}
#sheet.rec108 .xCerrar{top:14px;z-index:9;float:none;margin:14px 14px -60px auto;background:rgba(0,0,0,.6);color:#fff;width:46px;height:46px}
.foto108{height:134px;background:url(fruta108.jpg) 50% 45%/cover;position:relative;display:flex;align-items:flex-start;padding:17px 76px 0 18px}
.foto108:before{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.62),rgba(0,0,0,.05) 75%)}
.foto108 h3{position:relative;margin:0;color:#fff;font-size:27px;line-height:1.12;letter-spacing:-.02em}
#quien108{margin:0 14px;position:relative;z-index:2}#sheet.rec108:not(.con108) #quien108{margin-top:-62px;padding:14px;border-radius:20px;background:var(--card);box-shadow:0 10px 24px rgba(20,8,4,.28)}
#quien108 #buscaProd>label{display:none}#quien108 input{margin:0}#sheet.rec108:not(.con108) .rom108{margin-top:16px}
#sheet.con108 #quien108{display:flex;justify-content:flex-end;margin:-82px 14px 32px;height:50px}#sheet.con108 .prodOk{background:none!important;border:0!important;padding:0!important;margin:0!important}#sheet.con108 .prodOk b,#sheet.con108 .prodOk small{display:none}
#sheet.con108 .prodOk button{min-height:44px;padding:0 18px;border:0;border-radius:22px;background:rgba(0,0,0,.55);color:#fff;font-size:16px;font-weight:600}
#sheet.con108 #buscaProd{position:absolute;left:4px;top:0}
.rom108{position:relative;z-index:3;margin:0 14px;border-radius:22px;padding:13px;background:linear-gradient(160deg,#F2F3F4,#C3C7CB 55%,#E4E6E8);box-shadow:0 12px 26px rgba(30,15,5,.3),0 1px 0 #fff inset;color:#1b1714}
.pan108{position:relative;display:flex!important;justify-content:space-between;align-items:flex-end;height:92px;margin:0!important;padding:10px 16px;background:#C3D6BE;border-radius:12px;box-shadow:0 3px 8px rgba(0,0,0,.3) inset;cursor:text}
.pan108 small{font-size:16px;font-weight:700;color:#1d2f22;line-height:1.15;max-width:76px}
#lcd108{height:68px;flex:1;display:block}#lcd108 svg{display:block;width:100%;height:100%}#lcd108 path,#lcd108 circle{fill:#0d1a12}#lcd108.cero{opacity:.32}
#cur108{width:3px;height:58px;margin-left:7px;border-radius:2px;background:transparent;align-self:center}.pesa108 #cur108{background:#0d1a12;animation:cur108 1s steps(1) infinite}@keyframes cur108{50%{opacity:0}}.pesa108 .pan108{outline:3px solid #0d1a12}
#sheet.rec108 #f_bruto{position:absolute;inset:0;width:100%;height:100%;min-height:0;margin:0;padding:0;border:0;opacity:0;font-size:40px;cursor:text}
#cj108 #cxtBox>label{display:none}#cj108 .cxt{display:flex;gap:10px;margin:11px 0 0}#cj108 .cxt>div{position:relative;flex:1;min-width:0;height:74px;display:flex;align-items:center;gap:6px;padding:8px 10px;background:#fff;border-radius:14px}#cj108 .cxt>div:focus-within{outline:3px solid #1b1714}
#cj108 .cxt svg{width:58px;flex:none;overflow:visible}#cj108 .cxt .no svg{opacity:.5}#cj108 .cxt .no .fr{display:none}
#cj108 .cxt label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0}
#sheet.rec108 #cj108 .cxt input{position:absolute;inset:0;width:100%;height:100%;min-height:0;margin:0;padding:0 14px 0 74px;border:0;border-radius:14px;background:transparent;color:#14100d;font-size:32px;font-weight:700;text-align:right;box-shadow:none;outline:0}#cj108 .cxt input::placeholder{color:#9a928c;opacity:1}
#av108{margin:12px 14px 0}#av108 .aviso{margin:0 0 8px}
.vale108{position:relative;margin:20px 20px 0;padding:11px 18px 11px;background:#F3F6FD;color:#24428F;border-radius:3px;box-shadow:0 10px 24px rgba(40,20,10,.22)}
.vale108:before{content:"";position:absolute;left:0;right:0;top:-5px;height:10px;background:radial-gradient(circle at 6px 5px,transparent 3px,#F3F6FD 3.4px);background-size:12px 10px}
.vale108 .h{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #24428F;padding-bottom:4px;font-size:22px;font-weight:700}.vale108 .h label{display:flex;align-items:center;gap:4px;margin:0;font-size:22px;font-weight:700;color:#24428F}
.vale108 .l,.vale108 .t{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:38px;border-bottom:1px solid #A9BAE6}.vale108 .t{border:0;min-height:54px}.vale108 small{font-size:16px;font-weight:600;color:#24428F;flex:none}.vale108 .t small{font-size:18px;font-weight:700}
.mano{font-family:"Bradley Hand","Segoe Print","Noteworthy","Comic Sans MS",cursive;font-weight:700;color:#17348C;font-size:23px;line-height:1.1;text-align:right}.vale108 .f .mano{font-size:27px}.vale108 .t .mano{font-size:38px}
#pre108{display:flex;align-items:center;gap:5px;font-size:20px;font-weight:700}#pre108:before{content:"$"}#sheet.rec108 .vale108 input{width:104px;min-height:36px;height:36px;margin:0;padding:0 6px;border:0;border-radius:8px;background:#E1E9FB;color:#17348C;text-align:right;font-family:"Bradley Hand","Segoe Print","Noteworthy","Comic Sans MS",cursive;font-size:24px;font-weight:700}#sheet.rec108 #fol108 input{width:72px}
.vale108 .d{white-space:pre;font-size:15px;font-weight:600;padding-top:4px}#pdef108{margin:6px 20px 0}
.blq108{margin:14px 14px 0;padding:16px;border-radius:20px;background:var(--card)}.blq108 h4{margin:0 0 4px;font-size:19px;letter-spacing:-.01em}.blq108>.sub{margin:0 0 6px}.blq108 #revIA{padding:0;margin:0 0 8px;background:none;box-shadow:none;border:0}.blq108:empty{display:none}
#sheet.rec108 .blq108 input:not([type=checkbox]):not([type=file]),#sheet.rec108 #quien108 input,#sheet.rec108 .blq108 textarea{background:color-mix(in srgb,var(--tx) 8%,transparent);border:1.5px solid color-mix(in srgb,var(--tx) 18%,transparent);border-radius:13px}
#sheet.rec108 .blq108 .btn:not(.p),#sheet.rec108 #chipsProd button{background:color-mix(in srgb,var(--tx) 11%,transparent)}#sheet.rec108 #chipsProd{margin:12px 0 0}#sheet.rec108 #chipsProd button{min-height:46px;font-size:17px}
#sheet.rec108 .g59w~#btnValeGal{display:none}#b-pes .pz .btn.p:empty:before,#b-pes .pz .btn.p:before{content:"+";font-size:28px;line-height:1}#b-vac .row{align-items:flex-end}
#b-pes #pesadas>label:first-child{display:none}.cta108{margin:8px 0}.cta108 summary,.mo95 summary{min-height:44px;display:flex;align-items:center;font-size:17px;font-weight:600;cursor:pointer}
.ir108{position:sticky;bottom:0;z-index:6;margin-top:16px;padding:10px 16px calc(6px + env(safe-area-inset-bottom));background:linear-gradient(transparent,var(--bg) 26%)}.ir108 .btn{margin:0;min-height:60px;border-radius:30px;font-size:20px;font-weight:700}
.pesa108 .ir108{position:static}
#toast{white-space:normal!important;max-width:calc(100vw - 32px)}
.lk108{display:block;width:100%;min-height:48px;margin-top:10px;border:0;background:none;color:var(--tx2);font:inherit;font-size:16px;text-decoration:underline;cursor:pointer}
@media(prefers-reduced-motion:reduce){.pesa108 #cur108{animation:none}}
</style>`);
