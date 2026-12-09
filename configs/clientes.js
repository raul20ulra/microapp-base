/* Config de ejemplo · Clientes (mini CRM). DEMOSTRACIÓN: datos ficticios. */
window.MICROAPP_CONFIGS = window.MICROAPP_CONFIGS || {};
window.MICROAPP_CONFIGS.clientes = {
  id: 'clientes',
  titulo: 'Clientes',
  subtitulo: 'Contactos, estado de cada cliente y próximo paso',
  demo: true,
  nuevo: 'Nuevo cliente',
  campos: [
    { nombre: 'nombre', etiqueta: 'Nombre', tipo: 'texto', obligatorio: true },
    { nombre: 'empresa', etiqueta: 'Empresa', tipo: 'texto' },
    { nombre: 'correo', etiqueta: 'Correo', tipo: 'correo' },
    { nombre: 'estado', etiqueta: 'Estado', tipo: 'opciones', opciones: ['Nuevo', 'En conversación', 'Cliente', 'Pausado'], obligatorio: true, etiquetaColor: true },
    { nombre: 'proximo', etiqueta: 'Próximo contacto', tipo: 'fecha',
      alerta: function (r) { return r.proximo && r.proximo <= new Date().toISOString().slice(0, 10); }, alertaTexto: 'Toca hoy' },
    { nombre: 'notas', etiqueta: 'Notas', tipo: 'texto-largo', columna: false },
  ],
  porDefecto: { estado: 'Nuevo' },
  filtro: 'estado',
  resumen: [
    { tipo: 'contar', campo: 'estado', valor: 'Cliente', etiqueta: 'Clientes activos' },
    { tipo: 'alertas', campo: 'proximo', etiqueta: 'Contactos pendientes' },
  ],
  ejemplo: [
    { nombre: 'Ana Ejemplo', empresa: 'Estudio Ficticio', correo: 'ana@ejemplo.test', estado: 'En conversación', proximo: '2026-11-20' },
    { nombre: 'Luis Prueba', empresa: 'Taller Demo', correo: 'luis@ejemplo.test', estado: 'Cliente', proximo: '' },
  ],
};
