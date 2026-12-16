# Turnos médicos de la clínica

Aplicación web sencilla para registrar y organizar citas de pacientes. No requiere instalar dependencias ni configurar una base de datos.

## Cómo iniciar

Abre `index.html` en un navegador. Si el navegador bloquea los módulos JavaScript al abrir el archivo directamente, inicia un servidor local desde esta carpeta:

```powershell
python -m http.server 8000
```

Después visita <http://localhost:8000>.

También puedes abrir la carpeta en Visual Studio Code y usar la extensión Live Server.

## Funcionalidades

- Registro de cédula, nombres, edad, especialidad, día, hora, valor de consulta en USD y prioridad.
- Disponibilidad de lunes a viernes, de 08:00 a 17:00, en intervalos de 15 minutos. El último turno comienza a las 16:45.
- Prevención de reservas duplicadas para el mismo día y horario.
- Edición, cancelación y registro de turnos atendidos. Cancelar libera el horario.
- Búsqueda y filtros por estado, exportación a CSV e impresión del reporte.

## Almacenamiento

Los turnos se guardan en `localStorage` del navegador. Por eso, solo están disponibles en el mismo navegador y perfil donde se registraron; no se sincronizan entre equipos. Los datos de la versión anterior de mesa de atención no se migran al formato de turnos médicos.
