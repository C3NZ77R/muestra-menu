const $ = id => document.getElementById(id);
const decir = t => { $('voz').textContent = t; };

function fila(i) {
  const m = Estado.menu[i.id], conCupos = m.cupos !== null, fin = m.agotado || m.cupos === 0;
  const estado = !m.visible ? 'Hoy no sale en el menú' : fin ? 'Aparece como «Se acabó»' : conCupos ? '' : 'Disponible';
  return `<li class="${m.visible ? '' : 'oculto'}">${Arte.icono(i.id)}
    <div class="fila-nombre"><b>${i.nombre}</b>${estado ? `<p>${estado}</p>` : ''}</div>
    <label class="llave"><input type="checkbox" role="switch" data-id="${i.id}" data-que="visible"${m.visible ? ' checked' : ''} aria-label="${i.nombre} en el menú de hoy"><span>${m.visible ? 'Sale hoy' : 'No sale'}</span></label>
    ${m.visible ? `<div class="fila-abajo">${conCupos ? `<div class="cuantos"><button type="button" data-id="${i.id}" data-que="menos" aria-label="Un cupo menos de ${i.nombre}"${m.cupos ? '' : ' disabled'}>−</button><span>${m.cupos} ${m.cupos === 1 ? 'cupo' : 'cupos'}</span><button type="button" data-id="${i.id}" data-que="mas" aria-label="Un cupo más de ${i.nombre}">+</button></div>` : ''}
    <button type="button" class="boton suave" data-id="${i.id}" data-que="${fin ? 'volver' : 'fin'}">${fin ? 'Ya hay otra vez' : 'Se acabó'}</button></div>` : ''}</li>`;
}
function pintar() {
  const q = almuerzosQueQuedan();
  $('resumen').textContent = `${hoy()[0].toUpperCase()}${hoy().slice(1)}. ${q ? `Quedan ${q} almuerzos por vender.` : 'No quedan almuerzos.'}`;
  $('listas').innerHTML = [...LOCAL.grupos, ...LOCAL.carta].map(g => `<section><h2>${g.titulo}</h2><ul class="filas">${g.items.map(fila).join('')}</ul></section>`).join('');
}
function hacer(id, que) {
  const m = Estado.menu[id], n = POR_ID[id].nombre;
  const cambios = {
    visible: { visible: !m.visible }, menos: { cupos: Math.max(0, m.cupos - 1) }, mas: { cupos: m.cupos + 1, agotado: false },
    fin: { agotado: true }, volver: { agotado: false, cupos: m.cupos === 0 ? 5 : m.cupos }
  };
  Estado.cambiar(id, cambios[que]);
  pintar();
  decir(que === 'visible' ? `${n}: ${m.visible ? 'no sale hoy' : 'sale hoy'}` : que === 'fin' ? `${n}: se acabó` : que === 'volver' ? `${n}: disponible` : `${n}: ${Estado.menu[id].cupos} cupos`);
  const otro = { fin: 'volver', volver: 'fin' }[que] || que;
  (document.querySelector(`[data-id="${id}"][data-que="${otro}"]:not(:disabled)`) || document.querySelector(`[data-id="${id}"][data-que="mas"]`))?.focus({ preventScroll: true });
}
$('listas').addEventListener('click', e => { const b = e.target.closest('button[data-que]'); if (b) hacer(b.dataset.id, b.dataset.que); });
$('listas').addEventListener('change', e => { if (e.target.dataset.que === 'visible') hacer(e.target.dataset.id, 'visible'); });
$('reiniciar').onclick = () => { Estado.reiniciar(); pintar(); decir('Menú de ejemplo restaurado'); };
addEventListener('storage', () => { Estado.recargar(); pintar(); });
addEventListener('pageshow', e => { if (e.persisted) { Estado.recargar(); pintar(); } });
pintar();
