'use strict';
// v149: Leonidas, el equipo y la reunión investigan en internet lo que no está en la app: precios en otros países, dólar, plagas, variedades. Siempre con las fuentes.
const AFUERA149 = /\b(europa|europe[oa]s?|serbia|polonia|ucrania|kosovo|espana|francia|alemania|holanda|estados unidos|eeuu|canada|china|mexico|peru|argentina|marruecos|mundo|mundial(es|mente)?|internacional(es)?|extranjero|otros paises|afuera de chile|dolar(es)?|euros?|la uf|una uf|valor uf|odepa|lo valledor|investig\w+|averigu\w+|internet|la web|en linea|paginas? web|google|googlea\w*)\b/;
const fuera149 = q => { const t = llano101(q); return (AFUERA149.test(t) || typeof web163 === 'function' && web163(t)) && !/\b(excel|planilla|cuadratura)\b/.test(t) && !noti153(t) && !(typeof pide164 === 'function' && pide164(q) && !/\b(internet|google|europa|dolar)\b/.test(t)); };
// "¿y en Serbia?" o "aproximado a cuánto se vende" después de una pregunta de afuera: sigue siendo de afuera
const sigue149 = (q, antes) => { const t = llano101(q); if (!antes || !fuera149(antes) || t.split(/\s+/).length > 9 || /\b(yo|me|mi|mis|nos|tata|vitafood|huerto|deb[eo]|deben|he|tengo|tenemos|gan[aeo]\w*|perd\w*|cajas?|bandejas?|pago|pague|productor(es)?|compr[aeo]\w*|vendo|vendi|cosech\w*|llueve|petroleo|diesel|hola|gracias|excel)\b/.test(t)) return false; try { return !exacto148(q); } catch { return true; } };
// A internet va solo la pregunta: sin nombres de productores, RUT, teléfonos ni correos
function limpia149(q) {
  let t = String(q || '').replace(/\S+@\S+/g, '').replace(/\b\d{1,2}\.?\d{3}\.?\d{3}-?[\dkK]\b|\+?\d[\d ]{7,}\d/g, '');
  S.productores.flatMap(p => [p.nombre.trim(), ...p.nombre.trim().split(/\s+/)]).filter(n => n.length > 2).sort((a, b) => b.length - a.length).forEach(n => { t = t.replace(new RegExp('(^|[^\\p{L}])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}])', 'giu'), '$1un productor'); });
  if (!/frambuesa/i.test(t) && !/cereza|frutilla|ar[aá]ndano|mora\b|manzana|uva|kiwi|palta|nuez|nueces|avellana/i.test(t)) t = t.replace(/\b(la )?fruta\b/i, 'la frambuesa'); return t.replace(/\s+/g, ' ').trim().slice(0, 380);
}
// En pesos solo lo que se paga por kilo o litro; lo que viene por tonelada se pasa a kilo
const pesos149 = j => /mill[oó]n/i.test(j.numero) || !j.pesos ? '' : /tonelada|\/t\b/i.test(j.numero) ? (() => { const L = (j.pesos.match(/\$[\d.]+/g) || []).map(x => clp(Math.round(num(x.slice(1).replace(/\./g, '')) / 10000) * 10)); return L.length > 1 ? `Entre ${L[0]} y ${L[1]} el kilo en pesos chilenos` : L.length ? `Unos ${L[0]} el kilo en pesos chilenos` : ''; })() : j.pesos;
const GUA149 = {};
async function busca149(q, antes) {
  const p = limpia149(antes && llano101(q).split(' ').length < 10 && !(fuera149(q) && /frambuesa|fruta|dolar|euro\b/.test(llano101(q))) ? `LO QUE PREGUNTA AHORA: ${q} Antes preguntó: ${antes}` : q), k = HOY() + llano101(p); if (GUA149[k]) return GUA149[k];
  const j = await nube146({ buscar: p }, 58000); if (j.crudo) return GUA149[k] = await lee152(p, j.crudo); if (!j.texto) throw new Error('vacia');
  return GUA149[k] = { titulo: j.titulo, numero: j.sirve ? j.numero : '', pesos: j.sirve ? pesos149(j) : '', filas: j.filas || [], texto: String(j.texto).replace(/^hola[^.!]{0,20}[.!]\s*/i, ''), para: j.para, fuentes: (j.fuentes || []).filter(x => /^https?:\/\//.test(x.u)), sirve: j.sirve, general: j.general };
}
const fecha149 = f => /^\d{4}-\d\d-\d\d$/.test(f || '') ? ', ' + fec(f) : '';
const fuentes149 = L => L.length ? `<div class="fu149"><span>De dónde salió</span>${L.map(x => x.n === 'El Diario de la Frambuesa' ? `<button type="button" onclick="${/^\d{4}-\d\d-\d\d$/.test(x.f || '') ? `if ($('#chat101')) cerrar101(); hojaDiario('${x.f}')` : ''}">Tu diario<small>${esc(fecha149(x.f).slice(2))}</small></button>` : `<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.n)}<small>${esc(fecha149(x.f).slice(2))}</small></a>`).join('')}</div>` : '';
const ficha149 = w => `${w.titulo ? `<span class="t101">${esc(w.titulo)}</span>` : ''}${w.numero ? `<b class="n101">${esc(w.numero)}</b>` : ''}${w.pesos ? `<p class="ps149">${esc(w.pesos)}</p>` : ''}${w.filas.length ? `<div class="l101${w.general ? ' lg149' : ''}">${w.filas.map(([a, b]) => `<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div>` : ''}<p class="tx149">${esc(w.texto)}</p>${w.para ? `<p class="pa149"><b>Para ti</b>${esc(w.para)}</p>` : ''}${w.general ? '<p class="p101">Es conocimiento general de la IA. Confírmalo con un agrónomo antes de aplicarlo.</p>' : ''}${fuentes149(w.fuentes)}`;
const llano149 = (w, voz) => `${w.goo ? `Buscado en Google: ${w.texto}` : `${w.general ? 'Conocimiento general' : 'En internet'}, ${w.titulo}: ${w.numero} ${w.pesos}. ${w.filas.map(x => x.join(' ')).join('; ')}. ${w.texto}`} ${w.para || ''}${w.fuentes.length ? ` Fuentes: ${w.fuentes.map(x => x.n + (voz ? '' : fecha149(x.f))).join('; ')}.` : ''}`.replace(/\s+/g, ' ');

// ---------- Chat con Leonidas ----------
resp101 = (_r => function (x, i) {
  if (x.esp && x.bus) return `<div class="b101 yo" data-i="${i}">${esc(x.q)}</div><div class="b101 ella" role="status"><span class="pt101" aria-hidden="true"><i></i><i></i><i></i></span><p class="p101">Buscando en internet</p></div>`;
  if (!x.inv || x.esp) return _r.apply(this, arguments);
  return `<div class="b101 yo" data-i="${i}">${esc(x.q)}</div><div class="b101 ella ancho101 w149">${ficha149(x.inv)}</div>${!esSec() && i === P101.L.length - 1 ? `<div class="s101"><button type="button" onclick="hojaEquipo(P101.L[${i}].q)">Que lo discuta el equipo</button></div>` : ''}`;
})(resp101);

// ---------- Chat del equipo ----------
hila134 = (_h => function (j) { const h = _h.apply(this, arguments); return j.web && J134.abre === j.id ? h.replace('</div>', `</div><details class="w149 we149"><summary>Lo que encontraron en internet</summary>${ficha149(j.web)}</details>`) : h; })(hila134);

// ---------- Reunión por voz ----------
async function reunion149(R, m, q) {
  const tok = R.bus = {}, sigo = () => R === R146 && R.bus === tok, k = m.T[0]?.k && m.T[0].k !== 'leonidas' ? m.T[0].k : 'victoria', o2 = k === 'raul' ? 'elena' : 'raul', a = R.web149; R.cta = null; R.tipo = 'dato';
  let w = null, er = null; const b = busca149(q, a).then(x => w = x, e => er = e);
  await Promise.race([b, new Promise(r => setTimeout(r, 1200))]); if (!sigo()) return; if (!w && !er) await ronda146(R, [{ k, que: 'Dile solo que lo vas a buscar en internet, en menos de 8 palabras. No des ningún número ni opinión.' }]); if (!sigo()) return;
  if (!w && !er) { R.estado = 'piensa'; R.aviso = 'Buscando en internet'; pinta146(); await b; if (!sigo()) return; }
  R.aviso = ''; if (er?.message === 'sin_senal') return falla146(R, er.message);
  if (!w || w.sirve === false && !w.general) { R.preg = q; return ronda146(R, [{ k, que: (er ? 'Dile en media frase que la búsqueda no respondió y que lo pregunte de nuevo en un rato.' : 'Dile en media frase que no encontraste un dato confiable en internet.') + ' Después contéstale igual con lo que sabes en general, sin inventar cifras ni fechas.' }]); }
  R.web149 = q; R.cta = { r: { t: w.titulo || 'Lo que encontramos', n: w.numero, L: [...(w.pesos ? [['En pesos', w.pesos.replace(/ en pesos chilenos$/, '')]] : []), ...w.filas], nota: w.texto, web: w.fuentes, voz: `${llano149(w, 1)} ${w.general ? 'Di que es conocimiento general y que lo confirme con un agrónomo.' : w.goo && typeof mio163 === 'function' && !mio163(q) ? 'Di el dato y de qué página sale, y nada más: no nombres precios, kilos ni nada del negocio.' : 'Es de internet: di el precio también en pesos, el nombre de la fuente y el mes al que corresponde cada precio, tal como sale arriba.'}` } };
  R.preg = q; await ronda146(R, [{ k, muestra: 'dato', que: 'Cuéntale lo que encontraste, partiendo por el dato que pidió.' }, ...(w.para ? [{ k: o2, que: `Di en una frase qué significa para su negocio: ${w.para}` }] : [])]);
}
PANT146.dato[1] = (_p => o => { const r = o?.r, h = _p(o); return !r?.web ? h : (r.n ? h : `<div data-ojo><p>${esc(r.nota)}</p></div>${r.L.slice(0, 7).map(([a, b]) => fi147(esc(a), esc(b))).join('')}`) + fuentes149(r.web); })(PANT146.dato[1]);
document.head.insertAdjacentHTML('beforeend', `<style>.w149 .ps149{font-size:17px;font-weight:600;color:var(--tx)!important;margin:0!important}.w149 .l101 div{align-items:baseline}.w149 .l101 span{flex:1}.w149 .tx149{font-size:17px;color:var(--tx)!important;margin-top:10px!important}.w149 .pa149{font-size:16px;margin-top:12px!important;padding:10px 12px;border-radius:12px;background:var(--bg)}.w149 .pa149 b{display:block;font-size:14px;color:var(--tx2)}
.b101 .lg149 div{display:block}.b101 .lg149 span{display:block;color:var(--tx);font-weight:600;font-size:16px}.b101 .lg149 b{font-weight:400;white-space:normal}.fu149{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.fu149 span{flex-basis:100%;font-size:14px;opacity:.7}.fu149 a,.fu149 button{background:none;font-family:inherit;text-align:left;display:inline-flex;flex-direction:column;justify-content:center;min-height:44px;padding:5px 12px;border:1px solid var(--line);border-radius:12px;font-size:15px;font-weight:600;color:inherit;text-decoration:none}.fu149 small{font-size:12px;font-weight:400;opacity:.7}.cu146 .fu149 a,.cu146 .fu149 button{border-color:#D9CBD2}
.we149{background:var(--card);border-radius:16px;padding:0 14px}.we149 summary{min-height:48px;display:flex;align-items:center;font-weight:600;cursor:pointer}.we149[open]{padding-bottom:14px}</style>`);
render();
