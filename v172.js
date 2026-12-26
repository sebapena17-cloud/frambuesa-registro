'use strict';
// v172: recibir fruta en 4 pasos, de arriba a abajo y en el orden en que se hace: Pesa, Fruta, Cajas y Vale.
// El botón grande de abajo siempre dice lo que viene, para que apurado no se le pase nada. Sin nombre, kilos y cajas no se guarda.
const PS172 = [['pesa', 'Pesa'], ['fruta', 'Fruta'], ['cajas', 'Cajas para dejarle'], ['vale', 'Vale']], CO172 = { pesa: 'Pesa', fruta: 'Fruta', cajas: 'Cajas', vale: 'Vale', datos: 'RUT' };
let ST172 = '', RV172 = '';
const falt172 = () => !!$('#rec109 .pi') && !F.sin172;
pide170 = function () {
  if (!F) return []; const p = S.productores.find(x => x.id === F.prodId), v = F.sinVale ? 'cuaderno' : 'vale';
  const L = [{ k: 'kg', s: 'pesa', req: 1, l: 'Anota los kilos', ok: num(F.bruto) > 0 }, { k: 'cj', s: 'pesa', req: 1, l: 'Anota cuántas cajas trae', ok: num(F.bandejas) > 0 },
    { k: 'pesa', s: 'pesa', foto: 1, l: 'Foto a la pesa', ok: !!foto170('pesa') }, { k: 'fruta', s: 'fruta', foto: 1, l: 'Foto a la fruta', ok: !!foto170('fruta') }, { k: 'viene', s: 'fruta', l: '¿Cómo viene su fruta?', ok: !!F.fru170 },
    { k: 'cajas', s: 'cajas', l: 'Cajas para dejarle', ok: !falt172() }, { k: 'vale', s: 'vale', foto: 1, l: `Foto al ${v}`, ok: !!foto170('vale') }];
  if (F._prodOk && falta117(p)) L.push({ k: 'datos', s: 'datos', l: p.rut ? 'Su nombre completo' : 'Su nombre completo y RUT', ok: false }); return L;
};
const IC172 = { datos: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.500" r="3.800"/><path d="M4.500 20c.8-4 3.800-6 7.500-6s6.700 2 7.500 6"/></svg>', ir: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>' };
const camara172 = (k, c, dentro, cam = 1) => `<label class="${c}">${dentro}<input type="file" accept="image/*" ${cam ? 'capture="environment"' : ''} data-g59="1" hidden onchange="document.getElementById('gu170')?.remove();saca170('${k}',this.files[0])"></label>`;
const accion172 = (x, c) => { const d = `<i>${x.ok ? OK170 : x.foto ? CAM170 : IC172[x.k] || IC172.ir}</i><b>${esc(x.l)}</b>`; return x.foto ? camara172(x.k, c, d) : `<button type="button" class="${c}" onclick="va172('${x.k}')">${d}</button>`; };
function va172(k) {
  $('#gu170')?.remove(); if (k === 'datos') return datos170(); const x = pide170().find(y => y.k === k), h = document.querySelector(`[data-ps172="${x?.s || k}"]`);
  (k === 'viene' ? $('#fr170') : h)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  if (k === 'kg') $('#f_bruto')?.focus({ preventScroll: true }); if (k === 'cj') $('#cj108 input')?.focus({ preventScroll: true });
}
function ordena172() {
  const b = $('#rec108'); if (!b || !F?._nuevo || b._o172 || !$('#fr170')) return; b._o172 = 1; b.classList.add('ps172');
  const H = PS172.map(([k, t], i) => { const h = document.createElement('div'); h.className = 'h172'; h.dataset.ps172 = k; h.innerHTML = `<i>${i + 1}</i><b>${t}</b>`; return h; }), caja = id => { const d = document.createElement('div'); d.id = id; return d; };
  const rom = $('.rom108'), pago = $('#b-pago'), rv = caja('rv172'), mas = document.createElement('section'); if ($('#revIA')) rv.append($('#revIA'));
  mas.className = 'blq108 do170'; mas.innerHTML = '<details><summary>Más fotos y cuaderno</summary></details>'; [$('#valeBox'), $('#fotosBox')].filter(Boolean).forEach(e => mas.firstChild.append(e)); $('#b-vale')?.remove(); $('#b-fot')?.remove();
  $('#quien108').after(...[caja('ar172'), H[0], rom, $('#av108'), caja('fpesa172'), H[1], caja('ffruta172'), rv, $('#fr170'), H[2], caja('nd172'), $('#b-vac'), H[3], $('.vale108'), $('#pdef108'), caja('fvale172'), pago, mas].filter(Boolean));
  const vz = $('#b-vac summary'); if (vz) vz.textContent = 'Otra cantidad, o te devolvió cajas'; rec109();
}
rec109 = (_r => function () {
  const r = _r.apply(this, arguments), c = $('#rec109'), h = document.querySelector('[data-ps172="cajas"]'); if (c && h && h.nextElementSibling !== c) h.after(c); return r;
})(rec109);
const fila172 = (k, t) => { const id0 = foto170(k); return `<div class="ft172">${camara172(k, 'f170 ' + (id0 ? 'ok' : ''), `<i data-p170="${id0 || ''}" ${id0 ? `onclick="event.preventDefault();verFoto('${id0}')"` : ''}>${id0 ? OK170 : CAM170}</i><b>${t}</b>`)}${camara172(k, 'gl172', 'Galería', 0)}</div>`; };
const pon172 = (e, h) => { if (e && e._h !== h) { e.innerHTML = h; e._h = h; mini170(e); } };
barra170 = function () {
  const i = $('.ir108'), g = $('#g108'); if (!i || !F?._nuevo || !$('#rec108.ps172')) return; const L = pide170(), ya = F._prodOk, sig = L.find(x => !x.ok), req = L.every(x => x.ok || !x.req), S4 = [...PS172.map(x => x[0]), ...(L.some(x => x.k === 'datos') ? ['datos'] : [])], bien = s => L.filter(x => x.s === s).every(x => x.ok);
  $('#rec108').classList.toggle('sin172', !ya); if (document.activeElement !== $('#f_bruto')) $('#sheet').classList.remove('pesa108');
  pon172($('#fpesa172'), fila172('pesa', 'Foto a la pesa')); pon172($('#ffruta172'), fila172('fruta', 'Foto a la fruta')); pon172($('#fvale172'), fila172('vale', F.sinVale ? 'Foto al cuaderno' : 'Foto al vale'));
  document.querySelectorAll('.h172').forEach((h, k) => { const o = bien(h.dataset.ps172); h.classList.toggle('ok', o); const t = o ? OK170 : String(k + 1); if (h._t !== t) { h.firstChild.innerHTML = t; h._t = t; } });
  const rv = $('#rv172'); if (rv) rv.hidden = !(F.revIA || RV172 === F.id);
  const pi = $('#rec109 .pi p b')?.textContent, ok = $('#rec109 .ok b')?.textContent; pon172($('#nd172'), pi ? (F.sin172 ? '<div class="no172"><b>Hoy no le dejas cajas</b><button type="button" onclick="deja172(0)">Cambiar</button></div>' : '<button type="button" class="lk108" onclick="deja172(1)">Hoy no le dejo cajas</button>') : ok ? '' : '<p class="sub">No hace falta dejarle ahora.</p>'); $('#rec109')?.classList.toggle('no', !!(pi && F.sin172));
  const dt = L.find(x => x.k === 'datos'); pon172($('#ar172'), ya ? `${pi && !F.sin172 ? `<button type="button" class="ar172" onclick="va172('cajas')">${caja108(...COL108('Azul'))}<b>${esc(pi)}</b></button>` : ''}${dt ? accion172(dt, 'f170') : ''}` : '');
  let b = $('#ba170'); if (!b) { b = document.createElement('div'); b.id = 'ba170'; i.prepend(b); } b.hidden = !ya; b.style.gridTemplateColumns = `repeat(${S4.length},1fr)`;
  pon172(b, S4.map((s, k) => `<button type="button" class="p172 ${bien(s) ? 'ok' : ''} ${sig?.s === s ? 'ya' : ''}" onclick="va172('${s}')"><i>${bien(s) ? OK170 : s === 'datos' ? '!' : k + 1}</i><b>${CO172[s]}</b></button>`).join(''));
  let n = $('#sg172'); if (!n) { n = document.createElement('div'); n.id = 'sg172'; g.before(n); n.after(g); }
  pon172(n, !ya ? '<button type="button" class="btn p" onclick="document.querySelector(\'#sheetIn\').scrollTop=0;document.querySelector(\'#sheet\').scrollTop=0;document.querySelector(\'#buscaProd input\')?.focus()"><b>Elige quién te entrega</b></button>' : sig ? accion172(sig, 'btn p') : '');
  g.hidden = !ya || !req; g.textContent = sig ? 'Guardar' : 'Guardar vale'; g.classList.toggle('p', !sig); i.classList.toggle('dos172', !g.hidden && !!sig);
  const st = ya ? `${F.id}|${sig?.s || ''}` : '', foco = document.activeElement?.matches?.('#sheetIn input,#sheetIn textarea'); // al terminar un paso, baja solo al que sigue
  if (st !== ST172 && !foco) { const antes = ST172; ST172 = st; if (antes && sig && sig.s !== 'datos' && antes.split('|')[0] === F.id) va172b(sig); }
  if ($('#gu170')) listo170();
};
function va172b(x) { const h = x.k === 'viene' ? $('#fr170') : document.querySelector(`[data-ps172="${x.s}"]`); setTimeout(() => h?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }), 250); }
function deja172(n) { if (!F) return; if (n) F.sin172 = 1; else delete F.sin172; barra170(); borrador108(); }
poner109 = (_p => function (t, n) { if (F && n) delete F.sin172; return _p.apply(this, arguments); })(poner109);
listo170 = function () {
  const L = pide170().filter(x => !x.ok), g = $('#gu170 .li170'); if (!g) return; pon172(g, L.map(x => accion172(x, 'f170')).join(''));
  $('#gu170 h4').textContent = L.length ? (L.length === 1 ? 'Te falta una cosa' : `Te faltan ${L.length} cosas`) : 'Está todo'; const b = $('#gu170 .fi170'); b.textContent = L.length ? 'Guardar así' : 'Guardar vale'; b.classList.toggle('p', !L.length);
};
saca170 = (_s => function (k, file) { if (k === 'fruta' && file && F) RV172 = F.id; document.activeElement?.blur?.(); return _s.apply(this, arguments); })(saca170);
elegirProd = (_e => function () { if (F) delete F.sin172; const r = _e.apply(this, arguments); try { ordena172(); barra170(); } catch (e) { console.error('v172', e); } return r; })(elegirProd);
editCompra = (_e => function () { ST172 = ''; const r = _e.apply(this, arguments); try { ordena172(); barra170(); } catch (e) { console.error('v172', e); } return r; })(editCompra);
guardarCompra = (_g => function () {
  const f = F, nueva = f?._nuevo && $('#rec108.ps172') && !S.compras.some(c => c.id === f.id);
  if (nueva) { if (!f._prodOk) { toast('Elige quién te entrega'); return; } const x = pide170().find(y => y.req && !y.ok); if (x) { toast(x.l); return va172(x.k); } }
  const r = _g.apply(this, arguments), c = f && S.compras.find(x => x.id === f.id); if (c) delete c.sin172; return r;
})(guardarCompra);
document.head.insertAdjacentHTML('beforeend', `<style>
#sheet.con108 .ps172 #quien108{margin:-54px 14px 14px}#sheet.con108 .foto108 h3{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sin172>:not(.foto108):not(#quien108):not(.ir108){display:none!important}#sheet.rec108:not(.con108) .sin172 #quien108{margin-bottom:30px}
.h172{display:flex;align-items:center;gap:12px;margin:26px 18px 10px;scroll-margin-top:20px}.h172 i{display:grid;place-items:center;width:34px;height:34px;border-radius:17px;background:var(--ac);color:#fff;font-style:normal;font-weight:700;font-size:18px;flex:none}.h172 b{font-size:23px;letter-spacing:-.02em}.h172.ok i,.p172.ok i{background:var(--ok)}.h172 svg,.p172 svg{width:22px;height:22px;fill:none;stroke:#fff;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}
#fr170{scroll-margin-top:12px}.ps172 .rom108{margin:0 14px!important}.ps172 .vale108{margin-top:16px}.ps172 #rec109{margin-top:0!important}.ps172 #rec109.no{display:none}
.ft172{display:flex;gap:8px;margin:12px 14px 0}.ft172 .f170{flex:1;min-width:0;min-height:74px;border-color:var(--ac)}.ft172 .f170.ok{border-color:var(--ok)}.ft172 .f170 b{font-size:20px}.ft172 .f170 svg{color:var(--ac)}.ft172 .f170.ok svg{color:#fff}.gl172{display:grid;place-items:center;margin:0!important;padding:0 15px;border-radius:18px;background:color-mix(in srgb,var(--tx) 10%,transparent);color:var(--tx);font-size:16px;font-weight:600;cursor:pointer}#fvale172 .ft172{margin-top:14px}
#rv172{margin:12px 14px 0;padding:14px 16px;border-radius:20px;background:var(--card)}#rv172[hidden]{display:none}#rv172 #revIA{padding:0;margin:0;background:none;box-shadow:none;border:0}#rv172 .rv-h,#rv172 #revRes~*{display:none!important}
#ar172:empty{display:none}#ar172{display:grid;gap:9px;margin:0 14px}.ar172{display:flex;align-items:center;gap:14px;min-height:62px;padding:8px 16px;border:0;border-radius:18px;background:var(--card);color:var(--tx);font:inherit;text-align:left;cursor:pointer}.ar172 svg{width:52px;flex:none}.ar172 .fr{display:none}.ar172 b{font-size:21px;letter-spacing:-.02em}
#nd172{margin:0 14px}#nd172 .sub{margin:0 4px}.no172{display:flex;align-items:center;justify-content:space-between;padding:10px 10px 10px 16px;border-radius:18px;background:var(--card)}.no172 b{font-size:18px}.no172 button{min-height:44px;padding:0 16px;border:0;border-radius:22px;background:color-mix(in srgb,var(--tx) 10%,transparent);color:var(--tx);font:inherit;font-weight:600;cursor:pointer}
.p172{display:grid;justify-items:center;gap:3px;min-height:52px;padding:3px 0;border:0;background:none;color:var(--tx2);font:inherit;cursor:pointer}.p172 i{display:grid;place-items:center;width:30px;height:30px;border-radius:15px;background:color-mix(in srgb,var(--tx) 16%,var(--bg));color:var(--tx);font-style:normal;font-weight:700;font-size:16px}.p172 b{font-size:14px;font-weight:600}.p172.ya{color:var(--tx)}.p172.ya i{background:var(--ac);color:#fff}
#sheet.rec108 .ps172 .ir108{background:linear-gradient(transparent,var(--bg) 14%);padding-top:16px}#sg172:empty{display:none}#sg172 .btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;box-sizing:border-box;padding:0 12px;cursor:pointer}#sg172 .btn b{font-size:19px}#sg172 i{display:grid;place-items:center;flex:none}#sg172 svg{width:26px;height:26px;fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}#g108[hidden]{display:none}
.dos172{display:grid;grid-template-columns:1fr auto;gap:0 8px}.dos172 #ba170{grid-column:1/-1}.dos172 #g108{padding:0 18px;font-size:17px}
#gu170 .f170 svg{color:var(--ac)}
</style>`);
