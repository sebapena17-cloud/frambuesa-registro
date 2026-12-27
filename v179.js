'use strict';
// v179: (1) la hoja de abajo no se corre sola. (2) Ventas con el mismo libro que las compras. (3) Diferencia de peso: las pruebas para mostrárselas a la planta.

// ---------- (1) ----------
// Al abrir una hoja y pedir que mostrara a alguien, el iPhone corría la ventana entera hacia arriba y quedaba transparente. Ahora solo se mueve lo de adentro.
$('#sheet').addEventListener('scroll', () => { const s = $('#sheet'); if (s.scrollTop || s.scrollLeft) s.scrollTo(0, 0); }, { passive: true });
function aVer179(e, suave) {
  const s = $('#sheetIn'); if (!e) return; if (!s.contains(e)) return e.scrollIntoView({ block: 'center', behavior: suave ? 'smooth' : 'auto' });
  const y = e.getBoundingClientRect().top - s.getBoundingClientRect().top + s.scrollTop - Math.max(70, (s.clientHeight - e.offsetHeight) / 2); s.scrollTo({ top: Math.max(0, y), behavior: suave ? 'smooth' : 'auto' });
}

// ---------- (2) ----------
verRegistro = (_v => function (tipo) {
  const r = _v.apply(this, arguments); if (tipo === 'venta') { const P = $('#bolPags'); if (P) libro175(P, (k, n) => { const D = [...document.querySelectorAll('#bolDots i')]; D.slice(n).forEach(i => i.remove()); D.forEach((d, i) => d.classList.toggle('on', i === k)); }); } return r;
})(verRegistro);

// ---------- (3) ----------
const planta179 = i => temp137().find(t => i ? t.i === i : t.dif < -.5) || temp137()[0];
const dato179 = (v, re) => { for (const h of v.hojas || []) for (const [k, x] of h.campos || []) if (x && re.test(k)) return String(x); return ''; };
const pesadas179 = v => Object.keys(v.lotes || {}).map(i => S.compras.find(c => c.id === i)).filter(Boolean).map(c => ({ c, kg: num(c.bruto), n: num(c.bandejas), f: (c.fotos || []).filter(f => f.tipo === 'Pesa').map(f => f.id) }));
const suHoja179 = v => (v.fotos || []).filter(f => f.tipo === 'Guía').map(f => f.id);
const cxt179 = v => Object.entries(cxtDe(v, 'cajas')).filter(([, n]) => num(n)).map(([k, n]) => `${num(n)} ${/verde/i.test(k) ? num(n) === 1 ? 'verde' : 'verdes' : num(n) === 1 ? 'azul' : 'azules'}`).join(' y ');
const pruebas179 = L => L.filter(x => suHoja179(x.v).length && pesadas179(x.v).every(p => p.f.length)).length;
const dec179 = L => { const b = L.filter(x => mucho135(x.dif, x.mio) && x.dif < 0).sort((a, c) => a.dif - c.dif).slice(0, 2); return b.map(x => `${+x.v.fecha.slice(8)}`); };
function hojaReclamo179(i) {
  if (esSec()) return; const t = planta179(i); if (!t) return hojaPeso135();
  const L = t.L, n = esc(t.n), d = -t.dif, men = d > .5, cv = Math.round(d / azul135()), mas = L.filter(x => x.dif > .04), otra = temp137().find(x => x.i !== t.i && Math.abs(x.dif) < Math.max(1, x.mio * .02)), fr = t.kc - t.kr, p = S.cfg.pesa135, sin = L.filter(x => x.dif < -2).map(x => ({ x, p: pesadas179(x.v).filter(q => Math.abs(q.kg + x.dif) < 1.5) })).filter(o => o.p.length), ok = pruebas179(L), B = dec179(L), T = temp137(), ch = (b, x, y) => `<li class="${b ? 'si' : ''}"><b>${x}</b><span>${y}</span></li>`; F = null;
  hoja(`<h3>Diferencia de peso</h3>${T.length > 1 ? `<div class="seg">${T.map(x => `<button type="button" class="${x.i === t.i ? 'on' : ''}" onclick="hojaReclamo179('${x.i}')">${esc(x.n)}</button>`).join('')}</div>` : ''}
   <div class="card rc179"><small>${men ? `${n} te contó de menos` : `Con ${n}`}</small><div class="gr133 ${men ? 'mal' : 'bien'}">${men ? coma135(d) + ' kg' : 'Calza'}</div><p>${men ? `En ${L.length} cargas, pesando con cajas. Es como si descontaran ${cv} cajas vacías de más, unos ${clp(-t.plata)}.` : `Hay ${coma135(Math.abs(t.dif))} kg de diferencia en ${L.length} ${L.length === 1 ? 'carga' : 'cargas'}.`}</p>
    <button type="button" class="btn p" onclick="muestra179('${t.i}')">Mostrarle a la planta</button></div>
   ${men ? `<div class="card rc179"><h2>Antes de ir</h2><ul class="ch179">${ch(p && Math.abs(p.marca / p.real - 1) <= .01, 'Tu pesa probada', p ? `Con ${coma135(p.real)} kg marcó ${coma135(p.marca)}.` : 'Pruébala con algo que sepas cuánto pesa.')}${ch(ok === L.length, 'Fotos de los dos pesos', `Completas en ${ok} de ${L.length} cargas.`)}${ch(0, 'Lleva algo de peso conocido', 'Una mancuerna sirve. Pídeles ponerla en su pesa, con la fruta encima.')}</ul></div>
   <div class="card rc179"><h2>Lo que te pueden decir</h2>
    ${sin.map(o => `<details open><summary>Pregunta primero por el ${+o.x.v.fecha.slice(8)}</summary><p>Faltan ${coma135(-o.x.dif)} kg, casi lo mismo que pesó una sola entrega de ese día. Puede ser que no la hayan pesado, y no que la pesa esté mala. Pide el detalle y cuenten las cajas.</p></details>`).join('')}
    ${fr < d - .5 ? `<details><summary>Tu cuenta de fruta casi calza</summary><p>Es cierto, y es lo más importante. Tú descuentas 350 g por caja y ellos 230. En kilos de fruta tú tienes ${coma135(t.kc)} y ellos ${coma135(t.kr)}: ${fr > .04 ? `solo ${coma135(fr)} menos` : 'no te falta nada'}.</p><p><b>Responde:</b> comparemos el peso con cajas, que es lo que marca cada pesa.</p></details>` : ''}
    ${mas.length ? `<details><summary>También te contamos de más</summary><p>Sí, el ${mas.map(x => +x.v.fecha.slice(8)).join(' y el ')}: ${coma135(suma(mas, x => x.dif))} kg a tu favor. Dilo tú primero, así te creen lo demás.</p></details>` : ''}
    <details><summary>Tu pesa está mala</summary><p>${otra ? `Con otra planta y la misma pesa la diferencia fue de ${coma135(Math.abs(otra.dif))} kg en ${otra.L.length} ${otra.L.length === 1 ? 'carga' : 'cargas'}. ` : ''}<b>Responde:</b> puede ser, probemos las dos con el mismo peso.</p></details>
    <details><summary>La fruta pierde agua</summary><p>Algo pierde en el viaje, pero eso no explica 4 o 6 kilos en una tarde.</p></details></div>
   <div class="card rc179"><h2>Qué decir</h2><p class="di179">Hola, vengo a ordenar mis pesos, no a pelear. Anoto cada caja que recibo y en algunas entregas no me calza con ustedes.${B.length ? ` ${B.length > 1 ? `Las más grandes son la del ${B.join(' y la del ')}` : `La más grande es la del ${B[0]}`}.` : ''}${mas.length ? ` También hay una a mi favor, la del ${+mas[0].v.fecha.slice(8)}.` : ''} ¿Me pueden mostrar cuánto pesó el pallet vacío y cuánto el total?</p><p>Muestra la carga y quédate callado hasta que respondan. No digas que te roban: eso todavía no está probado.</p></div>` : ''}
   <button type="button" class="btn" onclick="hojaPeso135()">Ver carga por carga y probar mi pesa</button><button type="button" class="btn" onclick="cerrar()">Cerrar</button>`);
}
// Lo que se le muestra a la planta: sin plata, sin nombres de productores ni de la otra planta
let MU179 = null;
const foto179 = (id, t) => `<img data-m179="${esc(id)}" alt="${esc(t)}" onclick="verFoto('${esc(id)}')">`;
const dif179 = x => `<b class="df179 ${mucho135(x.dif, x.mio) ? x.dif < 0 ? 'mal' : 'ojo' : ''}">${mas135(x.dif)}</b>`;
function muestra179(i) {
  const t = planta179(i); if (!t || esSec()) return; const L = t.L.slice().sort((a, b) => a.v.fecha.localeCompare(b.v.fecha)), G = L.slice().sort((a, b) => a.dif - b.dif), otra = temp137().find(x => x.i !== t.i && Math.abs(x.dif) < Math.max(1, x.mio * .02)), quien = L.map(x => dato179(x.v, /^productor$/i)).find(Boolean) || S.cfg.empresa?.nombre || '', g = n => num(n).toLocaleString('es-CL', { maximumFractionDigits: 0 }); MU179 = t.i; $('#mu179')?.remove();
  const d = document.createElement('div'); d.id = 'mu179'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Pesos para mostrar a la planta');
  d.innerHTML = `<div class="ba179"><span id="mp179"></span><button type="button" onclick="cierra179()" aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></div><div class="pags" id="mg179">
   <article class="pag mu179"><h4>Pesos entregados a ${esc(t.n)}</h4><p class="sm179">${quien ? esc(titulo(quien)) + '. ' : ''}Kilos con cajas, sin pallet.</p>
    <table><tr><th>Entrega</th><th>Mi pesa</th><th>Su pesa</th><th>Diferencia</th></tr>${L.map(x => `<tr><td>${dm98(x.v.fecha)}</td><td>${coma135(x.mio)}</td><td>${coma135(x.pl)}</td><td>${dif179(x)}</td></tr>`).join('')}<tr class="to179"><td>Total</td><td>${coma135(t.mio)}</td><td>${coma135(t.pl)}</td><td><b>${mas135(t.dif)}</b></td></tr></table>
    <p class="sm179">Su peso es la fruta de su hoja más las cajas: ${g(azul135() * 1000)} g la azul y ${g(VERDE135 * 1000)} g la verde. Si descuentan otra cosa por caja, lo corregimos.</p>${otra ? `<p class="ot179">Con otra planta y la misma pesa: ${coma135(otra.mio)} contra ${coma135(otra.pl)} kg.</p>` : ''}</article>
   ${G.map(x => { const P = pesadas179(x.v), H = suHoja179(x.v), lo = x.v.lotePlanta || dato179(x.v, /lote/i), gp = x.v.guiaPesaje; return `<article class="pag mu179"><h4>Entrega del ${dm98(x.v.fecha)}</h4><p class="sm179">${[x.v.guia && `Guía ${esc(x.v.guia)}`, gp && `pesaje ${esc(gp)}`, lo && `lote ${esc(lo)}`].filter(Boolean).join(', ')}</p>
    <div class="dos179"><div><small>Mi pesa</small><b>${coma135(x.mio)}</b><small>kg con cajas</small></div><div><small>Su pesa</small><b>${coma135(x.pl)}</b><small>kg con cajas</small></div><div class="${mucho135(x.dif, x.mio) && x.dif < 0 ? 'mal' : ''}"><small>Diferencia</small><b>${mas135(x.dif)}</b><small>kg</small></div></div>
    <p class="sm179">Su hoja dice ${coma135(x.v.kgRec)} kg de fruta con ${cxt179(x.v)}.</p>
    <h5>Mis pesadas</h5>${P.map((p, k) => `<div class="pe179"><span>Pesada ${k + 1}<small>${p.n} ${p.n === 1 ? 'caja' : 'cajas'}</small></span><b>${coma135(p.kg)} kg</b></div>${p.f.map(f => foto179(f, `Foto de mi pesa, pesada ${k + 1}`)).join('') || '<p class="nf179">Sin foto de la pesa.</p>'}`).join('')}
    <h5>Su hoja de pesaje</h5>${H.map(f => foto179(f, 'Hoja de la planta')).join('') || '<p class="nf179">Falta la foto de su hoja.</p>'}</article>`; }).join('')}
   <article class="pag mu179"><h4>Lo que les pido</h4><ol class="pi179"><li>Ver cuánto pesó el pallet vacío y cuánto el total en estas entregas.</li><li>Poner el mismo peso en su pesa y en la mía.</li><li>Pesar la próxima carga juntos.</li><li>Saber con qué kilos hacen la factura.</li></ol></article></div>
   <div class="pi2179"><button type="button" class="btn" onclick="manda179()">Mandar el resumen</button></div>`;
  document.body.append(d); let u = -1; libro175($('#mg179'), (k, n) => { $('#mp179').textContent = `Hoja ${k + 1} de ${n}`; if (k !== u) { u = k; [k, k + 1].forEach(carga179); } });
}
function carga179(k) { const q = $('#mg179')?.children[k]; q?.querySelectorAll('img[data-m179]:not([src]):not(.ya)').forEach(async m => { m.classList.add('ya'); const v = await fotoLeer(m.dataset.m179).catch(() => 0); if (v) m.src = v; else m.outerHTML = '<p class="nf179">Esta foto no está en este teléfono.</p>'; }); }
function cierra179() { $('#mu179')?.remove(); MU179 = null; }
addEventListener('keydown', e => { if (e.key === 'Escape' && $('#mu179') && !$('#zm59')) cierra179(); });
async function manda179() {
  const t = planta179(MU179); if (!t) return; const x = `Pesos entregados a ${t.n}, kilos con cajas y sin pallet:\n${t.L.slice().sort((a, b) => a.v.fecha.localeCompare(b.v.fecha)).map(l => `${dm98(l.v.fecha)}${l.v.guia ? `, guía ${l.v.guia}` : ''}: mi pesa ${coma135(l.mio)}, su pesa ${coma135(l.pl)}, diferencia ${mas135(l.dif)}`).join('\n')}\nTotal: ${mas135(t.dif)} kg.\n¿Me pueden mandar cuánto pesó el pallet vacío y cuánto el total en cada entrega?`;
  try { if (navigator.share) return await navigator.share({ text: x }); await navigator.clipboard.writeText(x); toast('Resumen copiado'); } catch (e) { if (e.name !== 'AbortError') toast('No se pudo mandar'); }
}
// Al final de Más
MENU99.push(['Por si acaso', [[/hojaReclamo179/, 'peso']]]);
V.mas = (_m => a => { const h = _m(a); return a || esSec() || !pesos135().length ? h : h.replace(/(<\/main>)\s*$/, () => `<div class="item" onclick="hojaReclamo179()"><div><div class="t">Diferencia de peso</div><div class="d">Tu pesa contra la de la planta, con las pruebas</div></div></div></main>`); })(V.mas);

document.head.insertAdjacentHTML('beforeend', `<style id="css179">
#sheet{overflow:hidden!important;overflow:clip!important}
.rc179{padding:16px;margin:0 0 12px}#sheetIn .rc179 h2{margin:0 0 8px;padding:0;font-size:20px;line-height:1.2}.rc179>small{font-size:16px;color:var(--tx2)}#sheetIn .rc179 p{margin:6px 0 12px;font-size:16px;line-height:1.4;color:var(--tx)}.rc179 .gr133{margin:2px 0}.rc179 .btn{margin:0}
.ch179{list-style:none;margin:0;padding:0}.ch179 li{position:relative;padding:10px 0 10px 36px;border-top:1px solid color-mix(in srgb,var(--tx) 13%,transparent)}.ch179 li:first-child{border-top:0}.ch179 li:before{content:'';position:absolute;left:2px;top:13px;width:18px;height:18px;border:2px solid var(--tx2);border-radius:50%}.ch179 li.si:before{border-color:var(--ok);background:var(--ok)}.ch179 li.si:after{content:'';position:absolute;left:9px;top:16px;width:5px;height:10px;border:solid #fff;border-width:0 2.5px 2.5px 0;transform:rotate(45deg)}.ch179 b{display:block;font-size:17px}.ch179 span{font-size:15px;color:var(--tx2)}
.rc179 details{border-top:1px solid color-mix(in srgb,var(--tx) 13%,transparent)}.rc179 details:first-of-type{border-top:0}.rc179 summary{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:50px;font-size:17px;font-weight:600;list-style:none;cursor:pointer}.rc179 summary::-webkit-details-marker{display:none}.rc179 summary:after{content:'';flex:none;width:9px;height:9px;margin-right:4px;border:solid var(--tx2);border-width:0 2.5px 2.5px 0;transform:rotate(45deg);transition:transform .2s}.rc179 details[open] summary:after{transform:rotate(225deg)}#sheetIn .di179{padding:14px;border-radius:14px;background:color-mix(in srgb,var(--tx) 8%,transparent);font-size:17px}
#mu179{position:fixed;inset:0;z-index:16;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;background:#14100f;color:#fff;padding:calc(8px + env(safe-area-inset-top)) 12px calc(16px + env(safe-area-inset-bottom))}#mu179>*{max-width:560px;margin-left:auto;margin-right:auto}.ba179{display:flex;align-items:center;justify-content:space-between;min-height:48px;font-size:16px;color:#d9d2cb}.ba179 button{display:grid;place-items:center;width:46px;height:46px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;cursor:pointer}.ba179 svg{width:22px;height:22px}#mu179 .pags{align-items:stretch}
#mu179 .pag,#mu179 .pag *{font-family:-apple-system,system-ui,'Segoe UI',sans-serif}#mu179 .pag{padding:20px 18px;min-height:60vh;font-size:17px;line-height:1.4}#mu179 h4{margin:0;font-size:24px;line-height:1.2;color:#1d1b16}#mu179 h5{margin:20px 0 4px;font-size:18px;color:#1d1b16}.sm179{margin:6px 0 12px;font-size:15px;color:#5f5646}#mu179 table{font-size:17px;margin:8px 0 12px;font-variant-numeric:tabular-nums}#mu179 th{font-size:13px;padding:6px 2px}#mu179 td{padding:11px 2px}#mu179 .to179 td{border:0;border-top:2px solid #1d1b16;font-weight:700}.df179.mal,#mu179 .to179 b,.dos179 .mal b{color:#b3261e}.ot179{padding:12px 14px;border-radius:12px;background:#f1ead9;font-size:16px}
.dos179{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}.dos179 small{display:block;font-size:13px;color:#5f5646}.dos179 b{display:block;font-size:30px;line-height:1.15;letter-spacing:-.03em;font-variant-numeric:tabular-nums}.pe179{display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-top:1px dashed #d9d1bf}.pe179 small{display:block;font-size:14px;color:#5f5646}.pe179 b{font-size:20px}#mu179 .pag img{display:block;width:100%;min-height:120px;margin:0 0 12px;border-radius:10px;background:#eee7d8;cursor:zoom-in}.nf179{margin:0 0 10px;font-size:15px;color:#7a705c}.pi179{margin:16px 0 0;padding-left:24px;font-size:19px;line-height:1.4}.pi179 li{padding:8px 0}.pi2179{margin-top:12px}.pi2179 .btn{background:rgba(255,255,255,.14);color:#fff}
</style>`);
render();
