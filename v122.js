'use strict';
// v122: a qué hora llueve, lo que dice el productor en terreno manda sobre el pronóstico de hoy, y el calor.
const CAL122 = 32;   // desde 32 °C con sol la frambuesa se quema (University of Kentucky, sunscald)
const vis122 = () => (S.cfg.clima = S.cfg.clima || {}), D122 = { seca: 'Seca', mojada: 'Mojada', llueve: 'Está lloviendo' };
let max122 = {}; try { max122 = JSON.parse(localStorage.getItem('fr-calor') || '{}').m || {}; } catch { }
// Lo que dijiste hoy cambia la conclusión de hoy. v0 y desde0 guardan lo que decía el pronóstico.
function aplica122() {
  const d = (T112.d || []).find(x => x.f === HOY()); if (!d) return;
  if (!('v0' in d)) { d.v0 = d.v; d.desde0 = d.desde; } d.v = d.v0; d.desde = d.desde0; d.visto = null;
  const r = (vis122()[HOY()] || {}).r; if (!r) return; d.visto = r;
  if (r === 'seca') { d.v = d.tar / d.n >= .5 ? 'tarde' : 'si'; d.desde = null; } else d.v = r === 'llueve' ? 'no' : 'duda';
}
const _tt122 = tTexto; tTexto = function (d, D, hoy) {
  if (d.f !== hoy || !d.visto) return _tt122.apply(this, arguments);
  if (d.visto === 'seca') return { t: 'Hoy se puede cosechar', c: `El productor dice que la fruta está seca.${d.no >= 2 ? ' Si llovió en la noche, que aparten la blanda o con moho.' : ''}${d.v === 'tarde' ? ` Ojo, anuncian lluvia en la tarde. Retira antes de las ${d.hora || 14}.` : ''}` };
  const p = tPaso(D, tMas(hoy, 1));
  if (d.visto === 'llueve') return { t: 'Hoy está lloviendo', c: `Que no cosechen.${p ? ` Pasa el ${tNom(p)}.` : ''}` };
  return { t: 'Hoy la fruta está mojada', c: d.desde ? `Lo dice el productor. Se seca cerca de las ${Math.max(d.desde, new Date().getHours() + 1)} si no llueve más. Que esperen y la revisen antes.` : 'Que esperen a que se seque antes de cosechar.' };
};
function vi122(r) {
  const V = vis122(), d = (T112.d || []).find(x => x.f === HOY()), ya = (V[HOY()] || {}).r === r;
  if (ya) delete V[HOY()]; else V[HOY()] = { r, h: new Date().getHours(), q: d && d.quien ? d.quien.map(q => [q[0], q[1]]) : [] };
  guardar(); pone112(); if (!ya) toast('Anotado. Manda lo que dice el productor');
}
const pre122 = () => { const h = new Date().getHours(), r = (vis122()[HOY()] || {}).r; return h < 6 || h > 16 ? '' : `<div class="vi122"><span>¿Qué te dijo el productor?</span><div>${Object.keys(D122).map(k => `<button type="button" class="${r === k ? 'on' : ''}" aria-pressed="${r === k}" onclick="vi122('${k}')">${D122[k]}</button>`).join('')}</div>${r ? '' : '<button type="button" class="pr122" onclick="pregunta122()">Preguntarle cómo está la fruta</button>'}</div>`; };
function pregunta122() {
  const m = p => `Hola ${p.nombre.trim().split(' ')[0]}, ¿cómo está la frambuesa hoy, seca o mojada? Es para ver si paso a buscarla en la tarde.`;
  hoja(`<h3>Preguntar cómo está la fruta</h3><p>Con uno que te responda basta. Después marcas lo que te dijo.</p>
   ${lista111().map(p => { const n = num111(p.tel), nom = esc(p.nombre.trim()); return `<div class="av112"><b>${nom}</b>${n ? `<a class="w" href="https://wa.me/${n.slice(1)}?text=${encodeURIComponent(m(p))}" target="_blank" rel="noopener" onclick="this.classList.add('ya');this.textContent='Abierto'">WhatsApp</a><a class="t" href="tel:${n}" aria-label="Llamar a ${nom}">${FON111}</a>` : `<button type="button" onclick="tel111('${p.id}')">Poner número</button>`}</div>`; }).join('')}
   <p class="sub">WhatsApp se abre con el mensaje escrito. Tú lo mandas.</p><button class="btn" onclick="cerrar()">Cerrar</button>`);
}
// Barras de lluvia cada 3 horas, desde las 21 de la noche anterior
const HB122 = [21, 0, 3, 6, 9, 12, 15, 18];
function horas122(d) {
  if (!d.bl) return ''; const h = new Date().getHours(), ya = i => d.f < HOY() || (d.f === HOY() && (i === 0 || HB122[i] + 3 <= h));
  const moj = d.bl.map((b, i) => i).filter(i => d.bl[i][0] / d.n >= .5), fu = moj.filter(i => !ya(i)), hh = i => (HB122[i] + 3) % 24;
  const t = !moj.length ? (d.no + d.ma + d.ta >= .1 ? 'Casi nada de lluvia' : 'Sin lluvia a ninguna hora') : !fu.length ? 'La lluvia era en la noche o temprano. De ahora en adelante, seco' : `Lluvia más probable desde las ${HB122[fu[0]]} hasta las ${hh(fu[fu.length - 1])}`;
  return `<div class="ho122"><b>${t}</b><div>${d.bl.map(([n, mm], i) => `<span class="${ya(i) ? 'ya' : ''}"><em>${mm >= .1 && n / d.n >= .5 ? mm.toLocaleString('es-CL', { maximumFractionDigits: mm < 1 ? 1 : 0 }) : ''}</em><i><u style="height:${n ? Math.max(8, Math.round(n / d.n * 100)) : 0}%"></u></i><small>${HB122[i]}</small></span>`).join('')}</div><p>Barra más alta, más pronósticos dicen lluvia. Arriba, los milímetros. Abajo, la hora.</p></div>`;
}
const calor122 = f => { const m = max122[f]; return m >= CAL122 ? `<div class="ca122"><b>${m}° de máxima</b><span>Que cosechen temprano y dejen las cajas a la sombra. Retira lo antes que puedas.</span></div>` : ''; };
const _ca122 = card112; card112 = function () {
  aplica122(); let h = _ca122.apply(this, arguments); const d = foco112(); if (!d) return h;
  if (d.visto) h = h.replace(/<button type="button" class="bt121"[\s\S]*?<\/button>/, '');
  h = h.replace('<span class="ti-q">', `${horas122(d)}${calor122(d.f)}${pre122()}<span class="ti-q">`);
  dias112().slice(0, 6).forEach(e => { const m = max122[e.f]; if (m) h = h.replace(new RegExp(`(hojaDia112\\('${e.f}'\\)"><small>[\\s\\S]*?<b>[^<]*</b>)(</button>)`), `$1<em class="${m >= CAL122 ? 'c' : ''}">${m}°</em>$2`); });
  return h;
};
// Si hoy ya dijiste cómo está, la portada muestra hoy hasta las 15
const _fo122 = foco112; foco112 = function () { const d = dias112()[0]; return d && d.f === HOY() && d.visto && new Date().getHours() < 15 ? d : _fo122.apply(this, arguments); };
const _hd122 = hojaDia112; hojaDia112 = function (f) {
  aplica122(); const r = _hd122.apply(this, arguments), d = dias112().find(x => x.f === f), a = $('#sheetIn .ln98'); if (!d || !a) return r;
  a.insertAdjacentHTML('beforebegin', horas122(d) + calor122(f));
  const V = Object.values(vis122()).filter(x => x.q && x.q.length);   // a quién le ha creído el terreno
  if (V.length >= 5) document.querySelectorAll('#sheetIn .qu121>div').forEach((e, i) => { const q = d.quien[i]; if (!q) return; const L = V.map(x => [x.r !== 'seca', x.q.find(y => y[0] === q[0])]).filter(x => x[1]); if (L.length) e.firstElementChild.insertAdjacentHTML('beforeend', `<small class="ac122">Acertó ${L.filter(([m, y]) => m === y[1] >= 2).length} de ${L.length} con lo que dijeron los productores</small>`); });
  return r;
};
const _ms122 = msj112; msj112 = function (p, d) {
  const nom = p.nombre.trim().split(' ')[0];
  if (d.f === HOY() && d.visto === 'llueve') { const pa = tPaso(dias112(), tMas(d.f, 1)); return `Hola ${nom}, hoy está lloviendo, así que mejor no coseche porque la planta no me recibe la fruta mojada. ${pa ? `Si no cambia el tiempo paso el ${tNom(pa)} en la tarde a buscarla.` : 'Yo le aviso qué día paso.'}`; }
  if (d.f === HOY() && d.visto === 'mojada') return `Hola ${nom}, hoy la fruta amaneció mojada. Espere a que se seque antes de cosechar y me avisa.`;
  return _ms122.apply(this, arguments) + (d.v !== 'no' && max122[d.f] >= CAL122 ? ' Va a hacer calor, así que coseche temprano y deje las cajas a la sombra.' : '');
};
async function calor122trae() {
  let g = {}; try { g = JSON.parse(localStorage.getItem('fr-calor') || '{}'); } catch { } if (Date.now() - (g.h || 0) < 2 * 36e5) return;
  try { const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=-36.63&longitude=-71.83&daily=temperature_2m_max&timezone=America%2FSantiago&forecast_days=7'); if (!r.ok) return; const j = await r.json(); max122 = {}; j.daily.time.forEach((t, i) => { const x = j.daily.temperature_2m_max[i]; if (x !== null) max122[t] = Math.round(x); }); localStorage.setItem('fr-calor', JSON.stringify({ m: max122, h: Date.now() })); pone112(); } catch { }
}
const _tr122 = trae112; trae112 = async function () { const r = await _tr122.apply(this, arguments); if (!T112.carga) await calor122trae(); return r; };
if (T112.d && !('bl' in (T112.d[0] || {}))) T112.h = 0;   // lo guardado no traía las horas
document.head.insertAdjacentHTML('beforeend', `<style>
.ho122{margin-top:16px}.ho122>b{font-size:17px;line-height:1.25}.ho122>div{display:grid;grid-template-columns:repeat(8,1fr);gap:5px;margin-top:8px}.ho122 span{display:block;text-align:center}.ho122 span.ya{opacity:.38}.ho122 em{display:block;height:20px;font-style:normal;font-size:14px;font-weight:600}.ho122 i{display:flex;align-items:flex-end;height:44px;border-radius:8px;overflow:hidden;background:color-mix(in srgb,var(--tx) 8%,transparent)}.ho122 u{display:block;width:100%;background:#4A90E2;text-decoration:none}.ho122 small{display:block;margin-top:4px;font-size:13px;color:var(--tx2)}.ti112 .ho122 p,.ho122 p{margin:6px 0 0;font-size:13px;color:var(--tx2)}
.vi122{margin-top:16px}.vi122>span{font-size:17px;font-weight:600}.vi122>div{display:grid;grid-template-columns:1fr 1fr 1.35fr;gap:7px;margin-top:8px}.vi122 button{min-height:48px;padding:0 6px;border:0;border-radius:14px;background:color-mix(in srgb,var(--tx) 10%,transparent);color:var(--tx);font:inherit;font-size:16px;font-weight:600;cursor:pointer}.vi122 .pr122{width:100%;margin-top:8px;background:#1E8E4E;color:#fff}.vi122 button.on{background:var(--tx);color:var(--bg)}
.ca122{margin-top:14px;padding:12px 14px;border-radius:14px;background:color-mix(in srgb,#F3B229 22%,transparent)}.ca122 b{display:block;font-size:18px}.ca122 span{font-size:15px;line-height:1.3}
.ti-d em{display:block;margin-top:2px;font-style:normal;font-size:13px;color:var(--tx2)}.ti-d em.c{color:var(--tx);font-weight:700}.ac122{display:block;font-size:13px;color:var(--tx2)}
</style>`);
render();
