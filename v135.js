'use strict';
// v135: tu peso contra el de la planta. La planta paga los kilos que pesa ella: aquí se ve la diferencia de cada carga y cómo encontrar la causa.
// En sus hojas el peso con cajas sale siempre en kilos cerrados si se suman 230 g por caja azul y 320 g por verde: con eso se compara bruto con bruto.
const VERDE135 = .32, azul135 = () => num(S.cfg.taraPlanta) || .23;
const t135 = o => suma(Object.entries(o || {}), ([k, n]) => num(n) * (/verde/i.test(k) ? VERDE135 : azul135()));
const coma135 = n => num(n).toLocaleString('es-CL', { maximumFractionDigits: 1 }), mas135 = n => (n < -.04 ? '−' : n > .04 ? '+' : '') + coma135(Math.abs(n));
const mucho135 = (dif, base) => Math.abs(dif) > 1 && Math.abs(dif) > base * .02;
// La hoja de pesaje del 16-12, guía 108, estaba guardada en fotos pero nadie anotó sus kilos: 9,08 + 25,47
if (!S.cfg.guia108) { const v = S.ventas.find(v => v.fecha === '2026-12-16' && num(v.kgFact) === 39.4 && !num(v.kgRec)); if (v) { v.kgRec = 34.55; if (!v.guia) v.guia = '108'; v._mod = new Date().toISOString(); S.cfg.guia108 = true; guardar(); } }
const sinPeso135 = () => S.ventas.filter(v => enTemporada(v) && !num(v.kgRec) && (v.fotos || []).some(f => f.tipo === 'Guía'));
function pesos135() {
  return S.ventas.filter(v => enTemporada(v) && num(v.kgRec) > 0).map(v => {
    const L = Object.entries(v.lotes || {}).map(([i, k]) => ({ c: S.compras.find(c => c.id === i), k: num(k) })); if (!L.length || L.some(x => !x.c || x.k < kgNeto(x.c) * .97)) return null;   // solo cargas entregadas completas
    const ks = cargasDeVenta(v), mio = suma(L, x => num(x.c.bruto)), pl = num(v.kgRec) + t135(cxtDe(v, 'cajas')), casa = ks.length === 1 ? num(ks[0].casa135) : 0;
    return mio ? { v, mio, pl, dif: pl - mio, casa, plata: Math.round((pl - mio) * num(v.precio)), debio: mio - t135(cxtDe(v, 'cajas')) } : null;
  }).filter(Boolean).sort((a, b) => b.v.fecha.localeCompare(a.v.fecha));
}
// Lo que sabe el equipo
function peso135T() {
  const L = pesos135(), p = S.cfg.pesa135; if (!L.length) return '';
  return `PESO, CUENTA EXACTA, kilos con cajas (fecha; pesó él; pesó la planta; diferencia): ${L.slice(0, 12).map(x => `${dm98(x.v.fecha)}; ${coma135(x.mio)}; ${coma135(x.pl)}; ${mas135(x.dif)}${x.casa ? `; la carga completa en su casa pesó ${coma135(x.casa)}` : ''}`).join(' | ')}. SUMA: ${mas135(suma(L, x => x.dif))} kilos en ${L.length} cargas. Por prudencia la ganancia se cuenta con los kilos de la planta cuando son menos. Causa todavía sin probar. Revisado el 24-12: las cuentas de la app están bien, lo anotado calza con las fotos de su pesa y las cajas calzan con las hojas de la planta. Las cargas de 4 y 6 cajas calzaron y las de 18 o más no. La planta pesa el pallet vacío y después lo descuenta, dicho por él; falta ver esos dos números. Su pesa ya la probó con unos 40 kilos encima y subió justo. No está confirmado con qué kilos hacen la factura: su guía de despacho lleva los kilos de él y la hoja de pesaje los de la planta. No des por hecho ninguno. Él descuenta 350 g por caja al productor y la planta 230 en la azul, así que la planta debería contarle MÁS kilos de fruta que los que él compra, no menos. El redondeo a kilos cerrados y el agua que pierde la fruta explican cerca de 1 kilo, no 4. ${p ? `Probó su pesa el ${dm98(p.f)}: con ${coma135(p.real)} kilos marcó ${coma135(p.marca)}. ${p.carga === 'bien' ? 'Con unos 20 kilos encima también subió justo.' : p.carga === 'mal' ? 'Con carga encima NO subió justo: su pesa falla con peso.' : p.real < 10 ? 'Es poco peso: falta probarla con carga.' : ''}` : 'Todavía no prueba su pesa con un peso conocido.'}`;
}
// ---------- Pesar la carga completa antes de salir ----------
const suma135 = k => suma(comprasDe(k), c => num(c.bruto));
function dice135(k) {
  const t = suma135(k), c = num(k.casa135); if (!c) return ''; const d = c - t;
  return mucho135(d, t) ? `<p class="av135 mal">Pesa ${coma135(Math.abs(d))} kg ${d < 0 ? 'menos' : 'más'} que la suma. Antes de salir, cuenta las cajas y revisa cada pesada: puede faltar una o estar anotada dos veces.</p>` : `<p class="av135 bien">Calza con la suma. Si la planta te marca menos, el problema no son tus pesadas por partes.</p>`;
}
const casa135H = k => `<div class="card ca135"><h2>Pesa todo junto antes de salir</h2><p>Lo que recibiste suma <b>${coma135(suma135(k))} kg</b> con ${suma(comprasDe(k), c => num(c.bandejas))} cajas.</p><div class="in135"><input inputmode="decimal" enterkeyhint="done" placeholder="Kilos con cajas" aria-label="Peso de la carga completa, con cajas" value="${num(k.casa135) ? coma135(k.casa135) : ''}" onkeydown="if(event.key==='Enter')this.blur()"><button type="button" class="btn p" onclick="ponCasa135('${k.id}',this)">Guardar</button></div>${dice135(k)}</div>`;
function ponCasa135(i, b) {
  const k = cargas().find(x => x.id === i), c = b.closest('.ca135'), n = num(c.querySelector('input').value.replace(',', '.')); if (!k) return;
  if (!(n > 0 && n < 5000)) { try { sonar('error'); } catch { } return toast('Escribe los kilos que marca la pesa'); }
  k.casa135 = n; if (F && F._carga && F.id === k.id) F.casa135 = n; guarda132(k); try { sonar('ok'); } catch { } toast('Peso guardado'); c.outerHTML = casa135H(k);
}
// ---------- Probar la pesa ----------
function pesaTxt135() {
  const p = S.cfg.pesa135; if (!p) return ''; const e = p.marca - p.real, pc = Math.abs(e / p.real * 100);
  // Con 1 o 2 kilos casi cualquier pesa marca bien: falta ver si sube lo mismo cuando ya tiene carga encima
  if (pc <= 1 && p.real < 10 && !p.carga) return `<p class="av135 bien">Con ${coma135(p.real)} kg marca bien.</p><p>Falta probarla con peso. Deja unos 20 kg de fruta en la pesa, mira cuánto marca y pon encima lo mismo que usaste.</p><p><b>¿Subió ${coma135(p.real)} kg justos?</b></p><div class="dos135"><button type="button" class="btn" onclick="cargaPesa135(true,this)">Sí</button><button type="button" class="btn" onclick="cargaPesa135(false,this)">No</button></div>`;
  if (p.carga === 'mal') return '<p class="av135 mal">Con carga tu pesa no marca bien. Arréglala o cámbiala antes de comprar con ella.</p>';
  return pc <= 1 ? `<p class="av135 bien">Tu pesa está buena. Con ${coma135(p.real)} kg marcó ${coma135(p.marca)}${p.carga ? ', y con carga encima también subió justo' : ''}.</p>` : `<p class="av135 mal">Tu pesa marca ${coma135(pc)}% de ${e > 0 ? 'más' : 'menos'}. Arréglala o cámbiala antes de comprar con ella.</p>`;
}
function cargaPesa135(ok, b) { S.cfg.pesa135.carga = ok ? 'bien' : 'mal'; guardar(); try { sonar('ok'); } catch { } b.closest('.rs135').innerHTML = pesaTxt135(); }
const prueba135 = () => `<div class="pz135"><p>Usa algo que sepas cuánto pesa, como mancuernas, discos o un saco sellado.</p><div class="dos135"><label>Pesa de verdad<input class="re" inputmode="decimal" placeholder="20"></label><label>Marca tu pesa<input class="ma" inputmode="decimal" placeholder="20"></label></div><button type="button" class="btn" onclick="ponPesa135(this)">Comprobar</button><div class="rs135" aria-live="polite">${pesaTxt135()}</div></div>`;
function ponPesa135(b) {
  const c = b.closest('.pz135'), v = q => num(c.querySelector(q).value.replace(',', '.')), re = v('.re'), ma = v('.ma');
  if (!(re > 0 && ma > 0)) { try { sonar('error'); } catch { } return toast('Escribe los dos pesos'); }
  if (Math.abs(ma / re - 1) > .5) return toast('Revisa los números, están muy lejos');
  S.cfg.pesa135 = { f: HOY(), real: re, marca: ma }; guardar(); try { sonar('ok'); } catch { } c.querySelector('.rs135').innerHTML = pesaTxt135();
}
const DILE135 = 'Hola, estoy ordenando mis pesos y no me están calzando. En mis últimas entregas, ¿cuánto pesó el pallet vacío y cuánto el total? Y para pagarme, ¿qué kilos usan en la factura, los de mi guía o los de su pesaje?';
async function copia135() { try { await navigator.clipboard.writeText(DILE135); toast('Copiado'); } catch { toast('No se pudo copiar, mantén apretado el texto'); } }
// ---------- La hoja ----------
function hojaPeso135() {
  if (esSec()) return; const L = pesos135(), T = suma(L, x => x.dif), mx = Math.max(...L.map(x => Math.abs(x.dif)), 1);
  hoja(`<h3>Tu peso y el de la planta</h3>
   ${L.length ? `<div class="gr133 ${T < 0 ? 'mal' : 'bien'}">${mas135(T)} kg</div><p class="sub">Entre ${L.length} cargas, contando la fruta con sus cajas.</p>
   <div class="card tb135"><div class="cb"><small>Carga</small><small>Tú</small><small>Planta</small><small>Diferencia</small></div>${L.map(x => `<div class="fl"><span>${fec(x.v.fecha).slice(0, 5)}</span><span>${coma135(x.mio)}</span><span>${coma135(x.pl)}</span><b class="${mucho135(x.dif, x.mio) ? (x.dif < 0 ? 'mal' : 'ojo') : ''}">${mas135(x.dif)}</b><i><u class="${x.dif < 0 ? 'n' : 'p'}" style="width:${Math.abs(x.dif) / mx * 50}%"></u></i>${mucho135(x.dif, x.mio) && x.dif < 0 ? `<small class="cs">Debieron contarte ${coma135(x.debio)} kg de fruta y te contaron ${coma135(x.v.kgRec)}. Son ${clp(-x.plata)}.</small>` : ''}${x.casa ? `<small class="cs">Todo junto en tu casa: ${coma135(x.casa)}. ${mucho135(x.casa - x.mio, x.mio) ? 'El error estaba en tus pesadas por partes.' : mucho135(x.pl - x.casa, x.casa) ? 'Tus pesadas calzaban. Pide el detalle a la planta.' : 'Calza todo.'}</small>` : ''}</div>`).join('')}</div>` : '<p class="sub">Aparece cuando la planta te diga cuánto pesó una carga.</p>'}
   ${sinPeso135().map(v => `<button type="button" class="btn" onclick="cerrar();editVenta('${v.id}')">Anotar lo que pesó la planta el ${fec(v.fecha).slice(0, 5)}</button>`).join('')}
   <h2>Cómo saber qué pasa</h2>
   <details class="pa135" ${S.cfg.pesa135 ? '' : 'open'}><summary><b>1</b><span>Prueba tu pesa</span></summary>${prueba135()}</details>
   <details class="pa135"><summary><b>2</b><span>Cuenta y separa las cajas</span></summary><p>En cada pesada anota cuántas cajas pusiste. Una caja olvidada o anotada dos veces son más de 2 kg. Si va fruta de tu tata en el mismo viaje, marca las tuyas.</p></details>
   <details class="pa135"><summary><b>3</b><span>Pesa la carga completa</span></summary><p>Antes de salir, pesa todo junto. Si no cabe, en dos partes. Lo anotas en Inicio, en la carga del día, y la app te dice si calza.</p></details>
   <details class="pa135"><summary><b>4</b><span>Mira las dos pesadas</span></summary><p>La planta pesa el pallet vacío y después lo descuenta. Sácale foto a los dos números.</p><p>El total menos el pallet tiene que dar tus kilos con cajas. Si no da, pide que lo pesen de nuevo ahí mismo.</p><p class="dl135">${DILE135}</p><button type="button" class="btn" onclick="copia135()">Copiar mensaje</button></details>
   <button type="button" class="btn p" onclick="cerrar();hojaEquipo('¿Por qué la planta me pesa menos y qué hago en la próxima carga?')">Preguntarle al equipo</button><button type="button" class="btn" onclick="cerrar()">Cerrar</button>`);
}
// ---------- A la vista ----------
armarInicio = (_ai => function () {
  const r = _ai.apply(this, arguments); if (esSec()) return r; const m = document.querySelector('#app main'); if (!m || m.querySelector('.pe135')) return r; const L = pesos135(); if (!L.length) return r;
  const u = L[0], n = L.filter(x => x.dif < -.04).length, h = `<section class="cj93 pe135" onclick="hojaPeso135()"><span class="cj93-h"><b>Tu peso y el de la planta</b></span><div class="gr133 ${u.dif < 0 ? 'mal' : 'bien'}">${mas135(u.dif)} kg</div><p>En la última carga pesaste ${coma135(u.mio)} y la planta ${coma135(u.pl)}, con cajas. ${n > 1 ? `Te pesó menos en ${n} de ${L.length}.` : ''}${mucho135(u.dif, u.mio) && u.dif < 0 ? ` Son ${clp(-u.plata)}.` : ''}</p><button type="button" class="btn">Buscar la causa</button></section>`, a = m.querySelector('.ga133');
  a ? a.insertAdjacentHTML('afterend', h) : m.insertAdjacentHTML('beforeend', h); return r;
})(armarInicio);
render = (_r => function () {
  const r = _r.apply(this, arguments); try {
    if (vista !== 'inicio' || esSec() || document.querySelector('#app .ca135')) return r; const k = cargas().find(x => x.estado === 'abierta' && comprasDe(x).length), a = document.querySelector('#app .fm132');
    if (k && a) a.insertAdjacentHTML('beforebegin', casa135H(k)); } catch (e) { console.error('v135', e); } return r;
})(render);
cerrarCarga = (_c => function (kid) {
  const r = _c.apply(this, arguments), k = cargas().find(x => x.id === kid), a = document.querySelector('#sheetIn .fm132'); if (k && a && !esSec() && comprasDe(k).length && !document.querySelector('#sheetIn .ca135')) a.insertAdjacentHTML('beforebegin', casa135H(k)); return r;
})(cerrarCarga);
// En Recibir: si la pesa no se ha probado esta semana, se puede probar ahí mismo
armar108 = (_a => function () {
  const r = _a.apply(this, arguments), rom = document.querySelector('#rec108 .rom108'), p = S.cfg.pesa135; if (!rom || esSec() || !F._nuevo || document.querySelector('#rec108 .pz135')) return r;
  if (!p || p.f < masDias(HOY(), -7) || Math.abs(p.marca / p.real - 1) > .01 || p.carga === 'mal' || (p.real < 10 && !p.carga)) rom.insertAdjacentHTML('afterend', `<details class="pa135 re135"><summary><span>${p && p.f >= masDias(HOY(), -7) ? (p.real < 10 && !p.carga && Math.abs(p.marca / p.real - 1) <= .01 ? 'Falta probar tu pesa con carga' : 'Tu pesa está marcando mal') : 'Prueba tu pesa antes de empezar'}</span></summary>${prueba135()}</details>`); return r;
})(armar108);
// El peso de la caja: la verde la descuentan distinto, y esa ganancia se compara con lo que falta en la pesa de la planta
peso100 = function (L) {
  const r = { n: 0, kg: 0, p: 0 }; L.forEach(c => { const n = num(c.bandejas), k = n * num(c.tara ?? S.cfg.taraBandeja) - t135(cxtDe(c)); r.n += n; r.kg += k; r.p += k * num(c.precio) * (1 - num(c.desc) / 100); }); r.p = Math.round(r.p); return r;
};
hojaPeso100 = (_h => function () {
  const r = _h.apply(this, arguments), P = pesos135(), d = suma(P, x => x.dif), c = document.querySelector('#sheetIn .c84'); if (c && P.length) c.insertAdjacentHTML('afterend', `<p class="sub">La planta descuenta 230 g por caja azul y 320 g por verde.${d < -.5 ? ` Ojo: en ${P.length} cargas te pesó ${coma135(-d)} kg menos que tú, y eso se come parte de esta ganancia.` : ''}</p>`); return r;
})(hojaPeso100);
document.head.insertAdjacentHTML('beforeend', `<style>
.pe135{cursor:pointer}.pe135 p{margin:4px 0 12px;font-size:16px;line-height:1.4;color:var(--tx2)}#sheetIn .gr133{margin:4px 0}.gr133.mal{color:var(--bad)}.gr133.bien{color:var(--ok)}
.tb135{padding:12px 16px}.tb135 .cb,.tb135 .fl{display:grid;grid-template-columns:1fr 1fr 1fr 1.1fr;gap:6px;text-align:right;align-items:baseline;font-variant-numeric:tabular-nums}.tb135 .cb small{font-size:14px;color:var(--tx2)}.tb135 .cb small:first-child,.tb135 .fl span:first-child{text-align:left}.tb135 .fl{padding:11px 0;border-top:1px solid var(--line);font-size:17px}.tb135 .fl b.mal{color:var(--bad)}.tb135 .fl b.ojo{color:var(--warn)}.tb135 i{grid-column:1/-1;display:block;position:relative;height:6px;border-radius:3px;background:color-mix(in srgb,var(--tx) 9%,transparent)}.tb135 i:after{content:"";position:absolute;left:50%;top:-2px;bottom:-2px;width:2px;margin-left:-1px;background:var(--tx2)}.tb135 u{position:absolute;top:0;bottom:0;border-radius:3px}.tb135 u.n{right:50%;background:var(--bad)}.tb135 u.p{left:50%;background:var(--ok)}.tb135 .cs{grid-column:1/-1;text-align:left;font-size:15px;line-height:1.35;color:var(--tx2)}
.pa135{background:var(--card);border-radius:18px;margin:0 0 8px;padding:0 16px}.pa135 summary{list-style:none;cursor:pointer;min-height:54px;display:flex;align-items:center;gap:12px;font-size:17px;font-weight:600}.pa135 summary::-webkit-details-marker{display:none}.pa135 summary b{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--tx) 10%,transparent);font-size:15px}.pa135 summary:after{content:"";margin-left:auto;width:8px;height:8px;border:solid var(--tx2);border-width:0 2px 2px 0;transform:rotate(45deg)}.pa135[open] summary:after{transform:rotate(225deg)}.pa135 p{margin:0 0 12px;font-size:16px;line-height:1.45}.pa135 .btn{margin:0 0 14px}.dl135{background:color-mix(in srgb,var(--tx) 7%,transparent);border-radius:14px;padding:12px 14px}
.dos135{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}.dos135 label{font-size:15px;margin:0}#sheetIn .dos135 input,.in135 input{width:100%;box-sizing:border-box;margin:4px 0 0;min-height:52px;font-size:20px;border-radius:14px;padding:0 14px;background:color-mix(in srgb,var(--tx) 8%,transparent)}
.av135{margin:12px 0 0!important;font-size:16px;line-height:1.4;font-weight:600}.av135.bien{color:var(--ok)}.av135.mal{color:var(--bad)}.rs135 .av135{margin:0 0 14px!important}
.ca135{padding:18px 16px;margin:0 0 12px}main .ca135 h2,#sheetIn .ca135 h2{font-size:19px;line-height:1.2;margin:0 0 8px;padding:0;font-weight:700}.ca135 p{margin:0 0 10px;font-size:16px;line-height:1.4}.in135{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center}.in135 input{margin:0}.in135 .btn{margin:0;width:auto;padding:0 20px;min-height:52px}
.re135{margin:10px 14px;color:var(--tx)}.pa135 .btn{background:color-mix(in srgb,var(--tx) 10%,transparent)}
</style>`);
render();
