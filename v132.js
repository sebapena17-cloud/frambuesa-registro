'use strict';
// v132: la fruta de TODA la carga, como la mira la planta. Decidido con el consejo y el juzgado (24-12):
// el total es el promedio por kilos de la foto de cada productor, con un rango ancho porque la planta mira 1 kilo sacado de unas 3 cajas.
// La foto de la caja mezclada es la misma fruta que analiza la planta: solo con esas parejas aprende la IA, y recién desde 8.
const PAREJAS132 = 8;
const okRev132 = r => r && r.es_frambuesa !== false && n56(r.buena_pct) != null;
const ventaK132 = k => S.ventas.find(v => v.cargaId === k.id);
function planta132(k) {
  const v = ventaK132(k), L = v ? S.analisis.filter(a => a.ventaId === v.id && a.res && a.res.iqf != null) : [], a = L.find(esFram131);
  if (a) return { b: a.res.iqf, de: 'papel' };
  if (k.mz && k.mz.buena != null) return { b: k.mz.buena, de: k.mz.de || 'dicho' };
  return v && !L.length && num(v.analisis) ? { b: num(v.analisis), de: 'dicho' } : null;
}
// Parejas justas: foto de la mezcla y resultado de la misma carga, de la más nueva a la más vieja
const parejas132 = () => cargas().filter(k => k.mz && okRev132(k.mz.rev)).map(k => ({ k, pl: planta132(k) })).filter(x => x.pl).sort((a, b) => a.k.fecha < b.k.fecha ? 1 : -1).map(x => ({ f: x.k.fecha, ia: n56(x.k.mz.rev.buena_pct), pl: x.pl.b }));
// Corrige la mitad de la diferencia, máximo 6 puntos, y solo si es pareja: si no, sería corregir suerte
function ajuste132() {
  const P = parejas132().slice(0, 10), n = P.length; if (n < PAREJAS132) return { n, a: 0 };
  const D = P.map(p => p.pl - p.ia), m = D.reduce((s, d) => s + d, 0) / n, lado = D.filter(d => d * m > 0).length / n;
  return { n, a: Math.abs(m) >= 4 && lado >= .8 ? Math.round(Math.max(-6, Math.min(6, m / 2))) : 0 };
}
function total132(k) {
  const C = comprasDe(k), kgT = suma(C, kgNeto), con = C.filter(c => okRev132(c.revIA)), kgC = suma(con, kgNeto), parte = kgT ? kgC / kgT : 0;
  const t = { C, kgT, kgC, parte, faltan: C.filter(c => !okRev132(c.revIA)), b: null }; if (parte < .5) return t;
  const aj = ajuste132().a, b = Math.max(0, Math.min(100, Math.round(suma(con, c => kgNeto(c) * n56(c.revIA.buena_pct)) / kgC + aj))), an = parte >= .8 ? 10 : 15;
  return { ...t, b, aj, lo: Math.max(0, b - an), hi: Math.min(100, b + an) };
}
const dia132 = k => k.fecha === HOY() ? 'de hoy' : 'del ' + fec(k.fecha).slice(0, 5);
const barra132 = t => `<i class="br132"><u style="left:${t.lo}%;width:${t.hi - t.lo}%"></u><s style="left:${MIN_IQF}%"></s><small style="left:${MIN_IQF}%">mínimo ${MIN_IQF}%</small></i>`;
function cuerpo132(k) {
  const t = total132(k), p = planta132(k);
  return `<div class="nu132">${t.b == null ? `<div><small>Fruta buena, estimada</small><b class="fa132">Falta revisar</b></div>` : `<div><small>Fruta buena, estimada</small><b class="${clsFruta(t.b)}">${t.b}%</b></div>`}${p ? `<div><small>La planta dijo</small><b class="${clsFruta(p.b)}">${pct(p.b)}</b></div>` : ''}</div>
   ${t.b == null ? '' : `${barra132(t)}<p>La planta podría decir entre ${t.lo} y ${t.hi}%.${t.aj ? ' Ajustado con sus análisis.' : ''}</p>`}
   <p>La IA miró fruta de ${kg98(t.kgC)} de ${kg98(t.kgT)}</p>`;
}
const tarjeta132 = (k, boton) => `<section class="card fm132" data-k="${k.id}"><h2>La fruta de la carga ${dia132(k)}</h2>${cuerpo132(k)}${boton ? `<button type="button" class="btn" onclick="hojaFruta132('${k.id}')">${planta132(k) ? 'Ver la carga completa' : 'Foto y resultado de la planta'}</button>` : ''}</section>`;

let MZ132 = {};   // cargas con la foto de la mezcla revisándose
function hojaFruta132(kid) {
  const k = cargas().find(x => x.id === kid); if (!k) return; const t = total132(k), z = k.mz || {}, p = planta132(k), papel = p && p.de === 'papel' && !(z.buena != null), foto = (z.fotos || [])[0], aj = ajuste132();
  F = null;
  const pide = (tx, cls) => `<div class="g59w"><label class="btn ${cls}">${tx}<input type="file" accept="image/*" capture="environment" hidden onchange="mezcla132('${kid}',this.files[0])"></label><label class="btn g59">Galería<input type="file" accept="image/*" hidden onchange="mezcla132('${kid}',this.files[0])"></label></div>`;
  hoja(`<h3>La fruta de la carga ${dia132(k)}</h3><div class="card fm132">${cuerpo132(k)}
    ${t.faltan.length ? `<div class="ff132"><span>Falta que la IA mire la fruta de</span>${t.faltan.map(c => `<button type="button" onclick="editCompra('${c.id}')">${esc(prod(c.prodId).nombre.split(' ')[0])}</button>`).join('')}</div>` : ''}</div>
   <div class="card fm132" id="mz132"><h2>Caja mezclada en la planta</h2>
    <div id="revRes">${MZ132[kid] ? '<p>Mirando la foto. Puedes cerrar, queda guardada.</p>' : okRev132(z.rev) ? revHTML({ ...z.rev, consejo: '' }) : z.rev ? '<p>En la foto no se ve frambuesa. Saca otra.</p>' : foto ? '<p>La foto está guardada, falta que la IA la mire.</p>' : '<p>Pide permiso y sácala cuando vacíen las 3 cajas en una, antes de que retiren la muestra.</p>'}</div>
    ${MZ132[kid] ? '' : foto && !z.rev ? `<button type="button" class="btn p" onclick="otra132('${kid}')">Que la IA la mire</button>` : ''}${MZ132[kid] ? '' : pide(foto ? 'Sacar otra foto' : 'Foto de la caja mezclada', foto ? '' : 'p')}</div>
   <div class="card fm132"><h2>Lo que dijo la planta</h2>${papel ? `<p>${pct(p.b)} buena, según el análisis que subiste.</p>` : `<label for="pb132">Fruta buena, en porcentaje</label><input id="pb132" inputmode="decimal" enterkeyhint="done" placeholder="75" value="${z.buena != null ? String(z.buena).replace('.', ',') : p ? String(p.b).replace('.', ',') : ''}" onkeydown="if(event.key==='Enter')dijo132('${kid}')">
    <div class="seg" id="de132">${[['dicho', 'Me lo dijeron'], ['papel', 'Tengo el papel']].map(([v, x]) => `<button type="button" data-v="${v}" class="${(z.de || 'dicho') === v ? 'on' : ''}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===this))">${x}</button>`).join('')}</div>
    <button type="button" class="btn p" onclick="dijo132('${kid}')">Guardar resultado</button>`}
    <p>Anota todos los que sepas, buenos y malos.</p></div>
   <p class="sub">${aj.n < PAREJAS132 ? `La IA está aprendiendo: ${aj.n} de ${PAREJAS132} cargas con foto de la mezcla y resultado.` : aj.a ? `La IA ya se corrige con ${aj.n} cargas.` : `Con ${aj.n} cargas, la IA no necesita corrección.`}</p>
   <button class="btn" onclick="cerrar()">Cerrar</button>`);
}
const guarda132 = k => { k._mod = new Date().toISOString(); if (F && F._carga && F.id === k.id) F.mz = structuredClone(k.mz); guardar(); };
async function mezcla132(kid, file, igual, vieja) {
  const k = cargas().find(x => x.id === kid); if (!k || !file || MZ132[kid]) return; const m = { fotos: [] }; F = m; MZ132[kid] = 1;
  document.querySelectorAll('#mz132 .g59w,#mz132>.btn').forEach(e => e.remove());
  try { await revisarFruta(file, igual); } finally { delete MZ132[kid]; }
  const mala = F === m && document.querySelector('#mz132 .ma131 button');
  if (mala) { F = null; mala.onclick = () => mezcla132(kid, ARCH131, true); mala.closest('.ma131').insertAdjacentHTML('beforeend', `<div class="g59w"><label class="btn">Sacar otra<input type="file" accept="image/*" capture="environment" hidden onchange="mezcla132('${kid}',this.files[0])"></label></div>`); return; }
  const viva = F === m; if (viva) F = null;
  if (m.revIA || m.fotos.length) {
    const z = k.mz ||= {}; if (vieja) { if (m.revIA) { m.revIA.fotoId = vieja; delete m.revIA.floja; } } else if (m.fotos.length) { z.fotos = m.fotos.map(f => ({ ...f, tipo: 'Caja mezclada' })); delete z.rev; }
    if (m.revIA) z.rev = m.revIA; guarda132(k);
  }
  if (viva) hojaFruta132(kid); else if (!F) render();
}
async function otra132(kid) { const k = cargas().find(x => x.id === kid), f = ((k.mz || {}).fotos || [])[0], d = f && await fotoLeer(f.id); if (!d) return toast('La foto no está en este teléfono. Saca otra.'); mezcla132(kid, await (await fetch(d)).blob(), true, f.id); }
function dijo132(kid) {
  const k = cargas().find(x => x.id === kid), t = $('#pb132').value.trim().replace('%', ''), b = num(t); if (!k) return;
  if (!t || !(b > 0 && b <= 100)) { try { sonar('error'); } catch { } return toast('Escribe un número entre 1 y 100'); }
  const v = ventaK132(k), antes = (k.mz || {}).buena, z = k.mz ||= {}; z.buena = b; z.de = document.querySelector('#de132 .on')?.dataset.v || 'dicho';
  if (v && (!num(v.analisis) || num(v.analisis) === antes)) { v.analisis = b; v._mod = new Date().toISOString(); }
  guarda132(k); try { sonar('ok'); } catch { } toast('Resultado guardado'); hojaFruta132(kid);
}

// A la vista: en Inicio con la carga abierta, y hasta 3 días después si falta lo que dijo la planta
function carga132() {
  const L = cargas().filter(k => comprasDe(k).length).sort((a, b) => a.fecha < b.fecha ? 1 : -1), ab = L.find(k => k.estado === 'abierta'); if (ab) return ab;
  const u = L[0]; return u && (new Date(HOY() + 'T12:00') - new Date(u.fecha + 'T12:00')) / 864e5 <= 3 && !planta132(u) ? u : null;
}
const _ren132 = render; render = function () {
  const r = _ren132.apply(this, arguments); try { if (vista !== 'inicio' || esSec() || document.querySelector('#app .fm132')) return r;
    const k = carga132(), m = document.querySelector('#app main'); if (!k || !m) return r; const a = m.querySelector('.s129') || m.querySelector('.ti112');
    a ? a.insertAdjacentHTML('afterend', tarjeta132(k, true)) : m.insertAdjacentHTML('beforeend', tarjeta132(k, true)); } catch (e) { console.error('v132', e); } return r;
};
const _cc132 = cerrarCarga; cerrarCarga = function (kid) {
  const r = _cc132.apply(this, arguments), k = cargas().find(x => x.id === kid), t = document.querySelector('#sheetIn table.res'), c = t && (t.closest('.card') || t);
  if (k && c && !esSec() && comprasDe(k).length && !document.querySelector('#sheetIn .fm132')) c.insertAdjacentHTML('afterend', tarjeta132(k, true)); return r;
};
// En Análisis de calidad: cada carga con lo que estimó la app y lo que dijo la planta
const _ha132 = hojaAnalisis; hojaAnalisis = function () {
  const r = _ha132.apply(this, arguments), L = cargas().map(k => ({ k, t: total132(k), p: planta132(k), m: k.mz && okRev132(k.mz.rev) ? n56(k.mz.rev.buena_pct) : null })).filter(x => x.p || x.m != null || x.t.b != null).sort((a, b) => a.k.fecha < b.k.fecha ? 1 : -1).slice(0, 8);
  if (!L.length) return r; const c = v => v == null ? '<b class="na">Sin dato</b>' : `<b>${Math.round(v)}%</b>`;
  const h = `<div class="card fm132 tb132"><h2>La IA y la planta</h2><div><small>Carga</small><small>Total</small><small>Mezcla</small><small>Planta</small></div>${L.map(x => `<button type="button" onclick="hojaFruta132('${x.k.id}')"><span>${fec(x.k.fecha).slice(0, 5)}</span>${c(x.t.b)}${c(x.m)}${c(x.p && x.p.b)}</button>`).join('')}</div>`;
  const E = document.querySelectorAll('#sheetIn .c57'), a = E[E.length - 1] || document.querySelector('#sheetIn .row55'); if (a) a.insertAdjacentHTML('afterend', h); return r;
};
document.head.insertAdjacentHTML('beforeend', `<style>
.fm132{padding:18px 16px;margin:0 0 12px}main .fm132 h2,#sheetIn .fm132 h2{font-size:19px;line-height:1.2;margin:0 0 10px;padding:0;font-weight:700}.fm132 p{margin:8px 0 0;font-size:16px;line-height:1.4;color:var(--tx)}.fm132 .btn{margin-top:12px}.fm132 .btn:not(.p){background:color-mix(in srgb,var(--tx) 10%,transparent)}.fm132 input:not([type=file]){background:color-mix(in srgb,var(--tx) 8%,transparent);border-radius:14px;padding:0 14px;min-height:52px;font-size:22px}.fm132 .g59w .btn{margin-top:0}.fm132 .g59w{margin-top:12px}
.nu132{display:flex;gap:28px;align-items:flex-end}.nu132 small{display:block;font-size:15px;color:var(--tx2)}.nu132 b{display:block;font-size:42px;line-height:1.1;letter-spacing:-.03em;font-variant-numeric:tabular-nums}.nu132 b.fa132{font-size:26px;letter-spacing:-.01em}
.br132{display:block;position:relative;height:12px;margin:10px 0 28px;font-style:normal;border-radius:6px;background:color-mix(in srgb,var(--tx) 12%,transparent)}.br132 u{position:absolute;top:0;bottom:0;border-radius:6px;background:#1f8a4c}.br132 s{position:absolute;top:-4px;bottom:-4px;width:3px;margin-left:-1px;border-radius:2px;background:var(--tx)}.br132 small{position:absolute;top:17px;transform:translateX(-50%);white-space:nowrap;font-size:13px;color:var(--tx2)}
.ff132{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px}.ff132 span{font-size:16px;width:100%}.ff132 button{min-height:44px;padding:0 16px;border:0;border-radius:22px;background:var(--card2,#eee);color:var(--tx);font:inherit;font-size:16px;font-weight:600;cursor:pointer}
.tb132>div,.tb132>button{display:grid;grid-template-columns:1.1fr 1fr 1fr 1fr;gap:6px;align-items:center;width:100%;text-align:right}.tb132 small{font-size:14px;color:var(--tx2)}.tb132>div small:first-child,.tb132>button span{text-align:left}.tb132>button{min-height:48px;padding:0;border:0;border-top:1px solid var(--line);background:none;color:var(--tx);font:inherit;font-size:17px;cursor:pointer}.tb132 .na{font-size:13px;font-weight:500;color:var(--tx2)}
</style>`);
render();
