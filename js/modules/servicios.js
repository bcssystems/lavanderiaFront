let state = { data: [], editingId: null };

export function init() { bind(); cargar(); }

function bind() {
  document.getElementById('btnNuevoServicio')?.addEventListener('click', () => abrir(null));
  document.getElementById('btnGuardarServicio')?.addEventListener('click', guardar);
  document.getElementById('serviciosBody')?.addEventListener('click', e => {
    const b = e.target.closest('[data-id]'); if (b) abrir(parseInt(b.dataset.id));
  });
}

async function cargar() {
  try { state.data = await API.get('/servicios') || []; render(); } catch (e) { Utils.showToast(e.message, 'error'); }
}

function render() {
  const body = document.getElementById('serviciosBody');
  if (!state.data.length) { body.innerHTML = '<tr><td colspan="8"><div class="empty-state"><i class="fas fa-soap"></i><p>No hay servicios</p></div></td></tr>'; return; }
  body.innerHTML = state.data.map(s => `<tr><td><strong>${Utils.esc(s.nombre)}</strong></td><td>${Utils.esc(s.descripcion || '') || '&mdash;'}</td><td>${Utils.formatMonto(s.precioPublico)}</td><td>${Utils.formatMonto(s.precioPrivado)}</td><td>${Utils.formatMonto(s.precioMayoreo)}</td><td>${s.duracionMinutos} min</td><td><span class="badge-status ${s.activo ? 'badge-active' : 'badge-inactive'}">${s.activo ? 'Activo' : 'Inactivo'}</span></td><td><button class="btn btn-sm btn-outline-primary" data-id="${s.idServicio}"><i class="fas fa-edit"></i></button></td></tr>`).join('');
}

function abrir(id) {
  state.editingId = id;
  const s = id ? state.data.find(x => x.idServicio === id) : null;
  document.getElementById('servicioModalTitle').textContent = id ? 'Editar servicio' : 'Nuevo servicio';
  document.getElementById('servicioForm').reset();
  document.getElementById('servicioActivo').checked = s ? !!s.activo : true;
  if (s) { document.getElementById('servicioNombre').value = s.nombre || ''; document.getElementById('servicioDescripcion').value = s.descripcion || ''; document.getElementById('servicioPublico').value = s.precioPublico; document.getElementById('servicioPrivado').value = s.precioPrivado; document.getElementById('servicioMayoreo').value = s.precioMayoreo; document.getElementById('servicioDuracion').value = s.duracionMinutos; }
  new bootstrap.Modal(document.getElementById('servicioModal')).show();
}

async function guardar(e) {
  e.preventDefault();
  const data = { nombre: document.getElementById('servicioNombre').value.trim(), descripcion: document.getElementById('servicioDescripcion').value.trim(), precioPublico: parseFloat(document.getElementById('servicioPublico').value), precioPrivado: parseFloat(document.getElementById('servicioPrivado').value), precioMayoreo: parseFloat(document.getElementById('servicioMayoreo').value), duracionMinutos: parseInt(document.getElementById('servicioDuracion').value), activo: document.getElementById('servicioActivo').checked };
  if (!data.nombre || [data.precioPublico, data.precioPrivado, data.precioMayoreo, data.duracionMinutos].some(Number.isNaN)) { Utils.showToast('Completa los datos obligatorios', 'warning'); return; }
  try { if (state.editingId) await API.put('/servicios/' + state.editingId, data); else await API.post('/servicios', data); bootstrap.Modal.getInstance(document.getElementById('servicioModal'))?.hide(); Utils.showToast('Servicio guardado', 'success'); cargar(); } catch (err) { Utils.showToast(err.message, 'error'); }
}
