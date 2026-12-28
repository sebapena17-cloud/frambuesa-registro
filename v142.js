'use strict';
// v142: la ficha del productor: todo lo de una persona junto. Se puede mirar delante de él: no muestra ganancias.
const nom142 = p => p.nombre.trim().split(' ')[0], esSi142 = r => r && r.es_frambuesa !== false && n56(r.buena_pct) != null;
const buena142 = r => Math.max(0, Math.min(100, Math.round(n56(r.buena_pct) + aj131())));
const cara142 = p => `<i class="ca142" style="background:${tono(p.nombre.trim())}">${esc(iniciales(p.nombre))}</i>`;   // el mismo color y las mismas letras que en las listas
const corta142 = f => new Date(f + 'T12:00').toLocaleDateString('es-CL', { day: 'numeric', month: 'short' }).replace('.', '').replace('-', ' ');
function estado142(p, C) {
  if (!C.length) return { t: 'Todavía no te entrega', c: '' };
  const d = diasEntre(C[0].fecha, HOY()), hace = d <= 0 ? 'Te entregó hoy' : d === 1 ? 'Te entregó ayer' : `Te entregó hace ${d} días`, R = ritmo110(p.id), n = new Set(C.map(c => c.fecha)).size;
  const pau = (cos129()[p.id] || {}).p && (cos129()[p.id].t >= C[0].fecha);
  if (pau) return { t: 'En pausa hasta la segunda flor', c: '' };
  if (!R || n < 2) return { t: hace, c: '' };
  return R.tend > 0 ? { t: `Viene subiendo. ${hace}`, c: 'ok' } : R.tend < 0 ? { t: `Viene bajando. ${hace}`, c: 'mal' } : { t: `Entrega parejo. ${hace}`, c: '' };
}
function barras142(C) {
  const G = {}; C.forEach(c => { const g = G[c.fecha] ||= { f: c.fecha, kg: 0, id: c.id }; g.kg += kgNeto(c); }); const L = Object.values(G).sort((a, b) => a.f.localeCompare(b.f)).slice(-7), mx = Math.max(1, ...L.map(x => x.kg));
  return L.length ? `<div class="ba142">${L.map((x, i) => `<button type="button" onclick="editCompra('${x.id}')" aria-label="${kg98(x.kg)} el ${tNom(x.f)}"><b>${Math.round(x.kg)}</b><i class="${i === L.length - 1 ? 'u' : ''}" style="height:${Math.max(8, Math.round(x.kg / mx * 96))}px"></i><small>${corta142(x.f)}</small></button>`).join('')}</div>` : '';
}
fichaProd = function (pid) {
  const p = S.productores.find(x => x.id === pid); if (!p) return; F = null;
  const C = S.compras.filter(c => c.prodId === pid).sort((a, b) => b.fecha.localeCompare(a.fecha) || num(b.folio) - num(a.folio)), sec = esSec(), e = estado142(p, C), n = num111(p.tel), nom = esc(nom142(p));
  const D = C.filter(c => debeCompra(c) >= 10), debe = suma(D, debeCompra), toca = D.some(c => c.fecha < lunes(HOY())), cj = tiene98(pid), suyas = suyas98(pid);
  const Q = C.filter(c => esSi142(c.revIA)).slice(0, 8), u181 = uno181(pid), prom = u181 ? u181.b : null;
  const precio = num(p.precio) || num(C[0] && C[0].precio), P = []; C.slice().reverse().forEach(c => { if (num(c.precio) && (!P.length || P[P.length - 1].p !== num(c.precio))) P.push({ p: num(c.precio), f: c.fecha }); });
  const ant = P.filter(x => x.p !== precio).pop(), sube = ant ? precio - ant.p : 0, pagos = gruposPagos().filter(g => g.pid === pid).slice(0, 5);
  const k = (t, v, s, f, c) => `<${f ? 'button type="button"' : 'div'} class="k142" ${f ? `onclick="${f}"` : ''}><small>${t}</small><b class="${c || ''}">${v}</b><span>${s}</span></${f ? 'button' : 'div'}>`;
  const falta = sec ? [] : [!n && ['Poner su teléfono', `tel111('${pid}')`], !p.ubic && ['Marcar dónde vive', `editProd('${pid}')`], falta117(p) && ['Poner su nombre y RUT', `anota186('${pid}')`]].filter(Boolean);
  const msj = n && !sec ? [['¿Tiene fruta?', `Hola ${nom142(p)}, ¿tiene frambuesa para mañana? Paso a buscarla.`], debe >= 10 && ['Avisarle del pago', `Hola ${nom142(p)}, le cuento que le tengo anotados ${clp(debe)} por la fruta. ${toca ? 'Se los pago hoy.' : `Se los pago el ${tNom(masDias(lunes(HOY()), 7))}.`}`], cj && ['Pedirle mis cajas', `Hola ${nom142(p)}, según mis registros tiene ${cj} cajas mías. ¿Me las puede tener listas para la próxima pasada? Gracias.`]].filter(Boolean) : [];
  hoja(`<div class="fi142" data-pid="${pid}"><header>${cara142(p)}<div><h3>${esc(p.nombre.trim())}</h3>${p.sector ? `<small>${esc(p.sector)}</small>` : ''}</div></header>
   <p class="es142 ${e.c}">${e.t}</p>
   ${sec ? '' : `<div class="ac142"><button type="button" class="p" onclick="recibe141('${pid}')">Recibir</button>${n ? `<a href="tel:${n}">Llamar</a>` : ''}<button type="button" onclick="dejar98('${pid}',0)">Dejar cajas</button></div>`}
   <button type="button" class="vd186" onclick="datos186('${pid}')"><span><b>Ver sus datos</b><small>${falta117(p) ? 'Falta su nombre completo y RUT' : 'Nombre completo, RUT y contacto'}</small></span><i aria-hidden="true"></i></button>
   ${C.length ? `<section class="cd142"><small>Esta temporada</small><h2>${kg98(suma(C, kgNeto))}</h2>${barras142(C)}</section>` : ''}
   <div class="gr142">${k('Le debes', debe >= 10 ? clp(debe) : 'Nada', debe >= 10 ? (toca ? 'Ya toca pagarle' : `Se paga el ${tNom(masDias(lunes(HOY()), 7))}`) : 'Está al día', '', debe >= 10 && toca ? 'mal' : debe < 10 ? 'ok' : '')}
    ${k('Cajas tuyas', cj, suyas ? `Tú le debes ${suyas}` : cj ? 'Las tiene en su casa' : 'No tiene ninguna', sec ? '' : `hojaProd98('${pid}')`)}
    ${k('Le pagas', precio ? clp(precio) : 'Falta', sube ? `${sube > 0 ? 'Subió' : 'Bajó'} ${clp(Math.abs(sube))}` : 'por kilo', '')}
    ${k('Fruta buena', prom === null ? 'Sin foto' : prom + '%', prom === null ? (Q.length ? 'Falta que la mire la IA buena' : 'Sácala al recibir') : `Promedio de ${fo181(u181.n)}`, sec || !u181 ? '' : `de181('${pid}')`, prom === null ? '' : clsFruta(prom))}</div>
   ${Q.length ? `<h4>Su fruta</h4><div class="fo142">${Q.map(c => `<button type="button" data-f142="${esc(c.revIA.fotoId || '')}" onclick="editCompra('${c.id}')"><i></i><b class="${clsFruta(buena142(c.revIA))}">${buena142(c.revIA)}%</b><small>${corta142(c.fecha)}</small></button>`).join('')}</div>` : ''}
   ${C.length ? `<h4>Entregas</h4><div class="li142">${C.map((c, i) => `<button type="button" class="${i > 3 ? 'mas' : ''}" onclick="editCompra('${c.id}')"><span><b>${kg98(kgNeto(c))}</b><small>${cap112(tNom(c.fecha))}, ${num(c.bandejas)} cajas</small></span><span class="d"><b>${clp(totalCompra(c))}</b><small class="${debeCompra(c) >= 10 ? 'mal' : 'ok'}">${debeCompra(c) >= 10 ? 'Por pagar' : 'Pagado'}</small></span></button>`).join('')}${C.length > 4 ? `<button type="button" class="ver" onclick="this.parentNode.classList.add('todo');this.remove()">Ver las ${C.length}</button>` : ''}</div>` : ''}
   ${pagos.length ? `<h4>Pagos</h4><div class="li142">${pagos.map(g => `<button type="button" onclick="verPagoHecho('${g.k}')"><span><b>${clp(Math.round(g.efe + g.tra))}</b><small>${cap112(tNom(g.fecha))}</small></span></button>`).join('')}</div>` : ''}
   ${msj.length ? `<h4>Mandarle un WhatsApp</h4><div class="bo142">${msj.map(([t, x]) => `<a href="${wa(p.tel, x)}" target="_blank" rel="noopener">${t}</a>`).join('')}</div>` : ''}
   ${falta.length ? `<h4>Le falta</h4><div class="bo142">${falta.map(([t, f]) => `<button type="button" onclick="${f}">${t}</button>`).join('')}</div>` : ''}
   ${p.nota ? `<h4>Notas</h4><p>${esc(p.nota)}</p>` : ''}
   ${sec ? '' : `<h4>Más</h4><div class="bo142">${C.length ? `<button type="button" onclick="resp129('${pid}')">Le queda fruta o no</button>` : ''}<button type="button" onclick="editProd('${pid}')">Editar sus datos</button></div>`}
   <button type="button" class="btn" onclick="cerrar()">Cerrar</button></div>`);
  document.querySelectorAll('[data-f142]').forEach(async b => { try { const d = b.dataset.f142 && await fotoLeer(b.dataset.f142); if (d) b.querySelector('i').style.backgroundImage = `url(${d})`; } catch { } });
};
// El nombre abre la ficha en la guía de cosecha y en la vuelta
fila129 = (_f => function (r) { return _f.apply(this, arguments).replace(`class="n" onclick="resp129('${r.p.id}')" aria-label="Cambiar a ${nom129(r.p)}"`, `class="n" onclick="fichaProd('${r.p.id}')" aria-label="Ver la ficha de ${nom129(r.p)}"`); })(fila129);
document.addEventListener('click', e => { const d = e.target.closest('.vu141 li:not(.fin)>div'), b = d && d.parentNode.dataset.pid; if (b) fichaProd(b); });
// Tus productores, arriba en Compras
function tira142() {
  if (vista !== 'comprar' || esSec()) return; const m = $('#app main'); if (!m || m.querySelector('.ti142') || !S.productores.length) return;
  const ult = p => S.compras.reduce((x, c) => c.prodId === p.id && c.fecha > x ? c.fecha : x, ''), L = S.productores.slice().sort((a, b) => ult(b).localeCompare(ult(a)));
  m.insertAdjacentHTML('afterbegin', `<section class="ti142" aria-label="Tus productores">${L.map(p => `<button type="button" onclick="fichaProd('${p.id}')">${cara142(p)}<span>${esc(nom142(p))}</span></button>`).join('')}</section>`);
}
const _re142 = render; render = function () { const r = _re142.apply(this, arguments); try { tira142(); } catch { } return r; };
document.head.insertAdjacentHTML('beforeend', `<style>
.ca142{flex:none;width:58px;height:58px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:21px;font-weight:700;color:#fff}
.ti142{display:flex;gap:6px;overflow-x:auto;margin:0 -16px 14px;padding:10px 16px 2px;scrollbar-width:none}.ti142::-webkit-scrollbar{display:none}.ti142 button{flex:none;width:72px;padding:0;border:0;background:none;color:var(--tx);font:inherit;cursor:pointer;display:grid;justify-items:center;gap:5px}.ti142 span{font-size:14px;max-width:72px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fi142 header{display:flex;align-items:center;gap:14px;padding:0 48px 0 0!important;margin:0}.fi142 h3{margin:0;font-size:25px;line-height:1.12;letter-spacing:-.02em}.fi142 header small{font-size:15px;color:var(--tx2)}.fi142 h4{margin:24px 0 8px;font-size:18px}
.es142{margin:14px 0 0;font-size:17px;font-weight:600}.fi142 .ok{color:var(--ok)}.fi142 .mal{color:var(--bad)}
.ac142{display:flex;gap:8px;margin:14px 0}.ac142>*{flex:1;min-height:50px;display:grid;place-items:center;border:0;border-radius:16px;background:var(--card);color:var(--tx);font:inherit;font-size:16px;font-weight:700;text-decoration:none;cursor:pointer}.ac142>.p{background:var(--ac);color:#fff}
.cd142{background:var(--card);border-radius:20px;padding:16px}.cd142>small{font-size:15px;color:var(--tx2)}.cd142 h2{margin:0!important;font-size:34px!important;line-height:1.1;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.ba142{display:flex;align-items:flex-end;gap:6px;margin-top:14px}.ba142 button{flex:1;max-width:64px;padding:0;border:0;background:none;color:var(--tx);font:inherit;cursor:pointer;display:grid;justify-items:center;gap:4px}.ba142 b{font-size:15px;font-variant-numeric:tabular-nums}.ba142 i{width:100%;max-width:38px;border-radius:8px 8px 3px 3px;background:color-mix(in srgb,var(--ac) 38%,var(--card))}.ba142 i.u{background:var(--ac)}.ba142 small{font-size:13px;color:var(--tx2);white-space:nowrap}
.gr142{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.k142{display:block;padding:14px;border:0;border-radius:20px;background:var(--card);color:var(--tx);font:inherit;text-align:left}button.k142{cursor:pointer}.k142 small{display:block;font-size:14px;color:var(--tx2)}.k142 b{display:block;font-size:25px;line-height:1.2;letter-spacing:-.02em;font-variant-numeric:tabular-nums}.k142 span{font-size:14px;line-height:1.25;color:var(--tx2)}
.fo142{display:flex;gap:10px;overflow-x:auto;margin:0 -16px;padding:0 16px;scrollbar-width:none}.fo142::-webkit-scrollbar{display:none}.fo142 button{flex:none;width:112px;padding:0;border:0;background:none;color:var(--tx);font:inherit;text-align:left;cursor:pointer}.fo142 i{display:block;height:112px;border-radius:18px;background:var(--card) center/cover;margin-bottom:6px}.fo142 b{font-size:18px}.fo142 small{font-size:14px;color:var(--tx2);margin-left:6px}
.li142{background:var(--card);border-radius:20px;padding:2px 16px}.li142 button{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;min-height:62px;padding:8px 0;border:0;background:none;color:var(--tx);font:inherit;text-align:left;cursor:pointer}.li142 button+button{border-top:1px solid var(--line)}.li142 b{display:block;font-size:17px;font-variant-numeric:tabular-nums}.li142 small{font-size:14px;color:var(--tx2)}.li142 small.ok{color:var(--ok)}.li142 small.mal{color:var(--bad)}.li142 .d{text-align:right}.li142 .mas{display:none}.li142.todo .mas{display:flex}.li142 .ver{justify-content:center;font-size:16px;font-weight:700;min-height:50px}
.bo142{display:flex;flex-wrap:wrap;gap:8px}.bo142>*{min-height:46px;display:inline-flex;align-items:center;padding:0 16px;border:0;border-radius:14px;background:var(--card);color:var(--tx);font:inherit;font-size:16px;font-weight:600;text-decoration:none;cursor:pointer}.fi142>.btn{margin-top:22px}
</style>`);
render();
