'use strict';
// v88: Respaldo automático en internet (Supabase) y modo secretaria.
// Dueño: cada cambio se sube solo (datos y fotos). Teléfono nuevo: entra con su correo y se restaura todo.
// Secretaria: entra con su correo, ve todo actualizado y no puede cambiar nada (lo bloquea el servidor y la app).
const NUBE = { url: 'https://ylogzutmlopekoeidyzx.supabase.co', key: IA_ANON, bucket: 'frambuesa-fotos' };
const NB = { sb: null, rol: null, email: null, ver: num(localStorage.getItem('fr-ver')), sucio: false, subiendo: false, ult: localStorage.getItem('fr-ult') || '', pend: 0, error: '', t: null };
const DEV = localStorage.getItem('fr-dev') || (() => { const d = 'tel-' + Math.random().toString(36).slice(2, 8); localStorage.setItem('fr-dev', d); return d; })();
const subidas = () => new Set(JSON.parse(localStorage.getItem('fr-fotos-subidas') || '[]'));
const marcarSubida = id => { const s = subidas(); s.add(id); localStorage.setItem('fr-fotos-subidas', JSON.stringify([...s])); };

async function nbCliente() {
  if (NB.sb) return NB.sb;
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm');
  NB.sb = createClient(NUBE.url, NUBE.key, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'fr-auth' } });
  return NB.sb;
}
async function nbIniciar() {
  try {
    const sb = await nbCliente(); const { data, error: eS } = await sb.auth.getSession(); if (!(data && data.session) && (eS || !navigator.onLine) && localStorage.getItem('fr-auth')) throw eS || new Error('sin internet'); const u = data && data.session && data.session.user;
    if (!u) { pintaNube(); return; }
    NB.email = u.email; const r = await sb.rpc('fr_rol'); if (r.error) throw r.error; NB.rol = r.data || null;
    if (NB.rol === 'secretaria') return entrarSecretaria();
    if (NB.rol === 'dueno') return entrarDueno();
    NB.error = 'Este correo no tiene acceso a Mi Frambuesa.'; pintaNube();
  } catch (e) { NB.error = 'Sin conexión con el respaldo'; pintaNube(); }
}
// ---------- Dueño ----------
const tieneDatos = o => o && ((o.compras || []).length + (o.ventas || []).length + (o.movs || []).length) > 0;
async function entrarDueno() {
  const sb = NB.sb, { data: fila } = await sb.from('frambuesa_estado').select('version,actualizado,dispositivo').eq('id', 'principal').maybeSingle();
  if (fila && fila.version > NB.ver) {
    if (!tieneDatos(S)) return restaurar('Este teléfono está vacío. Trayendo tus datos de internet...');
    if (fila.dispositivo !== DEV && confirm(`En internet hay datos más nuevos (guardados el ${new Date(fila.actualizado).toLocaleString('es-CL')} desde otro teléfono).\n\n¿Traerlos a este teléfono? (Cancelar = dejar lo de este teléfono y subirlo encima)`)) return restaurar('Trayendo tus datos de internet...');
  }
  NB.sucio = true; programarSubida(500); subirFotos(); pintaNube();
}
async function restaurar(msg) {
  toast(msg); NB.restaurando = true;
  const { data, error } = await NB.sb.from('frambuesa_estado').select('data,version').eq('id', 'principal').single();
  if (error || !data) { NB.restaurando = false; return toast('No se pudo traer el respaldo'); }
  localStorage.setItem(KEY, JSON.stringify(data.data)); NB.ver = data.version; localStorage.setItem('fr-ver', data.version);
  await bajarFotos(data.data, true);
  NB.restaurando = false; location.reload();
}
function programarSubida(ms = 4000) { clearTimeout(NB.t); NB.t = setTimeout(subirEstado, ms); }
async function subirEstado() {
  if (NB.rol !== 'dueno' || NB.restaurando || NB.subiendo || !NB.sucio) return;
  if (!navigator.onLine) { NB.error = 'Sin señal: se sube al volver la señal'; pintaNube(); return; }
  NB.subiendo = true; NB.sucio = false;
  try {
    const v = NB.ver + 1, ahora = new Date().toISOString();
    const { error } = await NB.sb.from('frambuesa_estado').upsert({ id: 'principal', data: S, version: v, actualizado: ahora, dispositivo: DEV });
    if (error) throw error;
    NB.ver = v; localStorage.setItem('fr-ver', v); NB.ult = ahora; localStorage.setItem('fr-ult', ahora); NB.error = '';
  } catch (e) { NB.sucio = true; NB.error = 'No se pudo subir, se reintenta solo'; setTimeout(() => programarSubida(1), 30000); }
  NB.subiendo = false; pintaNube(); subirFotos();
}
function idsFotos(o) {
  const L = new Set(), ve = x => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) return x.forEach(ve);
    for (const [k, v] of Object.entries(x)) { if (typeof v === 'string' && /^(foto|_foto|fotoVale)$/.test(k) && v && v !== '__pend') L.add(v);
      else if ((k === 'fotos' || k === 'fotosEntrega') && Array.isArray(v)) v.forEach(f => { if (typeof f === 'string') L.add(f); else if (f && f.id) L.add(f.id); });
      else if (v && typeof v === 'object') ve(v); } };
  ve(o); return [...L];
}
const aBlob = d => fetch(d).then(r => r.blob());
async function subirFotos() {
  if (NB.rol !== 'dueno' || NB.subFotos) return; NB.subFotos = true;
  try {
    const ya = subidas(), L = idsFotos(S).filter(id => !ya.has(id)); NB.pend = L.length; pintaNube();
    for (const id of L) {
      if (!navigator.onLine) break;
      const d = await fotoLeer(id); if (!d) { marcarSubida(id); NB.pend--; continue; }
      const { error } = await NB.sb.storage.from(NUBE.bucket).upload(id + '.jpg', await aBlob(d), { contentType: 'image/jpeg', upsert: true });
      if (error && !/exists/i.test(error.message || '')) { NB.error = 'Fotos: se reintenta luego'; break; }
      marcarSubida(id); NB.pend--; pintaNube();
    }
  } catch (e) {}
  NB.subFotos = false; pintaNube();
}
async function bajarFotos(o, conAviso) {
  const L = idsFotos(o); let n = 0;
  for (const id of L) {
    if (await fotoLeer(id)) continue;
    const { data } = await NB.sb.storage.from(NUBE.bucket).download(id + '.jpg'); if (!data) continue;
    const d = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(data); });
    await fotoGuardar(id, d); marcarSubida(id); n++;
    if (conAviso && n % 10 === 0) toast(`Fotos: ${n} de ${L.length}`);
  }
  return n;
}
// Cada guardado del dueño se sube solo
const _g88 = guardar;
guardar = function () { const r = _g88.apply(this, arguments); if (NB.rol === 'dueno') { NB.sucio = true; programarSubida(); } return r; };
window.addEventListener('online', () => { if (NB.rol === 'dueno') { NB.sucio = true; programarSubida(500); subirFotos(); } });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && NB.rol === 'dueno' && NB.sucio) subirEstado(); if (document.visibilityState === 'visible' && NB.rol === 'secretaria') refrescarSec(); });

// ---------- Secretaria ----------
async function entrarSecretaria() {
  document.body.classList.add('ro88');
  guardar = function () { };  // nunca escribe nada
  await refrescarSec(true);
  setInterval(refrescarSec, 30000);
  pintaNube();
}
async function refrescarSec(primera) {
  if (NB.rol !== 'secretaria') return;
  const { data: f } = await NB.sb.from('frambuesa_estado').select('version').eq('id', 'principal').maybeSingle();
  if (!f || (!primera && f.version === NB.ver)) return;
  const { data } = await NB.sb.from('frambuesa_estado').select('data,version,actualizado').eq('id', 'principal').single();
  if (!data) return;
  NB.ver = data.version; NB.ult = data.actualizado;
  for (const k of Object.keys(S)) delete S[k]; Object.assign(S, data.data);
  render(); pintaNube();
  bajarFotos(data.data).then(n => { if (n) { render(); } });
}
// bloquear edición: botones de guardar/borrar/editar y formularios
document.head.insertAdjacentHTML('beforeend', `<style>
body.ro88 #sheetIn input,body.ro88 #sheetIn select,body.ro88 #sheetIn textarea{pointer-events:none;opacity:.85}
body.ro88 .btn.p:not(.ro-ok),body.ro88 [onclick*="guardar"],body.ro88 [onclick*="borrar"],body.ro88 [onclick*="quitar"],body.ro88 [onclick*="editMov(null"],body.ro88 [onclick*="editGasto("],body.ro88 [onclick*="editDeuda("],body.ro88 .acc3,body.ro88 .x87,body.ro88 .x76,body.ro88 label.btn,body.ro88 [onclick*="Editar"],body.ro88 .bol-sep~*{display:none!important}
#nb88{position:fixed;left:0;right:0;top:0;z-index:12;padding:calc(4px + env(safe-area-inset-top)) 12px 4px;font-size:12px;text-align:center;font-weight:600;pointer-events:none}
#nb88.sec{background:#1d3270;color:#fff}
.nube88 .f{display:flex;justify-content:space-between;padding:6px 0}
</style>`);
// Botón de capturar foto en la barra (Recibir) también oculto para la secretaria
document.head.insertAdjacentHTML('beforeend', '<style>body.ro88 nav .fab, body.ro88 nav button[onclick*="Recib"], body.ro88 nav [onclick*="editCompra"]{visibility:hidden}</style>');

// ---------- Pantalla y aviso ----------
const haceTxt = iso => { if (!iso) return 'nunca'; const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 1 ? 'recién' : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} días`; };
function pintaNube() {
  let b = document.getElementById('nb88');
  if (NB.rol === 'secretaria') { if (!b) { b = document.createElement('div'); b.id = 'nb88'; document.body.appendChild(b); } b.className = 'sec'; b.textContent = `Solo lectura · datos de Sebastián actualizados ${haceTxt(NB.ult)}`; }
  const c = document.getElementById('nubeCard'); if (c) c.outerHTML = tarjetaNube();
}
function tarjetaNube() {
  const viejo = NB.rol === 'dueno' && (!NB.ult || Date.now() - new Date(NB.ult) > 86400000);
  if (NB.rol === 'dueno') return `<div class="card nube88" id="nubeCard"><b>Respaldo en internet</b>
    <div class="f"><span>Último respaldo</span><b style="color:${viejo ? 'var(--bad)' : 'var(--ok)'}">${haceTxt(NB.ult)}</b></div>
    ${NB.pend ? `<div class="f"><span>Fotos por subir</span><b>${NB.pend}</b></div>` : '<div class="f"><span>Fotos</span><b style="color:var(--ok)">todas arriba</b></div>'}
    ${NB.error ? `<div class="sub" style="color:var(--warn)">${esc(NB.error)}</div>` : ''}
    <div class="sub">${esc(NB.email || '')}</div>
    <button class="btn" onclick="NB.sucio=true;subirEstado()">Respaldar ahora</button>
    <button class="btn" onclick="hojaSecretaria()">Acceso de la secretaria</button></div>`;
  if (NB.rol === 'secretaria') return `<div class="card nube88" id="nubeCard"><b>Modo secretaria</b><div class="sub">Ves todo lo de Sebastián, actualizado solo. No puedes cambiar nada.</div><button class="btn ro-ok" onclick="refrescarSec(true)">Actualizar ahora</button><button class="btn ro-ok" onclick="salirNube()">Salir</button></div>`;
  return `<div class="card nube88" id="nubeCard"><b>Respaldo en internet</b><div class="sub" style="color:var(--bad)">${NB.error ? esc(NB.error) : 'Tus datos están solo en este teléfono.'}</div>
    <button class="btn p ro-ok" onclick="hojaEntrar()">Activar respaldo (entrar con mi correo)</button></div>`;
}
function hojaEntrar() {
  hoja(`<h3>Entrar con tu correo</h3><p class="sub">Te llega un código de 8 números al correo. Se hace una sola vez en cada teléfono.</p>
  <label>Correo</label><input id="nbMail" type="email" inputmode="email" autocomplete="email" placeholder="tu@correo.cl">
  <button class="btn p ro-ok" onclick="mandarCodigo()">Mandar código</button>
  <div id="nbCod" style="display:none"><label>Código</label><input id="nbC" inputmode="numeric" autocomplete="one-time-code" placeholder="12345678"><button class="btn p ro-ok" onclick="verificarCodigo()">Entrar</button></div>
  <p id="nbAviso" role="status"></p><button class="btn ro-ok" onclick="cerrar()">Cancelar</button>`);
}
// El motivo queda escrito en la hoja, para que se pueda leer con calma o mandar una captura
function avisoEntrar(t, ok) { const a = $('#nbAviso'); if (!a) return toast(t); a.textContent = t; a.style.color = ok ? 'var(--ok)' : 'var(--bad)'; }
function errEntrar(e) {
  const m = String(e.message || '');
  return /saving new user|no_autorizado|signups not allowed/i.test(m) ? 'Este correo no tiene acceso. Pídele a Sebastián que revise que esté bien escrito en Acceso de la secretaria.'
    : /not authorized|sending|smtp/i.test(m) ? 'No se pudo mandar el correo con el código. Avísale a Sebastián. Detalle: ' + m
    : /rate limit|too many|seconds/i.test(m) || e.status === 429 ? 'Ya pediste un código hace poco. Espera unos minutos y prueba de nuevo.'
    : /fetch|network/i.test(m) ? 'No hay internet. Revisa la señal y prueba de nuevo.' : 'No se pudo mandar el código. Detalle: ' + m;
}
async function mandarCodigo() {
  const e = ($('#nbMail').value || '').trim().toLowerCase(); if (!/@/.test(e)) return toast('Escribe tu correo');
  const sb = await nbCliente(); const { error } = await sb.auth.signInWithOtp({ email: e, options: { shouldCreateUser: true } });
  if (error) return avisoEntrar(errEntrar(error));
  NB.email = e; $('#nbCod').style.display = ''; avisoEntrar('Te mandamos un código a ' + e + '. Si no lo ves, revisa el correo no deseado.', true);
}
async function verificarCodigo() {
  const c = ($('#nbC').value || '').trim(); if (c.length < 6) return toast('Escribe el código');
  const { error } = await NB.sb.auth.verifyOtp({ email: NB.email, token: c, type: 'email' });
  if (error) return avisoEntrar(/fetch|network/i.test(error.message || '') ? errEntrar(error) : 'El código no sirve o ya venció. Revisa que sea el último que llegó, o pide otro.');
  cerrar(); NB.error = ''; await nbIniciar(); render();
}
async function salirNube() { if (!confirm('¿Salir? Tendrás que entrar de nuevo con tu correo.')) return; await NB.sb.auth.signOut(); location.reload(); }
async function hojaSecretaria() {
  const { data } = await NB.sb.from('frambuesa_acceso').select('email,nombre').eq('rol', 'secretaria');
  hoja(`<h3>Acceso de la secretaria</h3><p class="sub">Ella entra a esta misma app con su correo y ve todo, actualizado solo. No puede cambiar nada.</p>
  ${(data || []).map(x => `<div class="row83"><div><div class="t">${esc(x.nombre || 'Secretaria')}</div><div class="d sub">${esc(x.email)}</div></div><button class="btn s83" onclick="quitarSec('${esc(x.email)}')">Quitar</button></div>`).join('') || '<p class="sub">Todavía no le das acceso a nadie.</p>'}
  <label>Nombre</label><input id="secN" placeholder="Ej: María">
  <label>Correo de ella</label><input id="secE" type="email" inputmode="email">
  <button class="btn p" onclick="darAccesoSec()">Dar acceso</button>
  <p class="sub">Después ella abre ${esc(location.origin + location.pathname)} en su teléfono o computador, toca "Activar respaldo" y entra con su correo.</p>
  <button class="btn" onclick="cerrar()">Cerrar</button>`);
}
async function darAccesoSec() {
  const e = ($('#secE').value || '').trim().toLowerCase(), n = ($('#secN').value || '').trim(); if (!/@/.test(e)) return toast('Falta el correo');
  const { error } = await NB.sb.from('frambuesa_acceso').insert({ email: e, rol: 'secretaria', nombre: n || null });
  if (error) return toast('No se pudo: ' + error.message);
  anotar('Dio acceso a la secretaria', e); toast('Acceso dado'); hojaSecretaria();
}
async function quitarSec(e) { if (!confirm('¿Quitarle el acceso?')) return; await NB.sb.from('frambuesa_acceso').delete().eq('email', e); hojaSecretaria(); }

// La tarjeta va arriba en Caja y en Más
const _caja88 = V.caja;
V.caja = (...a) => _caja88(...a).replace('<main>', '<main>' + tarjetaNube());
const _mas88 = V.mas;
V.mas = a => a ? _mas88(a) : _mas88(a).replace('<main>', '<main>' + tarjetaNube());
setTimeout(() => nbIniciar(), 600);   // por nombre, para que pase por lo que agregan v104, v105 y v187
