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
- Reporte semanal en forma de matriz: 36 horarios por día y cinco días laborables.
- Prevención de reservas duplicadas para el mismo día y horario.
- Edición, cancelación y registro de turnos atendidos. Cancelar libera el horario.
- Menú para registrar, visualizar, consultar por cédula, nombre, especialidad o estado, mostrar el reporte y salir.
- Exportación a CSV e impresión del reporte.

## Estructuras y tipos de datos

- `Turno` representa cada registro; sus atributos privados (`#`) encapsulan los datos.
- `GestorTurnos` administra un vector de objetos `Turno` y genera la matriz semanal de disponibilidad (filas de horarios y columnas de días).
- `AppUI` conecta los controles de la página con las clases del modelo.
- La edad se convierte a entero y el valor de consulta a número real al crear un turno. La cédula, nombres y especialidad son texto; la prioridad es lógica (`true`/`false`); el estado se almacena como un carácter (`A`, `T` o `C`) y se presenta con su descripción.

## Almacenamiento

Los turnos se guardan en `localStorage` del navegador. Por eso, solo están disponibles en el mismo navegador y perfil donde se registraron; no se sincronizan entre equipos. Los datos de la versión anterior de mesa de atención no se migran al formato de turnos médicos.
