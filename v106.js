'use strict';
// v106: el diseño de la secretaria también para el dueño (con todo lo que ya tenía en Inicio), planilla Excel por persona y día con trazabilidad,
// y lo que queda solo para el dueño: lo ganado por el peso de la caja y sus apuntes al corregir billetes.
Object.assign(ICONO, { tabla106: '<rect x="3" y="4" width="18" height="16" rx="2.500"/><path d="M3 9.500h18M3 14.800h18M9 4v16"/>' });

// ---------- Solo para el dueño ----------
const limpia106 = t => String(t || '').replace(/(Corrección de \$[\d.]+: de -?\d+ a -?\d+)\..*$/s, '$1');
function reservado106() {   // en la copia que ella ve, los apuntes de las correcciones quedan sin el comentario
  (S.movs || []).forEach(m => { if (m.motivo === 'Corrección de billetes') m.nota = limpia106(m.nota); });
  ((S.cfg || {}).billLog || []).forEach(m => { m.nota = limpia106(m.nota); }); (S.log || []).forEach(m => { m.que = limpia106(m.que); });
}
if (PREV89) subirEstado = async function () { };   // la vista previa nunca sube nada
const CAJA106 = /descuento de (las )?cajas?|peso de (la|las|mi|mis) caja|gramo|\btara\b|la caja (le|te)|sin la caja|parte de la caja|descuent\w* por caja|gana\w* (con|por) (la|las) caja/;
const _loc106 = local101;
local101 = function (q) {
  if (!esSec()) return _loc106(q);
  if (CAJA106.test(llano101(q))) return { t: 'Peso de las cajas', n: 'Lo ve Sebastián', L: [] };
  const r = _loc106(q); if (!r) return r; const no = x => CAJA106.test(llano101(x));
  return { ...r, nota: r.nota && no(r.nota) ? '' : r.nota, L: r.L.filter(([a]) => !no(a)), ...(r.G ? { G: r.G.map(g => ({ ...g, L: g.L.filter(([a]) => !no(a)) })) } : {}) };
};
const _dat106 = datos101;
datos101 = function () {
  const d = _dat106(); if (!esSec()) return d;
  return d.split('\n').filter(l => !l.startsWith('PESO DE CAJA')).map(l => /^(PRODUCTORES|ENTREGAS)/.test(l) ? l.replace(/; lo que Sebastián gana con él por el peso de caja|; lo que aportó el peso de caja/, '').split(' | ').map(x => x.replace(/; -?\$[\d.]+$/, '')).join(' | ') : l).join('\n') + '\nPESO DE LAS CAJAS: no hay datos aquí. Si preguntan, di que eso lo ve Sebastián.';
};

// ---------- Planilla Excel ----------
const crcT106 = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc106 = b => { let c = 0xFFFFFFFF; for (const x of b) c = crcT106[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zip106(A) {
  const E = new TextEncoder(), P = [], C = []; let pos = 0;
  const h = (n, L) => { const v = new DataView(new ArrayBuffer(n)); L.forEach(([o, x, t]) => t === 2 ? v.setUint16(o, x, true) : v.setUint32(o, x, true)); return new Uint8Array(v.buffer); };
  for (const [nom, txt] of A) {
    const n = E.encode(nom), d = E.encode(txt), k = crc106(d);
    P.push(h(30, [[0, 0x04034b50], [4, 20, 2], [6, 0x800, 2], [12, 0x5C21, 2], [14, k], [18, d.length], [22, d.length], [26, n.length, 2]]), n, d);
    C.push(h(46, [[0, 0x02014b50], [4, 20, 2], [6, 20, 2], [8, 0x800, 2], [14, 0x5C21, 2], [16, k], [20, d.length], [24, d.length], [28, n.length, 2], [42, pos]]), n); pos += 30 + n.length + d.length;
  }
  const t = C.reduce((a, x) => a + x.length, 0);
  return new Blob([...P, ...C, h(22, [[0, 0x06054b50], [8, A.length, 2], [10, A.length, 2], [12, t], [16, pos]])], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const col106 = i => { let s = ''; for (i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };
const xm106 = s => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ser106 = f => Math.round((Date.UTC(+f.slice(0, 4), +f.slice(5, 7) - 1, +f.slice(8, 10)) - Date.UTC(1899, 11, 30)) / 864e5);
// Estilos: 1 título, 2 encabezado, 3 fecha, 4 kilos, 5 entero, 6 total en kilos, 7 total texto, 8 encabezado con fecha, 9 total entero, 10 gris
const EST106 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="dd\\-mm\\-yyyy"/><numFmt numFmtId="165" formatCode="dd\\-mm"/></numFmts><fonts count="5"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="16"/><color rgb="FF5B0A2C"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><sz val="10"/><color rgb="FF6B6B70"/><name val="Calibri"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFA3124A"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF6DCE6"/></patternFill></fill></fills><borders count="2"><border/><border><left/><right/><top/><bottom style="thin"><color rgb="FFE0D5D9"/></bottom></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="11">${[[0, 0, 0, 1], [0, 1, 0, 0], [0, 2, 2, 0, 1], [164, 0, 0, 1], [2, 0, 0, 1], [1, 0, 0, 1], [2, 3, 3, 0], [0, 3, 3, 0], [165, 2, 2, 0, 1], [1, 3, 3, 0], [0, 4, 0, 0]].map(([n, f, l, b, c]) => `<xf numFmtId="${n}" fontId="${f}" fillId="${l}" borderId="${b}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"${c ? ' applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' : '/>'}`).join('')}</cellXfs></styleSheet>`;
// Celda: [valor, estilo, fórmula]
function hoja106(F, anchos, fija) {
  const cel = (c, r, i) => { if (c == null) return ''; const [v, s = 0, f] = Array.isArray(c) ? c : [c], ref = col106(i) + r; return v === '' || v == null ? `<c r="${ref}" s="${s}"/>` : typeof v === 'number' ? `<c r="${ref}" s="${s}">${f ? `<f>${f}</f>` : ''}<v>${v}</v></c>` : `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${xm106(v)}</t></is></c>`; };
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ${fija[0] ? `xSplit="${fija[0]}" ` : ''}ySplit="${fija[1]}" topLeftCell="${col106(fija[0]) + (fija[1] + 1)}" activePane="${fija[0] ? 'bottomRight' : 'bottomLeft'}" state="frozen"/></sheetView></sheetViews><cols>${anchos.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${F.map((f, i) => `<row r="${i + 1}">${f.map((c, k) => cel(c, i + 1, k)).join('')}</row>`).join('')}</sheetData><pageSetup orientation="landscape" paperSize="1" fitToWidth="1" fitToHeight="0"/></worksheet>`;
}
const r2k106 = n => String(Math.round(num(n) * 100) / 100).replace('.', ',');
// Dos compras del mismo día pueden traer el mismo número de lote: ahí se agrega el número de recepción
const lote106 = c => { const l = loteCod(c); return S.compras.some(x => x !== c && loteCod(x) === l) ? `${l}-R${c.folio || ''}` : l; };
const rango106 = p => { if (/\.\./.test(p)) { const [a, b] = p.split('..'); return [a, b, '']; } const h = HOY(), l = lunes(h); return p === 'semana' ? [l, masDias(l, 6), 'Semana'] : p === 'pasada' ? [masDias(l, -7), masDias(l, -1), 'Semana'] : p === 'mes' ? [h.slice(0, 7) + '-01', h.slice(0, 7) + '-31', 'Mes'] : [S.cfg.temporadaDesde, '9999', 'Temporada']; };
// Arma el .xlsx con sus hojas: [[nombre, hoja106], ...]
function libro106(H) {
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', M = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
  return zip106([['[Content_Types].xml', `${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${M}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${M}styles+xml"/>${H.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${M}worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${X}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><sheets>${H.map(([n], i) => `<sheet name="${n}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${H.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId9" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', EST106], ...H.map(([, x], i) => [`xl/worksheets/sheet${i + 1}.xml`, x])]);
}
function excel106(p, pid) {   // p: semana, pasada, mes, temp o 'desde..hasta'; pid: solo ese productor
  const [a, b, nom0] = rango106(p), nom = [nom0, pid ? prod(pid).nombre.trim() : ''].filter(Boolean).join(' '), C = S.compras.filter(c => c.fecha >= a && c.fecha <= b && (!pid || c.prodId === pid)).sort((x, y) => x.fecha.localeCompare(y.fecha) || num(x.folio) - num(y.folio)); if (!C.length) return null;
  const r2 = n => Math.round(n * 100) / 100, dias = [...new Set(C.map(c => c.fecha))], P = [...new Set(C.map(c => c.prodId))].map(id => ({ id, n: (prod(id).completo || prod(id).nombre).trim() })).sort((x, y) => x.n.localeCompare(y.n)), e = S.cfg.empresa || {};
  const sub = `${e.razon || e.fantasia ? (e.razon || e.fantasia) + '. ' : ''}Fruta recibida del ${fec(dias[0])} al ${fec(dias[dias.length - 1])}. Hecha el ${fec(HOY())}.`;
  const nd = dias.length, u = 4 + P.length, ult = col106(nd);
  const dia = [[['Kilos netos por persona y día', 1]], [[sub, 10]], [], [['Productor', 2], ...dias.map(d => [ser106(d), 8]), ['Total kg', 2]],
    ...P.map((x, i) => { const K = dias.map(d => r2(suma(C.filter(c => c.prodId === x.id && c.fecha === d), kgNeto))); return [[x.n], ...K.map(k => [k || '', 4]), [r2(suma(K, k => k)), 6, `SUM(B${5 + i}:${ult}${5 + i})`]]; }),
    [['Total', 7], ...[...dias, null].map((d, i) => [r2(suma(C.filter(c => !d || c.fecha === d), kgNeto)), 6, `SUM(${col106(i + 1)}5:${col106(i + 1)}${u})`])]];
  const V = id => S.ventas.filter(v => num((v.lotes || {})[id])), j = (L, f) => [...new Set(L.map(f).filter(Boolean).map(String))].join(', ');
  const cab = ['Fecha', 'Lote', 'N° recepción', 'N° vale', 'Productor', 'Línea', 'Variedad', 'Cajas', 'Kg brutos', 'Tara por caja', 'Kg netos', 'Fecha despacho', 'Planta', 'Guía despacho', 'Lote planta'], fin = 4 + C.length;
  const det = [[['Detalle y trazabilidad', 1]], [[sub, 10]], [], cab.map(t => [t, 2]), ...C.map(c => { const v = V(c.id); return [[ser106(c.fecha), 3], [lote106(c)], [String(c.folio || '')], [String(c.nVale || '')], [(prod(c.prodId).completo || prod(c.prodId).nombre).trim()], [c.linea || ''], [c.variedad || ''], [num(c.bandejas), 5], [r2(num(c.bruto)), 4], [num(c.tara ?? S.cfg.taraBandeja), 4], [r2(kgNeto(c)), 4], [j(v, x => fec(x.fecha))], [j(v, x => comp(x.compId).nombre.trim())], [j(v, x => x.guia)], [j(v, x => x.lotePlanta)]]; }),
    [['Total', 7], ...Array(6).fill(['', 7]), [suma(C, c => num(c.bandejas)), 9, `SUM(H5:H${fin})`], [r2(suma(C, c => num(c.bruto))), 6, `SUM(I5:I${fin})`], ['', 7], [r2(suma(C, kgNeto)), 6, `SUM(K5:K${fin})`], ...Array(4).fill(['', 7])]];
  const ids = new Set(C.map(c => c.id)), W = S.ventas.filter(v => (!pid && v.fecha >= a && v.fecha <= b) || Object.keys(v.lotes || {}).some(k => ids.has(k))).sort((x, y) => x.fecha.localeCompare(y.fecha));
  const des = [[['Despachos a planta', 1]], [[sub, 10]], [], ['Fecha', 'Planta', 'Guía despacho', 'N° pesaje', 'Lote planta', 'Cajas', 'Kg enviados', 'Kg recibidos', 'Lotes que lleva'].map(t => [t, 2]), ...W.map(v => [[ser106(v.fecha), 3], [comp(v.compId).nombre.trim()], [String(v.guia || '')], [String(v.guiaPesaje || '')], [String(v.lotePlanta || '')], [num(v.cajas), 5], [r2(num(v.kgEnv)), 4], num(v.kgRec) ? [r2(num(v.kgRec)), 4] : ['', 4], [Object.entries(v.lotes || {}).map(([id, k]) => { const c = S.compras.find(x => x.id === id); return c ? `${lote106(c)} ${prod(c.prodId).nombre.trim()} (${r2k106(k)} kg)` : ''; }).filter(Boolean).join('; ')]])];
  const quien = [[['Productores a quienes se les compró fruta', 1]], [[sub, 10]], [], ['Nombre completo', 'RUT', 'Cajas', 'Kg netos'].map(t => [t, 2]), ...P.map(x => { const L = C.filter(c => c.prodId === x.id); return [[x.n], [prod(x.id).rut || 'Falta'], [suma(L, c => num(c.bandejas)), 5], [r2(suma(L, kgNeto)), 4]]; })];
  const H = [['Kilos por día', hoja106(dia, [26, ...dias.map(() => 10), 12], [1, 4])], ['Detalle', hoja106(det, [12, 13, 11, 10, 24, 14, 13, 8, 11, 10, 11, 14, 20, 14, 14], [0, 4])], ['Productores', hoja106(quien, [34, 16, 10, 12], [0, 4])], ['Despachos', hoja106(des, [12, 20, 14, 14, 14, 8, 12, 12, 80], [0, 4])]];
  const blob = libro106(H);
  return { blob, nombre: `Kilos por persona ${nom ? nom + ' ' : ''}${fec(dias[0])} al ${fec(dias[dias.length - 1])}.xlsx` };
}
async function bajarExcel106(p, pid) {
  const x = excel106(p, pid); if (!x) return toast('No hay compras en esas fechas'); cerrar();
  return entrega106(x);
}
async function entrega106(x) {
  const f = new File([x.blob], x.nombre, { type: x.blob.type });
  if (/iPhone|iPad|Android|Mobile/i.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return toast('Excel listo'); } catch (e) { if (e && e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(x.blob); a.download = x.nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast('Excel descargado');
}
function hojaExcel106() { hoja(`<h3>Planilla Excel</h3><p class="sub">Kilos por persona y día, lotes y guías.</p><div class="do105 dos106">${[['semana', 'Esta semana'], ['pasada', 'Semana pasada'], ['mes', 'Este mes'], ['temp', 'Temporada']].map(([k, t]) => `<button type="button" onclick="bajarExcel106('${k}')">${svgI('tabla106')}<b>${t}</b></button>`).join('')}</div>`); }

// ---------- Leonidas, también para el dueño ----------
function ponerLeo106() { const b = $('#sofia'); if (esSec() || !b || b.querySelector('.leo')) return; A101.av = leo105(); b.innerHTML = leo105(); b.classList.add('conleo'); ubicar101(); }

// ---------- Inicio del dueño ----------
const leoCard106 = () => `<section class="ch105"><button type="button" class="fig" onclick="hojaPregunta()" aria-label="Hablar con Leonidas">${leo105('grande')}</button><div><h2>Leonidas</h2><div class="pr">${['¿Cuánto me quedó?', '¿Qué me conviene mejorar?'].map(q => `<button type="button" onclick="hojaPregunta();preguntar101('${q}')">${q}</button>`).join('')}</div></div></section>`;
function pintaDueno106() {   // solo cambia las piezas, sin rearmar toda la pantalla
  if (vista !== 'inicio' || !$('.p106')) return; const F = finanzas(), e = P105.entra;
  $('.p106').classList.toggle('entra', e); [['.se105', semana105], ['#pg105', pagos105]].forEach(([s, f]) => { const x = $('.p106 ' + s); if (x) x.outerHTML = f(); }); animar105(); P105.entra = false;
}
let vis106 = '';
function armarDueno106(nueva) {   // arriba queda "Tu plata" como siempre, con la cifra que va sumando; el diseño nuevo va debajo
  const app = $('#app'), hero = app.querySelector(':scope > .hero'), main = app.querySelector('main'); if (!hero || !main) return;
  const F = finanzas(); if (nueva) { P105.entra = true; P105.visto = {}; }
  const p = document.createElement('div'); p.className = 'p105 p106' + (P105.entra ? ' entra' : '');
  p.innerHTML = `<div class="gr105"><div class="nu106">${semana105()}${pagos105()}</div><div class="ya106">${leoCard106()}${cobros105(F)}${papeles105()}</div></div>`;
  main.classList.add('ma106'); p.querySelector('.ya106').prepend(main); hero.after(p); animar105(); P105.entra = false;
}
// La cifra sigue sumando aunque la pantalla se vuelva a armar a la mitad
contar = function (el, hasta) {
  const desde = SALDO_VISTO ?? 0; if (desde === hasta || quieto105()) { SALDO_VISTO = hasta; el.textContent = clp(hasta); return; }
  const t0 = performance.now(), d = 1100;
  const paso = t => { if (!el.isConnected) return; const p = Math.min(1, Math.max(0, (t - t0) / d)), n = Math.round(desde + (hasta - desde) * (1 - Math.pow(1 - p, 3))); SALDO_VISTO = p < 1 ? n : hasta; el.textContent = clp(SALDO_VISTO); if (p < 1) requestAnimationFrame(paso); };
  requestAnimationFrame(paso);
};
const _ren106 = render;
render = function () {
  if (esSec()) reservado106();
  document.body.classList.toggle('d105', esSec() || disenoNuevo());
  if (vista === 'inicio' && vis106 !== vista) SALDO_VISTO = null;   // cada vez que entras a Inicio, la plata suma de nuevo
  _ren106.apply(this, arguments); if (esSec()) return;
  if (!disenoNuevo()) { vis106 = ''; return; }
  ponerLeo106(); const nueva = vis106 !== vista; vis106 = vista;
  if (!$('#nav .lg105')) $('#nav').insertAdjacentHTML('afterbegin', '<div class="lg105"><img src="icon-192.png" alt="" width="40" height="40"><b>Mi Frambuesa</b></div>');
  if (vista === 'inicio') armarDueno106(nueva); else if (nueva) $('#app main')?.classList.add('pasa105');
};
document.head.insertAdjacentHTML('beforeend', `<style>
body.ro88 #peso100,body.ro88 [onclick*="hojaPeso100"],body.ro88 [onclick*="pesocajas"]{display:none!important}
.p105 .xl106{display:grid;grid-template-columns:54px 1fr;column-gap:14px;align-items:center;width:100%;padding:12px;margin:6px 0 12px;border-radius:20px;background:color-mix(in srgb,var(--ok) 13%,var(--card));transition:transform .15s}.xl106:active{transform:scale(.98)}.xl106 span{grid-row:span 2;width:54px;height:54px;border-radius:17px;background:var(--ok);color:#fff;display:grid;place-items:center}:root.oscuro .xl106 span{color:#06210F}.xl106 svg{width:27px;height:27px}.xl106 b{font-size:18px;align-self:end}.xl106 small{font-size:14px;color:var(--tx2);align-self:start}
.do105.dos106{grid-template-columns:1fr 1fr}
.p105.p106{padding-top:8px}
:root.nuevo .p106 .ma106{padding:0;max-width:none;margin:0;min-width:0}.p106 .ma106>:first-child{margin-top:0}.p106 .ma106 .cj93,.p106 .ma106 .av93,.p106 .ma106 .libro{border-radius:24px}
@media(max-width:899px){.p106 .nu106{order:2}}
@media(min-width:900px){body.d105:not(.ro88) #app>.hero{max-width:1124px;margin:24px auto 8px;width:calc(100% - 56px);border-radius:32px;padding:20px 30px 28px}.d105 #app>.hero .saldo{font-size:64px}.d105 #app>.hero .acciones{max-width:640px}.d105 #app>header{padding-top:24px}
 :root.nuevo body.d105 nav button.recibir{order:-1;top:0;background:var(--ac);color:#fff;margin-bottom:12px}:root.nuevo body.d105 nav .lg105{order:-2}:root.nuevo body.d105 nav button.recibir .o{width:23px;height:23px;background:none;box-shadow:none}body.d105 nav button.recibir .o svg{width:23px;height:23px}:root.nuevo body.d105 nav button.recibir span{color:#fff;font-weight:600}:root.nuevo body.d105:not(.ro88) nav button.on{background:color-mix(in srgb,var(--ac) 14%,var(--card));color:var(--ac)}}
</style>`);
render();
