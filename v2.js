'use strict';
// Versión 2: foto del vale, lectura con IA (Gemini) y recepción rápida.

document.head.insertAdjacentHTML('beforeend', `<style>
.vale{display:flex;gap:12px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px;margin:12px 0}
.vale img{width:86px;height:110px;object-fit:cover;border-radius:10px;background:var(--card2);cursor:zoom-in}
.vale .acc{flex:1;display:flex;flex-direction:column;gap:6px}
.chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.chips button{min-height:44px;border:1px solid var(--line);background:var(--card);color:var(--tx);border-radius:22px;font:700 15px system-ui;padding:6px 14px}
.chips button.on{background:var(--ac);border-color:var(--ac);color:#fff}
.aviso{border-radius:14px;padding:12px 14px;margin:10px 0;font-size:15px;background:var(--card2)}
.aviso.ok{border-left:5px solid var(--ok)}.aviso.bad{border-left:5px solid var(--bad)}
#verFoto{position:fixed;inset:0;background:#000;z-index:20;display:flex;align-items:center;justify-content:center}
#verFoto img{max-width:100%;max-height:100%;object-fit:contain}
#verFoto button{position:absolute;top:calc(12px + env(safe-area-inset-top));right:12px;width:auto;min-height:48px;padding:0 18px}
.spin{width:54px;height:54px;border:6px solid var(--card2);border-top-color:var(--ac);border-radius:50%;margin:30px auto;animation:gira 1s linear infinite}
@keyframes gira{to{transform:rotate(360deg)}}
</style>`);

// ---------- Fotos en el teléfono (IndexedDB, no llenan la memoria de la app) ----------
const FDB = new Promise((ok, mal) => { const r = indexedDB.open('frambuesa-fotos', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
const fdbTx = (modo, fn) => FDB.then(db => new Promise((ok, mal) => { const t = db.transaction('f', modo), s = t.objectStore('f'), r = fn(s); t.oncomplete = () => ok(r && r.result); t.onerror = () => mal(t.error); }));
const fotoGuardar = (k, v) => fdbTx('readwrite', s => s.put(v, k));
const fotoLeer = async k => (await fdbTx('readonly', s => s.get(k))) || (typeof traeFoto187 === 'function' ? traeFoto187(k) : undefined);
const fotoBorrar = k => fdbTx('readwrite', s => s.delete(k));
const fotoTodas = () => FDB.then(db => new Promise(ok => { const o = {}, c = db.transaction('f').objectStore('f').openCursor(); c.onsuccess = () => { const x = c.result; if (x) { if (!String(x.key).startsWith('hojas-')) o[x.key] = x.value; x.continue(); } else ok(o); }; }));

function comprimir(file, max = 1600) {
  return new Promise((ok, mal) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => { const e = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * e); c.height = Math.round(img.height * e); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.75)); };
    img.onerror = () => mal(new Error('No se pudo abrir la foto')); img.src = u;
  });
}
async function verFoto(k) {
  const v = await fotoLeer(k); if (!v) return toast('La foto no está en este teléfono');
  const d = document.createElement('div'); d.id = 'verFoto'; d.innerHTML = `<img src="${v}"><button class="btn" onclick="this.parentNode.remove()">Cerrar</button>`; document.body.appendChild(d);
}

// ---------- Lectura del vale con IA ----------
const IAKEY = 'frambuesa-ia';
const iaKey = () => localStorage.getItem(IAKEY) || '';
const MODELOS = ['gemini-flash-latest', 'gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-flash-lite-latest'];
const promptVale = () => `Lees vales de compra de frambuesa en Chile. La foto es la copia de un vale de talonario escrito a mano (puede ser una copia con papel calco, tenue o torcida).
Responde SOLO un JSON con esta forma:
{"n_vale":string|null,"fecha":"YYYY-MM-DD"|null,"productor":string|null,"rut":string|null,"cajas":number|null,"pesadas":[{"kg":number,"cajas":number|null}],"kilos_brutos":number|null,"kilos_netos":number|null,"precio_kg":number|null,"total":number|null,"notas":string|null}
Reglas:
- En Chile el punto separa miles y la coma es decimal: "$1.600" = 1600, "45,5 kg" = 45.5. En el JSON usa números normales (1600, 45.5).
- "pesadas" es la lista de pesos anotados uno por uno, si el vale los tiene; si no, deja [].
- "n_vale" es el número impreso o escrito del vale.
- Si un dato no se lee con seguridad, pon null. No inventes nada.
- El año actual es ${HOY().slice(0, 4)}. Fecha de hoy: ${HOY()}.
- Productores conocidos (si el nombre se parece a uno, escríbelo igual que aquí): ${S.productores.map(p => p.nombre).join('; ') || 'ninguno'}.`;

// Sin clave propia: la IA del negocio en Supabase (misma clave que BRASCO, guardada allá, nunca en la app)
const IA_NUBE = 'https://ylogzutmlopekoeidyzx.supabase.co/functions/v1/frambuesa-ia', IA_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlsb2d6dXRtbG9wZWtvZWlkeXp4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQxODk2OTksImV4cCI6MjEwOTc2NTY5OX0.m_LrQWXqgPJmEZxBahtfO5NbbUlh-0812DpAY7bhYLE';
async function llamarIAnube(partes, json = true) {
  let r;
  try { r = await fetch(IA_NUBE, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: IA_ANON, Authorization: 'Bearer ' + IA_ANON }, body: JSON.stringify({ partes, json }) }); }
  catch (e) { throw new Error('sin_senal'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error === 'limite' ? 'limite' : 'ocupada');
  return j.texto || '';
}
async function llamarGemini(partes, json = true) {
  const k = iaKey(); if (!k) return llamarIAnube(partes, json);
  let ultimo = 'ocupada';
  for (const m of MODELOS) {
    let r;
    try {
      r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k }, body: JSON.stringify({ contents: [{ parts: partes }], generationConfig: { temperature: 0, ...(json ? { responseMimeType: 'application/json' } : {}) } }) });
    } catch (e) { throw new Error('sin_senal'); }
    if ([404, 429, 500, 503].includes(r.status)) { ultimo = r.status === 429 ? 'limite' : 'ocupada'; continue; }
    if ([400, 401, 403].includes(r.status)) throw new Error('clave');
    if (!r.ok) throw new Error('error ' + r.status);
    const j = await r.json();
    return j.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
  }
  throw new Error(ultimo);
}
async function leerVale(dataURL) {
  const t = await llamarGemini([{ text: promptVale() }, { inline_data: { mime_type: 'image/jpeg', data: dataURL.split(',')[1] } }]);
  return JSON.parse(t.replace(/^```json\s*|```$/g, '') || '{}');
}
const msgError = e => ({ sin_clave: 'Foto guardada. Llena los datos a mano (o agrega tu clave de Gemini en Configuración para que se llenen solos).', sin_senal: 'Sin señal: llena los datos a mano. La foto quedó guardada.', clave: 'La clave de Gemini no funciona. Revísala en Más Configuración. La foto quedó guardada.', limite: 'Se acabó el uso gratis de la IA por ahora. Llena los datos a mano; la foto quedó guardada.', ocupada: 'La IA está ocupada. Llena los datos a mano; la foto quedó guardada.' }[e.message] || 'No se pudo leer el vale (' + e.message + '). Llena los datos a mano.');

// Buscar el productor por nombre o RUT
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 1);
const rutLimpio = r => String(r || '').replace(/[^0-9kK]/g, '').toUpperCase();
function buscarProd(nombre, rut) {
  if (rutLimpio(rut).length > 6) { const p = S.productores.find(p => rutLimpio(p.rut) === rutLimpio(rut)); if (p) return p; }
  const t = norm(nombre); if (!t.length) return null;
  let best = null, bs = 0;
  S.productores.forEach(p => { const q = norm(p.nombre), sh = t.filter(w => q.includes(w)).length, sc = sh / Math.max(t.length, q.length); if (sc > bs) { bs = sc; best = p; } });
  return bs >= 0.5 ? best : null;
}

// ---------- Nueva recepción (botón principal) ----------
let PEND_FOTO = null;
function nuevaRecepcion() {
  F = null;
  hoja(`<h3>Nueva recepción</h3><p class="sub">Sácale una foto a la copia del vale y la app lo anota sola. Tú revisas y guardas.</p>
  <label class="btn p">Sacar foto del vale<input type="file" accept="image/*" capture="environment" hidden onchange="fotoNueva(this.files[0])"></label>
  <label class="btn">Elegir foto de la galería<input type="file" accept="image/*" hidden onchange="fotoNueva(this.files[0])"></label>
  <button class="btn" onclick="editCompra()">Anotar sin foto</button>
  <button class="btn" onclick="cerrar()">Cancelar</button>`);
}
async function fotoNueva(file) {
  if (!file) return;
  hoja(`<h3>Leyendo el vale…</h3><p class="sub">Esto toma unos segundos.</p><div class="spin"></div>`);
  let dataURL; try { dataURL = await comprimir(file); } catch (e) { return toast(e.message); }
  const fid = 'v' + id(); await fotoGuardar(fid, dataURL);
  let d = null, msg = '';
  try { d = await leerVale(dataURL); } catch (e) { msg = msgError(e); }
  let p = d ? buscarProd(d.productor, d.rut) : null;
  if (!p && d && d.productor && !S.productores.length) { p = { id: id(), nombre: String(d.productor).trim(), rut: d.rut || '', precio: S.cfg.precioKg }; upsert(S.productores, p); msg = `Creé a ${p.nombre} como productor nuevo. Completa sus datos después.`; }
  if (!S.productores.length) { PEND_FOTO = { fid, msg }; toast('Primero agrega al productor'); return editProd(null, true); }
  _editCompra(null, p ? p.id : null);
  const b = F; b.fotoVale = fid; b._nuevo = true;
  if (d) {
    const P = (d.pesadas || []).filter(x => num(x.kg) > 0).map(x => ({ kg: num(x.kg), cajas: num(x.cajas) || '' }));
    if (P.length) { b.pesadas = P; b.bruto = Math.round(suma(P, x => num(x.kg)) * 100) / 100; const cj = suma(P, x => num(x.cajas)); b.bandejas = cj || num(d.cajas) || ''; }
    else { if (num(d.kilos_brutos)) b.bruto = num(d.kilos_brutos); if (num(d.cajas)) b.bandejas = num(d.cajas); }
    if (num(d.precio_kg)) b.precio = num(d.precio_kg);
    if (/^\d{4}-\d{2}-\d{2}$/.test(d.fecha || '') && Math.abs(new Date(d.fecha) - new Date(HOY())) < 60 * 864e5) b.fecha = d.fecha;
    if (d.n_vale) b.nVale = String(d.n_vale);
    if (num(d.kilos_netos)) b.valeKgNeto = num(d.kilos_netos);
    if (num(d.total)) b.valeTotal = num(d.total);
    if (d.notas) b.nota = d.notas;
    if (!p && d.productor) b._nombreLeido = String(d.productor).trim();
    if (!msg) msg = 'La IA leyó el vale. Revisa cada dato con la foto antes de guardar.';
  }
  b._iaMsg = msg;
  editCompra(null, null, b);
}
function crearProdLeido() {
  const n = F._nombreLeido; if (!n) return;
  const p = { id: id(), nombre: n, rut: '', precio: S.cfg.precioKg }; upsert(S.productores, p);
  delete F._nombreLeido; F.prodId = p.id; F._iaMsg = `Creé a ${n} como productor nuevo. Completa sus datos después.`; editCompra(null, null, F);
}

// ---------- Formulario de compra con foto, N° de vale y productores frecuentes ----------
const _editCompra = editCompra;
const recientes = () => { const v = new Set(), o = []; [...S.compras].sort((a, b) => ((b.fecha || '') + (b._mod || '')).localeCompare((a.fecha || '') + (a._mod || ''))).forEach(c => { if (!v.has(c.prodId) && S.productores.some(p => p.id === c.prodId)) { v.add(c.prodId); o.push(c.prodId); } }); S.productores.forEach(p => { if (!v.has(p.id)) { v.add(p.id); o.push(p.id); } }); return o.slice(0, 6); };
editCompra = function (cid, pidPre, pre) {
  _editCompra(cid, pidPre, pre);
  if (!F || !$('#calcC')) return;
  if (F._nuevo && !F.fotoVale && PEND_FOTO) { F.fotoVale = PEND_FOTO.fid; F._iaMsg = PEND_FOTO.msg || 'Foto del vale guardada. Llena los datos.'; PEND_FOTO = null; }
  const sub = $('#sheetIn .sub');
  sub.insertAdjacentHTML('afterend', `<div id="valeBox"></div>`);
  pintarVale();
  if (F._nuevo && S.productores.length > 1) {
    const s = $('#sheetIn select');
    s.insertAdjacentHTML('afterend', `<div class="chips" id="chipsProd">${recientes().map(pid => `<button type="button" class="${pid === F.prodId ? 'on' : ''}" onclick="elegirProd('${pid}')">${esc(prod(pid).nombre.split(' ').slice(0, 2).join(' '))}</button>`).join('')}</div>`);
  }
};
function pintarVale() {
  const box = $('#valeBox'); if (!box) return;
  const msg = F._iaMsg ? `<div class="aviso ${/no funciona|No se pudo|Sin señal|ocupada|acabó/.test(F._iaMsg) ? 'bad' : 'ok'}">${esc(F._iaMsg)}</div>` : '';
  const nuevoProd = F._nombreLeido ? `<div class="aviso bad">El vale dice «${esc(F._nombreLeido)}» y no está en tus productores. Elige uno abajo o <button class="btn s" style="margin-top:8px" onclick="crearProdLeido()">Crear a ${esc(F._nombreLeido)}</button></div>` : '';
  box.innerHTML = msg + nuevoProd + (F.fotoVale
    ? `<div class="vale"><img id="valeImg" alt="Foto del vale" onclick="verFoto(F.fotoVale)"><div class="acc"><b>Foto del vale</b><label class="btn s">Cambiar foto<input type="file" accept="image/*" capture="environment" hidden onchange="fotoEnCompra(this.files[0])"></label>${iaKey() ? '<button type="button" class="btn s" onclick="releerVale()">Leer de nuevo con IA</button>' : ''}</div></div>`
    : `<label class="btn">Agregar foto del vale<input type="file" accept="image/*" capture="environment" hidden onchange="fotoEnCompra(this.files[0])"></label>`)
    + inp('nVale', 'N° del vale', { t: 'txt', ph: 'El número del vale que entregaste' });
  if (F.fotoVale) fotoLeer(F.fotoVale).then(v => { const i = $('#valeImg'); if (i && v) i.src = v; });
}
async function fotoEnCompra(file) {
  if (!file) return;
  const dataURL = await comprimir(file), fid = 'v' + id(); await fotoGuardar(fid, dataURL);
  if (F.fotoVale && F._nuevo) fotoBorrar(F.fotoVale);
  F.fotoVale = fid; F._iaMsg = 'Foto del vale guardada.'; pintarVale(); toast('Foto guardada');
}
async function releerVale() {
  const v = await fotoLeer(F.fotoVale); if (!v) return;
  F._iaMsg = 'Leyendo el vale…'; pintarVale();
  try {
    const d = await leerVale(v), cambios = [];
    if (d.n_vale) { F.nVale = String(d.n_vale); }
    if (num(d.kilos_netos)) F.valeKgNeto = num(d.kilos_netos);
    if (num(d.total)) F.valeTotal = num(d.total);
    if (d.n_vale) cambios.push('N° ' + d.n_vale);
    F._iaMsg = 'Leído. ' + (cambios.length ? 'Actualicé: ' + cambios.join(', ') + '. ' : '') + 'Abajo te digo si los kilos y el total cuadran con el vale.';
    const fv = $('#f_nVale'); pintarVale(); calcC(); if (fv) fv.value = F.nVale || '';
  } catch (e) { F._iaMsg = msgError(e); pintarVale(); }
}
function elegirProd(pid) {
  F.prodId = pid; const s = $('#sheetIn select'); if (s) s.value = pid;
  document.querySelectorAll('#chipsProd button').forEach(b => b.classList.toggle('on', b.getAttribute('onclick').includes(pid)));
  delete F._nombreLeido; pintarVale(); cambioProd();
}

// Comparar con lo que dice el vale
const _calcC = calcC;
calcC = function () {
  _calcC(); const el = $('#calcC'); if (!el || !F) return;
  const L = [];
  if (num(F.valeKgNeto)) { const d = kgNeto(F) - num(F.valeKgNeto); L.push(Math.abs(d) < 0.15 ? ['ok', `✓ Los kilos netos cuadran con el vale (${kg(num(F.valeKgNeto))})`] : ['bad', `El vale dice ${kg(num(F.valeKgNeto))} netos y la app calcula ${kg(kgNeto(F))}. Revisa.`]); }
  if (num(F.valeTotal)) { const t = totalCompra(F); L.push(Math.abs(t - num(F.valeTotal)) <= Math.max(1, num(F.precio)) ? ['ok', `✓ El total cuadra con el vale (${clp(num(F.valeTotal))})`] : ['bad', `El vale dice ${clp(num(F.valeTotal))} y la app calcula ${clp(t)}. Revisa.`]); }
  if (L.length) el.insertAdjacentHTML('beforeend', '<br>' + L.map(([c, x]) => `<span style="color:var(--${c})">${x}</span>`).join('<br>'));
};

// Al guardar: pantalla de listo con comprobante
const _guardarCompra = guardarCompra;
guardarCompra = function () {
  const fid = F.id, nuevo = !!F._nuevo, msg = F._iaMsg, nl = F._nombreLeido;
  delete F._iaMsg; delete F._nombreLeido;
  _guardarCompra();
  if ($('#sheet').classList.contains('on')) { if (F) { F._iaMsg = msg; if (nl) F._nombreLeido = nl; } return; }
  const c = S.compras.find(x => x.id === fid);
  if (c && nuevo) listo(c);
};
function listo(c) {
  const p = prod(c.prodId), debe = debeCompra(c);
  hoja(`<h3>Recepción N° ${c.folio} guardada</h3><p class="sub">${esc(p.nombre)}${c.nVale ? ' · vale N° ' + esc(c.nVale) : ''}</p>
  <div class="calc">${num(c.bandejas)} cajas · bruto ${kg(num(c.bruto))}<br>Netos: <b>${kg(kgNeto(c))}</b><br>Total: <b>${clp(totalCompra(c))}</b><br>${debe > 1 ? `Queda para el pago de la semana: <b>${clp(debe)}</b>` : 'Pagado completo'}</div>
  ${p.tel ? `<a class="btn wa" href="${wa(p.tel, comprobanteCompra(c))}" target="_blank">Enviar comprobante por WhatsApp</a>` : '<p class="sub">Agrega el teléfono del productor para mandarle el comprobante por WhatsApp.</p>'}
  <button class="btn p" onclick="nuevaRecepcion()">Otra recepción</button>
  <button class="btn" onclick="cerrar()">Listo</button>`);
}
const _comprobante = comprobanteCompra;
comprobanteCompra = c => { const t = _comprobante(c).split('\n'); if (c.nVale) t.splice(2, 0, 'Vale N° ' + c.nVale); return t.join('\n'); };

// ---------- Configuración: clave de la IA ----------
const _cfg = V.m_config;
V.m_config = () => _cfg().replace(/<\/main>$/, `<div class="card"><h3 style="margin:0 0 6px">Lectura automática de vales</h3>
  <p class="sub">Usa la IA gratis de Google (Gemini). La clave queda solo en este teléfono y no va en los respaldos.</p>
  <ol class="sub" style="padding-left:20px;margin:8px 0"><li>Entra a <b>aistudio.google.com</b> con tu cuenta de Google.</li><li>Toca <b>Get API key</b> y luego <b>Create API key</b>.</li><li>Cópiala y pégala aquí abajo.</li></ol>
  <input type="password" autocomplete="off" placeholder="${iaKey() ? 'Clave guardada. Pega otra para cambiarla.' : 'Pega tu clave aquí'}" onchange="if(this.value.trim()){localStorage.setItem(IAKEY,this.value.trim());this.value='';toast('Clave guardada');render()}">
  ${iaKey() ? `<div class="row"><button class="btn" onclick="probarIA()">Probar la clave</button><button class="btn" style="color:var(--bad)" onclick="if(confirm('¿Quitar la clave de la IA?')){localStorage.removeItem(IAKEY);render()}">Quitar clave</button></div>` : ''}
  </div></main>`);
async function probarIA() { toast('Probando…'); try { await llamarGemini([{ text: 'Responde solo: ok' }], false); toast('✓ La clave funciona'); } catch (e) { toast(e.message === 'clave' ? 'La clave no funciona' : e.message === 'sin_senal' ? 'Sin señal' : 'La IA está ocupada, prueba en un rato'); } }

// ---------- Respaldo con fotos ----------
const _resp = V.m_respaldo;
V.m_respaldo = () => _resp().replace('</main>', `<button class="btn" onclick="exportarConFotos()">Descargar respaldo con fotos de vales</button><p class="sub">Con fotos pesa más. Guárdalo en iCloud o Drive.</p></main>`);
async function exportarConFotos() {
  toast('Preparando…'); const fotos = await fotoTodas();
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ ...S, _fotos: fotos })], { type: 'application/json' })); a.download = 'frambuesa-respaldo-con-fotos-' + HOY() + '.json'; a.click();
}
importar = function (file) {
  if (!file) return;
  file.text().then(async t => {
    let d; try { d = JSON.parse(t); } catch (e) { return toast('No se pudo leer el archivo'); }
    if (!d.compras) return toast('Ese archivo no es un respaldo');
    if (!confirm('Esto reemplaza los datos actuales por los del respaldo. ¿Seguir?')) return;
    const fotos = d._fotos || {}; delete d._fotos;
    for (const [k, v] of Object.entries(fotos)) await fotoGuardar(k, v);
    S = { ...structuredClone(BASE), ...d, cfg: { ...BASE.cfg, ...d.cfg, empresa: { ...BASE.cfg.empresa, ...(d.cfg || {}).empresa } } };
    guardar(); render(); toast('Respaldo recuperado' + (Object.keys(fotos).length ? ' con ' + Object.keys(fotos).length + ' fotos' : ''));
  });
};
