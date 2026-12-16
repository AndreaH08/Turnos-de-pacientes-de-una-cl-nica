import { Turno } from './Turno.js';
import { GestorTurnos } from './GestorTurnos.js';

class AppUI {
  constructor() {
    this.gestor = new GestorTurnos();
    this.form = document.querySelector('#turno-form');
    this.body = document.querySelector('#turnos-body');
    this.alertas = document.querySelector('#alerts');
    this.inicializarFechas();
    this.inicializarSelectores();
    this.conectarEventos();
    this.actualizarHorarios();
    this.actualizar();
  }

  fechaLocal() {
    const ahora = new Date();
    return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')}`;
  }

  inicializarFechas() {
    const hoy = this.fechaLocal();
    const fechaTurno = document.querySelector('#fecha');
    const fechaDisponibilidad = document.querySelector('#availability-date');
    fechaTurno.min = hoy;
    fechaTurno.value = hoy;
    fechaDisponibilidad.min = hoy;
    fechaDisponibilidad.value = hoy;
  }

  inicializarSelectores() {
    this.rellenarSelect('#prioridad', Turno.PRIORIDADES);
    this.rellenarSelect('#filter-estado', Turno.ESTADOS, 'Todos los estados');
  }

  rellenarSelect(selector, opciones, etiquetaInicial = '') {
    const select = document.querySelector(selector);
    if (etiquetaInicial) select.add(new Option(etiquetaInicial, ''));
    opciones.forEach((opcion) => select.add(new Option(opcion, opcion)));
  }

  conectarEventos() {
    this.form.addEventListener('submit', (evento) => this.guardarTurno(evento));
    document.querySelector('#cancel-edit').addEventListener('click', () => this.limpiarFormulario());
    document.querySelector('#search').addEventListener('input', () => this.renderizarTabla());
    document.querySelector('#filter-estado').addEventListener('change', () => this.renderizarTabla());
    document.querySelector('#fecha').addEventListener('change', (evento) => {
      document.querySelector('#availability-date').value = evento.target.value;
      this.actualizarHorarios();
      this.renderizarDisponibilidad();
    });
    document.querySelector('#availability-date').addEventListener('change', () => this.renderizarDisponibilidad());
    this.body.addEventListener('click', (evento) => this.manejarAccion(evento));
    document.querySelector('#export-csv').addEventListener('click', () => this.descargarCSV());
    document.querySelector('#print-report').addEventListener('click', () => window.print());
  }

  guardarTurno(evento) {
    evento.preventDefault();
    const datos = Object.fromEntries(new FormData(this.form).entries());
    const id = document.querySelector('#turno-id').value;
    const resultado = id ? this.gestor.editar(id, datos) : this.gestor.agregar(datos);
    if (!resultado.ok) {
      this.mostrarAlertas(resultado.errores, 'error');
      return;
    }
    this.limpiarFormulario();
    this.actualizar();
    this.mostrarAlertas([id ? 'Turno actualizado correctamente.' : `Turno ${resultado.turno.codigo} agendado.`], 'exito');
    if (!resultado.persistido) this.mostrarAlertas(['El cambio está en memoria, pero el navegador no pudo guardarlo en localStorage.'], 'aviso');
  }

  manejarAccion(evento) {
    const boton = evento.target.closest('button[data-accion]');
    if (!boton) return;
    const { accion, id } = boton.dataset;
    const turno = this.gestor.turnos.find((item) => item.id === id);
    if (!turno) return;

    if (accion === 'editar') {
      this.editarEnFormulario(turno);
      return;
    }
    if (accion === 'eliminar') {
      if (!window.confirm(`¿Eliminar el turno ${turno.codigo} de ${turno.nombres}?`)) return;
      this.gestor.eliminar(id);
      if (document.querySelector('#turno-id').value === id) this.limpiarFormulario();
      this.actualizar();
      this.mostrarAlertas([`Turno ${turno.codigo} eliminado.`], 'exito');
      return;
    }
    const estado = accion === 'atender' ? 'Atendido' : 'Cancelado';
    const resultado = this.gestor.cambiarEstado(id, estado);
    if (resultado.ok) {
      this.actualizar();
      this.mostrarAlertas([
        estado === 'Cancelado'
          ? `Turno ${turno.codigo} cancelado; el horario quedó disponible.`
          : `Turno ${turno.codigo} marcado como atendido.`
      ], 'exito');
    }
  }

  editarEnFormulario(turno) {
    document.querySelector('#turno-id').value = turno.id;
    document.querySelector('#cedula').value = turno.cedula;
    document.querySelector('#nombres').value = turno.nombres;
    document.querySelector('#edad').value = turno.edad;
    document.querySelector('#especialidad').value = turno.especialidad;
    document.querySelector('#fecha').value = turno.fecha;
    document.querySelector('#availability-date').value = turno.fecha;
    this.actualizarHorarios(turno.id);
    document.querySelector('#hora').value = turno.hora;
    document.querySelector('#valor-consulta').value = turno.valorConsulta;
    document.querySelector('#prioridad').value = turno.prioridad;
    document.querySelector('#codigo').value = turno.codigo;
    document.querySelector('#form-title').textContent = `Editar turno ${turno.codigo}`;
    document.querySelector('#save-turno').textContent = 'Guardar cambios';
    document.querySelector('#cancel-edit').classList.remove('hidden');
    this.renderizarDisponibilidad();
    document.querySelector('#turno-form-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.querySelector('#nombres').focus({ preventScroll: true });
  }

  limpiarFormulario() {
    this.form.reset();
    document.querySelector('#turno-id').value = '';
    document.querySelector('#fecha').value = this.fechaLocal();
    document.querySelector('#availability-date').value = this.fechaLocal();
    document.querySelector('#form-title').textContent = 'Agendar turno';
    document.querySelector('#save-turno').textContent = 'Agendar turno';
    document.querySelector('#cancel-edit').classList.add('hidden');
    document.querySelector('#prioridad').value = 'Regular';
    this.actualizarHorarios();
    this.renderizarDisponibilidad();
  }

  actualizarHorarios(excluirId = document.querySelector('#turno-id').value) {
    const select = document.querySelector('#hora');
    const fecha = document.querySelector('#fecha').value;
    const horarios = this.gestor.obtenerDisponibilidad(fecha, excluirId)
      .filter(({ turno }) => !turno)
      .map(({ hora }) => hora);
    const valorAnterior = select.value;
    select.replaceChildren(new Option(horarios.length ? 'Selecciona un horario' : 'No hay horarios disponibles', ''));
    horarios.forEach((hora) => select.add(new Option(hora, hora)));
    if (horarios.includes(valorAnterior)) select.value = valorAnterior;
  }

  actualizar() {
    this.actualizarHorarios();
    this.renderizarTabla();
    this.renderizarDisponibilidad();
    this.actualizarIndicadores();
  }

  renderizarTabla() {
    const turnos = this.gestor.filtrar({
      estado: document.querySelector('#filter-estado').value,
      texto: document.querySelector('#search').value
    });
    this.body.innerHTML = turnos.map((turno) => this.plantillaFila(turno)).join('');
    document.querySelector('#empty-state').classList.toggle('hidden', turnos.length > 0);
    document.querySelector('#result-count').textContent = `${turnos.length} ${turnos.length === 1 ? 'turno mostrado' : 'turnos mostrados'}`;
  }

  plantillaFila(turno) {
    const fecha = new Date(`${turno.fecha}T00:00:00`).toLocaleDateString('es');
    const valor = new Intl.NumberFormat('es', { style: 'currency', currency: 'USD' }).format(turno.valorConsulta);
    const estadoClase = {
      Agendado: 'bg-amber-100 text-amber-900',
      Atendido: 'bg-sky-100 text-sky-900',
      Cancelado: 'bg-rose-100 text-rose-900'
    }[turno.estado];
    const prioridadClase = turno.prioridad === 'Prioritaria' ? 'text-coral font-bold' : 'text-ink/65';
    return `<tr class="turno-row hover:bg-paper/60">
      <td class="px-5 py-3.5 sm:px-6"><span class="font-bold">${this.escapar(turno.codigo)}</span><span class="mt-0.5 block text-xs text-ink/50">${this.escapar(fecha)} · ${this.escapar(turno.hora)}</span></td>
      <td class="px-4 py-3.5"><span class="font-medium">${this.escapar(turno.nombres)}</span><span class="mt-0.5 block text-xs text-ink/50">Cédula: ${this.escapar(turno.cedula)} · ${this.escapar(turno.edad)} años</span></td>
      <td class="px-4 py-3.5">${this.escapar(turno.especialidad)}</td>
      <td class="px-4 py-3.5">${this.escapar(valor)}</td>
      <td class="px-4 py-3.5 ${prioridadClase}">${this.escapar(turno.prioridad)}</td>
      <td class="px-4 py-3.5"><span class="rounded-full px-2.5 py-1 text-xs font-semibold ${estadoClase}">${this.escapar(turno.estado)}</span></td>
      <td class="action-cell px-5 py-3.5 sm:px-6"><div class="flex flex-wrap gap-1.5">
        <button class="rounded-md border border-ink/15 px-2 py-1 text-xs font-semibold hover:bg-white" data-accion="editar" data-id="${this.escapar(turno.id)}" type="button">Editar</button>
        ${turno.estado === 'Agendado' ? `<button class="rounded-md border border-sky-700/20 px-2 py-1 text-xs font-semibold text-sky-800 hover:bg-sky-50" data-accion="atender" data-id="${this.escapar(turno.id)}" type="button">Atendido</button><button class="rounded-md border border-coral/25 px-2 py-1 text-xs font-semibold text-coral hover:bg-rose-50" data-accion="cancelar" data-id="${this.escapar(turno.id)}" type="button">Cancelar</button>` : ''}
        <button class="rounded-md border border-ink/15 px-2 py-1 text-xs font-semibold text-ink/65 hover:bg-white" data-accion="eliminar" data-id="${this.escapar(turno.id)}" type="button">Eliminar</button>
      </div></td>
    </tr>`;
  }

  renderizarDisponibilidad() {
    const fecha = document.querySelector('#availability-date').value;
    const horarios = this.gestor.obtenerDisponibilidad(fecha, document.querySelector('#turno-id').value);
    const contenedor = document.querySelector('#availability-grid');
    if (!this.gestor.esDiaHabil(fecha)) {
      contenedor.innerHTML = '<p class="col-span-full rounded-lg bg-paper px-4 py-5 text-sm text-ink/65">No hay atención los fines de semana. Selecciona un día de lunes a viernes.</p>';
      return;
    }
    contenedor.innerHTML = horarios.map(({ hora, turno }) => turno
      ? `<div class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2"><span class="block font-bold text-rose-900">${this.escapar(hora)}</span><span class="mt-1 block truncate text-xs text-rose-800">Ocupado · ${this.escapar(turno.codigo)}</span></div>`
      : `<div class="rounded-lg border border-forest/20 bg-limewash/50 px-3 py-2"><span class="block font-bold text-forest">${this.escapar(hora)}</span><span class="mt-1 block text-xs text-forest">Disponible</span></div>`
    ).join('');
  }

  actualizarIndicadores() {
    const turnos = this.gestor.turnos;
    document.querySelector('#stat-total').textContent = turnos.length;
    document.querySelector('#stat-booked').textContent = turnos.filter((turno) => turno.estado === 'Agendado').length;
    document.querySelector('#stat-attended').textContent = turnos.filter((turno) => turno.estado === 'Atendido').length;
    document.querySelector('#stat-priority').textContent = turnos.filter((turno) => turno.prioridad === 'Prioritaria').length;
  }

  mostrarAlertas(mensajes, tipo) {
    const clases = {
      error: 'border-rose-300 bg-rose-50 text-rose-900',
      exito: 'border-forest/20 bg-limewash text-forest',
      aviso: 'border-amber-300 bg-amber-50 text-amber-900'
    }[tipo];
    this.alertas.innerHTML = mensajes.map((mensaje) => `<p class="rounded-lg border px-4 py-3 text-sm ${clases}" role="status">${this.escapar(mensaje)}</p>`).join('');
    window.clearTimeout(this.alertaTimer);
    this.alertaTimer = window.setTimeout(() => { this.alertas.innerHTML = ''; }, 5000);
  }

  descargarCSV() {
    const contenido = `\uFEFF${this.gestor.exportarCSV()}`;
    const url = URL.createObjectURL(new Blob([contenido], { type: 'text/csv;charset=utf-8' }));
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `turnos-clinica-${this.fechaLocal()}.csv`;
    enlace.click();
    URL.revokeObjectURL(url);
  }

  escapar(valor) {
    return String(valor).replace(/[&<>"']/g, (caracter) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[caracter]);
  }
}

new AppUI();
