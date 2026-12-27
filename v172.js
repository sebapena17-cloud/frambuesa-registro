'use strict';
// v172: Recibir como era antes: la pesa, las cajas y el vale, sin pasos ni pantallas que se mueven solas (pedido del 26-12).
// Lo que queda del cambio: la foto va al lado de lo que se fotografía, el nombre completo y el RUT se piden arriba, y antes de guardar avisa lo que falta.
// La foto de la fruta es para el análisis de la IA. Lo que cuenta el productor es si va a sacar más o menos cajas. Las cajas que le deja las pone Sebastián; la cuenta de la app es un dato.
const IC172 = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.500" r="3.800"/><path d="M4.500 20c.8-4 3.800-6 7.500-6s6.700 2 7.500 6"/></svg>';
pide170 = function () {
  if (!F) return []; const p = S.productores.find(x => x.id === F.prodId), v = F.sinVale ? 'cuaderno' : 'vale';
  const L = [{ k: 'kg', req: 1, l: 'Anota los kilos', ok: num(F.bruto) > 0 }, { k: 'cj', req: 1, l: 'Anota cuántas cajas trae', ok: num(F.bandejas) > 0 },
    { k: 'pesa', foto: 1, l: 'Foto a la pesa', ok: !!foto170('pesa') }, { k: 'fruta', foto: 1, l: 'Foto a la fruta', ok: !!foto170('fruta') }, { k: 'vale', foto: 1, l: `Foto al ${v}`, ok: !!foto170('vale') }];
  if (F._prodOk && falta117(p)) L.push({ k: 'datos', l: p.rut ? 'Su nombre completo' : 'Su nombre completo y RUT', ok: false }); return L;
};
const camara172 = (k, c, dentro, cam = 1) => `<label class="${c}">${dentro}<input type="file" accept="image/*" ${cam ? 'capture="environment"' : ''} data-g59="1" hidden onchange="document.getElementById('gu170')?.remove();saca170('${k}',this.files[0])"></label>`;
const accion172 = (x, c) => { const d = `<i>${x.foto ? CAM170 : IC172}</i><b>${esc(x.l)}</b>`; return x.foto ? camara172(x.k, c, d) : `<button type="button" class="${c}" onclick="${x.k === 'datos' ? "document.getElementById('gu170')?.remove();datos170()" : `va172('${x.k}')`}">${d}</button>`; };
function va172(k) { $('#gu170')?.remove(); (k === 'cajas' ? $('#dj172') : $('.rom108'))?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); if (k === 'kg') $('#f_bruto')?.focus({ preventScroll: true }); if (k === 'cj') $('#cj108 input')?.focus({ preventScroll: true }); }
const pon172 = (e, h) => { if (e && e._h !== h) { e.innerHTML = h; e._h = h; mini170(e); } };
const fila172 = (k, t) => { const id0 = foto170(k); return `<div class="ft172">${camara172(k, 'f170 ' + (id0 ? 'ok' : ''), `<i data-p170="${id0 || ''}" ${id0 ? `onclick="event.preventDefault();verFoto('${id0}')"` : ''}>${id0 ? OK170 : CAM170}</i><b>${t}</b>`)}${camara172(k, 'gl172', 'Galería', 0)}</div>`; };

// El resultado sale en el mismo botón, para que el vale no se corra mientras lo copia. El detalle queda más abajo
function txt172() {
  const m = $('#revRes .ma131>b')?.textContent.match(/salió (.+)$/), r = F?.revIA; if ($('#revRes .rv-esp')) return 'Mirando la fruta'; if (m) return `Salió ${m[1]}, repítela`; if (!r) return F?.revPend ? 'Foto guardada' : 'Foto a la fruta';
  if (r.es_frambuesa === false) return 'No parece frambuesa'; return rango175(r) ? `Buena: ${rango175(r)}` : 'Foto a la fruta';
}
const ffruta172 = () => { if (F && $('#ffruta172')) pon172($('#ffruta172'), fila172('fruta', txt172())); };

function ordena172() {
  const b = $('#rec108'); if (!b || !F?._nuevo || b._o172) return; if (!$('#fr170')) fruta170(); b._o172 = 1; b.classList.add('ps172');
  const caja = (id, c) => { const d = document.createElement('section'); d.id = id; if (c) d.className = c; return d; }, rv = caja('rv172', 'blq108'), mas = document.createElement('section'), ot = caja('ot172');
  const ri = $('#revIA'); if (ri) { rv.append(ri); new MutationObserver(() => ffruta172()).observe(ri, { childList: true, subtree: true }); } mas.className = 'blq108 do170'; mas.innerHTML = '<details><summary>Más fotos y cuaderno</summary></details>'; ot.innerHTML = '<details><summary>Más opciones</summary></details>'; [$('#valeBox'), $('#fotosBox')].filter(Boolean).forEach(e => mas.firstChild.append(e)); $('#b-vale')?.remove(); $('#b-fot')?.remove();
  $('#quien108').after(...[caja('ar172'), $('.rom108'), $('#av108'), caja('pz172'), caja('fpesa172'), caja('ffruta172'), $('.vale108'), caja('fvale172'), caja('dj172', 'blq108'), rv].filter(Boolean));
  // Todo lo que casi nunca se usa queda en un solo lugar, cerrado
  const ir = $('.ir108'); ot.firstChild.append(...[$('#fr170'), $('#b-vac'), $('#pdef108'), $('#b-pago'), ...[...b.children].filter(e => ir && e !== ir && !e.contains(ir) && rv.compareDocumentPosition(e) & 4), mas].filter((e, i, L) => e && L.indexOf(e) === i)); ir?.before(ot); if (F.precioPend || F.pdef || F.fru170 || F.dijo || num(F.bDevueltas)) ot.firstChild.open = true;
  const pz = $('#pesadas'); if (pz) { $('#pz172').append(pz); pz.innerHTML = pesadasHTML(); } $('#b-pes')?.remove(); const vz = $('#b-vac summary'); if (vz) vz.textContent = 'Me devolvió cajas vacías';
}

// ---------- Cajas que le deja: las que él quiera ----------
function pide172() {
  if (!F?._nuevo || !F._prodOk || !(F.fecha >= lunes(HOY()) && F.fecha <= HOY())) return null; const lleva = de95(F) === 'el' ? 0 : num(F.bandejas), queda = Math.max(0, tiene98(F.prodId) - lleva), k = F.fru170; if (k === 'fin') return { n: 0, queda, fin: 1 };
  const v = S.cfg.fru167, g = fru167(); if (k && k !== 'baja') S.cfg.fru167 = [...g.filter(x => x.pid !== F.prodId), { f: HOY(), pid: F.prodId, n: N170[k], ...(k !== 'normal' && num(F.que170) ? { cj: num(F.que170) } : {}) }];
  try { const R = ritmo110(F.prodId, F, prox170()); return R && { n: pide110(R, queda, dejo110(F.prodId, F.id)), queda, meta: R.meta, prox: R.prox169 }; } finally { if (k) { if (v) S.cfg.fru167 = v; else delete S.cfg.fru167; } }
}
const col172 = () => F.tipoDej || S.cfg.tiposCaja[S.cfg.tiposCaja.length - 1];
function dej172(n, t, esc0) {
  if (!F) return; F.bDejadas = n > 0 ? Math.min(999, Math.round(n)) : ''; if (t) F.tipoDej = t; const i = $('#f_bDejadas'); if (i) i.value = F.bDejadas; if (!esc0) { const x = $('#n172'); if (x) x.value = F.bDejadas; }
  document.querySelectorAll('#sheetIn .seg button').forEach(b => { if (b.parentNode.previousElementSibling?.textContent.startsWith('Color de las que le dejé')) b.classList.toggle('on', b.textContent === col172()); }); calcC(); borrador108();
}
function cajas172() {
  const s = $('#dj172'); if (!s) return; s.hidden = !F._prodOk; if (s.hidden) return; const c0 = col172(), k = `${F.id}|${F.prodId}|${c0}`, q = pide172(), n = num(F.bDejadas);
  if (s._k !== k) { s._k = k; s.innerHTML = `<h4>Cajas que le dejas</h4><div class="mm172"><button type="button" aria-label="Una menos" onclick="dej172(num(F.bDejadas)-1)">−</button><input id="n172" inputmode="numeric" aria-label="Cajas que le dejas" placeholder="0" value="${esc(F.bDejadas || '')}" oninput="this.value=this.value.replace(/\\D/g,'');dej172(num(this.value),'',1)"><button type="button" aria-label="Una más" onclick="dej172(num(F.bDejadas)+1)">+</button></div>
    <div class="cl172">${S.cfg.tiposCaja.map(t => `<button type="button" class="${t === c0 ? 'on' : ''}" aria-pressed="${t === c0}" onclick="dej172(num(F.bDejadas),'${esc(t)}')">${caja108(...COL108(t))}<b>${esc(pl(t)).replace(/^./, x => x.toUpperCase())}</b></button>`).join('')}</div><div id="q172"></div>`; }
  const x = $('#n172'); if (x && document.activeElement !== x && x.value !== String(F.bDejadas || '')) x.value = F.bDejadas || '';
  pon172($('#q172'), !q ? '' : `<p>${q.fin ? (q.queda ? `Puedes recoger las ${q.queda} que tiene.` : 'No saca más por ahora.') : q.n ? `La app calcula ${q.n}.` : `Tiene ${q.queda} y le alcanzan.`}</p>${q.n && q.n !== n ? `<button type="button" onclick="dej172(${q.n})">Poner ${q.n}</button>` : ''}`);
}

// ---------- Lo que cuenta de su cosecha: si va a sacar más o menos ----------
const OP172 = [['mas', 'Va a sacar más'], ['normal', 'Igual que ahora'], ['poca', 'Va a sacar menos'], ['acaba', 'Se le está acabando'], ['baja', 'Pocas cajas hasta la segunda flor'], ['fin', 'Nada hasta la segunda flor']];
Object.assign(TX170, { fin: 'no saca más hasta la segunda flor', acaba: 'se le está acabando', poca: 'va a sacar menos', mas: 'va a sacar más' });
fruta170 = function () {
  const v = $('.vale108'); if (!F?._nuevo || !v || esSec()) return; let s = $('#fr170'); if (!s) { s = document.createElement('section'); s.id = 'fr170'; s.className = 'blq108'; v.after(s); }
  s.hidden = !F._prodOk; const e = F.fru170, k = `${F.prodId}|${e || ''}`; if (s._k === k) return; s._k = k;
  s.innerHTML = `<h4>¿Qué te contó de su cosecha?</h4><div>${OP172.map(([k, t]) => `<button type="button" class="${e === k ? 'on' : ''}" aria-pressed="${e === k}" onclick="F.fru170=F.fru170==='${k}'?'':'${k}';F.que170='';calcC();fruta170();borrador108()">${t}</button>`).join('')}</div><textarea id="dijo172" rows="2" maxlength="240" aria-label="Lo que te contó" placeholder="O escríbelo con tus palabras" oninput="F.dijo=this.value;borrador108()">${esc(F.dijo || '')}</textarea>`;
};
elegirProd = (_e => function (pid) { if (F?._nuevo && F.prodId !== pid) F.dijo = ''; return _e.apply(this, arguments); })(elegirProd);
const dijo172 = pid => S.compras.filter(c => c.prodId === pid && c.dijo && diasEntre(c.fecha, HOY()) <= 10).sort((a, b) => a.fecha.localeCompare(b.fecha)).at(-1);
hechos134 = (_h => function () {
  const r = _h.apply(this, arguments); if (esSec() || typeof r !== 'string') return r; const L = S.productores.map(p => ({ p, c: dijo172(p.id) })).filter(x => x.c);
  return L.length ? `LO QUE CONTARON, con sus palabras: ${L.map(x => `${cor153(x.p.nombre)}, ${tNom(x.c.fecha)}: "${x.c.dijo.trim()}"`).join('; ')}.\n${r}` : r;
})(hechos134);

// ---------- Pesar por partes: cada pesada con sus cajas, y se suman solas en la pesa ----------
let PZ172 = '';
const abierta172 = () => F && (PZ172 === F.id || (F.pesadas || []).length);
pesadasHTML = (_p => function () {
  if (!$('#pz172') || !F?._nuevo) return _p.apply(this, arguments); const P = F.pesadas || [], T = S.cfg.tiposCaja, mini = t => caja108(...COL108(t));
  if (!abierta172()) return '<button type="button" class="ab172" onclick="parte172()">Pesar por partes</button>';
  return `<div class="pe172c"><h4>${P.length ? `${P.length} ${P.length === 1 ? 'pesada' : 'pesadas'}` : 'Pesar por partes'}</h4>${P.map((x, i) => `<div class="li172"><i>${i + 1}</i><b>${kx51(x.kg)}</b><span>${T.map(t => num(cxPz(x)[t]) ? `${mini(t)}${num(cxPz(x)[t])}` : '').join('')}</span><button type="button" aria-label="Quitar la pesada ${i + 1}" onclick="F.pesadas.splice(${i},1);actPesadas();borrador108()">✕</button></div>`).join('')}
   <div class="nu172"><label><small>Kilos</small><input id="pzKg" inputmode="decimal" autocomplete="off" placeholder="0" onkeydown="if(event.key==='Enter')agregarPesada()"></label>${T.map((t, i) => `<label aria-label="Cajas ${esc(pl(t))}">${mini(t)}<input id="pzC${i}" inputmode="numeric" autocomplete="off" placeholder="0" onkeydown="if(event.key==='Enter')agregarPesada()"></label>`).join('')}</div>
   <button type="button" class="su172" onclick="agregarPesada()">${P.length ? 'Sumar otra pesada' : 'Sumar esta pesada'}</button></div>`;
})(pesadasHTML);
function parte172() {   // lo que ya estaba en la pesa pasa a ser la primera
  if (!F) return; PZ172 = F.id; if (!(F.pesadas || []).length && num(F.bruto)) F.pesadas = [{ kg: num(F.bruto), cajas: num(F.bandejas), cx: { ...(F.cxt || {}) }, h: new Date().toTimeString().slice(0, 5) }];
  actPesadas(); borrador108(); $('#pzKg')?.focus({ preventScroll: true });
}
actPesadas = (_a => function () {
  const r = _a.apply(this, arguments); if (!$('#pz172') || !F?._nuevo) return r;
  if (!(F.pesadas || []).length && PZ172 === F.id) { F.bruto = ''; F.bandejas = ''; F.cxt = {}; $('#f_bruto').value = ''; const n = $('#f_bandejas'); if (n) n.value = ''; repintarCxt('bandejas'); calcC(); }
  fijo172(); return r;
})(actPesadas);
function fijo172() {   // con pesadas anotadas, arriba está la suma: no se escribe encima
  const n = (F?.pesadas || []).length, l = $('.pan108 small'); if (!$('#pz172')) return; [$('#f_bruto'), ...document.querySelectorAll('#cj108 input')].forEach(i => { if (i) i.readOnly = !!n; }); if (l) l.textContent = n ? `Suma de ${n} ${n === 1 ? 'pesada' : 'pesadas'}` : 'Peso con cajas';
}
agregarPesada = (_a => function () {
  if (!$('#pz172') || !F?._nuevo) return _a.apply(this, arguments); const k = num($('#pzKg')?.value), n = suma(S.cfg.tiposCaja, (t, i) => num($('#pzC' + S.cfg.tiposCaja.indexOf(t))?.value));
  if (!k) { toast('Escribe los kilos'); return $('#pzKg')?.focus(); } if (!n) { toast('Anota cuántas cajas son'); return $('#pzC0')?.focus(); } const r = _a.apply(this, arguments); borrador108(); return r;
})(agregarPesada);
anota170 = (_a => function (pid, k, cj) { const r = _a.apply(this, arguments), x = cj && (k === 'mas' || k === 'poca') && fru167().find(x => x.pid === pid && x.f === HOY()); if (x) x.cj = cj; return r; })(anota170);
// Si dijo cuántas va a sacar la otra semana, manda ese número
ritmo110 = (_r => function (pid) { const R = _r.apply(this, arguments), x = R && R.prox169 && nota170(pid); return x && x.cj && (x.n === 1 || x.n === -1) ? { ...R, meta: x.cj } : R; })(ritmo110);

// ---------- La foto de la fruta es para el análisis ----------
pintarRev = (_p => function () {
  const r = _p.apply(this, arguments), b = $('#revIA'); if (!b || !F) return r; const h = b.querySelector('.rv-h'), l = b.querySelector('.an-sub'), p = $('#revRes>p.sub'); if (h) h.innerHTML = '<b>Análisis de la fruta</b>';
  if (l?.firstChild?.nodeType === 3) l.firstChild.textContent = F.revIA ? 'Sacar otra foto' : 'Foto para el análisis'; if (p && !F.revIA) p.textContent = 'La IA te dice qué porcentaje viene bueno, cuánto es block y cuánto descarte. Una caja abierta, de cerca y con sombra.'; if (p) p.classList.toggle('vac172', !F.revIA && !F.revPend); if (p && F.revPend) p.innerHTML = '<b class="pe172">La foto quedó guardada</b>La IA la revisa sola más rato. Puedes guardar igual.'; if ($('#rec108.ps172')) barra170(); return r;
})(pintarRev);

// Si la IA no tiene cupo, la foto queda guardada y la app la revisa sola más rato
let CALLA172 = false;
revisarFruta = (_r => async function (file, igual) {
  const yo = F, antes = yo?.revIA, n = (yo?.fotos || []).length, r = await _r.apply(this, arguments); if (!yo) return r;
  const f = (yo.fotos || []).slice(n).filter(x => x.tipo === 'Fruta').pop(); if (yo.revIA !== antes) { if (repasa183(yo.revIA)) yo.revPend = { id: yo.revIA.fotoId || f?.id }; else delete yo.revPend; } else if (f) yo.revPend = { id: f.id, ...(igual ? { mala: 1 } : {}) }; else return r;
  if (S.compras.includes(yo)) guardar(); if (F === yo) { pintarRev(); borrador108(); } return r;
})(revisarFruta);
async function repasa172(c, ya) {   // mira de nuevo la foto guardada de una compra
  const p = c?.revPend; if (!p || CALLA172 || !navigator.onLine) return; const d = await fotoLeer(p.id); if (!d) { delete c.revPend; return; }
  const file = new File([await (await fetch(d)).blob()], 'fruta.jpg', { type: 'image/jpeg' }), f0 = F, a = c.revIA; let q; CALLA172 = true; SOLOBUENOS131 = !!a; try { F = c; try { q = revisarFruta(file, true); } finally { F = f0; } await q; } catch (e) { console.error('v172', e); } finally { CALLA172 = false; SOLOBUENOS131 = false; const t = $('#toast'); if (!ya && t && /\bIA\b/.test(t.textContent)) t.style.display = 'none'; }
  if (c.revIA !== a) { if (!p.mala) delete c.revIA.floja; const v = c.revIA.fotoId; c.revIA.fotoId = p.id; if (v !== p.id) c.fotos = c.fotos.filter(x => x.id !== v); if (repasa183(c.revIA)) c.revPend = p; } else { const v = c.revPend?.id; if (v && v !== p.id) c.fotos = c.fotos.filter(x => x.id !== v); c.revPend = p; }
  if (S.compras.includes(c)) guardar(); if (F === c) { pintarRev(); repintarFotos(); borrador108(); }
}
async function pendientes172() {
  if (esSec() || F || Date.now() - num(localStorage.getItem('fr-rev-pend')) < 36e5) return; const L = S.compras.filter(c => c.revPend && !VIVA175.has(c.id) && (!c.revIA || libres131().length || puede183()) && c.fecha >= masDias(HOY(), -5)); if (!L.length) return; localStorage.setItem('fr-rev-pend', String(Date.now()));
  for (const c of L) { await repasa172(c); if (c.revPend) return; } localStorage.removeItem('fr-rev-pend'); render();
}
setTimeout(pendientes172, 12000); setInterval(pendientes172, 6e5);

barra170 = function () {
  const i = $('.ir108'), g = $('#g108'); if (!i || !F?._nuevo || !$('#rec108.ps172')) return; $('#ba170')?.remove(); const L = pide170(), dt = F._prodOk && L.find(x => x.k === 'datos'), q = pide172(), n = num(F.bDejadas);
  pon172($('#ar172'), `${dt ? accion172(dt, 'f170') : ''}${q ? `<button type="button" class="ar172" onclick="va172('cajas')">${caja108(...COL108(col172()))}<span>${n ? `Le dejas <b>${cj98(n)}</b>` : q.n ? `Podrías dejarle <b>${cj98(q.n)}</b>` : q.queda ? `Tiene <b>${cj98(q.queda)}</b> y le alcanzan` : 'No necesita cajas'}</span></button>` : ''}`);
  pon172($('#fpesa172'), fila172('pesa', (q => q > 1 ? `${q} fotos a la pesa` : 'Foto a la pesa')((F.fotos || []).filter(f => f.tipo === 'Pesa').length))); ffruta172(); fijo172(); pon172($('#fvale172'), fila172('vale', F.sinVale ? 'Foto al cuaderno' : 'Foto al vale')); cajas172(); g.textContent = 'Guardar vale'; if ($('#gu170')) listo170();
};
listo170 = function () {
  const L = pide170().filter(x => !x.ok), g = $('#gu170 .li170'); if (!g) return; pon172(g, L.map(x => accion172(x, 'f170')).join(''));
  $('#gu170 h4').textContent = L.length ? (L.length === 1 ? 'Te falta una cosa' : `Te faltan ${L.length} cosas`) : 'Está todo'; const b = $('#gu170 .fi170'); b.textContent = L.length ? 'Guardar así' : 'Guardar vale'; b.classList.toggle('p', !L.length);
};
saca170 = (_s => function () { document.activeElement?.blur?.(); return _s.apply(this, arguments); })(saca170);
const con172 = _e => function () { const r = _e.apply(this, arguments); try { ordena172(); barra170(); } catch (e) { console.error('v172', e); } return r; };
elegirProd = con172(elegirProd); editCompra = con172(editCompra); repintarFotos = con172(repintarFotos);
guardarCompra = (_g => function () {
  if (F?._nuevo && $('#pz172') && (num($('#pzKg')?.value) || S.cfg.tiposCaja.some((t, i) => num($('#pzC' + i)?.value)))) { const q = (F.pesadas || []).length; agregarPesada(); if ((F.pesadas || []).length === q) return; }   // lo escrito y no sumado no se pierde
  const f = F; if (f?._nuevo && $('#rec108.ps172') && !S.compras.some(c => c.id === f.id)) { if (!f._prodOk) { toast('Elige quién te entrega'); $('#sheetIn').scrollTop = 0; $('#sheet').scrollTop = 0; return; } const x = pide170().find(y => y.req && !y.ok); if (x) { toast(x.l); return va172(x.k); } }
  return _g.apply(this, arguments);
})(guardarCompra);
document.head.insertAdjacentHTML('beforeend', `<style>
#sheet.con108 .foto108 h3{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#sheet.con108 .ps172 #quien108{margin:-54px 14px 14px}
.ps172 .rom108{margin:0 14px!important;scroll-margin-top:14px}#sheet.rec108:not(.con108) .ps172 .rom108{margin-top:16px!important}.ps172 #rec109{display:none!important}.ps172 .vale108{margin-top:20px}
.ft172{display:flex;gap:8px;margin:12px 14px 0}.ft172 .f170{flex:1;min-width:0;min-height:64px;border-color:var(--ac)}.ft172 .f170.ok{border-color:var(--ok)}.ft172 .f170 b{font-size:19px}.ft172 .f170 svg{color:var(--ac)}.ft172 .f170.ok svg{color:#fff}.gl172{display:grid;place-items:center;margin:0!important;padding:0 15px;border-radius:18px;background:color-mix(in srgb,var(--tx) 10%,transparent);color:var(--tx);font-size:16px;font-weight:600;cursor:pointer}
#rv172 #revIA{padding:0;margin:0;background:none;box-shadow:none;border:0}#rv172 .rv-h b{font-size:19px;letter-spacing:-.01em}
#rv172:has(.vac172){display:none}#rv172 .an-sub,#rv172 .gl131,#rv172 .btn{display:none}#rv172 .ma131 button{display:block}
/* Primero solo el nombre. Lo demás aparece cuando ya eligió quién entrega */
.ps172:not(:has(.prodOk))>*:not(.foto108):not(#quien108){display:none!important}
#ot172{margin:16px 14px 0}#ot172>details>summary{display:flex;align-items:center;justify-content:center;gap:12px;min-height:52px;color:var(--tx2);font-size:17px;list-style:none;cursor:pointer}#ot172>details>summary::-webkit-details-marker{display:none}#ot172>details>summary:after{content:"";width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);margin-top:-5px}#ot172>details[open]>summary:after{transform:rotate(225deg);margin-top:5px}#ot172>details>*:not(summary){margin-left:0!important;margin-right:0!important}
#ar172{display:grid;gap:9px;margin:0 14px 14px}#ar172:empty{display:none}.ar172{display:flex;align-items:center;gap:12px;min-height:50px;padding:4px 16px;border:0;border-radius:18px;background:var(--card);color:var(--tx);font:inherit;font-size:17px;text-align:left;cursor:pointer}.ar172 svg{width:38px;flex:none}.ar172 .fr,.cl172 .fr{display:none}#ar172 .f170 svg,#gu170 .f170 svg{color:var(--ac)}
.pe172{display:block;font-size:17px;color:var(--tx)}#dj172{scroll-margin-top:14px}#dj172[hidden]{display:none}.mm172{display:grid;grid-template-columns:64px 1fr 64px;gap:10px;margin:12px 0 10px}.mm172 button{height:64px;border:0;border-radius:18px;background:color-mix(in srgb,var(--tx) 11%,transparent);color:var(--tx);font-size:30px;line-height:1;cursor:pointer}#sheet.rec108 #dj172 #n172{height:64px;min-height:64px;margin:0;padding:0;text-align:center;font-size:36px;font-weight:700}
#pz172{margin:12px 14px 0}.ab172{width:100%;min-height:52px;border:0;border-radius:18px;background:color-mix(in srgb,var(--tx) 11%,transparent);color:var(--tx);font:inherit;font-size:17px;font-weight:600;cursor:pointer}.pe172c{padding:16px;border-radius:22px;background:var(--card)}.pe172c h4{margin:0 0 10px;font-size:19px}
.li172{display:grid;grid-template-columns:28px auto 1fr 44px;align-items:center;gap:10px;min-height:48px;border-bottom:1px solid color-mix(in srgb,var(--tx) 13%,transparent)}.li172 i{font-style:normal;color:var(--tx2)}.li172 b{font-size:20px;font-variant-numeric:tabular-nums}.li172 span{display:flex;align-items:center;justify-content:flex-end;gap:6px;font-size:18px;font-weight:600}.li172 svg{width:30px}.li172 .fr,.nu172 .fr{display:none}.li172 button{width:44px;height:44px;border:0;background:none;color:var(--tx2);font-size:18px;cursor:pointer}
.nu172{display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:8px;margin:14px 0 10px}.nu172 label{display:flex;align-items:center;gap:6px;margin:0;min-width:0;height:62px;padding:0 10px;border-radius:16px;background:color-mix(in srgb,var(--tx) 9%,transparent);color:var(--tx2)}.nu172 small{font-size:14px}.nu172 svg{width:32px;flex:none}#sheet.rec108 .nu172 input{flex:1;min-width:0;width:100%;height:58px;min-height:0;margin:0;padding:0;border:0;background:none;text-align:right;font-size:25px;font-weight:700}
.su172{width:100%;min-height:54px;border:0;border-radius:27px;background:var(--tx);color:var(--bg);font:inherit;font-size:18px;font-weight:600;cursor:pointer}#sheet.rec108 #dijo172{margin:12px 0 0;font-size:17px}
.cl172{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.cl172 button{display:flex;align-items:center;justify-content:center;gap:10px;min-height:52px;border:0;border-radius:16px;background:color-mix(in srgb,var(--tx) 7%,transparent);color:var(--tx);font:inherit;cursor:pointer}.cl172 svg{width:36px}.cl172 .on{box-shadow:inset 0 0 0 2.5px var(--tx)}.cl172 button:not(.on) svg{opacity:.5}
#q172{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:12px}#q172:empty{display:none}#q172 p{margin:0;font-size:16px;line-height:1.35;color:var(--tx2)}#q172 button{flex:none;min-height:46px;padding:0 16px;border:0;border-radius:23px;background:color-mix(in srgb,var(--tx) 11%,transparent);color:var(--tx);font:inherit;font-size:16px;font-weight:600;cursor:pointer}
.ps172 .ir108{box-shadow:0 14px 0 var(--bg)}
.ps172 #b-vac .row>div:first-child,.ps172 #b-vac .btn[onclick^="poner109"]{display:none}
</style>`);
