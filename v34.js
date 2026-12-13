'use strict';
// v34: modo oscuro (Claro / Oscuro / Automático según el iPhone).

S.cfg.tema ||= 'claro';
document.head.insertAdjacentHTML('beforeend', `<style>
:root.oscuro{--bg:#0F0F12;--card:#1C1C21;--card2:#2A2A31;--tx:#F2F2F5;--tx2:#9C9CA6;--ac:#E0457A;--ac2:#E0457A;--hoja:#7FC08F;--ok:#4CC27E;--warn:#F0A63A;--bad:#FF6B5E;--line:#2E2E35;color-scheme:dark}
:root.oscuro body{background:radial-gradient(120% 60% at 100% 0%,#3A1424 0%,rgba(58,20,36,0) 60%),radial-gradient(90% 50% at 0% 100%,#15281C 0%,rgba(21,40,28,0) 65%),linear-gradient(180deg,#141015 0%,#0F0F12 60%,#0E120F 100%);background-attachment:fixed}
:root.oscuro body::before{opacity:.25;filter:invert(1)}
:root.oscuro nav{background:#16161ACC}
:root.oscuro nav button{color:#8A8A94}
:root.oscuro .tabs button.on,:root.oscuro .chips button.on{background:var(--tx);color:#111}
:root.oscuro .seg button.on{background:var(--card2);box-shadow:0 1px 3px #00000066}
:root.oscuro input,:root.oscuro select,:root.oscuro textarea{color:var(--tx);background:var(--card2)}
:root.oscuro .aviso{background:#2A2216;color:#F3D9A8}
:root.oscuro .aviso.ok{background:#16281D;color:#BFE7CC}
:root.oscuro .al{background:#33161A;color:#FFC9C2}
:root.oscuro .calc{background:var(--card2)}
:root.oscuro .leaflet-container{filter:brightness(.85)}
:root.oscuro img{opacity:.95}
:root.oscuro .libro,:root.oscuro .vale2,:root.oscuro .al{background:var(--card)}
:root.oscuro .viaje button{background:var(--card2);color:var(--tx)}
:root.oscuro #mpCapa{background:var(--card);color:var(--tx)}
</style>`);
const mqOscuro = matchMedia('(prefers-color-scheme: dark)');
function aplicarTema() {
  const t = S.cfg.tema, osc = t === 'oscuro' || (t === 'auto' && mqOscuro.matches);
  document.documentElement.classList.toggle('oscuro', osc);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', osc ? '#0F0F12' : '#F2F2F4');
}
mqOscuro.addEventListener?.('change', aplicarTema);
function elegirTema(t) { S.cfg.tema = t; guardar(); aplicarTema(); render(); if ($('#temaSeg')) hojaTema(); }
const segTema = () => `<div class="seg" id="temaSeg">${[['claro', 'Claro'], ['oscuro', 'Oscuro'], ['auto', 'Automático']].map(([k, t]) => `<button type="button" class="${S.cfg.tema === k ? 'on' : ''}" onclick="elegirTema('${k}')">${t}</button>`).join('')}</div>`;
function hojaTema() { hoja(`<h3>Apariencia</h3><p class="sub">Automático sigue el modo del iPhone: claro de día, oscuro de noche si así lo tienes.</p>${segTema()}<button class="btn" style="margin-top:14px" onclick="cerrar()">Listo</button>`); }
const _r34 = render;
render = function () { const r = _r34.apply(this, arguments); aplicarTema(); return r; };
const _vmas34 = V.mas;
V.mas = a => { let h = _vmas34(a); h = h.replace(/<label>Modo<\/label><div class="seg">[\s\S]*?<\/div>/, () => `<label>Apariencia</label>${segTema()}`); if (!a) h = h.replace('<main>', () => `<main><div class="item" onclick="hojaTema()"><div><div class="t">Apariencia</div><div class="d">${{ claro: 'Claro', oscuro: 'Oscuro', auto: 'Automático' }[S.cfg.tema]}</div></div><div class="m">›</div></div>`); return h; };

render();
