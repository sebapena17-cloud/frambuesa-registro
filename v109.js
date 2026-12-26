'use strict';
// v109: (1) Al recibir, apenas eliges al productor, la app dice cuántas cajas dejarle para que le alcance la semana.
// Cuando ya se las dejaste no lo repite hasta el lunes. (2) Billetes, sobres y cajas dibujados. (3) Se puede volver al diseño anterior.
const DIB_ANT = 'fr-dib-antiguo', dib109 = () => !localStorage.getItem(DIB_ANT);

// ---------- Cajas: razona con cada entrega ----------
// Compara la última entrega (también la que se está anotando) con lo que esa persona traía antes. Si viene entregando más, pide más
// cajas aunque ya le haya dejado esta semana. Si viene bajando, pide menos. Siempre deja al menos para la próxima entrega.
function ritmo110(pid, nueva, prox) {   // nueva: { id, fecha, bandejas } de la compra a medio anotar
  const h = HOY(), dom = new Date(h + 'T12:00').getDay() === 0, act = prox || dom ? masDias(lunes(h), 7) : lunes(h), G = {};
  S.compras.filter(c => c.prodId === pid && c.fecha <= h && enTemporada(c) && c.id !== nueva?.id && num(c.bandejas)).concat(nueva && num(nueva.bandejas) ? [nueva] : []).forEach(c => { G[c.fecha] = (G[c.fecha] || 0) + num(c.bandejas); });
  const D = Object.entries(G).map(([f, n]) => ({ f, n })).sort((a, b) => a.f.localeCompare(b.f)); if (!D.length) return null;
  const pro = L => L.length ? L.reduce((a, x, k) => a + x.n * (k + 1), 0) / (L.length * (L.length + 1) / 2) : 0;   // las más nuevas pesan más; un solo día bueno sube a medias, dos seguidos suben completo
  const ult = D[D.length - 1], ant = D.slice(0, -1).slice(-4), usual = pro(ant) || ult.n, pen = ant[ant.length - 1], dif = ult.n - usual;
  const tend = dif >= 2 && ult.n >= usual * 1.2 ? 1 : dif <= -2 && ult.n <= usual * .8 ? -1 : 0, sigue = tend > 0 && ant.length > 2 && pen.n > pro(ant.slice(0, -1)) * 1.1;
  const vez = tend > 0 ? (sigue ? ult.n * 1.15 : (2 * ult.n + usual) / 3) : tend < 0 ? (ult.n + usual) / 2 : (usual + ult.n) / 2;
  const hechas = D.filter(x => x.f >= act).length, W = {}; D.filter(x => x.f < act).forEach(x => { const k = lunes(x.f); W[k] = (W[k] || 0) + 1; });
  const F0 = [...S.compras, ...S.ventas].filter(enTemporada).map(x => x.fecha).sort()[0], ks = Object.keys(W).sort(), ll = ks.filter(k => !(k === lunes(F0) && diasEntre(k, F0) > 1)), us = (ll.length ? ll : ks).slice(-3);
  const veces = Math.max(hechas, us.length ? Math.round(pro(us.map(k => ({ n: W[k] })))) : 2), dias = dom || prox ? 7 : 6 - diasEntre(act, h), quedan = Math.max(1, Math.min(dias, veces - hechas));
  return { veces, reserva: etapa98().r, D, ult: ult.n, usual, tend, vez, quedan, meta: Math.max(Math.ceil(vez * quedan * (1 + etapa98().r) - .001), tend > 0 ? Math.ceil(ult.n * 1.1) : 0), usado: suma(D.filter(x => x.f >= act), x => x.n) };
}
const dejo110 = (pid, sin) => { const a = lunes(HOY()); return suma(S.compras.filter(c => c.prodId === pid && c.id !== sin && c.fecha >= a && c.fecha <= HOY()), c => num(c.bDejadas)) + suma(S.cajas.filter(m => m.quien === 'p:' + pid && m.mov === 'entregue' && !m.cierre && m.tipo !== 'Pallet' && m.fecha >= a && m.fecha <= HOY()), m => num(m.n)); };
// Lo que falta dejarle. Si ya le dejó esta semana y le alcanza para la próxima, no se insiste, salvo que venga entregando más.
const pide110 = (R, hay, dejo) => dejo && !R.prox169 && hay >= Math.round(R.vez) && R.tend <= 0 ? 0 : Math.max(0, R.meta - hay);
const _pl109 = plan98;
plan98 = function () {
  const D = _pl109.apply(this, arguments);
  D.P.forEach(x => {
    const R = ritmo110(x.p.id); if (!R) return;
    Object.assign(x, { usado: R.usado, sem: R.usado + R.meta, dejo: dejo110(x.p.id), meta: R.meta, tend: R.tend, r110: R }); x.dejar = pide110(R, x.hay, x.dejo);
  });
  D.meta = suma(D.P, x => x.meta); D.dejar = suma(D.P, x => x.dejar); D.con = suma(D.P, x => Math.min(x.hay, x.meta));
  D.falta = D.casa === null ? null : Math.max(0, D.dejar - D.casa); D.sobra = D.casa === null ? 0 : Math.max(0, D.casa - D.dejar);
  return D;
};
const _av109 = aviso98;
aviso98 = function () { return _av109.apply(this, arguments).replace('Para la semana le sirven', 'Para lo que viene le sirven'); };

function rec109() {
  if (!F || !$('#f_bDejadas') || !$('#cxtBox')) return;
  let c = $('#rec109');
  const ver = F._nuevo && F._prodOk && F.fecha >= lunes(HOY()) && F.fecha <= HOY();
  const R = ver ? ritmo110(F.prodId, F, prox170()) : null, db = $('#deboBox');
  let h = fin170(), tapa = !!h;
  if (R && !h) {
    const lleva = de95(F) === 'el' ? 0 : num(F.bandejas), queda = Math.max(0, tiene98(F.prodId) - lleva), dada = num(F.bDejadas), nom = esc(prod(F.prodId).nombre.trim().split(' ')[0]), dejo = dejo110(F.prodId, F.id);
    const pide = pide110(R, queda, dejo), falta = Math.max(0, pide - dada), debo = Math.max(0, -saldoCajas('p:' + F.prodId)), casa = stockCajas().n;
    const us = Math.round(R.usual), por = R.avisa ? '' : R.tend > 0 ? `Viene entregando más: ${num(F.bandejas) ? 'hoy trae' : 'la última vez trajo'} ${R.ult} y antes traía ${us}. ` : R.tend < 0 ? `Viene bajando: ${num(F.bandejas) ? 'hoy trae' : 'la última vez trajo'} ${R.ult} y antes traía ${us}. ` : '';
    if (dada && !falta) { h = `<div class="ok"><b>Le dejas ${cj98(dada)}</b><button type="button" onclick="poner109('',0)">Quitar</button></div>`; tapa = debo <= dada; }
    else if (falta) {
      tapa = debo <= falta;
      h = `<div class="pi"><p><b>Déjale ${cj98(falta)}${dada ? ' más' : ''}</b><span>${por}${queda ? `Le queda${queda === 1 ? '' : 'n'} ${queda}. ` : 'No le quedan. '}${R.prox169 ? `Para toda la otra semana necesita ${R.meta}.` : `Así le alcanza ${R.quedan > 1 ? 'la semana' : 'para la próxima'}.`}${debo && tapa ? (debo === 1 ? ' Ahí va la que le debes.' : ` Ahí van las ${debo} que le debes.`) : ''}${casa !== null && casa < falta ? ` En tu casa hay ${Math.max(0, casa)}.` : ''}</span></p>
      <div>${S.cfg.tiposCaja.map(t => `<button type="button" onclick="poner109('${esc(t)}',${dada + falta})" aria-label="Le dejo ${falta} ${esc(falta === 1 ? t.toLowerCase() : pl(t))}">${caja108(...COL108(t))}<b>${falta} ${esc(falta === 1 ? t.toLowerCase() : pl(t))}</b></button>`).join('')}</div></div>`;
    } else if (!dejo || R.prox169) h = `<div class="ok ya"><b>No le dejes cajas</b><span>Necesita ${R.meta}${R.prox169 ? ' para la otra semana' : ''}, tiene ${queda}${R.avisa < 0 && queda > R.meta ? `. Recógele ${queda - R.meta}` : ''}</span></div>`;
  }
  if (db) db.style.display = tapa ? 'none' : '';
  if (!h) { c?.remove(); return; }
  if (!c) { c = document.createElement('section'); c.id = 'rec109'; const r = $('.rom108'), v = $('#chipsProd') || $('#buscaProd'); r ? r.before(c) : v.after(c); }
  if (c._h !== h) { c.innerHTML = h; c._h = h; }
}
function poner109(t, n) {
  if (!F) return; F.bDejadas = n || ''; const i = $('#f_bDejadas'); if (i) i.value = F.bDejadas;
  if (t) { F.tipoDej = t; document.querySelectorAll('#sheetIn .seg button').forEach(b => { if (b.parentNode.previousElementSibling?.textContent.startsWith('Color de las que le dejé')) b.classList.toggle('on', b.textContent === t); }); }
  calcC(); if (n) { try { sonar('ok'); } catch {} toast(`Anotado: le dejas ${n} ${n === 1 ? t.toLowerCase() : pl(t)}`); } if (typeof borrador108 === 'function') borrador108();
}
const _cc109 = calcC; calcC = function () { const r = _cc109.apply(this, arguments); try { rec109(); } catch (e) { console.error('v109', e); } return r; };
const _ec109 = editCompra; editCompra = function () { const r = _ec109.apply(this, arguments); try { rec109(); } catch (e) { console.error('v109', e); } return r; };

const _el109 = elegirProd; elegirProd = function () { const r = _el109.apply(this, arguments); try { rec109(); if ($('#rec108')) pinta108(); } catch (e) { console.error('v109', e); } return r; };

// ---------- Dibujos ----------
const COLB = { 20000: ['#D9822B', '#8a4d10'], 10000: ['#2F62B5', '#16356e'], 5000: ['#B9475A', '#6d1f2e'], 2000: ['#7A53A6', '#432a63'], 1000: ['#4C9A5B', '#22562d'] };
const bill109 = d => { const [c, o] = COLB[d]; return `<svg class="bl109" viewBox="0 0 150 70" aria-hidden="true"><rect width="150" height="70" rx="5" fill="${c}"/><rect x="5" y="5" width="140" height="60" rx="3" fill="none" stroke="${o}" stroke-width="1.5"/><circle cx="116" cy="37" r="19" fill="${o}" opacity=".35"/><path d="M116 25c6 0 9 5 9 10s-4 9-9 9-9-4-9-9 3-10 9-10zM101 57c2-8 7-11 15-11s13 3 15 11z" fill="${o}" opacity=".8"/><text x="11" y="31" font-family="Georgia,serif" font-weight="700" font-size="22" fill="#fff">${d.toLocaleString('es-CL', { useGrouping: 'always' })}</text><path d="M12 44h50M12 52h38" stroke="#fff" opacity=".45" stroke-width="2"/></svg>`; };
const mon109 = d => { const [a, b] = d === 500 ? ['#CDA349', '#D5D8DB'] : d === 100 ? ['#C9CDD1', '#CDA349'] : ['#C99A4B', '#D9B269']; return `<svg class="mn109" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="34" r="29" fill="#0003"/><circle cx="32" cy="31" r="29" fill="${a}"/><circle cx="32" cy="31" r="26" fill="none" stroke="#0002" stroke-width="1.5"/><circle cx="32" cy="31" r="20" fill="${b}"/><text x="32" y="38" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${d >= 100 ? 18 : 21}" fill="#3b2a0c">${d}</text></svg>`; };
const plata109 = d => d >= 1000 ? bill109(d) : mon109(d);
const fajo109 = L => { const b = L.filter(x => x[0] >= 1000), m = L.filter(x => x[0] < 1000), f = (A, k) => A.length ? `<div class="${k}">${A.map(([d, n]) => `<span class="${n > 5 ? 'h3' : n > 1 ? 'h2' : ''}" aria-label="${n} de ${clp(d)}">${plata109(d)}<b>${n}</b></span>`).join('')}</div>` : ''; return `<div class="fj109">${f(b, 'bb')}${f(m, 'mm')}</div>`; };
// El sobre, escrito a mano como lo escribes tú
const sobre109 = (nom, kg, m) => `<div class="so109" aria-hidden="true"><i></i><p>${esc(nom)}<br>${kg ? esc(kg) + '<br>' : ''}<b>${esc(m)}</b></p></div>`;
const pila109 = (t, n) => `<span class="pi109">${Array(Math.max(1, Math.min(4, n))).fill(caja108(...COL108(t))).join('')}</span>`;

function dibuja109(r) {
  if (!r || !dib109()) return;
  const val = t => num(String(t).replace(/[^\d]/g, ''));
  r.querySelectorAll('.bi99').forEach(e => { const L = [...e.children].map(s => [val(s.querySelector('small')?.textContent), num(s.querySelector('b')?.textContent)]).filter(x => COLB[x[0]] || x[0] < 1000); if (!L.length) return;
    const st = suma(L, x => x[0] * x[1]), ef = Math.round(saldos().efectivo), dif = st - ef; e.outerHTML = fajo109(L) + (Math.abs(dif) >= 1000 ? `<p class="ds109">Estos billetes suman ${clp(st)} y la caja dice ${clp(ef)}. Cuenta tu efectivo de nuevo.</p>` : ''); });
  r.querySelectorAll('.bil62').forEach(e => { const L = [...e.children].map(s => { const m = s.textContent.match(/(\d+)\s*×\s*\$([\d.]+)/); return m && [val(m[2]), num(m[1])]; }).filter(Boolean); if (L.length && L.length === e.children.length) e.outerHTML = fajo109(L); });
  r.querySelectorAll('.g64 .b64').forEach(e => { if (e.querySelector('svg')) return; const d = val(e.querySelector('span')?.textContent); if (COLB[d] || [500, 100, 50, 10].includes(d)) { e.insertAdjacentHTML('afterbegin', plata109(d)); e.classList.add('d109'); } });
  // Sobres
  const es = [...r.querySelectorAll('.card .sub')].find(x => /^\s*Escribe en el sobre:/.test(x.textContent));
  if (es && !r.querySelector('.so109')) { const p = es.querySelector('b').textContent.split(' · '), v = es.textContent.match(/Vales? N° .*/)?.[0] || ''; if (p.length > 1) es.closest('.card').outerHTML = `<div class="sb109"><small>Escríbelo así en el sobre</small>${sobre109(p[0], p.length > 2 ? p[1] : '', p[p.length - 1])}<small>${esc(v)}</small></div>`; }
  r.querySelectorAll('.sob67').forEach(e => { if (e.querySelector('.so109')) return; const t = e.querySelector('.t'); if (!t) return; const p = t.textContent.split(' · '); if (p.length < 2) return; t.outerHTML = sobre109(p[0], p.length > 2 ? p[1] : '', p[p.length - 1]); });
  r.querySelectorAll('.pg97').forEach(e => { if (!e.querySelector('.se109')) e.insertAdjacentHTML('beforeend', '<svg class="se109" viewBox="0 0 96 64" aria-hidden="true"><rect x="18" y="2" width="60" height="34" rx="2" fill="#D9822B"/><path d="M3 16h90v45H3z" fill="#E9D3AE"/><path d="M3 16l45 26 45-26" fill="#F3E2C5" stroke="#C9AE80" stroke-width="1.5"/></svg>'); });
  // Cajas apiladas
  r.querySelectorAll('.cj93[onclick="hojaStock()"]').forEach(e => { const s = stockCajas(); if (s.n === null || !s.col || e.querySelector('.ps109')) return;
    [...e.children].forEach(x => { if (!x.classList.contains('cj93-h') && !x.classList.contains('cj93-p')) x.remove(); });
    e.querySelector('.cj93-h').insertAdjacentHTML('afterend', `<span class="ps109">${S.cfg.tiposCaja.map(t => { const n = Math.max(0, num(s.col[t])); return `<span class="${n ? '' : 'no'}">${pila109(t, n)}<span><b>${n}</b><small>${esc(pl(t))}</small></span></span>`; }).join('')}</span>`); });
}
const _rn109 = render; render = function () { const r = _rn109.apply(this, arguments); document.documentElement.classList.toggle('dib', dib109()); try { dibuja109($('#app')); } catch (e) { console.error('v109', e); } return r; };
const _hj109 = hoja; hoja = function () { const r = _hj109.apply(this, arguments); setTimeout(() => { try { dibuja109($('#sheetIn')); } catch (e) { console.error('v109', e); } }, 0); return r; };

// ---------- Volver al diseño anterior ----------
// Un solo control: con dibujos, sin dibujos, o el primero de todos
function estilo109(k) { [DIB_ANT, REC_ANT].forEach(x => k === 'dib' ? localStorage.removeItem(x) : localStorage.setItem(x, '1')); elegirDiseno(k === 'cla' ? 'clasico' : 'nuevo'); render(); hojaTema(); }
const _ht109 = hojaTema;
hojaTema = function () { _ht109.apply(this, arguments); const e = $('#disSeg'); if (!e) return; const v = !disenoNuevo() ? 'cla' : dib109() ? 'dib' : 'sin';
  e.innerHTML = [['dib', 'Con dibujos'], ['sin', 'Sin dibujos'], ['cla', 'El primero']].map(([k, t]) => `<button type="button" class="${v === k ? 'on' : ''}" onclick="estilo109('${k}')">${t}</button>`).join('');
  e.insertAdjacentHTML('afterend', '<p class="sub">Solo cambia cómo se ve. Tus datos quedan igual.</p>'); };

document.head.insertAdjacentHTML('beforeend', `<style id="css109">
#rec109{margin:12px 0}.rec108 #rec109{margin:12px 14px}#rec109 .pi{padding:14px;border-radius:20px;background:var(--card);box-shadow:inset 0 0 0 2px var(--ac)}#rec109 p{margin:0}#rec109 p b{display:block;font-size:22px;letter-spacing:-.02em;line-height:1.15}#rec109 p span{display:block;margin-top:3px;font-size:16px;line-height:1.3;color:var(--tx2)}
#rec109 .pi>div{display:flex;gap:10px;margin-top:11px}#rec109 .pi button{flex:1;display:flex;align-items:center;justify-content:center;gap:9px;min-height:56px;border:0;border-radius:15px;background:color-mix(in srgb,var(--tx) 10%,transparent);color:var(--tx);font:inherit;cursor:pointer}#rec109 .pi button:active{transform:scale(.97)}#rec109 .pi button svg{width:40px;flex:none}#rec109 .fr{display:none}#rec109 .pi button b{font-size:17px}
#rec109 .ok{display:flex;align-items:center;justify-content:space-between;min-height:46px;padding:0 8px 0 16px;border-radius:23px;background:color-mix(in srgb,var(--ok) 20%,transparent)}#rec109 .ok b{font-size:17px}#rec109 .ok button{min-height:44px;padding:0 12px;border:0;background:none;color:var(--tx2);font:inherit;font-size:16px;text-decoration:underline;cursor:pointer}
.fj109{margin-top:10px}.fj109 .bb{display:grid;grid-template-columns:repeat(3,1fr);gap:12px 10px}.fj109 .mm{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.fj109 .bb+.mm{margin-top:16px}.fj109 span{display:block;text-align:center}.fj109 span>b{display:block;margin-top:9px;font-size:24px;line-height:1;letter-spacing:-.02em}.fj109 .bl109{display:block;width:100%}.fj109 .mn109{width:52px;height:52px}
.fj109 .bb .h2 svg{filter:drop-shadow(0 4px 0 #cfc4ba)}.fj109 .bb .h3 svg{filter:drop-shadow(0 4px 0 #d9cfc6) drop-shadow(0 5px 0 #b9aea4)}.fj109 .bb .h3>b{margin-top:16px}.oscuro .fj109 .bb .h2 svg{filter:drop-shadow(0 4px 0 #6c655f)}.oscuro .fj109 .bb .h3 svg{filter:drop-shadow(0 4px 0 #7d756e) drop-shadow(0 5px 0 #4f4944)}
.fj109 .bb span:only-child{grid-column:1/3}.fj109 .bb span:only-child>b{font-size:30px}
.ds109{margin:14px 0 0!important;font-size:16px;line-height:1.3;color:var(--bad)}
.b64.d109{text-align:center}.b64.d109 .bl109{display:block;width:100%;margin:0 0 8px}.b64.d109 .mn109{display:block;width:56px;height:56px;margin:0 auto 6px}
.so109{position:relative;width:min(100%,290px);margin:20px auto 12px;padding:62px 14px 14px;border-radius:3px;background:#E9D3AE;box-shadow:0 10px 22px rgba(40,20,5,.28);text-align:center}.so109:before{content:"";position:absolute;z-index:0;left:14%;right:14%;top:-14px;height:40px;border-radius:3px 3px 0 0;background:#D9822B}.so109 i{position:absolute;inset:0;z-index:1;border-radius:3px;background:linear-gradient(#E9D3AE,#E9D3AE)}.so109 i:before{content:"";position:absolute;left:0;right:0;top:0;height:60px;background:#C9AE80;clip-path:polygon(0 0,100% 0,50% 100%)}.so109 i:after{content:"";position:absolute;left:0;right:0;top:0;height:57px;background:#F3E2C5;clip-path:polygon(0 0,100% 0,50% 100%)}
.so109 p{position:relative;z-index:2;margin:0;font-family:"Bradley Hand","Segoe Print","Noteworthy","Comic Sans MS",cursive;font-weight:700;font-size:22px;line-height:1.3;color:#17348C}.so109 p b{font-size:29px}
#toast{width:max-content}
.sb109{text-align:center}.sb109 small{display:block;font-size:16px;color:var(--tx2)}
.pg97{position:relative}.se109{position:absolute;right:16px;bottom:16px;width:74px}.dib .pg97 .cj93-p{padding-right:88px}html:not(.dib) .se109{display:none}
.ps109{display:flex;gap:12px;margin-top:14px}.ps109>span{flex:1;display:flex;align-items:flex-end;gap:12px}.pi109{display:flex;flex-direction:column;width:74px}.pi109 svg{display:block;width:100%}.pi109 svg+svg{margin-top:-9px}.pi109 .fr{display:none}.ps109 b{display:block;font-size:34px;line-height:1;letter-spacing:-.03em}.ps109 small{font-size:16px;color:var(--tx2)}.ps109 .no .pi109{opacity:.35}
</style>`);
render();
