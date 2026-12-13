'use strict';
// v30: choferes guardados con autocompletar, y la patente se elige de tus vehículos.

function choferes() {
  S.cfg.choferes ||= [];
  const c = S.cfg.chofer || {};
  if (c.nombre && !S.cfg.choferes.some(x => normP(x.nombre) === normP(c.nombre))) S.cfg.choferes.push({ id: id(), nombre: c.nombre, rut: c.rut || '' });
  return S.cfg.choferes;
}
const buscarChofer = t => { const q = normP(t); if (!q) return null; return choferes().find(x => normP(x.nombre).startsWith(q)) || choferes().find(x => normP(x.nombre).includes(q)) || null; };
function tomarChofer(ch) {
  F.chofer = ch.nombre; F.rut = ch.rut || '';
  const a = $('#f_chofer'), r = $('#f_rut'); if (a) a.value = ch.nombre; if (r) r.value = F.rut;
  pintarAviso();
}
const _ae30 = avisoEntrega;
avisoEntrega = function (kid) {
  _ae30(kid);
  if (!F || !F._aviso) return;
  // Chofer con autocompletar
  const a = $('#f_chofer');
  if (a) {
    a.setAttribute('enterkeyhint', 'done'); a.setAttribute('autocomplete', 'off'); a.placeholder = 'Escribe y toca Listo';
    a.addEventListener('input', ev => {
      const t = a.value; F.chofer = t;
      if (ev.inputType && ev.inputType.startsWith('insert')) {
        const m = buscarChofer(t);
        if (m && normP(m.nombre).startsWith(normP(t)) && m.nombre.length > t.length) { a.value = m.nombre; a.setSelectionRange(t.length, m.nombre.length); }
      }
      pintarAviso();
    });
    a.addEventListener('keydown', ev => {
      if (ev.key !== 'Enter') return; ev.preventDefault();
      const m = buscarChofer(a.value);
      if (m) tomarChofer(m); else { F.chofer = a.value.trim().replace(/\s+/g, ' ').replace(/(^|\s)\S/g, s => s.toUpperCase()); a.value = F.chofer; pintarAviso(); }
      a.blur();
    });
    a.addEventListener('change', () => { const m = choferes().find(x => normP(x.nombre) === normP(a.value)); if (m) tomarChofer(m); });
    const L = choferes();
    if (L.length) a.insertAdjacentHTML('afterend', `<div class="chips" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${L.slice(0, 6).map(x => `<button type="button" class="btn s" style="width:auto;padding:0 12px" onclick="tomarChofer(S.cfg.choferes.find(c=>c.id==='${x.id}'))">${esc(x.nombre.split(' ')[0])}</button>`).join('')}</div>`);
  }
  // Patente: elegir de tus vehículos
  const p = $('#f_patente');
  if (p) {
    const V = S.cfg.vehiculos || [], act = V.find(v => (v.patente || '').toUpperCase() === String(F.patente || '').toUpperCase()) || vehAct();
    if (act && act.patente) F.patente = act.patente;
    const otro = F.patente && !V.some(v => (v.patente || '').toUpperCase() === F.patente.toUpperCase());
    p.insertAdjacentHTML('beforebegin', `<select id="f_vehAv" onchange="elegirVehAviso(this.value)">${V.map(v => `<option value="${v.id}" ${v === act && !otro ? 'selected' : ''}>${esc(v.nombre)}${v.patente ? ' · ' + esc(v.patente) : ' · sin patente'}</option>`).join('')}<option value="_otro" ${otro ? 'selected' : ''}>Otro vehículo</option></select>`);
    p.style.display = otro ? '' : 'none'; p.value = F.patente || '';
    const lp = p.previousElementSibling?.previousElementSibling; if (lp && lp.tagName === 'LABEL') lp.textContent = 'Vehículo';
    pintarAviso();
  }
};
function elegirVehAviso(vid) {
  const p = $('#f_patente');
  if (vid === '_otro') { p.style.display = ''; p.value = ''; F.patente = ''; p.focus(); pintarAviso(); return; }
  const v = (S.cfg.vehiculos || []).find(x => x.id === vid); if (!v) return;
  p.style.display = 'none'; F.patente = v.patente || ''; p.value = F.patente;
  if (!v.patente) toast('Ese vehículo no tiene patente. Agrégala en Vehículo y combustible.');
  pintarAviso();
}
// Al mandar el aviso, el chofer queda guardado
const _ga30 = guardarAviso;
guardarAviso = function () {
  if (F && F._aviso && String(F.chofer || '').trim()) {
    const L = choferes(), n = F.chofer.trim(), x = L.find(c => normP(c.nombre) === normP(n));
    if (x) x.rut = F.rut || x.rut; else L.push({ id: id(), nombre: n, rut: F.rut || '' });
  }
  return _ga30.apply(this, arguments);
};

render();
