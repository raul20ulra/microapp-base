# Microapp base · herramienta interna sin servidor

Herramienta de gestión que funciona en el navegador, sin servidor ni dependencias: formulario, tabla (en tarjetas en el móvil), búsqueda, filtro, resumen con totales y avisos, exportación a CSV y copia de seguridad / restauración. Los datos se guardan en `localStorage`.

Se adapta a cada uso con un archivo de configuración. Incluye cuatro, todas de **demostración** con datos ficticios:

| Config | Para | Aviso automático |
|---|---|---|
| `configs/clientes.js` | Mini CRM | «Toca hoy» cuando llega la fecha de contacto |
| `configs/inventario.js` | Stock y valor | «Pedir» cuando el stock llega al mínimo |
| `configs/presupuestos.js` | Seguimiento de presupuestos | «Hacer seguimiento» a los 7 días |
| `configs/tareas.js` | Tareas y responsables | «Atrasada» |

Abre `index.html?app=inventario` (o `clientes`, `presupuestos`, `tareas`).

**Límite:** los datos viven en un solo navegador; para compartirlos hace falta una base de datos.

- **Stack:** HTML, CSS y JavaScript sin dependencias.

© Raúl Sánchez · RSA Design.
