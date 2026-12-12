'use strict';
// v13: productor más simple, buscador de productor al recibir, anotar primero y foto del vale al final,
// foto de la carga obligatoria y botón X para cerrar cualquier ventana.

document.head.insertAdjacentHTML('beforeend', `<style>
.xCerrar{position:sticky;top:0;float:right;z-index:3;width:40px;height:40px;margin:-4px -4px 0 8px;border:0;border-radius:50%;background:var(--card2);color:var(--tx2);display:grid;place-items:center;cursor:pointer}
.xCerrar svg{width:18px;height:18px}
.sug{background:var(--card);border-radius:12px;margin-top:6px;overflow:hidden}
.sug button{display:flex;justify-content:space-between;align-items:center;width:100%;min-height:50px;padding:10px 14px;border:0;border-top:.5px solid var(--line);background:none;font:500 16px -apple-system,system-ui;color:var(--tx);text-align:left}
.sug button:first-child{border-top:0}
.sug button small{color:var(--tx2);font-size:13px}
.sug button.nuevo{color:var(--ac);font-weight:600}
.prodOk{display:flex;align-items:center;gap:8px;background:var(--card);border-radius:12px;padding:12px 14px;margin-top:6px}
.prodOk b{flex:1}.prodOk button{border:0;background:none;color:var(--ac);font:600 15px -apple-system,system-ui}
.paso{font-size:13px;font-weight:600;color:var(--tx2);margin:24px 2px 6px}
</style>`);

// ---------- Botón X en todas las ventanas ----------
const _hoja13 = hoja;
hoja = function (html) {
  _hoja13(`<button type="button" class="xCerrar" onclick="cerrar()" aria-label="Cerrar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>` + html);
  $('#sheet .in').scrollTop = 0;
};

// ---------- Productor: solo lo necesario ----------
editProd = function (pid, luegoCompra) {
  const p = pid ? S.productores.find(x => x.id === pid) : null;
  F = p ? structuredClone(p) : { id: id(), nombre: '', rut: '', sag: '', sagVence: '', sector: '', comuna: 'Coihueco', tel: '', correo: '', km: '', precio: S.cfg.precioKg, pago: 'Efectivo', banco: '', tipoCta: '', nCta: '', nota: '' };
  F.pago ||= F.nCta ? 'Transferencia' : 'Efectivo';
  pintarProd(!!p, luegoCompra);
};
function pintarProd(existe, luego) {
  hoja(`<h3>${existe ? 'Editar productor' : 'Nuevo productor'}</h3>
  ${inp('nombre', 'Nombre completo', { t: 'txt' })}${inp('rut', 'RUT', { t: 'txt', ph: '12.345.678-9' })}
  <div class="row"><div>${inp('sag', 'Código SAG', { t: 'txt' })}</div><div>${inp('sagVence', 'Vence', { t: 'date' })}</div></div>
  ${inp('tel', 'WhatsApp', { t: 'txt', ph: '+56 9 ...' })}${inp('correo', 'Correo', { t: 'txt', ph: 'Si tiene' })}
  ${inp('sector', 'Sector', { t: 'txt', ph: 'Dónde está el huerto' })}
  <div class="row"><div>${inp('km', 'Km ida y vuelta')}</div><div>${inp('precio', 'Precio por kilo')}</div></div>
  <label>Cómo le pagas</label><div class="seg">${['Efectivo', 'Transferencia'].map(o => `<button type="button" class="${F.pago === o ? 'on' : ''}" onclick="F.pago='${o}';pintarProd(${existe},${!!luego})">${o}</button>`).join('')}</div>
  ${F.pago === 'Transferencia' ? `${inp('banco', 'Banco', { t: 'txt' })}<div class="row"><div>${inp('tipoCta', 'Tipo de cuenta', { t: 'txt', ph: 'RUT, vista, corriente' })}</div><div>${inp('nCta', 'N° de cuenta', { t: 'txt' })}</div></div>` : ''}
  ${inp('nota', 'Notas', { t: 'txt' })}
  ${pie(`guardarProd(${!!luego})`, existe ? `borrarProd('${F.id}')` : '')}`);
}

// ---------- Buscar productor escribiendo ----------
const normP = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
function lev(a, b) { const m = a.length, n = b.length; if (!m || !n) return m || n; let p = [...Array(n + 1).keys()]; for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }
function buscarProd(q) {
  const t = normP(q); if (!t) return [];
  return S.productores.map(p => {
    const n = normP(p.nombre), pal = n.split(' '), qs = t.split(' ');
    let s = n === t ? 0 : n.startsWith(t) ? 1 : n.includes(t) ? 2 : qs.every(w => pal.some(x => x.startsWith(w))) ? 2.5 : 9;
    if (s === 9) { const d = Math.min(lev(t, n), ...qs.map(w => Math.min(...pal.map(x => lev(w, x.slice(0, Math.max(w.length, 3))))))); if (d <= (t.length > 5 ? 2 : 1)) s = 3 + d; }
    return { p, s };
  }).filter(x => x.s < 9).sort((a, b) => a.s - b.s).slice(0, 5).map(x => x.p);
}
const titulo = t => String(t).trim().replace(/\s+/g, ' ').toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase());
function cajaProd() {
  const el = $('#buscaProd'); if (!el) return;
  if (F._prodOk) {
    const p = prod(F.prodId);
    el.innerHTML = `<label>Productor</label><div class="prodOk"><b>${esc(p.nombre)}</b><small class="sub">${clp(num(p.precio))}/kg</small><button type="button" onclick="F._prodOk=false;cajaProd();setTimeout(()=>$('#qProd').focus(),50)">Cambiar</button></div>`;
  } else {
    el.innerHTML = `<label>Productor</label><input id="qProd" placeholder="Escribe el nombre" autocomplete="off" value="${esc(F._qProd || '')}" oninput="F._qProd=this.value;sugProd()"><div class="sug" id="sugProd"></div>`;
    sugProd();
  }
}
function sugProd() {
  const q = F._qProd || '', L = buscarProd(q), box = $('#sugProd'); if (!box) return;
  const exacto = L.some(p => normP(p.nombre) === normP(q));
  box.innerHTML = L.map(p => `<button type="button" onclick="tomarProd('${p.id}')">${esc(p.nombre)}<small>${p.sector ? esc(p.sector) + ' · ' : ''}${clp(num(p.precio))}/kg</small></button>`).join('')
    + (normP(q).length >= 3 && !exacto ? `<button type="button" class="nuevo" onclick="prodNuevoRapido()">${L.length ? "Es otra persona: agregar a " : "Agregar a "}${esc(titulo(q))}</button>` : '');
}
function tomarProd(pid) { elegirProd(pid); }
function prodNuevoRapido() {
  const n = titulo(F._qProd || ''); if (!n) return;
  const p = { id: id(), nombre: n, rut: '', sag: '', comuna: 'Coihueco', precio: S.cfg.precioKg, pago: 'Efectivo' };
  upsert(S.productores, p);
  const s = $('#sheetIn select'); if (s) s.insertAdjacentHTML('beforeend', `<option value="${p.id}">${esc(n)}</option>`);
  tomarProd(p.id); toast(n + ' agregado. Completa su RUT y SAG después.');
}

// ---------- Recibir: anotar primero, foto del vale al final ----------
const _ec13 = editCompra;
editCompra = function (cid, pidPre, pre) {
  _ec13(cid, pidPre, pre);
  if (!F || !$('#calcC')) return;
  if (!F._nuevo || pidPre) F._prodOk = true;
  const s = $('#sheetIn select'); if (!s) return;
  s.style.display = 'none'; s.previousElementSibling.style.display = 'none';
  s.insertAdjacentHTML('beforebegin', '<div id="buscaProd"></div>');
  cajaProd();
  // la foto del vale y las de respaldo van al final, antes de guardar
  const g = [...document.querySelectorAll('#sheetIn .btn.p')].find(b => b.textContent.trim() === 'Guardar');
  const vb = $('#valeBox'), fb = $('#fotosBox');
  if (g && vb) {
    g.insertAdjacentHTML('beforebegin', `<p class="paso">Al final: escribe los resultados en el vale y sácale foto</p>`);
    const ref = g.previousElementSibling;
    ref.after(vb); if (fb) vb.after(fb);
    vb.querySelectorAll('label.btn').forEach(l => { if (/Agregar foto del vale/.test(l.textContent)) { l.classList.add('p'); l.childNodes[0].textContent = 'Sacar foto del vale'; } });
  }
};
const _pv13 = pintarVale;
pintarVale = function () {
  _pv13();
  $('#valeBox')?.querySelectorAll('label.btn').forEach(l => { if (/Agregar foto del vale/.test(l.textContent)) { l.classList.add('p'); l.childNodes[0].textContent = 'Sacar foto del vale'; } });
};
const _gc13 = guardarCompra;
guardarCompra = function () {
  if (F && !S.compras.some(c => c.id === F.id)) {
    if (!F._prodOk) { toast('Elige el productor'); $('#buscaProd')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (!F.fotoVale) { toast('Falta la foto del vale'); $('#valeBox')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  }
  return _gc13.apply(this, arguments);
};
nuevaRecepcion = function () { F = null; editCompra(); };

// ---------- Carga: sin foto no se cierra ni se avisa ----------
const _gk13 = guardarCarga;
guardarCarga = function (cerrarla, reabrir) {
  if (cerrarla && !reabrir && F && !(F.fotos || []).length) { toast('Falta la foto de la carga'); $('#fotosBox')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  return _gk13.apply(this, arguments);
};
const _av13 = avisoEntrega;
avisoEntrega = function (kid) {
  const k = cargas().find(x => x.id === kid);
  if (k && !(k.fotos || []).length) {
    F = null;
    return hoja(`<h3>Foto de la carga</h3><p class="sub">Antes de avisar a la planta, sácale una foto a la carga completa arriba de la camioneta.</p>
    <label class="btn p">Sacar foto de la carga<input type="file" accept="image/*" capture="environment" hidden onchange="fotoCarga('${kid}',this.files[0])"></label>
    <button class="btn" onclick="cerrar()">Cancelar</button>`);
  }
  return _av13(kid);
};
async function fotoCarga(kid, file) {
  if (!file) return;
  const k = cargas().find(x => x.id === kid); if (!k) return;
  const d = await comprimir(file, 1400), fid = 'f' + id(); await fotoGuardar(fid, d);
  (k.fotos ||= []).push({ id: fid, tipo: 'Carga completa', ts: new Date().toISOString() }); guardar();
  toast('Foto de la carga guardada'); avisoEntrega(kid);
}


// Los botones de productores frecuentes también confirman; sin confirmar, ninguno aparece marcado
const _ep13 = elegirProd;
elegirProd = function (pid) { _ep13(pid); if (F) { F._prodOk = true; F._qProd = ''; cajaProd(); } };
const _cp13 = cajaProd;
cajaProd = function () { _cp13(); if (F && !F._prodOk) document.querySelectorAll('#chipsProd button').forEach(b => b.classList.remove('on')); };

render();

// Autocompletar: al escribir se completa el nombre más parecido y con Enter (o "Listo" en el iPhone) se elige
const _cp13b = cajaProd;
cajaProd = function () {
  _cp13b();
  const i = $('#qProd'); if (!i) return;
  i.setAttribute('enterkeyhint', 'done'); i.setAttribute('autocapitalize', 'words'); i.setAttribute('autocorrect', 'off'); i.setAttribute('spellcheck', 'false');
  i.oninput = e => {
    const borrando = /delete/.test(e.inputType || '');
    const escrito = i.value.slice(0, i.selectionStart);
    F._qProd = escrito; sugProd();
    const p = buscarProd(escrito)[0];
    if (!borrando && p && normP(p.nombre).startsWith(normP(escrito)) && escrito.length >= 2 && p.nombre.length > escrito.length) {
      i.value = p.nombre;
      i.setSelectionRange(escrito.length, i.value.length);
    }
  };
  i.onkeydown = e => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const q = (i.selectionStart < i.value.length) ? i.value : (F._qProd || i.value);
    const p = buscarProd(q)[0];
    if (p) tomarProd(p.id); else if (normP(q).length >= 3) { F._qProd = q; prodNuevoRapido(); }
    i.blur();
  };
};
const _sp13 = sugProd;
sugProd = function () {
  _sp13();
  const b = $('#sugProd button'); if (b && !b.classList.contains('nuevo')) b.insertAdjacentHTML('beforeend', '');
  if (b) b.style.background = 'var(--card2)';
};
render();
