'use strict';
// v92: "Dejar cajas": cuántas de cada color, y quién pagó el petróleo del viaje (tú, a medias o fue gratis).
const QUIEN92 = [['Todo yo', 'Lo pagué yo'], ['A medias', 'A medias'], ['Gratis, iba igual', 'Fue gratis']];
const _dc92 = dejarCajas;
dejarCajas = function () {
  _dc92.apply(this, arguments);
  F.nC = {}; F.comb = 'Todo yo';
  const n = $('#f_n'), lab = n?.previousElementSibling, s = stockCajas(); if (!n) return;
  n.style.display = 'none'; if (lab?.tagName === 'LABEL') lab.style.display = 'none';
  n.insertAdjacentHTML('afterend', `<label>Cuántas cajas de cada una</label><div class="cnt91">${COL91().map(c => `<div><label><i class="p91 ${c}"></i> ${c === 'Azul' ? 'Azules' : c === 'Verde' ? 'Verdes' : esc(c)}${s.col ? ` <small>tienes ${s.col[c]}</small>` : ''}</label><input inputmode="numeric" data-d92="${esc(c)}" placeholder="0"></div>`).join('')}</div>`);
  document.querySelectorAll('[data-d92]').forEach(i => i.oninput = () => { F.nC[i.dataset.d92] = i.value; F.n = String(suma(COL91(), c => num(F.nC[c]))); n.value = F.n; });
};
const _pv92 = pintarDcViaje;
pintarDcViaje = function () {
  _pv92.apply(this, arguments);
  const c = $('#dcCosto'); if (!c || F.viaje !== 'solo') return;
  c.insertAdjacentHTML('beforebegin', `<label>¿Quién pagó el petróleo?</label><div class="seg" id="seg92">${QUIEN92.map(([k, l]) => `<button type="button" class="${(F.comb || 'Todo yo') === k ? 'on' : ''}" onclick="F.comb='${k}';[...this.parentNode.children].forEach(b=>b.classList.remove('on'));this.classList.add('on');pintarDcCosto()">${l}</button>`).join('')}</div>`);
};
pintarDcCosto = function () {
  const c = $('#dcCosto'); if (!c) return;
  const full = flete(num(F.km)), pago = Math.round(full * (COMB[F.comb] ?? 1));
  c.innerHTML = !num(F.km) ? '' : pago === full ? `Petróleo del viaje: <b>${clp(full)}</b>` : `Pagas tú: <b>${clp(pago)}</b>. El viaje costó ${clp(full)}.`;
};
const _gd92 = guardarDejar;
guardarDejar = function () {
  const D = COL91().map(c => [c, num(F.nC?.[c])]).filter(x => x[1] > 0), comb = F.comb || 'Todo yo';
  if (!String(F.nombreP || '').trim()) return toast('Elige el productor');
  if (!D.length) return toast('Escribe cuántas azules o verdes le dejaste');
  const fid = F.id, nc = S.cajas.length, nv = S.viajes.length, total = suma(D, x => x[1]), s = stockCajas();
  // Cada color queda como un registro propio, así baja del color que corresponde
  F.n = String(D[0][1]); F.tipo = D[0][0]; delete F.nC; delete F.comb;
  _gd92.apply(this, arguments);
  if (S.cajas.length === nc) return;
  const o = S.cajas.find(x => x.id === fid);
  D.slice(1).forEach(([c, n]) => S.cajas.push({ ...structuredClone(o), id: id(), n: String(n), tipo: c, km: '', viaje: 'paso' }));
  if (S.viajes.length > nv) {
    const v = S.viajes[S.viajes.length - 1], full = flete(v.km);
    Object.assign(v, { comb, fleteFull: full, fullKm: num(v.km), fleteMonto: Math.round(full * (COMB[comb] ?? 1)) });
  }
  guardar(); render();
  toast(`Le dejaste ${D.map(([c, n]) => `${n} ${n === 1 ? c.toLowerCase() : plural91(c)}`).join(' y ')} a ${prod(o.quien.slice(2)).nombre}`);
  if (s.n !== null && s.n - total < 0) setTimeout(() => toast('Revisa el conteo: te quedarían menos de 0 cajas en la casa'), 2300);
};
