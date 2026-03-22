// ===== VARIABLES GLOBALES =====
let allEvents = [];
const REFRESH_INTERVAL = 30000;
const CARDS_PAGE_INTERVAL = 8000;
const WEEK_ROTATION_INTERVAL = 45000;
let refreshTimer = null;
let cardsPageTimer = null;
let weekRotationTimer = null;
let currentWeekOffset = 0;
let currentCardsPage = 0;

const EVENT_COLORS = {
    cultural: '#E8534A',
    volunteer: '#2B9E4E',
    gallery: '#8B5CF6',
    workshop: '#F59E0B'
};

// ===== INICIALIZACIÓN =====
document.addEventListener('DOMContentLoaded', () => {
    loadEvents();
    updateDateTime();
    setInterval(updateDateTime, 1000);

    setTimeout(() => {
        renderCardsView();
        document.getElementById('viewLabel').textContent = 'Agenda Semanal';
    }, 500);

    startDataRefresh();
    startWeekRotation();
    setupEventListeners();
});

// ===== CARGAR EVENTOS =====
async function loadEvents() {
    try {
        const response = await fetch('/api/events');
        if (!response.ok) throw new Error();
        allEvents = await response.json();
        updateLastRefreshTime();
        return true;
    } catch (error) {
        console.error('Error cargando eventos:', error);
        return false;
    }
}

// ===== FECHA Y HORA =====
function updateDateTime() {
    const now = new Date();
    const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateString = now.toLocaleDateString('es-ES', dateOptions);
    document.getElementById('currentDate').textContent = dateString.charAt(0).toUpperCase() + dateString.slice(1);
    document.getElementById('currentTime').textContent = now.toLocaleTimeString('es-ES', {
        hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
}

// ========================================
// ===== VISTA SEMANAL =====
// ========================================

function getWeekRange() {
    const now = new Date();
    const dayOfWeek = now.getDay() || 7;
    const monday = new Date(now);
    monday.setDate(now.getDate() - dayOfWeek + 1 + (currentWeekOffset * 7));
    monday.setHours(0, 0, 0, 0);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);

    return { start: monday, end: sunday };
}

function getWeekEvents() {
    const { start, end } = getWeekRange();
    return allEvents
        .filter(ev => {
            const d = new Date(ev.horaInicio);
            return d >= start && d <= end;
        })
        .sort((a, b) => new Date(a.horaInicio) - new Date(b.horaInicio));
}

const EVENTS_PER_PAGE = 3;

/** Splits events into chunks of EVENTS_PER_PAGE. */
function paginateWeekEvents(weekEvents) {
    if (!weekEvents.length) return [weekEvents];
    const pages = [];
    for (let i = 0; i < weekEvents.length; i += EVENTS_PER_PAGE) {
        pages.push(weekEvents.slice(i, i + EVENTS_PER_PAGE));
    }
    return pages;
}

function renderCardsView() {
    const container = document.getElementById('cardsContainer');
    const pagination = document.getElementById('cardsPagination');
    if (!container) return;

    const weekEvents = getWeekEvents();
    const { start, end } = getWeekRange();

    const startStr = start.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
    const endStr = end.toLocaleDateString('es-ES', { month: 'short', day: 'numeric', year: 'numeric' });
    document.getElementById('weekLabel').textContent = `Semana: ${startStr} – ${endStr}`;

    if (weekEvents.length === 0) {
        container.innerHTML = `
            <div class="cards-empty">
                <div class="cards-empty-icon">📭</div>
                <div>No hay eventos esta semana</div>
            </div>
        `;
        pagination.innerHTML = '';
        clearInterval(cardsPageTimer);
        return;
    }

    const pages = paginateWeekEvents(weekEvents);
    const totalPages = pages.length;
    if (currentCardsPage >= totalPages) currentCardsPage = 0;

    const visible = pages[currentCardsPage];

    let html = `
        <table class="week-table">
            <thead>
                <tr>
                    <th>Actividad</th>
                    <th>Lugar</th>
                    <th>Hora</th>
                </tr>
            </thead>
            <tbody>
    `;

    let lastDayKey = null;
    visible.forEach(ev => {
        const d = new Date(ev.horaInicio);
        const dayKey = d.toDateString();

        if (dayKey !== lastDayKey) {
            const dayName = d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
            const dayLabel = dayName.charAt(0).toUpperCase() + dayName.slice(1);
            html += `<tr class="week-day-row"><td colspan="3">${dayLabel}</td></tr>`;
            lastDayKey = dayKey;
        }

        const inicio = new Date(ev.horaInicio);
        const fin = new Date(ev.horaFin);
        const horaI = inicio.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
        const horaF = fin.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
        const color = EVENT_COLORS[ev.tipo] || '#006d83';

        html += `
            <tr class="week-event-row">
                <td>
                    <div class="week-actividad">
                        <span class="week-dot" style="background:${color}"></span>
                        <div class="week-actividad-text">
                            <span class="week-titulo">${ev.titulo}</span>
                            ${ev.descripcion ? `<span class="week-desc">${ev.descripcion}</span>` : ''}
                        </div>
                    </div>
                </td>
                <td class="week-lugar">${ev.lugar}</td>
                <td class="week-hora">${horaI}<br><span class="week-hora-sep">a</span><br>${horaF}</td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;

    if (totalPages > 1) {
        pagination.innerHTML = `<span class="cards-page-label">Página ${currentCardsPage + 1} de ${totalPages}</span>`;
    } else {
        pagination.innerHTML = '';
    }

    startCardsPagination(totalPages);
}

function startCardsPagination(totalPages) {
    clearInterval(cardsPageTimer);
    if (totalPages <= 1) return;
    cardsPageTimer = setInterval(() => {
        currentCardsPage = (currentCardsPage + 1) % totalPages;
        renderCardsView();
    }, CARDS_PAGE_INTERVAL);
}

function resetCardsPagination() {
    currentCardsPage = 0;
    clearInterval(cardsPageTimer);
}

// ===== ROTACIÓN AUTOMÁTICA DE SEMANAS =====
function startWeekRotation() {
    weekRotationTimer = setInterval(() => {
        currentWeekOffset++;
        resetCardsPagination();
        renderCardsView();
    }, WEEK_ROTATION_INTERVAL);
}

// ===== ACTUALIZACIÓN DE DATOS =====
function startDataRefresh() {
    refreshTimer = setInterval(async () => {
        const success = await loadEvents();
        if (success) {
            renderCardsView();
        }
    }, REFRESH_INTERVAL);
}

function updateLastRefreshTime() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    document.getElementById('updateStatus').textContent = `Última actualización: ${timeStr}`;
}

// ===== SETUP EVENT LISTENERS =====
function setupEventListeners() {
    document.getElementById('prevWeekBtn')?.addEventListener('click', () => {
        currentWeekOffset--;
        resetCardsPagination();
        renderCardsView();
    });

    document.getElementById('nextWeekBtn')?.addEventListener('click', () => {
        currentWeekOffset++;
        resetCardsPagination();
        renderCardsView();
    });

    let resizeDebounce = null;
    window.addEventListener('resize', () => {
        clearTimeout(resizeDebounce);
        resizeDebounce = setTimeout(() => {
            resetCardsPagination();
            renderCardsView();
        }, 180);
    });
}

// ===== MANEJO DE VISIBILIDAD =====
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        clearInterval(weekRotationTimer);
        clearInterval(cardsPageTimer);
    } else {
        startWeekRotation();
        renderCardsView();
    }
});
