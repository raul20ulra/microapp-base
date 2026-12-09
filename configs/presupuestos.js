/* Config de ejemplo · Seguimiento de presupuestos. DEMOSTRACIÓN: datos ficticios.
   No es un sistema fiscal ni de facturación: impuestos y facturas se validan según la
   normativa y el software del cliente antes de usarlo así. */
window.MICROAPP_CONFIGS = window.MICROAPP_CONFIGS || {};
window.MICROAPP_CONFIGS.presupuestos = {
  id: 'presupuestos',
  titulo: 'Presupuestos',
  subtitulo: 'Qué se ha enviado, por cuánto y en qué estado está',
  demo: true,
  nuevo: 'Nuevo presupuesto',
  campos: [
    { nombre: 'cliente', etiqueta: 'Cliente', tipo: 'texto', obligatorio: true },
    { nombre: 'concepto', etiqueta: 'Concepto', tipo: 'texto', obligatorio: true },
    { nombre: 'base', etiqueta: 'Base', tipo: 'moneda', obligatorio: true },
    { nombre: 'impuesto', etiqueta: 'Impuesto %', tipo: 'numero' },
    { nombre: 'total', etiqueta: 'Total', tipo: 'moneda', calcular: function (r) { return (Number(r.base) || 0) * (1 + (Number(r.impuesto) || 0) / 100); } },
    { nombre: 'enviado', etiqueta: 'Enviado el', tipo: 'fecha' },
    { nombre: 'estado', etiqueta: 'Estado', tipo: 'opciones', opciones: ['Borrador', 'Enviado', 'Aceptado', 'Rechazado'], obligatorio: true, etiquetaColor: true,
      alerta: function (r) {
        if (r.estado !== 'Enviado' || !r.enviado) return false;
        return (Date.now() - new Date(r.enviado + 'T00:00:00')) / 864e5 > 7;
      }, alertaTexto: 'Hacer seguimiento' },
  ],
  porDefecto: { estado: 'Borrador' },
  filtro: 'estado',
  resumen: [
    { tipo: 'contar', campo: 'estado', valor: 'Enviado', etiqueta: 'Pendientes de respuesta' },
    { tipo: 'alertas', campo: 'estado', etiqueta: 'Para seguimiento' },
    { tipo: 'suma', campo: 'total', etiqueta: 'Importe total' },
  ],
  ejemplo: [
    { cliente: 'Taller Ejemplo', concepto: 'Revisión de instalación', base: 301, impuesto: 21, enviado: '2026-10-28', estado: 'Enviado' },
    { cliente: 'Estudio Ficticio', concepto: 'Material eléctrico', base: 45, impuesto: 21, enviado: '2026-11-02', estado: 'Aceptado' },
  ],
};
