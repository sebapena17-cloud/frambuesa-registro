'use strict';
// v96: el petróleo casi siempre lo pone el tata. Todo viaje nuevo parte así, y se cambia solo si un día lo paga Sebastián.
// Lo de siempre se puede cambiar en Caja, "Combustible y fletes".
const combDe96 = () => S.cfg.combDe in COMB ? S.cfg.combDe : 'Gratis, iba igual';
// Viajes que se guardan sin preguntar (GPS, otro viaje): toman lo de siempre
const _g96 = guardar;
guardar = function () {
  try { S.viajes.forEach(v => { if (v.comb) return; const full = v.fleteMonto != null ? num(v.fleteMonto) : flete(v.km); v.comb = combDe96(); v.fleteFull = Math.round(full); v.fullKm = num(v.km); v.fleteMonto = Math.round(full * COMB[v.comb]); }); } catch (e) {}
  return _g96.apply(this, arguments);
};
const _dc96 = dejarCajas;
dejarCajas = function () { _dc96.apply(this, arguments); if (!F) return; F.comb = combDe96(); pintarDcViaje(); };
function siempre96(k) { S.cfg.combDe = k; anotar('Combustible', 'De ahora en adelante: ' + lblQ(k)); guardar(); render(); toast(k === 'Todo yo' ? 'Los viajes nuevos los pagas tú' : k === 'A medias' ? 'Los viajes nuevos van a medias' : 'Los viajes nuevos los pone tu tata'); }
const _mf96 = V.m_flete;
V.m_flete = function () {
  return _mf96.apply(this, arguments).replace('<p class="sub" style="margin:4px 4px 8px">Toca un viaje', m => `<div class="card"><b>Los viajes nuevos los paga</b><div class="seg" style="margin-top:10px">${QUIEN80.slice().reverse().map(([k, l]) => `<button type="button" class="${combDe96() === k ? 'on' : ''}" onclick="/*guardar*/siempre96('${k}')">${l}</button>`).join('')}</div><p class="sub" style="margin:8px 0 0">Cambia esto solo si te empieza a tocar pagarlo. Los viajes ya anotados no cambian.</p></div>${m}`);
};
render();
