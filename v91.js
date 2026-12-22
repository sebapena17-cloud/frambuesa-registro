'use strict';
// v91: cajas vacías en la casa por color. Se cuentan azules y verdes por separado, cada movimiento baja o sube su color,
// y al contar la app compara con lo anotado: dice cuántas faltan o sobran y qué visitas revisar.
const COL91 = () => S.cfg.tiposCaja || ['Verde', 'Azul'];
const plural91 = c => ({ Verde: 'verdes', Azul: 'azules' }[c] || c.toLowerCase());
const ordenStock91 = () => S.stockCajas.slice().sort((a, b) => (a.fecha + (a.ts || 0)).localeCompare(b.fecha + (b.ts || 0)));
const nomProd91 = i => prod(i)?.nombre || 'productor';

// Movimientos después de un conteo (o desde la primera vez que recibiste cajas, si nunca has contado)
function movs91(con, sinEste) {
  const L = ordenStock91().filter(m => m.id !== sinEste), out = [], add = (f, n, c, t, ref) => { if (n) out.push({ f, n, c: c || '', t, ref }); };
  const ini = con ? con.fecha : S.cajas.filter(m => m.mov === 'recibi' && m.tipo !== 'Pallet').map(m => m.fecha).sort()[0];
  if (!ini) return { out, ini: null };
  const ya = new Set(con?.antes || []), yaM = new Set(con?.antesMov || []), yaC = new Set(con?.antesCam || []), i = con ? L.findIndex(m => m.id === con.id) : -1;
  L.slice(i + 1).filter(m => m.mov !== 'conteo').forEach(m => add(m.fecha, (m.mov === 'sale' ? -1 : 1) * num(m.n), m.tipo, (m.mov === 'sale' ? 'Salieron ' : 'Entraron ') + num(m.n) + (m.nota ? ' · ' + m.nota : ''), `editStock('${m.id}')`));
  S.compras.filter(c => !ya.has(c.id) && c.fecha >= ini).forEach(c => {
    add(c.fecha, -num(c.bDejadas), c.tipoDej, `Le dejaste ${num(c.bDejadas)} a ${nomProd91(c.prodId)}`, `editCompra('${c.id}')`);
    add(c.fecha, num(c.bDevueltas), c.tipoDev, `${nomProd91(c.prodId)} te devolvió ${num(c.bDevueltas)}`, `editCompra('${c.id}')`);
  });
  S.cajas.filter(m => m.mov !== 'inicial' && m.tipo !== 'Pallet' && !yaM.has(m.id) && m.fecha >= ini).forEach(m => {
    const q = m.quien?.startsWith('e:') ? (comp(m.quien.slice(2))?.nombre || 'la planta') : nomProd91(m.quien?.slice(2)), en = m.mov === 'recibi';
    add(m.fecha, (en ? 1 : -1) * num(m.n), m.tipo, en ? `${q} te entregó ${num(m.n)}` : `Le pasaste ${num(m.n)} a ${q}`, `editCajaMov('${m.id}')`);
  });
  // Cambio de caja: la que se vacía vuelve a la casa y se usa una del otro color. El total no cambia.
  CC().filter(x => !yaC.has(x.id) && x.fecha >= ini && !(con && !con.antesCam && x.fecha <= con.fecha)).forEach(x => {
    add(x.fecha, num(x.n), x.de, `Cambio de caja: quedó vacía (${num(x.n)})`, `editCambioCaja('${x.id}')`);
    add(x.fecha, -num(x.n), x.a, `Cambio de caja: usaste ${num(x.n)}`, `editCambioCaja('${x.id}')`);
  });
  return { out: out.sort((a, b) => b.f.localeCompare(a.f)), ini };
}
function saldo91(con, sinEste) {
  const { out, ini } = movs91(con, sinEste), col = con && !con.nC ? null : Object.fromEntries(COL91().map(c => [c, num(con?.nC?.[c])]));
  let sin = 0; if (col) out.forEach(m => { if (m.c in col) col[m.c] += m.n; else sin += m.n; });
  return { n: num(con?.n) + suma(out, m => m.n), col, sin, movs: out, ini };
}
stockCajas = function () {
  const con = ordenStock91().filter(m => m.mov === 'conteo').pop() || null;
  if (!con) return { n: null, con: null, movs: [] };
  return { con, ...saldo91(con) };
};

// ---- Pantalla ----
const _hs91 = hojaStock;
hojaStock = function () {
  _hs91.apply(this, arguments);
  const s = stockCajas(), card = document.querySelector('#sheetIn .card'); if (!card) return;
  if (s.col) card.insertAdjacentHTML('beforeend', `<div class="col91">${COL91().map(c => `<div><i class="p91 ${c}"></i><b>${s.col[c]}</b><span>${plural91(c)}</span></div>`).join('')}</div>${s.sin ? `<div class="sub">${s.sin > 0 ? '+' : '−'}${Math.abs(s.sin)} anotadas sin color</div>` : ''}`);
  else if (s.con) card.insertAdjacentHTML('beforeend', '<p class="sub" style="margin:10px 0 0">Cuéntalas de nuevo para separar azules y verdes.</p>');
  const H = ordenStock91().filter(m => m.mov === 'conteo').reverse();
  if (H.length > 1) [...document.querySelectorAll('#sheetIn .btn')].pop()?.insertAdjacentHTML('beforebegin', `<h2 style="margin-left:4px">Conteos</h2>${H.map(m => `<div class="item" onclick="editStock('${m.id}')"><div><div class="t">${num(m.n)} cajas${m.nC ? ' · ' + COL91().map(c => num(m.nC[c]) + ' ' + plural91(c)).join(', ') : ''}</div><div class="d">${fec(m.fecha)}${m.dif ? ` · ${m.dif < 0 ? 'faltaban' : 'sobraban'} ${Math.abs(m.dif)}` : m.dif === 0 ? ' · calzó' : ''}${m.nota ? ' · ' + esc(m.nota) : ''}</div></div><div class="m">›</div></div>`).join('')}`);
};

const _es91 = editStock;
editStock = function (mid, mov) {
  _es91.apply(this, arguments);
  const n = $('#f_n'), lab = n?.previousElementSibling; if (!n) return;
  if (F.mov !== 'conteo') {   // entraron o salieron: de qué color
    F.tipo ||= COL91()[COL91().length - 1]; n.insertAdjacentHTML('afterend', seg('tipo', 'Color', COL91())); return;
  }
  F.nC ||= F.n === '' ? {} : null;
  const viejoSinColor = !F.nC; F.nC ||= {};
  n.style.display = 'none'; if (lab?.tagName === 'LABEL') lab.style.display = 'none';
  n.insertAdjacentHTML('afterend', `<div class="cnt91">${COL91().map(c => `<div><label><i class="p91 ${c}"></i> ${c === 'Azul' ? 'Azules' : c === 'Verde' ? 'Verdes' : esc(c)}</label><input inputmode="numeric" data-c91="${esc(c)}" placeholder="0" value="${F.nC[c] ?? ''}"></div>`).join('')}</div>
   ${viejoSinColor ? `<p class="sub">Este conteo era de ${num(F.n)} cajas sin separar por color.</p>` : ''}<div id="cmp91"></div>`);
  document.querySelectorAll('[data-c91]').forEach(i => i.oninput = () => { F.nC[i.dataset.c91] = i.value; F.n = String(suma(COL91(), c => num(F.nC[c]))); n.value = F.n; comparar91(); });
  comparar91();
};
const previo91 = () => { const k = m => m.fecha + (m.ts || 0); return ordenStock91().filter(m => m.mov === 'conteo' && m.id !== F.id && k(m) < k(F)).pop() || null; };
function comparar91() {
  const box = $('#cmp91'); if (!box) return;
  if (S.stockCajas.some(x => x.id === F.id)) { box.innerHTML = ''; return; }   // conteo ya guardado: no se vuelve a comparar
  const con = previo91(), e = saldo91(con, F.id); if (!e.ini) { box.innerHTML = ''; return; }
  const puesto = COL91().some(c => String(F.nC[c] ?? '') !== ''), d = num(F.n) - e.n;
  F.esperado = e.n; F.dif = puesto ? d : undefined;
  const cole = e.col && COL91().every(c => e.col[c] >= 0) ? ` (${COL91().map(c => e.col[c] + ' ' + plural91(c)).join(', ')})` : '';
  let h = `<div class="calc">Según lo anotado ${con ? 'desde el conteo del ' : 'desde el '}${fec(e.ini)} deberías tener ${e.n}${cole}.</div>`;
  if (puesto && d) {
    // Visitas en que no quedó anotado que dejaras cajas: lo más común cuando faltan
    const ya = new Set(con?.antes || []), V = d < 0 ? S.compras.filter(c => !ya.has(c.id) && c.fecha >= e.ini && !num(c.bDejadas)).sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 6) : [];
    h += `<div class="aviso"><b>${d < 0 ? 'Faltan' : 'Sobran'} ${Math.abs(d)}.</b> ${d < 0 ? 'Puede que hayas dejado cajas y no quedaran anotadas.' : 'Puede que te hayan pasado cajas y no quedaran anotadas.'} Si no lo encuentras, guarda igual: la app parte desde tu conteo.</div>
     ${V.length ? `<p class="sub" style="margin:10px 4px 4px">Visitas sin cajas dejadas anotadas. Toca la que quieras corregir:</p>${V.map(c => `<div class="item" onclick="editCompra('${c.id}')"><div><div class="t">${esc(nomProd91(c.prodId))}</div><div class="d">${fec(c.fecha)} · te entregó ${num(c.bandejas)} con fruta</div></div><div class="m">›</div></div>`).join('')}` : ''}`;
  } else if (puesto) h += '<div class="calc" style="color:var(--ok)">Calza justo.</div>';
  box.innerHTML = h;
}
const _gs91 = guardarStock;
guardarStock = function () {
  if (F.mov === 'conteo') {
    if (!COL91().some(c => String(F.nC?.[c] ?? '') !== '')) { if (!S.stockCajas.some(x => x.id === F.id)) return toast('Escribe cuántas azules y cuántas verdes'); F.nC = undefined; }
    else COL91().forEach(c => F.nC[c] = num(F.nC[c]));
    if (!F.antesCam && !S.stockCajas.some(x => x.id === F.id)) F.antesCam = CC().filter(x => x.fecha <= F.fecha).map(x => x.id);
  }
  return _gs91.apply(this, arguments);
};
document.head.insertAdjacentHTML('beforeend', `<style>
.p91{display:inline-block;width:12px;height:12px;border-radius:3px;background:var(--tx2);vertical-align:-1px}.p91.Azul{background:#2f6fde}.p91.Verde{background:#2f9e54}
.col91{display:flex;justify-content:center;gap:28px;margin-top:12px}.col91 div{display:flex;align-items:center;gap:6px}.col91 b{font-size:20px}
.cnt91{display:grid;grid-template-columns:1fr 1fr;gap:10px}.cnt91 input{width:100%}
</style>`);
render();
