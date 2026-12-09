/* Config de ejemplo · Inventario (DEMOSTRACIÓN: marca y datos ficticios). */
window.MICROAPP_CONFIGS = window.MICROAPP_CONFIGS || {};
window.MICROAPP_CONFIGS.inventario = {
  id: 'inventario',
  titulo: 'Inventario',
  subtitulo: 'Ferretería Ejemplo · artículos, stock y qué hay que pedir',
  demo: true, // quitar en la versión del cliente
  nuevo: 'Nuevo artículo',
  campos: [
    { nombre: 'articulo', etiqueta: 'Artículo', tipo: 'texto', obligatorio: true },
    { nombre: 'categoria', etiqueta: 'Categoría', tipo: 'opciones', opciones: ['Tornillería', 'Electricidad', 'Herramientas', 'Pinturas', 'Otros'] },
    { nombre: 'stock', etiqueta: 'Stock', tipo: 'numero', obligatorio: true,
      alerta: function (r) { return Number(r.stock) <= Number(r.minimo || 0); }, alertaTexto: 'Pedir' },
    { nombre: 'minimo', etiqueta: 'Stock mínimo', tipo: 'numero' },
    { nombre: 'coste', etiqueta: 'Coste unitario', tipo: 'moneda' },
    { nombre: 'valor', etiqueta: 'Valor en stock', tipo: 'moneda', calcular: function (r) { return (Number(r.stock) || 0) * (Number(r.coste) || 0); } },
    { nombre: 'notas', etiqueta: 'Notas', tipo: 'texto-largo', columna: false },
  ],
  filtro: 'categoria',
  resumen: [
    { tipo: 'alertas', campo: 'stock', etiqueta: 'Por pedir' },
    { tipo: 'suma', campo: 'valor', etiqueta: 'Valor del stock' },
  ],
  ejemplo: [
    { articulo: 'Tornillos 4×40 (caja)', categoria: 'Tornillería', stock: 32, minimo: 10, coste: 3.2 },
    { articulo: 'Cinta aislante', categoria: 'Electricidad', stock: 6, minimo: 12, coste: 0.9 },
    { articulo: 'Brocas 6 mm', categoria: 'Herramientas', stock: 45, minimo: 15, coste: 1.5 },
    { articulo: 'Silicona blanca', categoria: 'Otros', stock: 4, minimo: 8, coste: 2.75 },
  ],
};
