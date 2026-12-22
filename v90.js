'use strict';
// v90: el respaldo ocupa una sola línea chica arriba de Caja ("Respaldado hace 2 min").
// Al tocarla se abre la hoja con todo: respaldar ahora, acceso de la secretaria y ver como la secretaria.
const _tn90 = tarjetaNube;
tarjetaNube = function () {
  if (NB.rol !== 'dueno' || (typeof PREV89 !== 'undefined' && PREV89)) return _tn90();
  const viejo = !NB.ult || Date.now() - new Date(NB.ult) > 86400000, mal = viejo || NB.error;
  const txt = NB.subiendo ? 'Respaldando…' : NB.error ? NB.error : `Respaldado ${haceTxt(NB.ult)}${NB.pend ? ` · ${NB.pend} foto${NB.pend === 1 ? '' : 's'} por subir` : ''}`;
  return `<button id="nubeCard" class="nube90 ${mal ? 'mal' : ''}" onclick="hojaNube90()"><i></i><span>${esc(txt)}</span><b>›</b></button>`;
};
function hojaNube90() {
  hoja(`<h3>Respaldo en internet</h3>
  <div class="card nube88"><div class="f"><span>Último respaldo</span><b>${haceTxt(NB.ult)}</b></div>
   <div class="f"><span>Fotos por subir</span><b>${NB.pend || 'ninguna'}</b></div>
   <div class="sub">${esc(NB.email || '')}</div></div>
  <button class="btn" onclick="NB.sucio=true;subirEstado();cerrar()">Respaldar ahora</button>
  <button class="btn" onclick="hojaSecretaria()">Acceso de la secretaria</button>
  <button class="btn" onclick="verComoSecretaria()">Ver como la secretaria</button>
  <button class="btn" onclick="cerrar()">Cerrar</button>`);
}
document.head.insertAdjacentHTML('beforeend', `<style>
.nube90{display:flex;align-items:center;gap:8px;width:100%;background:none;border:0;padding:2px 2px 8px;font:inherit;font-size:13px;color:var(--tx2);text-align:left;cursor:pointer}
.nube90 i{width:8px;height:8px;border-radius:50%;background:var(--ok);flex:none}
.nube90.mal i{background:var(--bad)}.nube90.mal{color:var(--bad)}
.nube90 span{flex:1}.nube90 b{font-weight:400}
</style>`);
