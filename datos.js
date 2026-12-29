// Datos del restaurante de ejemplo y estado guardado en este celular.
const LOCAL = {
  nombre: 'Donde Marta',
  precioAlmuerzo: 15000,
  grupos: [
    { id: 'sopa', titulo: 'La sopa', items: [
      { id: 'sancocho', nombre: 'Sancocho de costilla' },
      { id: 'ahuyama', nombre: 'Crema de ahuyama' } ] },
    { id: 'principio', titulo: 'El principio', items: [
      { id: 'frijol', nombre: 'Fríjoles' },
      { id: 'lenteja', nombre: 'Lentejas' } ] },
    { id: 'proteina', titulo: 'La proteína', items: [
      { id: 'pechuga', nombre: 'Pechuga a la plancha', cupos: 12 },
      { id: 'carne', nombre: 'Carne asada', cupos: 8 },
      { id: 'mojarra', nombre: 'Mojarra frita', cupos: 3, extra: 6000 },
      { id: 'sobrebarriga', nombre: 'Cerdo en salsa', cupos: 0, extra: 2000 } ] }
  ],
  carta: [
    { titulo: 'Desayunos', nota: 'De 6 a 10 de la mañana', items: [
      { id: 'caldo', nombre: 'Caldo de costilla', detalle: 'Con papa, cilantro y arepa', precio: 9000 },
      { id: 'pericos', nombre: 'Huevos pericos', detalle: 'Con arepa asada y chocolate', precio: 9500 },
      { id: 'calentado', nombre: 'Calentado', detalle: 'Fríjol de ayer, arroz, huevo y arepa', precio: 12000 } ] },
    { titulo: 'Siempre hay', nota: 'Desde las 11:30', items: [
      { id: 'bandeja', nombre: 'Bandeja paisa', detalle: 'Fríjol, arroz, chorizo, huevo, aguacate y tajada', precio: 24000 } ] },
    { titulo: 'Para tomar y el dulce', nota: 'Todo el día', items: [
      { id: 'panela', nombre: 'Limonada de panela', detalle: 'Vaso grande, bien fría', precio: 4000 },
      { id: 'mora', nombre: 'Jugo de mora en leche', detalle: 'Hecho al momento', precio: 7000 },
      { id: 'tinto', nombre: 'Tinto', detalle: 'De greca', precio: 2000 },
      { id: 'arrozleche', nombre: 'Arroz con leche', detalle: 'Con canela y uvas pasas', precio: 5000 } ] }
  ]
};

const DIARIOS = LOCAL.grupos.flatMap(g => g.items.map(i => ({ ...i, grupo: g.id })));
const FIJOS = LOCAL.carta.flatMap(c => c.items);
const POR_ID = Object.fromEntries([...DIARIOS, ...FIJOS].map(i => [i.id, i]));

const LLAVE = 'donde-marta-menu-v1';
const LLAVE_PEDIDO = 'donde-marta-pedido-v1';
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* modo privado: sigue en memoria */ } };

const inicial = () => Object.fromEntries(Object.values(POR_ID).map(i => [i.id, { visible: true, agotado: false, cupos: i.cupos ?? null }]));
const Estado = {
  menu: { ...inicial(), ...leer(LLAVE, {}) },
  cambiar(id, cambios) { this.menu[id] = { ...this.menu[id], ...cambios }; guardar(LLAVE, this.menu); },
  reiniciar() { this.menu = inicial(); guardar(LLAVE, this.menu); },
  recargar() { this.menu = { ...inicial(), ...leer(LLAVE, {}) }; },
  visible(id) { return this.menu[id].visible; },
  hay(id) { const m = this.menu[id]; return m.visible && !m.agotado && m.cupos !== 0; }
};

const pesos = n => '$' + n.toLocaleString('es-CO');
const hoy = () => new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()).replace(',', '');
const almuerzosQueQuedan = () => DIARIOS.filter(i => i.grupo === 'proteina' && Estado.hay(i.id)).reduce((s, i) => s + Estado.menu[i.id].cupos, 0);

// Pedidos: los de ejemplo y los que se hagan desde este mismo celular.
const DOMICILIO = 4000;
const LLAVE_PEDIDOS = 'donde-marta-pedidos-v1';
const almuerzo = (cantidad, sopa, principio, proteina) => {
  if (!Estado.hay(proteina)) proteina = DIARIOS.find(i => i.grupo === 'proteina' && Estado.hay(i.id))?.id || proteina;
  return { cantidad, proteina, nombre: 'Almuerzo', detalle: [sopa, principio, proteina].map(i => POR_ID[i].nombre).join(', '), precio: LOCAL.precioAlmuerzo + (POR_ID[proteina].extra || 0) };
};
const deCarta = (cantidad, id) => ({ cantidad, nombre: POR_ID[id].nombre, detalle: '', precio: POR_ID[id].precio });

const DE_EJEMPLO = () => [
  { nombre: 'Señor Gustavo', hace: 55, estado: 'entregado', entrega: 'recoger', pago: 'Efectivo', lineas: [deCarta(1, 'caldo'), deCarta(1, 'tinto')] },
  { nombre: 'Camila', hace: 48, estado: 'entregado', entrega: 'domicilio', direccion: 'Carrera 9 # 14-22', pago: 'Nequi', pagado: true, lineas: [deCarta(1, 'calentado'), deCarta(1, 'panela')] },
  { nombre: 'Paola', hace: 22, estado: 'listo', entrega: 'recoger', hora: '12:30 p. m.', pago: 'Nequi', pagado: true, lineas: [almuerzo(1, 'sancocho', 'frijol', 'mojarra')] },
  { nombre: 'Taller El Tornillo', hace: 14, estado: 'cocina', entrega: 'domicilio', direccion: 'Calle 15 # 7-04, portón verde', pago: 'Efectivo', pagaCon: 100000, lineas: [almuerzo(2, 'sancocho', 'frijol', 'pechuga'), almuerzo(2, 'ahuyama', 'lenteja', 'carne')] },
  { nombre: 'Don Álvaro', hace: 9, estado: 'cocina', entrega: 'recoger', hora: '1:00 p. m.', pago: 'Efectivo', pagaCon: 50000, lineas: [almuerzo(1, 'ahuyama', 'lenteja', 'carne'), deCarta(1, 'panela')] },
  { nombre: 'Luz Dary', hace: 2, estado: 'nuevo', entrega: 'domicilio', direccion: 'Calle 12 # 8-30, apto 201', pago: 'Nequi', nota: 'Uno sin ensalada', lineas: [almuerzo(2, 'sancocho', 'frijol', 'pechuga')] }
];
const QUE_LLEGAN = [
  () => ({ nombre: 'Julián', entrega: 'recoger', pago: 'Efectivo', pagaCon: 20000, lineas: [almuerzo(1, 'ahuyama', 'frijol', 'pechuga')] }),
  () => ({ nombre: 'Peluquería Estilos', entrega: 'domicilio', direccion: 'Carrera 8 # 11-45, local 2', pago: 'Nequi', nota: 'Timbrar dos veces', lineas: [almuerzo(1, 'sancocho', 'lenteja', 'carne'), almuerzo(1, 'sancocho', 'frijol', 'pechuga'), deCarta(2, 'mora')] }),
  () => ({ nombre: 'Yamile', entrega: 'domicilio', direccion: 'Calle 10 # 6-18, casa esquinera', pago: 'Efectivo', pagaCon: 50000, lineas: [deCarta(1, 'bandeja'), deCarta(1, 'panela')] }),
  () => ({ nombre: 'Profe Hernán', entrega: 'recoger', hora: '1:30 p. m.', pago: 'Nequi', lineas: [almuerzo(1, 'sancocho', 'lenteja', 'pechuga'), deCarta(1, 'arrozleche')] })
];

const Pedidos = {
  dia: () => new Date().toDateString(),
  armar(p, num) {
    const envio = p.entrega === 'domicilio' ? DOMICILIO : 0;
    return { hora: 'Lo antes posible', estado: 'nuevo', pagado: false, ...p, num, envio, total: envio + p.lineas.reduce((s, l) => s + l.precio * l.cantidad, 0), llego: Date.now() - (p.hace || 0) * 60000 };
  },
  // Cada día empieza de nuevo con los ejemplos.
  todos() {
    const g = leer(LLAVE_PEDIDOS, null) || this.memoria;
    if (g && g.dia === this.dia()) return g.lista;
    return this.reiniciar();
  },
  guardar(lista) { this.memoria = { dia: this.dia(), lista }; guardar(LLAVE_PEDIDOS, this.memoria); return lista; },
  reiniciar() { return this.guardar(DE_EJEMPLO().map((p, i) => this.armar({ ...p, ejemplo: true }, 41 + i))); },
  // Al entrar un pedido se guardan sus datos y se descuentan los cupos.
  entrar(p) {
    const lista = this.todos(), nuevo = this.armar(p, Math.max(40, ...lista.map(x => x.num)) + 1);
    for (const l of p.lineas) if (l.proteina && Estado.menu[l.proteina].cupos) Estado.cambiar(l.proteina, { cupos: Math.max(0, Estado.menu[l.proteina].cupos - l.cantidad) });
    this.guardar([...lista, nuevo]);
    return nuevo;
  },
  cambiar(num, cambios) { this.guardar(this.todos().map(p => p.num === num ? { ...p, ...cambios } : p)); }
};
