'use strict';
// v172: Recibir como era antes: la pesa, las cajas y el vale, sin pasos ni pantallas que se mueven solas (pedido del 26-12).
// Lo que queda del cambio: la foto va al lado de lo que se fotografía, el nombre completo y el RUT se piden arriba, y antes de guardar avisa lo que falta.
// La foto de la fruta es para el análisis de la IA. Lo que cuenta el productor es si va a sacar más o menos cajas. Las cajas que le deja las pone Sebastián; la cuenta de la app es un dato.
const IC172 = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.500" r="3.800"/><path d="M4.500 20c.8-4 3.800-6 7.500-6s6.700 2 7.500 6"/></svg>';
pide170 = function () {
  if (!F) return []; const p = S.productores.find(x => x.id === F.prodId), v = F.sinVale ? 'cuaderno' : 'vale';
  const L = [{ k: 'kg', req: 1, l: 'Anota los kilos', ok: num(F.bruto) > 0 }, { k: 'cj', req: 1, l: 'Anota cuántas cajas trae', ok: num(F.bandejas) > 0 },
    { k: 'pesa', foto: 1, l: 'Foto a la pesa', ok: !!foto170('pesa') }, { k: 'fruta', foto: 1, l: 'Foto para el análisis', ok: !!foto170('fruta') }, { k: 'vale', foto: 1, l: `Foto al ${v}`, ok: !!foto170('vale') }];
  if (F._prodOk && falta117(p)) L.push({ k: 'datos', l: p.rut ? 'Su nombre completo' : 'Su nombre completo y RUT', ok: false }); return L;
};
const camara172 = (k, c, dentro, cam = 1) => `<label class="${c}">${dentro}<input type="file" accept="image/*" ${cam ? 'capture="environment"' : ''} data-g59="1" hidden onchange="document.getElementById('gu170')?.remove();saca170('${k}',this.files[0])"></label>`;
const accion172 = (x, c) => { const d = `<i>${x.foto ? CAM170 : IC172}</i><b>${esc(x.l)}</b>`; return x.foto ? camara172(x.k, c, d) : `<button type="button" class="${c}" onclick="${x.k === 'datos' ? "document.getElementById('gu170')?.remove();datos170()" : `va172('${x.k}')`}">${d}</button>`; };
function va172(k) { $('#gu170')?.remove(); (k === 'cajas' ? $('#dj172') : $('.rom108'))?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); if (k === 'kg') $('#f_bruto')?.focus({ preventScroll: true }); if (k === 'cj') $('#cj108 input')?.focus({ preventScroll: true }); }
const pon172 = (e, h) => { if (e && e._h !== h) { e.innerHTML = h; e._h = h; mini170(e); } };
const fila172 = (k, t) => { const id0 = foto170(k); return `<div class="ft172">${camara172(k, 'f170 ' + (id0 ? 'ok' : ''), `<i data-p170="${id0 || ''}" ${id0 ? `onclick="event.preventDefault();verFoto('${id0}')"` : ''}>${id0 ? OK170 : CAM170}</i><b>${t}</b>`)}${camara172(k, 'gl172', 'Galería', 0)}</div>`; };

function ordena172() {
  const b = $('#rec108'); if (!b || !F?._nuevo || b._o172 || !$('#fr170')) return; b._o172 = 1; b.classList.add('ps172');
  const caja = (id, c) => { const d = document.createElement('section'); d.id = id; if (c) d.className = c; return d; }, rv = caja('rv172', 'blq108'), mas = document.createElement('section');
  if ($('#revIA')) rv.append($('#revIA')); mas.className = 'blq108 do170'; mas.innerHTML = '<details><summary>Más fotos y cuaderno</summary></details>'; [$('#valeBox'), $('#fotosBox')].filter(Boolean).forEach(e => mas.firstChild.append(e)); $('#b-vale')?.remove(); $('#b-fot')?.remove();
  $('#quien108').after(...[caja('ar172'), $('.rom108'), $('#av108'), caja('fpesa172'), rv, $('.vale108'), $('#pdef108'), caja('fvale172'), caja('dj172', 'blq108'), $('#fr170'), $('#b-pago')].filter(Boolean)); $('.ir108')?.before(...[$('#b-vac'), mas].filter(Boolean));
  const vz = $('#b-vac summary'); if (vz) vz.textContent = 'Me devolvió cajas vacías';
}

// ---------- Cajas que le deja: las que él quiera ----------
function pide172() {
  if (!F?._nuevo || !F._prodOk || !(F.fecha >= lunes(HOY()) && F.fecha <= HOY())) return null; const lleva = de95(F) === 'el' ? 0 : num(F.bandejas), queda = Math.max(0, tiene98(F.prodId) - lleva), k = F.fru170; if (k === 'fin') return { n: 0, queda, fin: 1 };
  const v = S.cfg.fru167, g = fru167(); if (k) S.cfg.fru167 = [...g.filter(x => x.pid !== F.prodId), { f: HOY(), pid: F.prodId, n: N170[k], ...(k !== 'normal' && num(F.que170) ? { cj: num(F.que170) } : {}) }];
  try { const R = ritmo110(F.prodId, F, prox170()); return R && { n: pide110(R, queda, dejo110(F.prodId, F.id)), queda, meta: R.meta, prox: R.prox169 }; } finally { if (k) { if (v) S.cfg.fru167 = v; else delete S.cfg.fru167; } }
}
const col172 = () => F.tipoDej || S.cfg.tiposCaja[S.cfg.tiposCaja.length - 1];
function dej172(n, t, esc0) {
  if (!F) return; F.bDejadas = n > 0 ? Math.min(999, Math.round(n)) : ''; if (t) F.tipoDej = t; const i = $('#f_bDejadas'); if (i) i.value = F.bDejadas; if (!esc0) { const x = $('#n172'); if (x) x.value = F.bDejadas; }
  document.querySelectorAll('#sheetIn .seg button').forEach(b => { if (b.parentNode.previousElementSibling?.textContent.startsWith('Color de las que le dejé')) b.classList.toggle('on', b.textContent === col172()); }); calcC(); borrador108();
}
function cajas172() {
  const s = $('#dj172'); if (!s) return; s.hidden = !F._prodOk; if (s.hidden) return; const c0 = col172(), k = `${F.id}|${F.prodId}|${c0}`, q = pide172(), n = num(F.bDejadas), debo = Math.max(0, -saldoCajas('p:' + F.prodId));
  if (s._k !== k) { s._k = k; s.innerHTML = `<h4>Cajas que le dejas</h4><div class="mm172"><button type="button" aria-label="Una menos" onclick="dej172(num(F.bDejadas)-1)">−</button><input id="n172" inputmode="numeric" aria-label="Cajas que le dejas" placeholder="0" value="${esc(F.bDejadas || '')}" oninput="this.value=this.value.replace(/\\D/g,'');dej172(num(this.value),'',1)"><button type="button" aria-label="Una más" onclick="dej172(num(F.bDejadas)+1)">+</button></div>
    <div class="cl172">${S.cfg.tiposCaja.map(t => `<button type="button" class="${t === c0 ? 'on' : ''}" aria-pressed="${t === c0}" onclick="dej172(num(F.bDejadas),'${esc(t)}')">${caja108(...COL108(t))}<b>${esc(pl(t)).replace(/^./, x => x.toUpperCase())}</b></button>`).join('')}</div><div id="q172"></div>`; }
  const x = $('#n172'); if (x && document.activeElement !== x && x.value !== String(F.bDejadas || '')) x.value = F.bDejadas || '';
  pon172($('#q172'), !q ? '' : `<p>${q.fin ? (q.queda ? `Le quedan ${q.queda}. Como no saca más por ahora, puedes recogerlas.` : 'No saca más por ahora.') : q.n ? `La app calcula ${q.n}: ${q.queda ? `le quedan ${q.queda}` : 'no le quedan'} y ${q.prox ? 'la otra semana' : 'esta semana'} necesita ${q.meta}.` : `Le quedan ${q.queda} y le alcanzan.`}${debo ? ` Le debes ${debo}.` : ''}</p>${q.n && q.n !== n ? `<button type="button" onclick="dej172(${q.n})">Poner ${q.n}</button>` : ''}`);
}

// ---------- Lo que cuenta de su cosecha: si va a sacar más o menos ----------
const OP172 = [['mas', 'Va a sacar más'], ['normal', 'Igual que ahora'], ['poca', 'Va a sacar menos'], ['acaba', 'Se le está acabando'], ['fin', 'Nada hasta la segunda flor']];
Object.assign(TX170, { fin: 'no saca más hasta la segunda flor', acaba: 'se le está acabando', poca: 'va a sacar menos', mas: 'va a sacar más' });
fruta170 = function () {
  const v = $('.vale108'); if (!F?._nuevo || !v || esSec()) return; let s = $('#fr170'); if (!s) { s = document.createElement('section'); s.id = 'fr170'; s.className = 'blq108'; ($('#pdef108') || v).after(s); }
  s.hidden = !F._prodOk; const e = F.fru170, k = `${F.prodId}|${e || ''}`; if (s._k === k) return; s._k = k;
  s.innerHTML = `<h4>¿Qué te contó de su cosecha?</h4><p class="sub">Solo si te comentó algo.</p><div>${OP172.map(([k, t]) => `<button type="button" class="${e === k ? 'on' : ''}" aria-pressed="${e === k}" onclick="F.fru170=F.fru170==='${k}'?'':'${k}';F.que170='';calcC();fruta170();borrador108()">${t}</button>`).join('')}</div>${['mas', 'poca', 'acaba'].includes(e) ? `<label for="q170">${e === 'acaba' ? 'Cuántas cajas le quedan por sacar' : 'Cuántas cajas cree que saca la otra semana'}</label><input id="q170" inputmode="numeric" placeholder="Si te dijo" value="${esc(F.que170 || '')}" oninput="F.que170=this.value.replace(/\\D/g,'');calcC();borrador108()">` : ''}`;
};
anota170 = (_a => function (pid, k, cj) { const r = _a.apply(this, arguments), x = cj && (k === 'mas' || k === 'poca') && fru167().find(x => x.pid === pid && x.f === HOY()); if (x) x.cj = cj; return r; })(anota170);
// Si dijo cuántas va a sacar la otra semana, manda ese número
ritmo110 = (_r => function (pid) { const R = _r.apply(this, arguments), x = R && R.prox169 && nota170(pid); return x && x.cj && (x.n === 1 || x.n === -1) ? { ...R, meta: x.cj } : R; })(ritmo110);

// ---------- La foto de la fruta es para el análisis ----------
pintarRev = (_p => function () {
  const r = _p.apply(this, arguments), b = $('#revIA'); if (!b || !F) return r; const h = b.querySelector('.rv-h'), l = b.querySelector('.an-sub'), p = $('#revRes>p.sub'); if (h) h.innerHTML = '<b>Análisis de la fruta</b>';
  if (l?.firstChild?.nodeType === 3) l.firstChild.textContent = F.revIA ? 'Sacar otra foto' : 'Foto para el análisis'; if (p && !F.revIA) p.textContent = 'La IA te dice qué porcentaje viene bueno, cuánto es block y cuánto descarte. Una caja abierta, de cerca y con sombra.'; if (p && F.revPend) p.innerHTML = '<b class="pe172">La foto quedó guardada</b>La IA no tiene cupo ahora. La app la revisa sola más rato, puedes guardar igual.'; if ($('#rec108.ps172')) barra170(); return r;
})(pintarRev);

// Si la IA no tiene cupo, la foto queda guardada y la app la revisa sola más rato
let CALLA172 = false;
revisarFruta = (_r => async function (file, igual) {
  const yo = F, antes = yo?.revIA, n = (yo?.fotos || []).length, r = await _r.apply(this, arguments); if (!yo) return r;
  const f = (yo.fotos || []).slice(n).filter(x => x.tipo === 'Fruta').pop(); if (yo.revIA !== antes) delete yo.revPend; else if (f) yo.revPend = { id: f.id, ...(igual ? { mala: 1 } : {}) }; else return r;
  if (S.compras.includes(yo)) guardar(); if (F === yo) { pintarRev(); borrador108(); } return r;
})(revisarFruta);
async function repasa172(c, ya) {   // mira de nuevo la foto guardada de una compra
  const p = c?.revPend; if (!p || CALLA172 || !navigator.onLine) return; const d = await fotoLeer(p.id); if (!d) { delete c.revPend; return; }
  const file = new File([await (await fetch(d)).blob()], 'fruta.jpg', { type: 'image/jpeg' }), f0 = F, a = c.revIA; let q; CALLA172 = true; try { F = c; try { q = revisarFruta(file, true); } finally { F = f0; } await q; } catch (e) { console.error('v172', e); } finally { CALLA172 = false; const t = $('#toast'); if (!ya && t && /\bIA\b/.test(t.textContent)) t.style.display = 'none'; }
  if (c.revIA !== a) { if (!p.mala) delete c.revIA.floja; const v = c.revIA.fotoId; c.revIA.fotoId = p.id; c.fotos = c.fotos.filter(x => x.id !== v); } else { const v = c.revPend?.id; if (v && v !== p.id) c.fotos = c.fotos.filter(x => x.id !== v); c.revPend = p; }
  if (S.compras.includes(c)) guardar(); if (F === c) { pintarRev(); repintarFotos(); borrador108(); }
}
async function pendientes172() {
  if (esSec() || F || Date.now() - num(localStorage.getItem('fr-rev-pend')) < 36e5) return; const L = S.compras.filter(c => c.revPend && c.fecha >= masDias(HOY(), -5)); if (!L.length) return; localStorage.setItem('fr-rev-pend', String(Date.now()));
  for (const c of L) { await repasa172(c); if (c.revPend) return; } localStorage.removeItem('fr-rev-pend'); render();
}
setTimeout(pendientes172, 12000); setInterval(pendientes172, 6e5);

barra170 = function () {
  const i = $('.ir108'), g = $('#g108'); if (!i || !F?._nuevo || !$('#rec108.ps172')) return; $('#ba170')?.remove(); const L = pide170(), dt = F._prodOk && L.find(x => x.k === 'datos'), q = pide172(), n = num(F.bDejadas);
  pon172($('#ar172'), `${dt ? accion172(dt, 'f170') : ''}${q?.n && !n ? `<button type="button" class="ar172" onclick="va172('cajas')">${caja108(...COL108(col172()))}<span>Podrías dejarle <b>${cj98(q.n)}</b></span></button>` : ''}`);
  pon172($('#fpesa172'), fila172('pesa', 'Foto a la pesa')); pon172($('#fvale172'), fila172('vale', F.sinVale ? 'Foto al cuaderno' : 'Foto al vale')); cajas172(); g.textContent = 'Guardar vale'; if ($('#gu170')) listo170();
};
listo170 = function () {
  const L = pide170().filter(x => !x.ok), g = $('#gu170 .li170'); if (!g) return; pon172(g, L.map(x => accion172(x, 'f170')).join(''));
  $('#gu170 h4').textContent = L.length ? (L.length === 1 ? 'Te falta una cosa' : `Te faltan ${L.length} cosas`) : 'Está todo'; const b = $('#gu170 .fi170'); b.textContent = L.length ? 'Guardar así' : 'Guardar vale'; b.classList.toggle('p', !L.length);
};
saca170 = (_s => function () { document.activeElement?.blur?.(); return _s.apply(this, arguments); })(saca170);
const con172 = _e => function () { const r = _e.apply(this, arguments); try { ordena172(); barra170(); } catch (e) { console.error('v172', e); } return r; };
elegirProd = con172(elegirProd); editCompra = con172(editCompra); repintarFotos = con172(repintarFotos);
guardarCompra = (_g => function () {
  const f = F; if (f?._nuevo && $('#rec108.ps172') && !S.compras.some(c => c.id === f.id)) { if (!f._prodOk) { toast('Elige quién te entrega'); $('#sheetIn').scrollTop = 0; $('#sheet').scrollTop = 0; return; } const x = pide170().find(y => y.req && !y.ok); if (x) { toast(x.l); return va172(x.k); } }
  return _g.apply(this, arguments);
})(guardarCompra);
document.head.insertAdjacentHTML('beforeend', `<style>
#sheet.con108 .foto108 h3{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#sheet.con108 .ps172 #quien108{margin:-54px 14px 14px}
.ps172 .rom108{margin:0 14px!important;scroll-margin-top:14px}#sheet.rec108:not(.con108) .ps172 .rom108{margin-top:16px!important}.ps172 #rec109{display:none!important}.ps172 .vale108{margin-top:20px}
.ft172{display:flex;gap:8px;margin:12px 14px 0}.ft172 .f170{flex:1;min-width:0;min-height:64px;border-color:var(--ac)}.ft172 .f170.ok{border-color:var(--ok)}.ft172 .f170 b{font-size:19px}.ft172 .f170 svg{color:var(--ac)}.ft172 .f170.ok svg{color:#fff}.gl172{display:grid;place-items:center;margin:0!important;padding:0 15px;border-radius:18px;background:color-mix(in srgb,var(--tx) 10%,transparent);color:var(--tx);font-size:16px;font-weight:600;cursor:pointer}
#rv172 #revIA{padding:0;margin:0;background:none;box-shadow:none;border:0}#rv172 .rv-h b{font-size:19px;letter-spacing:-.01em}
#ar172{display:grid;gap:9px;margin:0 14px 14px}#ar172:empty{display:none}.ar172{display:flex;align-items:center;gap:12px;min-height:50px;padding:4px 16px;border:0;border-radius:18px;background:var(--card);color:var(--tx);font:inherit;font-size:17px;text-align:left;cursor:pointer}.ar172 svg{width:38px;flex:none}.ar172 .fr,.cl172 .fr{display:none}#ar172 .f170 svg,#gu170 .f170 svg{color:var(--ac)}
.pe172{display:block;font-size:17px;color:var(--tx)}#dj172{scroll-margin-top:14px}#dj172[hidden]{display:none}.mm172{display:grid;grid-template-columns:64px 1fr 64px;gap:10px;margin:12px 0 10px}.mm172 button{height:64px;border:0;border-radius:18px;background:color-mix(in srgb,var(--tx) 11%,transparent);color:var(--tx);font-size:30px;line-height:1;cursor:pointer}#sheet.rec108 #dj172 #n172{height:64px;min-height:64px;margin:0;padding:0;text-align:center;font-size:36px;font-weight:700}
.cl172{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.cl172 button{display:flex;align-items:center;justify-content:center;gap:10px;min-height:52px;border:0;border-radius:16px;background:color-mix(in srgb,var(--tx) 7%,transparent);color:var(--tx);font:inherit;cursor:pointer}.cl172 svg{width:36px}.cl172 .on{box-shadow:inset 0 0 0 2.5px var(--tx)}.cl172 button:not(.on) svg{opacity:.5}
#q172{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:12px}#q172:empty{display:none}#q172 p{margin:0;font-size:16px;line-height:1.35;color:var(--tx2)}#q172 button{flex:none;min-height:46px;padding:0 16px;border:0;border-radius:23px;background:color-mix(in srgb,var(--tx) 11%,transparent);color:var(--tx);font:inherit;font-size:16px;font-weight:600;cursor:pointer}
.ps172 .ir108{box-shadow:0 14px 0 var(--bg)}
.ps172 #b-vac .row>div:first-child,.ps172 #b-vac .btn[onclick^="poner109"]{display:none}
</style>`);
