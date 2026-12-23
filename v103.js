'use strict';
// v103: respaldo más seguro.
// 1) Volver a la copia de cualquier día (la nube guarda una por día, 60 días) y deshacer si no era la correcta.
// 2) Una app vacía o con la mitad de los registros no pisa el respaldo sin preguntar.
// 3) Copia de la semana: un archivo con todo y las fotos para guardar en iCloud, por si algún día falla la nube.
const RE103 = { k: 'fr-antes-volver', kn: 'fr-regs-nube', arch: null };
const regs103 = o => ['compras', 'ventas', 'movs', 'gastos', 'viajes', 'productores'].reduce((t, k) => t + ((o || {})[k] || []).length, 0);
const _se103 = subirEstado;
subirEstado = async function () {
  if (NB.rol !== 'dueno' || !NB.sucio || NB.restaurando || NB.subiendo) return _se103.apply(this, arguments);
  let antes = num(localStorage.getItem(RE103.kn)); const n = regs103(S);
  if (!antes && NB.ver > 0 && !tieneDatos(S)) antes = 999;  // aún no hay cuenta guardada: vacía nunca pisa
  if (antes > 5 && n < antes / 2 && RE103.ok !== n) {
    NB.error = 'Faltan registros: el respaldo quedó en pausa'; pintaNube(); return;
  }
  const v = NB.ver, r = await _se103.apply(this, arguments);
  if (NB.ver > v) localStorage.setItem(RE103.kn, n);
  return r;
};
async function subirIgual103() {
  if (!confirm(`Ahora tienes ${regs103(S)} registros y el último respaldo tenía ${localStorage.getItem(RE103.kn) || 'más'}.\n\n¿Los borraste tú y quieres respaldar así?`)) return;
  RE103.ok = regs103(S); NB.error = ''; NB.sucio = true; cerrar(); await subirEstado();
}
const _hn103 = hojaNube90;
hojaNube90 = function () {
  const r = _hn103.apply(this, arguments), pausa = /en pausa/.test(NB.error || ''), u = S.cfg.ultRespaldo;
  $('#sheetIn .nube88').insertAdjacentHTML('afterend', `${pausa ? `<div class="aviso">Faltan muchos registros en este teléfono. Para no perder nada, no toqué tu respaldo.</div><button class="btn p" onclick="hojaCopias()">Recuperar mis datos</button><button class="btn" onclick="subirIgual103()">Los borré yo, respaldar así</button>` : ''}
  <p class="sub">Cada cambio se respalda solo. Además queda una copia por día, de los últimos 60 días.</p>
  <button class="btn ${pausa ? '' : 'p'}" onclick="hojaCopias()">Volver a la copia de otro día</button>
  <div class="card"><b>Copia de la semana</b><p class="sub">Un archivo con todo y las fotos, para guardar en iCloud. ${u ? `La última fue el ${dma103(u)}.` : 'Todavía no guardas ninguna.'}</p><button class="btn" id="arch103" disabled>Preparando</button></div>`);
  preparar103(); return r;
};
const dma103 = f => new Date(f.slice(0, 10) + 'T12:00').toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
// El archivo se arma antes de tocar el botón: el iPhone solo deja compartir justo al tocar
async function preparar103() {
  try {
    const fotos = await fotoTodas(); RE103.arch = new File([JSON.stringify({ ...S, _fotos: fotos })], `frambuesa-copia-${HOY()}.json`, { type: 'application/json' });
    const b = $('#arch103'); if (!b) return; b.disabled = false; b.onclick = guardarCopia103; b.textContent = `Guardar copia, ${(RE103.arch.size / 1048576).toLocaleString('es-CL', { maximumFractionDigits: 1 })} MB`;
  } catch (e) { const b = $('#arch103'); if (b) b.textContent = 'No se pudo preparar'; }
}
async function guardarCopia103() {
  const f = RE103.arch; if (!f) return;
  try {
    if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f] });
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
  } catch (e) { if (e.name !== 'AbortError') toast('No se pudo guardar, prueba de nuevo'); return; }
  S.cfg.ultRespaldo = HOY(); guardar(); cerrar(); toast('Copia lista');
}
async function hojaCopias() {
  if (NB.rol !== 'dueno') return toast('Primero activa el respaldo con tu correo');
  hoja('<h3>Copias guardadas</h3><p class="sub">Buscando tus copias</p>');
  const { data, error } = await NB.sb.from('frambuesa_respaldos').select('dia,hora').order('dia', { ascending: false }).limit(60);
  const des = localStorage.getItem(RE103.k);
  hoja(`<h3>Copias guardadas</h3><p class="sub">Toca un día para ver qué tenía. Nada cambia hasta que confirmes.</p>
  ${des ? '<button class="btn" onclick="deshacer103()">Deshacer la última vuelta atrás</button>' : ''}
  ${error ? '<p class="sub">No se pudieron leer. Revisa la señal.</p>' : (data || []).map(x => `<button class="btn fila103" onclick="verCopia103('${esc(x.dia)}')"><span>${x.dia === HOY() ? 'Hoy' : dma103(x.dia)}</span><b>${new Date(x.hora).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false })}</b></button>`).join('') || '<p class="sub">Todavía no hay copias.</p>'}
  <button class="btn" onclick="cerrar()">Cerrar</button>`);
}
async function verCopia103(dia) {
  const { data, error } = await NB.sb.from('frambuesa_respaldos').select('data').eq('dia', dia).single(); if (error || !data) return toast('No se pudo leer esa copia');
  const o = data.data; RE103.sel = o; const f = (t, k) => `<tr><td>${t}</td><td>${(o[k] || []).length}</td><td>${(S[k] || []).length}</td></tr>`;
  hoja(`<h3>Copia del ${dma103(dia)}</h3><div class="card"><table class="t103"><tr><th></th><th>Esa copia</th><th>Ahora</th></tr>${f('Compras', 'compras')}${f('Ventas', 'ventas')}${f('Productores', 'productores')}${f('Movimientos de plata', 'movs')}${f('Gastos', 'gastos')}${f('Viajes', 'viajes')}</table></div>
  <p class="sub">Si vuelves a esta copia, se pierde lo que anotaste después. Puedes deshacerlo.</p>
  <button class="btn p" onclick="volver103('${esc(dia)}')">Volver a esta copia</button><button class="btn" onclick="hojaCopias()">Ver otro día</button>`);
}
async function poner103(o) {
  NB.restaurando = true; clearTimeout(NB.t); toast('Trayendo tus datos');
  localStorage.setItem(KEY, JSON.stringify(o)); localStorage.setItem(RE103.kn, regs103(o));
  try { await bajarFotos(o, true); } catch (e) {}
  location.reload();
}
async function volver103(dia) {
  if (!RE103.sel || !confirm(`¿Volver a la copia del ${dma103(dia)}?\n\nLo que anotaste después desaparece de la app. Si te equivocas, puedes deshacerlo.`)) return;
  try { localStorage.setItem(RE103.k, JSON.stringify(S)); } catch (e) { return toast('No hay espacio para guardar lo de ahora. No se cambió nada'); }
  await poner103(RE103.sel);
}
async function deshacer103() {
  const t = localStorage.getItem(RE103.k); if (!t || !confirm('¿Volver a como estaba antes de recuperar la copia?')) return;
  localStorage.removeItem(RE103.k); await poner103(JSON.parse(t));
}
V.m_respaldo = (f => () => f().replace('Los datos se guardan en este teléfono. Descarga un respaldo seguido.', 'Se respalda solo en internet. Aquí puedes guardar un archivo o recuperar desde uno.'))(V.m_respaldo);
document.head.insertAdjacentHTML('beforeend', `<style>.fila103{display:flex;justify-content:space-between;align-items:center}.fila103 span::first-letter{text-transform:uppercase}.fila103 b{color:var(--tx2);font-weight:500}.t103{width:100%;border-collapse:collapse;font-size:16px}.t103 td,.t103 th{padding:8px 0;text-align:right}.t103 td:first-child{text-align:left}.t103 th{color:var(--tx2);font-size:13px;font-weight:500}</style>`);
