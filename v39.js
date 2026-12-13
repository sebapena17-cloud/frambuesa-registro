'use strict';
// v39: cajas vacías en la casa. Se cuentan con foto y bajan solas al dejarle cajas a un productor.

S.stockCajas ||= [];
S.cfg.cajasMin ??= 20;

// Último conteo y todo lo que pasó después
function stockCajas() {
  const L = S.stockCajas.slice().sort((a, b) => (a.fecha + (a.ts || 0)).localeCompare(b.fecha + (b.ts || 0)));
  const ci = L.map(m => m.mov).lastIndexOf('conteo'), con = ci >= 0 ? L[ci] : null;
  if (!con) return { n: null, con: null, movs: [] };
  const antes = new Set(con.antes || []), movs = [];
  L.slice(ci + 1).forEach(m => movs.push({ f: m.fecha, n: m.mov === 'sale' ? -num(m.n) : num(m.n), t: (m.mov === 'sale' ? 'Salieron ' : 'Entraron ') + num(m.n) + (m.nota ? ' · ' + m.nota : ''), ref: `editStock('${m.id}')` }));
  S.compras.filter(c => !antes.has(c.id) && c.fecha >= con.fecha).forEach(c => {
    const p = prod(c.prodId)?.nombre || 'productor';
    if (num(c.bDejadas)) movs.push({ f: c.fecha, n: -num(c.bDejadas), t: `Le dejaste ${num(c.bDejadas)} a ${p}`, ref: `editCompra('${c.id}')` });
    if (num(c.bDevueltas)) movs.push({ f: c.fecha, n: num(c.bDevueltas), t: `${p} te devolvió ${num(c.bDevueltas)}`, ref: `editCompra('${c.id}')` });
  });
  // Cajas vacías que pasan de mano sin compra (la planta te entrega, le devuelves, etc.)
  const antesM = new Set(con.antesMov || []);
  S.cajas.filter(m => m.mov !== 'inicial' && m.tipo !== 'Pallet' && !antesM.has(m.id) && m.fecha >= con.fecha).forEach(m => {
    const quien = m.quien?.startsWith('e:') ? (comp(m.quien.slice(2))?.nombre || 'la planta') : (prod(m.quien?.slice(2))?.nombre || 'productor');
    const entra = m.mov === 'recibi';
    movs.push({ f: m.fecha, n: (entra ? 1 : -1) * num(m.n), t: entra ? `${quien} te entregó ${num(m.n)}` : `Le pasaste ${num(m.n)} a ${quien}`, ref: `editCajaMov('${m.id}')` });
  });
  movs.sort((a, b) => b.f.localeCompare(a.f));
  return { n: num(con.n) + suma(movs, m => m.n), con, movs };
}

const TIPOS_STOCK = [['Cajas', ''], ['Otra', '']];
const _rf39 = repintarFotos;
repintarFotos = function () {
  const b = $('#fotosBox'); if (!b || b.dataset.t !== 'stock') return _rf39();
  b.innerHTML = tiraFotos(TIPOS_STOCK);
  b.querySelectorAll('img[data-f]').forEach(i => fotoLeer(i.dataset.f).then(v => { if (v) i.src = v; }));
};

function hojaStock() {
  const s = stockCajas(), poco = s.n !== null && s.n <= num(S.cfg.cajasMin);
  hoja(`<h3>Cajas vacías en la casa</h3><p class="sub">Las que tienes listas para dejarle a los productores.</p>
   ${s.n === null ? `<div class="card"><p style="margin:0">Cuenta las cajas que tienes ahora y sácales una foto. Desde ahí la app las va descontando sola.</p></div>`
    : `<div class="card" style="text-align:center"><div class="big" style="color:${poco ? 'var(--bad)' : 'inherit'}">${s.n}</div><span class="sub">cajas vacías · contadas el ${fec(s.con.fecha)}</span>
       ${poco ? `<p style="margin:10px 0 0;color:var(--bad);font-weight:600">Te quedan pocas. Ve a buscar más.</p>` : ''}</div>`}
   <button class="btn p" onclick="editStock(null,'conteo')">Contar cajas</button>
   ${S.compradores.length ? `<button class="btn" onclick="cajasDePlanta()">La planta me entregó cajas</button>` : ''}
   <div class="row"><button class="btn" onclick="editStock(null,'entra')">Entraron cajas</button><button class="btn" onclick="editStock(null,'sale')">Salieron cajas</button></div>
   <label>Avisarme cuando queden</label><input inputmode="numeric" value="${num(S.cfg.cajasMin)}" onchange="S.cfg.cajasMin=num(this.value);guardar();hojaStock()">
   ${s.n !== null ? `<h2 style="margin-left:4px">Desde el conteo</h2>
    ${s.movs.length ? s.movs.map(m => `<div class="item" onclick="${m.ref}"><div><div class="t">${esc(m.t)}</div><div class="d">${fec(m.f)}</div></div><div class="m" style="color:${m.n < 0 ? 'var(--bad)' : 'var(--ok)'}">${m.n > 0 ? '+' : '−'}${Math.abs(m.n)}</div></div>`).join('') : '<p class="empty">Nada todavía.</p>'}
    <div class="item" onclick="editStock('${s.con.id}')"><div><div class="t">Conteo: ${num(s.con.n)} cajas</div><div class="d">${fec(s.con.fecha)}${(s.con.fotos || []).length ? ' · con foto' : ''}</div></div><div class="m">${num(s.con.n)}</div></div>` : ''}
   <button class="btn" style="margin-top:14px" onclick="cerrar()">Listo</button>`);
}

// La planta te pasa cajas vacías: queda en la cuenta con la planta (por color) y suma a las de la casa
function cajasDePlanta() {
  const e = S.compradores[0];
  editCajaMov(null, 'e:' + e.id, 'recibi');
  const sub = $('#sheetIn .sub'); if (sub) sub.textContent = 'Cajas vacías que te entregó la planta y te quedas tú. Se suman a las cajas de la casa y quedan anotadas como cajas que le debes a la planta.';
}
function editStock(mid, mov) {
  const m = mid ? S.stockCajas.find(x => x.id === mid) : null;
  F = m ? structuredClone(m) : { id: id(), fecha: HOY(), ts: Date.now(), mov, n: '', nota: '', fotos: [] };
  const tit = { conteo: 'Contar cajas', entra: 'Entraron cajas', sale: 'Salieron cajas' }[F.mov];
  const ayuda = { conteo: 'Cuenta las cajas vacías que tienes y sácales una foto. Esto reemplaza el número anterior.', entra: 'Por ejemplo, tu tata o la planta te pasaron cajas.', sale: 'Cajas que salieron sin compra, por ejemplo si devolviste algunas.' }[F.mov];
  hoja(`<h3>${tit}</h3><p class="sub">${ayuda}</p>
   ${inp('fecha', 'Fecha', { t: 'date' })}${inp('n', F.mov === 'conteo' ? 'Cuántas cajas vacías tienes' : 'Cuántas')}
   ${inp('nota', 'Detalle', { t: 'txt', ph: F.mov === 'entra' ? 'Ej: me las prestó mi tata' : 'Opcional' })}
   <label>Foto de las cajas${F.mov === 'conteo' ? '' : ' <small>opcional</small>'}</label><div id="fotosBox" data-t="stock"></div>
   ${pie(`guardarStock()`, m ? `quitar(S.stockCajas,'${m.id}','este registro');hojaStock()` : '')}`);
  repintarFotos();
}
function guardarStock() {
  if (!F.n && F.n !== 0 && F.mov === 'conteo') return toast('Falta la cantidad');
  if (F.mov !== 'conteo' && !num(F.n)) return toast('Falta la cantidad');
  if (F.mov === 'conteo' && !(F.fotos || []).length) { toast('Falta la foto de las cajas'); $('#fotosBox')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  if (F.mov === 'conteo' && !F.antes) { F.antes = S.compras.filter(c => c.fecha <= F.fecha).map(c => c.id); F.antesMov = S.cajas.filter(m => m.fecha <= F.fecha).map(m => m.id); }
  upsert(S.stockCajas, F); guardar(); toast(F.mov === 'conteo' ? 'Cajas contadas' : 'Anotado'); hojaStock();
}

// Inicio: fila en "Cómo va el negocio"
const _vi39 = V.inicio;
V.inicio = function () {
  const h = _vi39.apply(this, arguments), s = stockCajas(), poco = s.n !== null && s.n <= num(S.cfg.cajasMin);
  const fila = `<div class="f" onclick="hojaStock()"><span>Cajas vacías en la casa</span><b style="color:${poco ? 'var(--bad)' : 'inherit'}">${s.n === null ? 'Contar' : s.n}</b></div>`;
  return h.replace(/<div class="f" onclick="ir\('mas\/envases'\)">/, m => fila + m);
};
// Aviso cuando quedan pocas
const _al39 = alertas;
alertas = function () {
  const a = _al39.apply(this, arguments), s = stockCajas();
  if (s.n !== null && s.n <= num(S.cfg.cajasMin)) a.unshift(['bad', `Te quedan ${s.n} cajas vacías en la casa. Ve a buscar más antes de salir a comprar.`]);
  return a;
};
// También en la pantalla de Cajas
const _env39 = V.m_envases;
V.m_envases = function () {
  const s = stockCajas();
  return _env39.apply(this, arguments).replace('<main>', () => `<main><div class="item" onclick="hojaStock()"><div><div class="t">Cajas vacías en la casa</div><div class="d">${s.n === null ? 'Cuéntalas y sácales una foto' : 'Contadas el ' + fec(s.con.fecha)}</div></div><div class="m">${s.n === null ? '' : s.n}</div></div>`);
};
render();
