/* Config de ejemplo · Tareas del equipo. DEMOSTRACIÓN: datos ficticios. */
window.MICROAPP_CONFIGS = window.MICROAPP_CONFIGS || {};
window.MICROAPP_CONFIGS.tareas = {
  id: 'tareas',
  titulo: 'Tareas',
  subtitulo: 'Quién hace qué y para cuándo',
  demo: true,
  nuevo: 'Nueva tarea',
  campos: [
    { nombre: 'tarea', etiqueta: 'Tarea', tipo: 'texto', obligatorio: true },
    { nombre: 'responsable', etiqueta: 'Responsable', tipo: 'texto' },
    { nombre: 'prioridad', etiqueta: 'Prioridad', tipo: 'opciones', opciones: ['Alta', 'Media', 'Baja'], etiquetaColor: true },
    { nombre: 'fecha', etiqueta: 'Fecha límite', tipo: 'fecha',
      alerta: function (r) { return r.estado !== 'Hecha' && r.fecha && r.fecha < new Date().toISOString().slice(0, 10); }, alertaTexto: 'Atrasada' },
    { nombre: 'estado', etiqueta: 'Estado', tipo: 'opciones', opciones: ['Pendiente', 'En curso', 'Hecha'], obligatorio: true, etiquetaColor: true },
    { nombre: 'detalle', etiqueta: 'Detalle', tipo: 'texto-largo', columna: false },
  ],
  porDefecto: { estado: 'Pendiente', prioridad: 'Media' },
  filtro: 'estado',
  resumen: [
    { tipo: 'contar', campo: 'estado', valor: 'Pendiente', etiqueta: 'Pendientes' },
    { tipo: 'alertas', campo: 'fecha', etiqueta: 'Atrasadas' },
  ],
  ejemplo: [
    { tarea: 'Pedir material para la obra de ejemplo', responsable: 'Equipo', prioridad: 'Alta', fecha: '2026-11-10', estado: 'En curso' },
    { tarea: 'Revisar presupuestos enviados', responsable: 'Equipo', prioridad: 'Media', fecha: '2026-11-15', estado: 'Pendiente' },
  ],
};
