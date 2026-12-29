const $ = id => document.getElementById(id);
const decir = t => { $('voz').textContent = t; };
const limpio = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

const COLUMNAS = [
  { id: 'nuevo', titulo: 'Nuevos', vacio: 'No hay pedidos por aceptar.' },
  { id: 'cocina', titulo: 'En la cocina', vacio: 'La cocina está al día.' },
  { id: 'listo', titulo: 'Listos y en camino', vacio: 'Nada por entregar.' }
];
const esDom = p => p.entrega === 'domicilio';
const paso = p => ({
  nuevo: { a: 'cocina', boton: 'Aceptar y pasar a la cocina', aviso: 'recibimos tu pedido y ya está en la cocina.' },
  cocina: { a: 'listo', boton: esDom(p) ? 'Salió el domicilio' : 'Ya está listo', aviso: 'tu pedido está en la cocina, ya casi sale.' },
  listo: { a: 'entregado', boton: 'Entregado', aviso: esDom(p) ? 'tu pedido va en camino.' : 'tu pedido ya está listo, puedes pasar por él.' }
})[p.estado];
const hace = p => { const m = Math.floor((Date.now() - p.llego) / 60000); return m < 1 ? 'ahora' : m < 60 ? `hace ${m} min` : `hace ${Math.floor(m / 60)} h`; };

function pago(p) {
  if (p.pago === 'Nequi') return p.pagado ? '<span class="sello pagado">Nequi, pagado</span>' : '<span class="sello falta">Nequi, por confirmar</span>';
  return `<span class="sello">${p.estado === 'entregado' ? 'Efectivo, pagado' : 'Efectivo'}</span>`;
}
function comanda(p) {
  const s = paso(p);
  return `<article class="comanda${p.reciente ? ' cae' : ''}" id="p${p.num}" aria-label="Pedido ${p.num} de ${limpio(p.nombre)}">
    <header><h3>${limpio(p.nombre)}</h3><p>#${p.num}, ${hace(p)}${p.ejemplo ? '' : ' · <b>Tu pedido</b>'}</p></header>
    <p class="sellos"><span class="sello ${esDom(p) ? 'domi' : 'recoge'}">${esDom(p) ? 'Domicilio' : 'Pasa a recoger'}</span>${pago(p)}</p>
    ${esDom(p) ? `<p class="dato">${limpio(p.direccion)}</p>` : ''}
    <p class="dato">${p.hora === 'Lo antes posible' ? p.hora : `Para las ${p.hora}`}</p>
    <ul>${p.lineas.map(l => `<li><b>${l.cantidad} x ${l.nombre}</b>${l.detalle ? `<span>${l.detalle}</span>` : ''}</li>`).join('')}</ul>
    ${p.nota ? `<p class="nota-cocina">${limpio(p.nota)}</p>` : ''}
    <p class="cobro"><span>Total${p.envio ? ' con domicilio' : ''}</span><b>${pesos(p.total)}</b></p>
    ${p.pago === 'Efectivo' && p.pagaCon && p.estado !== 'entregado' ? `<p class="dato">Paga con ${pesos(p.pagaCon)}. ${p.pagaCon > p.total ? `Vueltas: <b>${pesos(p.pagaCon - p.total)}</b>` : 'Paga completo'}</p>` : ''}
    ${s ? `<div class="acciones">${p.pago === 'Nequi' && !p.pagado ? `<button type="button" class="boton amarillo" data-num="${p.num}" data-que="pagado">Ya llegó el Nequi</button>` : ''}
      <button type="button" class="boton" data-num="${p.num}" data-que="paso">${s.boton}</button>
      <a target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Hola, ${p.nombre}: ${s.aviso} Pedido #${p.num}, ${LOCAL.nombre}.`)}">Avisarle por WhatsApp</a></div>` : ''}
  </article>`;
}
let reciente = 0, vistos = Pedidos.todos().length;
function pintarPedidos() {
  const lista = Pedidos.todos().map(p => ({ ...p, reciente: p.num === reciente }));
  const de = e => lista.filter(p => p.estado === e);
  const suma = l => l.reduce((s, p) => s + p.total, 0);
  const nuevos = de('nuevo').length, fin = de('entregado').reverse();
  $('fecha').textContent = hoy()[0].toUpperCase() + hoy().slice(1);
  $('cuenta').textContent = nuevos || '';
  $('cuenta').hidden = !nuevos;
  $('tab-pedidos').setAttribute('aria-label', nuevos ? `Pedidos, ${nuevos} por aceptar` : 'Pedidos');
  $('caja').innerHTML = `Hoy van <b>${lista.length} pedidos</b> por <b>${pesos(suma(lista))}</b>: ${pesos(suma(lista.filter(p => p.pago === 'Efectivo')))} en efectivo y ${pesos(suma(lista.filter(p => p.pago === 'Nequi')))} por Nequi. Son ${lista.filter(esDom).length} domicilios y ${lista.filter(p => !esDom(p)).length} para recoger.`;
  $('tablero').innerHTML = COLUMNAS.map(c => {
    const l = c.id === 'nuevo' ? de(c.id).reverse() : de(c.id);
    return `<section><h2>${c.titulo} <span>${l.length}</span></h2>${l.map(comanda).join('') || `<p class="vacio">${c.vacio}</p>`}</section>`;
  }).join('');
  $('t-entregados').textContent = `Entregados hoy (${fin.length})`;
  $('entregados').innerHTML = fin.map(comanda).join('');
  reciente = 0;
}

let ocultar;
function anunciar(p) {
  const t = `Nuevo pedido de ${p.nombre}: ${esDom(p) ? 'domicilio' : 'pasa a recoger'}, ${p.pago === 'Nequi' ? 'paga por Nequi' : 'paga en efectivo'}, ${pesos(p.total)}`;
  reciente = p.num; vistos = Pedidos.todos().length;
  pintarPedidos(); pintarMenu(); decir(t);
  $('llego').textContent = t; $('llego').hidden = false;
  $('llego').onclick = () => { ver('pedidos'); $('llego').hidden = true; $('p' + p.num)?.scrollIntoView({ block: 'center' }); };
  clearTimeout(ocultar); ocultar = setTimeout(() => { $('llego').hidden = true; }, 7000);
}
let turno = Pedidos.todos().filter(p => p.simulado).length;
const llegarUno = () => anunciar(Pedidos.entrar({ ...QUE_LLEGAN[turno++ % QUE_LLEGAN.length](), ejemplo: true, simulado: true }));

// Llegan hasta tres pedidos solos, sin interrumpir a quien está tocando un botón.
let solos = 0, ultimoToque = 0;
addEventListener('pointerdown', () => { ultimoToque = Date.now(); });
function esperar(ms) {
  setTimeout(() => {
    if (document.hidden || Date.now() - ultimoToque < 3000) return esperar(3000);
    if (Pedidos.todos().filter(p => p.estado === 'nuevo').length < 4) llegarUno();
    if (++solos < 3) esperar(22000);
  }, ms);
}

document.querySelector('#vista-pedidos').addEventListener('click', e => {
  const b = e.target.closest('button[data-num]'); if (!b) return;
  const num = +b.dataset.num, p = Pedidos.todos().find(x => x.num === num);
  if (b.dataset.que === 'pagado') { Pedidos.cambiar(num, { pagado: true }); decir(`Nequi de ${p.nombre} confirmado`); }
  else { const s = paso(p); Pedidos.cambiar(num, { estado: s.a }); decir(`Pedido de ${p.nombre}: ${s.boton}`); }
  pintarPedidos();
  document.querySelector(`#p${num} [data-que="paso"]`)?.focus({ preventScroll: true });
});
$('simular').onclick = llegarUno;
$('reiniciar-pedidos').onclick = () => { Pedidos.reiniciar(); turno = 0; vistos = Pedidos.todos().length; $('llego').hidden = true; pintarPedidos(); scrollTo(0, 0); decir('Ejemplos reiniciados'); };

function ver(v) {
  for (const x of ['pedidos', 'menu']) {
    $('vista-' + x).hidden = x !== v;
    $('tab-' + x).setAttribute('aria-selected', x === v);
    $('tab-' + x).tabIndex = x === v ? 0 : -1;
  }
}
$('tab-pedidos').onclick = () => ver('pedidos');
$('tab-menu').onclick = () => ver('menu');
document.querySelector('.vistas').addEventListener('keydown', e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const v = $('vista-menu').hidden ? 'menu' : 'pedidos'; ver(v); $('tab-' + v).focus();
});


function refrescar() {
  Estado.recargar();
  const l = Pedidos.todos(), ultimo = l[l.length - 1];
  if (l.length > vistos && !ultimo.simulado) anunciar(ultimo); else { pintarPedidos(); pintarMenu(); }
  vistos = l.length;
}
addEventListener('storage', refrescar);
addEventListener('pageshow', e => { if (e.persisted) refrescar(); });
setInterval(() => { if (!document.hidden && !document.activeElement?.closest('.comanda')) pintarPedidos(); }, 30000);

ver('pedidos');
pintarPedidos();
esperar(5000);
