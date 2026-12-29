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
