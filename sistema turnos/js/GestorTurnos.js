import { Turno } from './Turno.js';

export class GestorTurnos {
  static STORAGE_KEY = 'gestion-turnos.clinica.v1';
  static HORA_INICIO = '08:00';
  static HORA_FIN = '17:00';
  static DURACION_MINUTOS = 15;

  constructor() {
    this.turnos = this.cargar();
  }

  cargar() {
    try {
      const datos = JSON.parse(localStorage.getItem(GestorTurnos.STORAGE_KEY) || '[]');
      if (!Array.isArray(datos)) return [];
      return datos
        .filter((dato) => dato && typeof dato === 'object')
        .map((dato) => new Turno(dato))
        .filter((turno) => turno.id && turno.validar().length === 0);
    } catch {
      return [];
    }
  }

  guardar() {
    try {
      localStorage.setItem(GestorTurnos.STORAGE_KEY, JSON.stringify(this.turnos));
      return true;
    } catch {
      return false;
    }
  }

  crearId() {
    return globalThis.crypto?.randomUUID?.() || `turno-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  generarCodigo() {
    const prefijo = `C-${new Date().getFullYear()}-`;
    const numeros = this.turnos
      .map(({ codigo }) => codigo.match(/^C-\d{4}-(\d+)$/)?.[1])
      .filter(Boolean)
      .map(Number);
    let siguiente = Math.max(0, ...numeros) + 1;
    let codigo = `${prefijo}${String(siguiente).padStart(4, '0')}`;
    while (this.turnos.some((turno) => turno.codigo === codigo)) {
      siguiente += 1;
      codigo = `${prefijo}${String(siguiente).padStart(4, '0')}`;
    }
    return codigo;
  }

  horariosDelDia(fecha) {
    if (!this.esDiaHabil(fecha)) return [];
    const minutosInicio = this.aMinutos(GestorTurnos.HORA_INICIO);
    const minutosFin = this.aMinutos(GestorTurnos.HORA_FIN);
    const horarios = [];
    for (let minutos = minutosInicio; minutos + GestorTurnos.DURACION_MINUTOS <= minutosFin; minutos += GestorTurnos.DURACION_MINUTOS) {
      horarios.push(`${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`);
    }
    return horarios;
  }

  obtenerDisponibilidad(fecha, excluirId = '') {
    const ocupados = new Map(
      this.turnos
        .filter((turno) => turno.fecha === fecha && turno.estado !== 'Cancelado' && turno.id !== excluirId)
        .map((turno) => [turno.hora, turno])
    );
    return this.horariosDelDia(fecha).map((hora) => ({ hora, turno: ocupados.get(hora) || null }));
  }

  esDiaHabil(fecha) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
    const [anio, mes, dia] = fecha.split('-').map(Number);
    const fechaLocal = new Date(anio, mes - 1, dia);
    return fechaLocal.getFullYear() === anio
      && fechaLocal.getMonth() === mes - 1
      && fechaLocal.getDate() === dia
      && fechaLocal.getDay() >= 1
      && fechaLocal.getDay() <= 5;
  }

  aMinutos(hora) {
    const [horas, minutos] = hora.split(':').map(Number);
    return horas * 60 + minutos;
  }

  validarHorario(turno, excluirId = '') {
    const errores = [];
    if (!this.esDiaHabil(turno.fecha)) {
      errores.push('Los turnos solo están disponibles de lunes a viernes.');
      return errores;
    }
    if (!this.horariosDelDia(turno.fecha).includes(turno.hora)) {
      errores.push('Selecciona un horario dentro de la jornada de 08:00 a 17:00.');
      return errores;
    }
    const ocupado = this.turnos.some((actual) =>
      actual.id !== excluirId
      && actual.fecha === turno.fecha
      && actual.hora === turno.hora
      && actual.estado !== 'Cancelado'
    );
    if (ocupado) errores.push('Ese horario ya está reservado. Selecciona otro horario disponible.');
    return errores;
  }

  agregar(datos) {
    const turno = new Turno({ ...datos, id: this.crearId() });
    if (!turno.codigo) turno.codigo = this.generarCodigo();
    const errores = [...turno.validar(), ...this.validarHorario(turno)];
    if (errores.length) return { ok: false, errores };
    this.turnos.push(turno);
    const persistido = this.guardar();
    return { ok: true, turno, persistido };
  }

  editar(id, cambios) {
    const indice = this.turnos.findIndex((turno) => turno.id === id);
    if (indice < 0) return { ok: false, errores: ['No se encontró el turno que quieres editar.'] };
    const actual = this.turnos[indice];
    const turno = new Turno({ ...actual.toJSON(), ...cambios, id: actual.id });
    if (!turno.codigo) turno.codigo = actual.codigo || this.generarCodigo();
    const errores = [...turno.validar(), ...this.validarHorario(turno, actual.id)];
    if (errores.length) return { ok: false, errores };
    this.turnos[indice] = turno;
    const persistido = this.guardar();
    return { ok: true, turno, persistido };
  }

  cambiarEstado(id, estado) {
    return this.editar(id, { estado });
  }

  eliminar(id) {
    const indice = this.turnos.findIndex((turno) => turno.id === id);
    if (indice < 0) return false;
    this.turnos.splice(indice, 1);
    this.guardar();
    return true;
  }

  filtrar({ estado = '', texto = '' } = {}) {
    const consulta = texto.trim().toLocaleLowerCase('es');
    return this.turnos
      .filter((turno) => !estado || turno.estado === estado)
      .filter((turno) => !consulta || `${turno.codigo} ${turno.cedula} ${turno.nombres} ${turno.especialidad}`.toLocaleLowerCase('es').includes(consulta))
      .sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`));
  }

  exportarCSV() {
    const encabezados = ['Código', 'Cédula', 'Nombres', 'Edad', 'Especialidad', 'Día', 'Hora', 'Valor de consulta (USD)', 'Atención prioritaria', 'Estado'];
    const filas = this.filtrar().map((turno) => [
      turno.codigo,
      turno.cedula,
      turno.nombres,
      turno.edad,
      turno.especialidad,
      turno.fecha,
      turno.hora,
      turno.valorConsulta.toFixed(2),
      turno.prioridad,
      turno.estado
    ]);
    const escapar = (valor) => `"${String(valor).replaceAll('"', '""')}"`;
    return [encabezados, ...filas].map((fila) => fila.map(escapar).join(',')).join('\r\n');
  }
}
