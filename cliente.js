const $ = id => document.getElementById(id);
const eleccion = {};
let pedido = leer(LLAVE_PEDIDO, []);

const enPedido = id => pedido.reduce((s, l) => s + (l.proteina === id ? l.cantidad : 0), 0);
const libres = id => { const c = Estado.menu[id].cupos; return c === null ? Infinity : c - enPedido(id); };
const sePuede = id => Estado.hay(id) && libres(id) > 0;
const precio = l => l.tipo === 'almuerzo' ? LOCAL.precioAlmuerzo + (POR_ID[l.proteina].extra || 0) : POR_ID[l.id].precio;
const total = () => pedido.reduce((s, l) => s + precio(l) * l.cantidad, 0);
const elegido = n => document.querySelector(`#enviar input[name="${n}"]:checked`).value;
const envio = () => elegido('entrega') === 'domicilio' ? DOMICILIO : 0;
const billete = () => +$('billete').value.replace(/\D/g, '');
const partes = l => [l.sopa, l.principio, l.proteina].filter(Boolean);
const nombreLinea = l => l.tipo === 'almuerzo' ? 'Almuerzo' : POR_ID[l.id].nombre;
const detalleLinea = l => l.tipo === 'almuerzo' ? partes(l).map(i => POR_ID[i].nombre).join(', ') : '';
const conProblema = l => l.tipo === 'almuerzo'
  ? partes(l).some(i => !Estado.hay(i)) || (Estado.menu[l.proteina].cupos !== null && enPedido(l.proteina) > Estado.menu[l.proteina].cupos)
  : !Estado.hay(l.id);
const unidades = () => pedido.reduce((s, l) => s + l.cantidad, 0);
const decir = t => { $('voz').textContent = t; };

function ajustarEleccion() {
  for (const g of LOCAL.grupos) if (!eleccion[g.id] || !sePuede(eleccion[g.id])) eleccion[g.id] = g.items.find(i => sePuede(i.id))?.id;
}
function cupo(id) {
  if (!Estado.hay(id)) return 'Se acabó';
  const n = libres(id);
  if (n === Infinity) return '';
  if (n <= 0) return 'Los últimos van en tu pedido';
  return n === 1 ? 'Queda 1' : `Quedan ${n}`;
}
function pintarMenu(cambio) {
  ajustarEleccion();
  const quedan = almuerzosQueQuedan(), dia = hoy();
  $('hoy').innerHTML = `Almuerzo de hoy, ${dia}, desde ${pesos(LOCAL.precioAlmuerzo)}. ` + (quedan ? `<b>${quedan === 1 ? "Queda 1" : `Quedan ${quedan}`}</b>` : '<b>Ya se acabó.</b>');
  $('mesa').innerHTML = Arte.mesa(eleccion, cambio);
  $('grupos').innerHTML = LOCAL.grupos.map(g => {
    const v = g.items.filter(i => Estado.visible(i.id));
    if (!v.length) return '';
    return `<fieldset><legend>${g.titulo}</legend><div class="opciones">${v.map(i => {
      const c = [i.extra ? `+${pesos(i.extra)}` : '', cupo(i.id)].filter(Boolean).join(' · ');
      return `<label class="opcion${Estado.hay(i.id) ? '' : ' acabado'}"><input type="radio" name="${g.id}" value="${i.id}"${eleccion[g.id] === i.id ? ' checked' : ''}${sePuede(i.id) ? '' : ' disabled'}>${Arte.icono(i.id)}<span><b>${i.nombre}</b>${c ? `<small>${c}</small>` : ''}</span></label>`;
    }).join('')}</div></fieldset>`;
  }).join('');
  const b = $('agregar'), p = eleccion.proteina;
  b.disabled = !p;
  b.textContent = p ? `Agregar almuerzo, ${pesos(precio({ tipo: 'almuerzo', proteina: p }))}` : 'No quedan más almuerzos hoy';
}
function pintarCarta() {
  $('carta').innerHTML = LOCAL.carta.map(c => {
    const v = c.items.filter(i => Estado.visible(i.id));
    return v.length ? `<section class="tanda"><div class="tanda-alto"><h3>${c.titulo}</h3><p>${c.nota}</p></div><ul>${v.map(i => `<li class="${Estado.hay(i.id) ? '' : 'acabado'}">${Arte.icono(i.id)}<div><b>${i.nombre}</b><p>${i.detalle}</p><span class="precio">${pesos(i.precio)}</span></div>${Estado.hay(i.id) ? `<button type="button" class="boton suave" data-id="${i.id}" aria-label="Agregar ${i.nombre}">Agregar</button>` : '<span class="fin">Se acabó</span>'}</li>`).join('')}</ul></section>` : '';
  }).join('');
}
function pintarPedido() {
  guardar(LLAVE_PEDIDO, pedido);
  const n = unidades();
  $('barra').hidden = !n;
  document.body.classList.toggle('con-barra', !!n);
  $('abrir').innerHTML = `<span>Ver pedido (${n})</span><span>${pesos(total())}</span>`;
  $('lineas').innerHTML = pedido.map((l, i) => `<li class="${conProblema(l) ? 'mal' : ''}"><div><b>${nombreLinea(l)}</b>${detalleLinea(l) ? `<p>${detalleLinea(l)}</p>` : ''}${conProblema(l) ? '<p class="aviso-linea">Ya no alcanza. Quítalo o baja la cantidad.</p>' : ''}<span class="precio">${pesos(precio(l) * l.cantidad)}</span></div><div class="cuantos"><button type="button" data-i="${i}" data-d="-1" aria-label="Quitar uno: ${nombreLinea(l)}">−</button><span>${l.cantidad}</span><button type="button" data-i="${i}" data-d="1" aria-label="Agregar uno: ${nombreLinea(l)}"${l.tipo === 'almuerzo' && libres(l.proteina) <= 0 ? ' disabled' : ''}>+</button></div></li>`).join('');
  pintarEntrega();
  if (!pedido.some(conProblema)) $('problema').hidden = true;
}
function pintarEntrega() {
  const dom = envio() > 0, efectivo = elegido('pago') === 'Efectivo';
  $('caja-direccion').hidden = $('envio').hidden = !dom;
  $('direccion').required = dom;
  $('caja-billete').hidden = !efectivo;
  $('nota-nequi').hidden = efectivo;
  $('total').textContent = pesos(total() + envio());
}
const pintar = c => { pintarMenu(c); pintarCarta(); pintarPedido(); };

function sumar(linea) {
  const clave = l => l.tipo === 'almuerzo' ? partes(l).join('|') : l.id;
  const igual = pedido.find(l => l.tipo === linea.tipo && clave(l) === clave(linea));
  igual ? igual.cantidad++ : pedido.push({ ...linea, cantidad: 1 });
  pintar();
  decir(`${nombreLinea(linea)} agregado. Llevas ${unidades()}, total ${pesos(total())}.`);
}

$('armar').addEventListener('change', e => {
  eleccion[e.target.name] = e.target.value;
  pintarMenu(e.target.name);
  document.querySelector(`input[name="${e.target.name}"]:checked`)?.focus({ preventScroll: true });
});
$('armar').addEventListener('submit', e => { e.preventDefault(); if (eleccion.proteina && sePuede(eleccion.proteina)) sumar({ tipo: 'almuerzo', ...eleccion }); });
$('carta').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) { sumar({ tipo: 'carta', id: b.dataset.id }); document.querySelector(`[data-id="${b.dataset.id}"]`)?.focus({ preventScroll: true }); } });
$('lineas').addEventListener('click', e => {
  const b = e.target.closest('[data-i]'); if (!b) return;
  const { i, d } = b.dataset;
  pedido[i].cantidad += +d;
  if (pedido[i].cantidad < 1) pedido.splice(i, 1);
  pintar();
  if (!pedido.length) return $('pedido').close();
  (document.querySelector(`[data-i="${i}"][data-d="${d}"]:not(:disabled)`) || $('cerrar')).focus();
});

function mensaje(f) {
  return [`*Pedido para ${LOCAL.nombre}*`, `A nombre de: ${f.get('nombre').trim()}`, f.get('entrega') === 'domicilio' ? `Domicilio: ${f.get('direccion').trim()}` : 'Pasa a recogerlo', `Hora: ${f.get('hora')}`, '',
    ...pedido.map(l => `${l.cantidad} x ${nombreLinea(l)}${detalleLinea(l) ? ` (${detalleLinea(l)})` : ''}: ${pesos(precio(l) * l.cantidad)}`), '',
    ...(envio() ? [`Domicilio: ${pesos(DOMICILIO)}`] : []),
    `*Total: ${pesos(total() + envio())}*`, `Paga con: ${f.get('pago')}${f.get('pago') === 'Efectivo' && billete() ? ` (billete de ${pesos(billete())})` : ''}`, ...(f.get('nota').trim() ? [`Nota: ${f.get('nota').trim()}`] : [])].join('\n');
}
const mostrarListo = si => { $('enviar').hidden = $('lineas').hidden = si; $('listo').hidden = !si; $('t-pedido').textContent = si ? 'Pedido listo' : 'Tu pedido'; };
$('abrir').onclick = () => { mostrarListo(false); pintarPedido(); $('pedido').showModal(); };
$('cerrar').onclick = $('seguir').onclick = () => $('pedido').close();
$('pedido').addEventListener('click', e => { if (e.target === $('pedido')) $('pedido').close(); });
$('enviar').addEventListener('submit', e => {
  e.preventDefault();
  Estado.recargar();
  const f = new FormData(e.target);
  const falla = pedido.some(conProblema) ? 'Algo de tu pedido se acabó. Quítalo para poder enviarlo.' : !f.get('nombre').trim() ? 'Escribe tu nombre para saber a quién entregarle.'
    : envio() && !f.get('direccion').trim() ? 'Escribe la dirección para el domicilio.'
    : f.get('pago') === 'Efectivo' && billete() && billete() < total() + envio() ? `Con ${pesos(billete())} no alcanza. El total es ${pesos(total() + envio())}.` : '';
  $('problema').textContent = falla; $('problema').hidden = !falla;
  if (falla) { pintar(); return; }
  const url = 'https://wa.me/?text=' + encodeURIComponent(mensaje(f));
  window.open(url, '_blank');
  $('reintento').href = url;
  const dom = f.get('entrega') === 'domicilio', efectivo = f.get('pago') === 'Efectivo';
  const nuevo = Pedidos.entrar({
    nombre: f.get('nombre').trim(), entrega: f.get('entrega'), direccion: dom ? f.get('direccion').trim() : '', hora: f.get('hora'), pago: f.get('pago'),
    pagaCon: efectivo ? billete() : 0, nota: f.get('nota').trim(),
    lineas: pedido.map(l => ({ cantidad: l.cantidad, nombre: nombreLinea(l), detalle: detalleLinea(l), precio: precio(l), proteina: l.proteina }))
  });
  $('numero').textContent = '#' + nuevo.num;
  pedido = [];
  pintar(); mostrarListo(true); $('seguir').focus();
});
$('enviar').addEventListener('change', pintarEntrega);
addEventListener('storage', () => { Estado.recargar(); pedido = leer(LLAVE_PEDIDO, []); pintar(); });
addEventListener('pageshow', e => { if (e.persisted) { Estado.recargar(); pintar(); } });

$('estufa').innerHTML = Arte.estufa();
pintar();
