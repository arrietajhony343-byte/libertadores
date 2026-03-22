// ===== STATE =====
let allEvents = [];
let editingId = null;
let deleteTargetId = null;
let sortCol = 'horaInicio';
let sortDir = 1; // 1 asc, -1 desc

const API_URL = '/api/events';

// ===== ELEMENT REFS =====
const form        = document.getElementById('eventForm');
const formCard    = document.getElementById('formCard');
const formTitle   = document.getElementById('formTitle');
const submitBtn   = document.getElementById('submitBtn');
const submitLabel = document.getElementById('submitLabel');
const submitIcon  = document.getElementById('submitIcon');
const cancelBtn   = document.getElementById('cancelBtn');
const editBanner  = document.getElementById('editBanner');
const editBannerText = document.getElementById('editBannerText');
const searchInput = document.getElementById('searchInput');
const filterType  = document.getElementById('filterType');
const filterStatus= document.getElementById('filterStatus');
const eventsList  = document.getElementById('eventsList');
const resultsCount= document.getElementById('resultsCount');
const deleteModal = document.getElementById('deleteModal');
const deleteEventName = document.getElementById('deleteEventName');
const confirmDeleteBtn = document.getElementById('confirmDelete');
const cancelDeleteBtn  = document.getElementById('cancelDelete');

// ===== INIT =====
loadEvents();
setupFormValidation();
setupTypePills();
setupListeners();

// ===== LOAD =====
async function loadEvents() {
    try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error();
        allEvents = await res.json();
        renderTable();
        updateStats();
    } catch {
        toast('Error al cargar eventos', 'error');
    }
}

// ===== RENDER TABLE =====
function renderTable() {
    const q      = searchInput.value.trim().toLowerCase();
    const type   = filterType.value;
    const status = filterStatus.value;
    const now    = new Date();

    let filtered = allEvents.filter(ev => {
        const matchQ = !q ||
            ev.titulo.toLowerCase().includes(q) ||
            ev.lugar.toLowerCase().includes(q) ||
            (ev.descripcion || '').toLowerCase().includes(q);

        const matchType = !type || ev.tipo === type;

        let matchStatus = true;
        if (status) {
            const evDate  = new Date(ev.horaInicio);
            const evDateE = new Date(ev.horaFin);
            const isToday = evDate.toDateString() === now.toDateString();
            if (status === 'upcoming') matchStatus = evDate > now && !isToday;
            if (status === 'past')     matchStatus = evDateE < now && !isToday;
            if (status === 'today')    matchStatus = isToday;
        }

        return matchQ && matchType && matchStatus;
    });

    // Sort
    filtered.sort((a, b) => {
        let va = a[sortCol] || '';
        let vb = b[sortCol] || '';
        if (sortCol === 'horaInicio') { va = new Date(va); vb = new Date(vb); }
        if (va < vb) return -1 * sortDir;
        if (va > vb) return  1 * sortDir;
        return 0;
    });

    resultsCount.textContent = `${filtered.length} evento${filtered.length !== 1 ? 's' : ''}`;

    if (filtered.length === 0) {
        eventsList.innerHTML = `
            <tr>
                <td colspan="6">
                    <div class="empty-state">
                        <div class="empty-icon">📭</div>
                        <p>No hay eventos para mostrar</p>
                    </div>
                </td>
            </tr>`;
        return;
    }

    eventsList.innerHTML = filtered.map(ev => {
        const inicio  = new Date(ev.horaInicio);
        const fin     = new Date(ev.horaFin);
        const now2    = new Date();
        const isToday = inicio.toDateString() === now2.toDateString();
        const isPast  = fin < now2 && !isToday;

        const statusHtml = isToday
            ? `<span class="status-pill today">⭐ Hoy</span>`
            : isPast
                ? `<span class="status-pill past">✓ Pasado</span>`
                : `<span class="status-pill upcoming">🕐 Próximo</span>`;

        return `
        <tr>
            <td class="td-title">
                <strong>${escape(ev.titulo)}</strong>
                ${ev.descripcion ? `<small>${escape(ev.descripcion)}</small>` : ''}
            </td>
            <td>${escape(ev.lugar)}</td>
            <td class="td-date">
                <div class="date-main">${formatDate(ev.horaInicio)}</div>
                <div class="date-time">${formatTime(ev.horaInicio)} → ${formatTime(ev.horaFin)}</div>
            </td>
            <td>${badgeHtml(ev.tipo)}</td>
            <td>${statusHtml}</td>
            <td>
                <div class="td-actions">
                    <button class="btn-icon btn-dup"    title="Duplicar"  onclick="duplicateEvent(${ev.id})">📋</button>
                    <button class="btn-icon btn-edit"   title="Editar"    onclick="editEvent(${ev.id})">✏️</button>
                    <button class="btn-icon btn-delete" title="Eliminar"  onclick="askDelete(${ev.id}, '${escape(ev.titulo)}')">🗑️</button>
                </div>
            </td>
        </tr>`;
    }).join('');

    // Update sort icons in header
    document.querySelectorAll('thead th[data-col]').forEach(th => {
        th.classList.remove('sort-asc', 'sort-desc');
        if (th.dataset.col === sortCol) {
            th.classList.add(sortDir === 1 ? 'sort-asc' : 'sort-desc');
            th.querySelector('.sort-icon').textContent = sortDir === 1 ? '↑' : '↓';
        } else {
            th.querySelector('.sort-icon').textContent = '⇅';
        }
    });
}

// ===== STATS =====
function updateStats() {
    const now   = new Date();
    const today = new Date(now); today.setHours(0,0,0,0);
    const nextW = new Date(today); nextW.setDate(today.getDate() + 7);

    const todayCount = allEvents.filter(e => {
        const d = new Date(e.horaInicio); d.setHours(0,0,0,0);
        return d.getTime() === today.getTime();
    }).length;

    const weekCount = allEvents.filter(e => {
        const d = new Date(e.horaInicio); d.setHours(0,0,0,0);
        return d >= today && d < nextW;
    }).length;

    animateNum('totalEvents', allEvents.length);
    animateNum('todayEvents', todayCount);
    animateNum('thisWeekEvents', weekCount);
}

function animateNum(id, target) {
    const el = document.getElementById(id);
    const start = parseInt(el.textContent) || 0;
    const dur = 400;
    const t0 = performance.now();
    const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(start + (target - start) * p);
        if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
}

// ===== FORM SUBMIT =====
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const data = {
        titulo:      document.getElementById('titulo').value.trim(),
        lugar:       document.getElementById('lugar').value.trim(),
        horaInicio:  document.getElementById('horaInicio').value,
        horaFin:     document.getElementById('horaFin').value,
        descripcion: document.getElementById('descripcion').value.trim(),
        tipo:        document.getElementById('tipo').value
    };

    submitBtn.disabled = true;
    submitLabel.textContent = editingId ? 'Guardando…' : 'Creando…';

    try {
        const method = editingId ? 'PUT' : 'POST';
        const url    = editingId ? `${API_URL}/${editingId}` : API_URL;
        const res    = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (!res.ok) throw new Error();

        toast(editingId ? '✅ Evento actualizado' : '✅ Evento creado', 'success');
        resetForm();
        await loadEvents();
    } catch {
        toast('Error al guardar el evento', 'error');
    } finally {
        submitBtn.disabled = false;
        submitLabel.textContent = editingId ? 'Actualizar Evento' : 'Guardar Evento';
    }
});

// ===== EDIT =====
function editEvent(id) {
    const ev = allEvents.find(e => e.id === id);
    if (!ev) return;

    editingId = id;

    document.getElementById('titulo').value      = ev.titulo;
    document.getElementById('lugar').value       = ev.lugar;
    document.getElementById('horaInicio').value  = ev.horaInicio.replace(' ', 'T').slice(0,16);
    document.getElementById('horaFin').value     = ev.horaFin.replace(' ', 'T').slice(0,16);
    document.getElementById('descripcion').value = ev.descripcion || '';

    selectType(ev.tipo);

    formTitle.textContent       = 'Editar Evento';
    submitLabel.textContent     = 'Actualizar Evento';
    submitIcon.textContent      = '✏️';
    cancelBtn.style.display     = 'flex';
    editBanner.classList.add('show');
    editBannerText.textContent   = `Editando: "${ev.titulo}"`;
    formCard.classList.add('form-editing');

    formCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.getElementById('titulo').focus();
}

// ===== DUPLICATE =====
function duplicateEvent(id) {
    const ev = allEvents.find(e => e.id === id);
    if (!ev) return;

    editingId = null;
    document.getElementById('titulo').value      = ev.titulo + ' (copia)';
    document.getElementById('lugar').value       = ev.lugar;
    document.getElementById('horaInicio').value  = ev.horaInicio.replace(' ', 'T').slice(0,16);
    document.getElementById('horaFin').value     = ev.horaFin.replace(' ', 'T').slice(0,16);
    document.getElementById('descripcion').value = ev.descripcion || '';

    selectType(ev.tipo);

    formTitle.textContent   = 'Duplicar Evento';
    submitLabel.textContent = 'Guardar Copia';
    submitIcon.textContent  = '📋';
    cancelBtn.style.display = 'flex';
    formCard.classList.remove('form-editing');
    editBanner.classList.remove('show');

    formCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    toast('Formulario listo para duplicar', 'info');
}

// ===== DELETE FLOW =====
function askDelete(id, title) {
    deleteTargetId = id;
    deleteEventName.textContent = title;
    deleteModal.classList.add('open');
}

cancelDeleteBtn.addEventListener('click', () => {
    deleteModal.classList.remove('open');
    deleteTargetId = null;
});

deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) {
        deleteModal.classList.remove('open');
        deleteTargetId = null;
    }
});

confirmDeleteBtn.addEventListener('click', async () => {
    if (!deleteTargetId) return;
    confirmDeleteBtn.textContent = 'Eliminando…';
    confirmDeleteBtn.disabled = true;

    try {
        const res = await fetch(`${API_URL}/${deleteTargetId}`, { method: 'DELETE' });
        if (!res.ok) throw new Error();
        deleteModal.classList.remove('open');
        toast('🗑️ Evento eliminado', 'success');
        await loadEvents();
    } catch {
        toast('Error al eliminar el evento', 'error');
    } finally {
        confirmDeleteBtn.textContent = 'Sí, eliminar';
        confirmDeleteBtn.disabled = false;
        deleteTargetId = null;
    }
});

// ===== CANCEL EDIT =====
cancelBtn.addEventListener('click', resetForm);

function resetForm() {
    form.reset();
    editingId = null;
    clearTypeSelection();
    formTitle.textContent   = 'Nuevo Evento';
    submitLabel.textContent = 'Guardar Evento';
    submitIcon.textContent  = '💾';
    cancelBtn.style.display = 'none';
    editBanner.classList.remove('show');
    formCard.classList.remove('form-editing');
    clearErrors();
}

// ===== TYPE PILLS =====
function setupTypePills() {
    document.querySelectorAll('.type-pill').forEach(pill => {
        pill.addEventListener('click', () => selectType(pill.dataset.type));
    });
}

function selectType(type) {
    clearTypeSelection();
    document.getElementById('tipo').value = type;
    const pill = document.querySelector(`.type-pill[data-type="${type}"]`);
    if (pill) pill.classList.add(`selected-${type}`);
    document.getElementById('err-tipo').style.display = 'none';
    document.getElementById('tipo').classList.remove('error');
}

function clearTypeSelection() {
    document.querySelectorAll('.type-pill').forEach(p =>
        p.className = 'type-pill'
    );
    document.getElementById('tipo').value = '';
}

// ===== VALIDATION =====
function setupFormValidation() {
    ['titulo','lugar','horaInicio','horaFin'].forEach(id => {
        document.getElementById(id).addEventListener('input', () => {
            clearFieldError(id);
        });
    });
}

function validateForm() {
    let ok = true;
    const required = ['titulo','lugar','horaInicio','horaFin'];
    required.forEach(id => {
        if (!document.getElementById(id).value.trim()) {
            showFieldError(id);
            ok = false;
        }
    });

    if (!document.getElementById('tipo').value) {
        document.getElementById('err-tipo').style.display = 'block';
        ok = false;
    }

    const inicio = document.getElementById('horaInicio').value;
    const fin    = document.getElementById('horaFin').value;
    if (inicio && fin && fin <= inicio) {
        showFieldError('horaFin', 'La hora de fin debe ser posterior al inicio');
        ok = false;
    }

    return ok;
}

function showFieldError(id, msg) {
    const el = document.getElementById(id);
    el.classList.add('error');
    const errEl = document.getElementById(`err-${id}`);
    if (errEl) {
        if (msg) errEl.textContent = msg;
        errEl.style.display = 'block';
    }
}

function clearFieldError(id) {
    document.getElementById(id)?.classList.remove('error');
    const errEl = document.getElementById(`err-${id}`);
    if (errEl) errEl.style.display = 'none';
}

function clearErrors() {
    document.querySelectorAll('.form-control').forEach(el => el.classList.remove('error'));
    document.querySelectorAll('.field-error').forEach(el => el.style.display = 'none');
}

// ===== SORTING =====
document.querySelectorAll('thead th[data-col]').forEach(th => {
    th.addEventListener('click', () => {
        const col = th.dataset.col;
        if (sortCol === col) {
            sortDir *= -1;
        } else {
            sortCol = col;
            sortDir = 1;
        }
        renderTable();
    });
});

// ===== SEARCH & FILTER =====
function setupListeners() {
    let debounce;
    searchInput.addEventListener('input', () => {
        clearTimeout(debounce);
        debounce = setTimeout(renderTable, 200);
    });
    filterType.addEventListener('change', renderTable);
    filterStatus.addEventListener('change', renderTable);
}

// ===== TOAST =====
function toast(msg, type = 'info') {
    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<span class="toast-icon">${icons[type]}</span><span class="toast-msg">${msg}</span>`;
    document.getElementById('toastContainer').appendChild(el);
    setTimeout(() => {
        el.style.opacity = '0';
        el.style.transition = 'opacity .3s';
        setTimeout(() => el.remove(), 300);
    }, 3500);
}

// ===== UTILS =====
function formatDate(ds) {
    return new Date(ds.replace(' ','T')).toLocaleDateString('es-ES', {
        weekday:'short', year:'numeric', month:'short', day:'numeric'
    });
}

function formatTime(ds) {
    return new Date(ds.replace(' ','T')).toLocaleTimeString('es-ES', {
        hour:'2-digit', minute:'2-digit'
    });
}

function badgeHtml(tipo) {
    const map = {
        cultural:  { emoji:'🎭', label:'Cultural'     },
        volunteer: { emoji:'🤝', label:'Voluntariado' },
        gallery:   { emoji:'🖼️', label:'Galería'      },
        workshop:  { emoji:'🔧', label:'Taller'        }
    };
    const t = map[tipo] || { emoji:'📋', label: tipo };
    return `<span class="badge badge-${tipo}"><span class="badge-dot"></span>${t.emoji} ${t.label}</span>`;
}

function escape(str) {
    return String(str)
        .replace(/&/g,'&amp;')
        .replace(/</g,'&lt;')
        .replace(/>/g,'&gt;')
        .replace(/"/g,'&quot;')
        .replace(/'/g,'&#039;');
}
