export class Turno {
  static PRIORIDADES = ['Regular', 'Prioritaria'];
  static ESTADOS_POR_CODIGO = { A: 'Agendado', T: 'Atendido', C: 'Cancelado' };
  static CODIGOS_POR_ESTADO = { Agendado: 'A', Atendido: 'T', Cancelado: 'C' };
  static ESTADOS = Object.values(Turno.ESTADOS_POR_CODIGO);

  #id;
  #codigo;
  #cedula;
  #nombres;
  #edad;
  #especialidad;
  #fecha;
  #hora;
  #valorConsulta;
  #prioritaria;
  #estadoCodigo;
  #horaRegistro;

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
    prioritaria = false,
    estado = 'A',
    horaRegistro = new Date().toISOString()
  } = {}) {
    this.#id = String(id);
    this.#codigo = String(codigo).trim();
    this.#cedula = String(cedula).trim();
    this.#nombres = String(nombres).trim();
    this.#edad = edad === '' || edad === null || edad === undefined ? NaN : Number(edad);
    this.#especialidad = String(especialidad).trim();
    this.#fecha = String(fecha);
    this.#hora = String(hora);
    this.#valorConsulta = valorConsulta === '' || valorConsulta === null || valorConsulta === undefined
      ? NaN
      : Number(valorConsulta);
    this.#prioritaria = prioritaria === true || prioritaria === 'true';
    const estadoTexto = Turno.ESTADOS_POR_CODIGO[estado] ? Turno.ESTADOS_POR_CODIGO[estado] : estado;
    this.#estadoCodigo = Turno.CODIGOS_POR_ESTADO[estadoTexto] || String(estado);
    this.#horaRegistro = String(horaRegistro);
  }

  get id() { return this.#id; }
  get codigo() { return this.#codigo; }
  get cedula() { return this.#cedula; }
  get nombres() { return this.#nombres; }
  get edad() { return this.#edad; }
  get especialidad() { return this.#especialidad; }
  get fecha() { return this.#fecha; }
  get hora() { return this.#hora; }
  get valorConsulta() { return this.#valorConsulta; }
  get prioritaria() { return this.#prioritaria; }
  get estadoCodigo() { return this.#estadoCodigo; }
  get estado() { return Turno.ESTADOS_POR_CODIGO[this.#estadoCodigo] || ''; }
  get horaRegistro() { return this.#horaRegistro; }

  validar() {
    const errores = [];
    if (!this.#cedula) errores.push('La cédula es obligatoria.');
    if (this.#cedula.length > 20) errores.push('La cédula no puede superar los 20 caracteres.');
    if (!this.#nombres) errores.push('Los nombres del paciente son obligatorios.');
    if (this.#nombres.length > 100) errores.push('Los nombres no pueden superar los 100 caracteres.');
    if (!Number.isInteger(this.#edad) || this.#edad < 0 || this.#edad > 120) errores.push('La edad debe ser un número entero entre 0 y 120.');
    if (!this.#especialidad) errores.push('La especialidad es obligatoria.');
    if (this.#especialidad.length > 80) errores.push('La especialidad no puede superar los 80 caracteres.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(this.#fecha)) errores.push('Selecciona un día válido.');
    if (!/^\d{2}:\d{2}$/.test(this.#hora)) errores.push('Selecciona una hora válida.');
    if (!Number.isFinite(this.#valorConsulta) || this.#valorConsulta < 0) errores.push('El valor de la consulta debe ser un número igual o mayor que cero.');
    if (typeof this.#prioritaria !== 'boolean') errores.push('La prioridad debe ser verdadera o falsa.');
    if (!Turno.ESTADOS.includes(this.estado) || this.#estadoCodigo.length !== 1) errores.push('Selecciona un estado válido.');
    if (!Number.isFinite(Date.parse(this.#horaRegistro))) errores.push('La hora de registro no es válida.');
    return errores;
  }

  toJSON() {
    return {
      id: this.#id,
      codigo: this.#codigo,
      cedula: this.#cedula,
      nombres: this.#nombres,
      edad: this.#edad,
      especialidad: this.#especialidad,
      fecha: this.#fecha,
      hora: this.#hora,
      valorConsulta: this.#valorConsulta,
      prioritaria: this.#prioritaria,
      estado: this.#estadoCodigo,
      horaRegistro: this.#horaRegistro
    };
  }
}
