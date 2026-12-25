'use strict';
// v143: "Cuánto le ofrezco": con cuánto partir, en cuánto cerrar y el máximo, para un productor nuevo.
// Regla vista con el equipo (24-12): se parte de lo que de verdad deja el kilo en la planta que ya está probada, no del precio que dicen pagar.
// Partir $130 abajo, cerrar $80 abajo y nunca pasar de $30 abajo. Con 50 kilos o más por semana, $110, $60 y $20. El petróleo extra se descuenta completo.
const OF143 = { cj: 5, km: 0, otro: 0, paso: 0 }, red143 = n => Math.floor(n / 10) * 10;
function base143() {
  const L = plantas136().filter(p => p.precio > 0); if (!L.length) return null; const prob = L.filter(p => p.n >= 3), seg = (prob.length ? prob : L).reduce((a, b) => b.real < a.real ? b : a), alt = L.find(p => p !== seg);
  const C = S.compras.filter(c => enTemporada(c) && num(c.bandejas) && kgNeto(c) > 0), n = suma(C, c => num(c.bandejas)), kc = n ? suma(C, kgNeto) / n : 2.1;
  // Lo que deja a favor el descuento de cajas: lo que descuenta él menos lo que descuenta la planta, por kilo comprado
  const mio = suma(C, c => num(c.bandejas) * num(c.tara ?? S.cfg.taraBandeja)), ella = suma(C, c => Object.values(c.cxt || {}).some(num) ? t135(c.cxt) : num(c.bandejas) * (/verde/i.test(c.tipoCaja) ? VERDE135 : azul135())), kg = suma(C, kgNeto);
  const caja = kg ? (mio - ella) / kg * seg.precio : 0; return { seg, alt, kc, caja, peso: seg.precio + caja - seg.real };
}
function oferta143(o) {
  const b = base143(); if (!b) return null; const kg = Math.max(1, o.cj) * b.kc, sem = kg * 2, pet = o.km > 0 ? combDe(o.km).$ : 0, pk = pet / kg, real = b.seg.real - pk, [x, y, z] = sem >= 50 ? [110, 60, 20] : [130, 80, 30];
  const pagas = S.productores.filter(p => S.compras.some(c => c.prodId === p.id)).map(hoy133).filter(Boolean), tope = pagas.length ? Math.max(...pagas) : 1e9, menor = pagas.length ? Math.min(...pagas) : 0;
  const max = Math.min(red143(real - z), tope); let cie = Math.min(red143(real - y), max), ini = Math.min(red143(real - x), cie), lejos = false;
  if (o.otro > max) { lejos = true; ini = cie; cie = max; } else if (o.otro >= ini) { ini = o.otro; cie = Math.min(max, Math.max(cie, red143(o.otro + 20))); }
  else if (o.otro) { ini = Math.min(ini, Math.max(red143(o.otro + 30), red143(menor * .92))); cie = Math.min(cie, ini + 50); }   // hoy le pagan poco: con mejorarle algo ya gana, sin alejarse más de 8% de lo que reciben los vecinos
  const cjs = pet ? Math.ceil(pet / 40 / b.kc) : 0, noVa = pk > 100;   // más de $100 por kilo solo en petróleo no se arregla negociando
  const P = [...new Set([ini, red143((ini + cie) / 2), cie, ...(max - cie > 60 ? [red143((cie + max) / 2)] : []), max])].sort((a, c) => a - c);
  return { ...b, kg, sem, pet, pk, real, ini, cie, max, lejos, cjs, noVa, menor, P, deja: (x, p) => (p.real - pk - x) * kg };
}
const tara143 = () => `${Math.round(num(S.cfg.taraBandeja) * 1000)} gramos`;
function frase143(r, i) {
  const x = r.P[i], u = r.P.length - 1; if (i === 0) return { t: `Le pago ${clp(x)} el kilo, y todos los lunes le traigo la plata. Las cajas las pongo yo y descuento ${tara143()} por cada una.`, h: 'Dilo y quédate callado. Espera a que hable la otra persona.' };
  if (x === r.max && i === u && x !== r.cie) return { t: `Lo último que puedo pagar es ${clp(x)}. Si no le acomoda, quedamos en buena y me llama cuando quiera.`, h: 'Es tu máximo de verdad. Si pide más, despídete bien.' };
  if (x >= r.cie) return { t: `Le llego a ${clp(x)} si me guarda toda su fruta y me aparta la blanda. ¿Cerramos?`, h: 'Aquí conviene cerrar. No subas si no te piden más.' };
  return { t: `¿Cuánto esperaba usted? Le puedo llegar a ${clp(x)} si me entrega toda su fruta a mí.`, h: 'Pregunta primero, sube después. Siempre pide algo a cambio.' };
}
const signo143 = n => (n < 0 ? '−' : '') + clp(Math.abs(Math.round(n)));
function hojaOferta() {
  if (esSec()) return; const r = oferta143(OF143); if (!r) return toast('Falta anotar una venta para saber cuánto deja el kilo'); OF143.paso = Math.min(OF143.paso, r.P.length - 1);
  const i = OF143.paso, f = frase143(r, i), y = $('#sheetIn .of143') ? $('#sheetIn').scrollTop : 0, pct = x => r.max === r.ini ? 50 : (x - r.ini) / (r.max - r.ini) * 100;
  const l = (t, v, s) => `<div class="ln98"><span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span><b class="${v < 0 ? 'mal' : ''}">${v > 0 && t !== 'La planta paga' && t !== 'Lo que te deja el kilo' ? '+' : ''}${signo143(v)}</b></div>`;
  const deja = p => { const d = r.deja(r.cie, p); return `<div><small>En ${esc(p.nom)}</small><b class="${d < 0 ? 'mal' : ''}">${signo143(Math.round(d / 10) * 10)}</b></div>`; };
  hoja(`<div class="of143"><h3>Cuánto le ofrezco</h3><p class="sub">Míralo antes de llegar, no delante de la persona.</p>
   <div class="en143"><div><span>Cajas por vuelta</span><div class="st143"><button type="button" aria-label="Menos cajas" onclick="pon143('cj',${Math.max(1, OF143.cj - 1)})">−</button><b>${OF143.cj}</b><button type="button" aria-label="Más cajas" onclick="pon143('cj',${OF143.cj + 1})">+</button></div></div>
    <label><span>Km de más, ida y vuelta</span><input inputmode="decimal" value="${OF143.km || ''}" placeholder="0" onchange="pon143('km',this.value)"></label>
    <label><span>Si sabes, cuánto le pagan hoy</span><input inputmode="numeric" value="${OF143.otro || ''}" placeholder="No sé" onchange="pon143('otro',this.value)"></label></div>
   ${r.noVa ? `<div class="n116 no"><b>No vayas solo por esto</b><span>El petróleo se come ${clp(Math.round(r.pk))} por kilo. Conviene desde unas ${r.cjs} cajas, o si le queda de camino a otra vuelta.</span></div>` : `
   <div class="tr143"><div><small>Parte en</small><b>${clp(r.ini)}</b></div><div class="c"><small>Cierra en</small><b>${clp(r.cie)}</b></div><div><small>Máximo</small><b>${clp(r.max)}</b></div></div><i class="re143"><u style="width:${pct(r.cie)}%"></u><s style="left:${pct(r.P[i])}%"></s></i>
   ${r.lejos ? `<p class="av143">Le pagan más que tu máximo. Ofrece lo tuyo con el pago todos los lunes, pero no lo persigas.</p>` : ''}
   <h4>Paso ${i + 1} de ${r.P.length}: ofrece ${clp(r.P[i])}</h4>${`<blockquote class="d116">${f.t}</blockquote>`}<p class="sub">${f.h}</p>
   <div class="bo143"><button type="button" class="si" onclick="acepto143(${r.P[i]})">Aceptó</button>${i < r.P.length - 1 ? `<button type="button" onclick="pon143('paso',${i + 1})">Pide más</button>` : `<button type="button" onclick="cerrar()">No se dio</button>`}${i ? `<button type="button" onclick="pon143('paso',0)">Volver al principio</button>` : ''}</div>
   <h4>Lo que te quedaría por vuelta, cerrando en ${clp(r.cie)}</h4><div class="de143">${deja(r.seg)}${r.alt ? deja(r.alt) : ''}</div>${r.alt && r.alt.n < 3 ? `<p class="sub">En ${esc(r.alt.nom)} llevas ${r.alt.n} ${r.alt.n === 1 ? 'carga' : 'cargas'}. Por eso el máximo se calcula con ${esc(r.seg.nom)}, que ya está probada.</p>` : ''}`}
   <h4>De dónde sale</h4>${l('La planta paga', r.seg.precio, esc(r.seg.nom))}${Math.abs(r.caja) >= 1 ? l('Descuento de cajas', r.caja, 'Tú descuentas más que la planta') : ''}${Math.abs(r.peso) >= 1 ? l('Kilos que no te cuenta', -r.peso, 'Lo que pesa menos la planta') : ''}${r.pet ? l('Petróleo de más', -r.pk, `${clp(r.pet)} por vuelta, lo ponga quien lo ponga`) : ''}${l('Lo que te deja el kilo', r.real, 'Pagar más que esto es perder')}
   ${r.menor ? `<p class="sub">A los que ya te venden les pagas desde ${clp(r.menor)}. Los vecinos conversan, así que no te alejes mucho de eso.</p>` : ''}
   <button type="button" class="btn" onclick="equipo143()">Que lo discuta el equipo</button><button type="button" class="btn" onclick="cerrar()">Cerrar</button></div>`);
  if (y) $('#sheetIn').scrollTop = y;
}
function pon143(k, v) { const n = Math.max(0, num(String(v).replace(k === 'otro' ? /\D/g : /[^\d.,]/g, ''))); if (k === 'otro' && n && (n < 1000 || n > 9999)) return toast('Escribe el precio, por ejemplo 2400'); if (k === 'km' && n > 300) return toast('Revisa los km'); if (k !== 'paso') OF143.paso = 0; OF143[k] = n; hojaOferta(); }
function abre143() { Object.assign(OF143, { cj: 5, km: 0, otro: 0, paso: 0 }); hojaOferta(); }
function acepto143(x) { cerrar(); setTimeout(() => { editProd(); if (!F) return; F.precio = x; F.tratos = [{ fecha: HOY(), antes: '', pidio: '', quedo: x }]; const e = $('#f_precio'); if (e) e.value = x; try { sonar('ok'); } catch { } toast(`Quedaron en ${clp(x)}. Anota sus datos`); }, 80); }
function equipo143() {
  const r = oferta143(OF143); cerrar();
  hojaEquipo(`Me ofrecen fruta de un productor nuevo: ${OF143.cj} cajas por vuelta${OF143.km ? `, ${OF143.km} km de más que gastan ${clp(r.pet)} de petróleo por vuelta` : ''}${OF143.otro ? `. Hoy le pagan ${clp(OF143.otro)}` : ''}. El kilo me deja ${clp(Math.round(r.real))}, con todo descontado. La app dice partir en ${clp(r.ini)}, cerrar en ${clp(r.cie)} y no pasar de ${clp(r.max)}. ¿Están de acuerdo? ¿Qué le pido a cambio?`);
}
armarInicio = (_a => function () {
  const r = _a.apply(this, arguments); if (esSec()) return r; const p = document.querySelector('#app main .pr116'); if (p && !p.querySelector('.b143') && base143()) p.insertAdjacentHTML('beforeend', '<button type="button" class="btn b143" onclick="abre143()">Me ofrecen fruta, cuánto le ofrezco</button>'); return r;
})(armarInicio);
hojaPrecios116 = (_h => function () { const r = _h.apply(this, arguments), b = [...document.querySelectorAll('#sheetIn button')].find(x => x.textContent === 'Me pidieron más precio'); if (b && base143()) b.insertAdjacentHTML('afterend', '<button class="btn" onclick="abre143()">Me ofrecen fruta, cuánto le ofrezco</button>'); return r; })(hojaPrecios116);
// Leonidas y el equipo usan los mismos límites
todo107 = (_t => function () {
  const t = _t.apply(this, arguments); if (esSec() || typeof t !== 'string') return t; try { const r = oferta143({ cj: 5, km: 0, otro: 0 }); return r ? `OFERTA A UN PRODUCTOR NUEVO, regla ya decidida con el equipo, para unas 5 cajas por vuelta y sin km de más: partir en ${clp(r.ini)}, cerrar en ${clp(r.cie)}, máximo ${clp(r.max)}. El kilo deja ${clp(Math.round(r.real))} en ${r.seg.nom} con todo descontado. Si hay km de más, el petróleo por kilo se resta a los tres. En Inicio está el botón Me ofrecen fruta. Nunca proponer mentirle al productor ni cambiar el peso.\n${t}` : t; } catch { return t; }
})(todo107);
document.head.insertAdjacentHTML('beforeend', `<style>
.pr116 .b143{margin-top:8px}.of143 h4{margin:24px 0 8px;font-size:18px}.of143 .sub{font-size:15px;margin:6px 0}.of143 .mal{color:var(--bad)}
.en143{background:var(--card);border-radius:20px;padding:4px 16px;margin:12px 0}.en143>*{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:60px;margin:0}.en143>*+*{border-top:1px solid var(--line)}.en143 span{font-size:16px;color:var(--tx);font-weight:500}.en143 input{width:104px!important;margin:0!important;min-height:44px;text-align:right;font-size:17px;font-weight:700}
.st143{display:flex;align-items:center;gap:10px}.st143 button{width:44px;height:44px;border:0;border-radius:50%;font:inherit;font-size:24px;line-height:1;color:var(--tx);background:color-mix(in srgb,var(--tx) 10%,transparent);cursor:pointer}.st143 b{min-width:28px;text-align:center;font-size:22px;font-variant-numeric:tabular-nums}
.tr143{display:grid;grid-template-columns:1fr 1.25fr 1fr;align-items:end;margin-top:20px}.tr143 div:last-child{text-align:right}.tr143 .c{text-align:center}.tr143 small{display:block;font-size:14px;color:var(--tx2)}.tr143 b{font-size:21px;letter-spacing:-.02em;font-variant-numeric:tabular-nums}.tr143 .c b{font-size:36px;line-height:1.05;color:var(--ok)}
.re143{position:relative;display:block;height:10px;border-radius:5px;margin:12px 8px;background:color-mix(in srgb,var(--bad) 45%,var(--card))}.re143 u{position:absolute;inset:0 auto 0 0;border-radius:5px;background:var(--ok)}.re143 s{position:absolute;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:var(--tx);border:4px solid var(--card);box-sizing:border-box;transition:left .25s}
.av143{margin:10px 0 0;font-size:16px;color:var(--bad)}.bo143{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.bo143 button{flex:1 1 40%;min-height:52px;border:0;border-radius:16px;font:inherit;font-size:17px;font-weight:700;color:var(--tx);background:var(--card);cursor:pointer}.bo143 .si{background:#1F8F4E;color:#fff}
.de143{display:grid;grid-template-columns:1fr 1fr;gap:10px}.de143 div{background:var(--card);border-radius:18px;padding:14px}.de143 small{display:block;font-size:14px;color:var(--tx2)}.de143 b{font-size:24px;letter-spacing:-.02em}.of143>.btn:first-of-type{margin-top:20px}
@media(prefers-reduced-motion:reduce){.re143 s{transition:none}}
</style>`);
render();
