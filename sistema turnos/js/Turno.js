export class Turno {
  static PRIORIDADES = ['Regular', 'Prioritaria'];
  static ESTADOS = ['Agendado', 'Atendido', 'Cancelado'];

  constructor({
    id = '',
    codigo = '',
    cedula = '',
    nombres = '',
    edad = '',
    especialidad = '',
    fecha = '',
    hora = '',
    valorConsulta = '',
    prioridad = 'Regular',
    estado = 'Agendado',
    horaRegistro = new Date().toISOString()
  } = {}) {
    this.id = String(id);
    this.codigo = String(codigo).trim();
    this.cedula = String(cedula).trim();
    this.nombres = String(nombres).trim();
    this.edad = edad === '' || edad === null || edad === undefined ? NaN : Number(edad);
    this.especialidad = String(especialidad).trim();
    this.fecha = String(fecha);
    this.hora = String(hora);
    this.valorConsulta = valorConsulta === '' || valorConsulta === null || valorConsulta === undefined
      ? NaN
      : Number(valorConsulta);
    this.prioridad = String(prioridad);
    this.estado = String(estado);
    this.horaRegistro = String(horaRegistro);
  }

  validar() {
    const errores = [];
    if (!this.cedula) errores.push('La cédula es obligatoria.');
    if (this.cedula.length > 20) errores.push('La cédula no puede superar los 20 caracteres.');
    if (!this.nombres) errores.push('Los nombres del paciente son obligatorios.');
    if (this.nombres.length > 100) errores.push('Los nombres no pueden superar los 100 caracteres.');
    if (!Number.isInteger(this.edad) || this.edad < 0 || this.edad > 120) errores.push('La edad debe ser un número entero entre 0 y 120.');
    if (!this.especialidad) errores.push('La especialidad es obligatoria.');
    if (this.especialidad.length > 80) errores.push('La especialidad no puede superar los 80 caracteres.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(this.fecha)) errores.push('Selecciona un día válido.');
    if (!/^\d{2}:\d{2}$/.test(this.hora)) errores.push('Selecciona una hora válida.');
    if (!Number.isFinite(this.valorConsulta) || this.valorConsulta < 0) errores.push('El valor de la consulta debe ser un número igual o mayor que cero.');
    if (!Turno.PRIORIDADES.includes(this.prioridad)) errores.push('Selecciona una atención prioritaria válida.');
    if (!Turno.ESTADOS.includes(this.estado)) errores.push('Selecciona un estado válido.');
    if (!Number.isFinite(Date.parse(this.horaRegistro))) errores.push('La hora de registro no es válida.');
    return errores;
  }

  toJSON() {
    return {
      id: this.id,
      codigo: this.codigo,
      cedula: this.cedula,
      nombres: this.nombres,
      edad: this.edad,
      especialidad: this.especialidad,
      fecha: this.fecha,
      hora: this.hora,
      valorConsulta: this.valorConsulta,
      prioridad: this.prioridad,
      estado: this.estado,
      horaRegistro: this.horaRegistro
    };
  }
}
