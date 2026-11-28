const STORAGE_KEY = 'granit03_to_requests';

// Початкові демонстраційні дані для ТОВ «ГРАНІТ-03»
const defaultRequests = [
    {
        id: 101,
        equipment: 'Дробарка щокова СМД-110',
        description: 'Планова заміна футерувальних плит та перевірка підшипників',
        assignee: 'Коваленко О.В.',
        priority: 'Високий',
        status: 'В роботі',
        date: '2026-11-26'
    },
    {
        id: 102,
        equipment: 'Конвеєр стрічковий №3',
        description: 'Регулювання натягу стрічки та заміна двох роликоопор',
        assignee: 'Бондаренко І.М.',
        priority: 'Середній',
        status: 'Виконано',
        date: '2026-11-25'
    },
    {
        id: 103,
        equipment: 'Екскаватор кар’єрний ЕКГ-5А',
        description: 'Діагностика гідросистеми та долив мастила',
        assignee: 'Мельник С.П.',
        priority: 'Високий',
        status: 'Нова',
        date: '2026-11-28'
    },
    {
        id: 104,
        equipment: 'Насосна станція водовідливу',
        description: 'Профілактичний огляд електродвигуна №2',
        assignee: 'Коваленко О.В.',
        priority: 'Низький',
        status: 'Виконано',
        date: '2026-11-24'
    }
];

let requests = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultRequests;

// Елементи DOM
const tableBody = document.getElementById('requestsTableBody');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const priorityFilter = document.getElementById('priorityFilter');

const modal = document.getElementById('requestModal');
const requestForm = document.getElementById('requestForm');
const modalTitle = document.getElementById('modalTitle');

function saveToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
}

function updateStatsAndChart() {
    const total = requests.length;
    const newCount = requests.filter(r => r.status === 'Нова').length;
    const progressCount = requests.filter(r => r.status === 'В роботі').length;
    const doneCount = requests.filter(r => r.status === 'Виконано').length;

    document.getElementById('totalCount').textContent = total;
    document.getElementById('newCount').textContent = newCount;
    document.getElementById('progressCount').textContent = progressCount;
    document.getElementById('doneCount').textContent = doneCount;

    // Оновлення простого візуального графіка
    const chartData = [
        { label: 'Виконано', count: doneCount, color: '#10b981' },
        { label: 'В роботі', count: progressCount, color: '#f59e0b' },
        { label: 'Нові', count: newCount, color: '#3b82f6' }
    ];

    const chartContainer = document.getElementById('chartContainer');
    chartContainer.innerHTML = chartData.map(item => {
        const percent = total > 0 ? Math.round((item.count / total) * 100) : 0;
        return `
            <div class="chart-row">
                <span class="chart-label">${item.label}</span>
                <div class="chart-bar-bg">
                    <div class="chart-bar-fill" style="width: ${percent}%; background: ${item.color};"></div>
                </div>
                <span class="chart-val">${item.count} (${percent}%)</span>
            </div>
        `;
    }).join('');
}

function renderTable() {
    const query = searchInput.value.toLowerCase();
    const statusVal = statusFilter.value;
    const priorityVal = priorityFilter.value;

    const filtered = requests.filter(req => {
        const matchesSearch =
            req.equipment.toLowerCase().includes(query) ||
            req.description.toLowerCase().includes(query) ||
            req.assignee.toLowerCase().includes(query);
        const matchesStatus = statusVal === 'all' || req.status === statusVal;
        const matchesPriority = priorityVal === 'all' || req.priority === priorityVal;

        return matchesSearch && matchesStatus && matchesPriority;
    });

    if (filtered.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:#64748b;">Заявок не знайдено</td></tr>`;
        return;
    }

    tableBody.innerHTML = filtered.map(req => `
        <tr>
            <td><strong>#${req.id}</strong></td>
            <td>${req.equipment}</td>
            <td>${req.description}</td>
            <td>${req.assignee}</td>
            <td><span class="priority-${req.priority}">${req.priority}</span></td>
            <td><span class="badge status-${req.status}">${req.status}</span></td>
            <td>${req.date}</td>
            <td class="actions-cell">
                <button class="btn-sm btn-edit" onclick="editRequest(${req.id})">Ред.</button>
                <button class="btn-sm btn-delete" onclick="deleteRequest(${req.id})">Вид.</button>
            </td>
        </tr>
    `).join('');
}

function openModal(isEdit = false) {
    modal.classList.remove('hidden');
    modalTitle.textContent = isEdit ? 'Редагувати заявку' : 'Нова заявка на ТО';
}

function closeModal() {
    modal.classList.add('hidden');
    requestForm.reset();
    document.getElementById('requestId').value = '';
}

document.getElementById('openModalBtn').addEventListener('click', () => openModal(false));
document.getElementById('closeModalBtn').addEventListener('click', closeModal);
document.getElementById('cancelBtn').addEventListener('click', closeModal);

requestForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const idVal = document.getElementById('requestId').value;
    const equipment = document.getElementById('equipmentInput').value.trim();
    const description = document.getElementById('descriptionInput').value.trim();
    const assignee = document.getElementById('assigneeInput').value.trim();
    const priority = document.getElementById('priorityInput').value;
    const status = document.getElementById('statusInput').value;

    if (idVal) {
        // Редагування
        const index = requests.findIndex(r => r.id === Number(idVal));
        if (index !== -1) {
            requests[index] = { ...requests[index], equipment, description, assignee, priority, status };
        }
    } else {
        // Створення нової
        const newId = requests.length > 0 ? Math.max(...requests.map(r => r.id)) + 1 : 101;
        const today = new Date().toISOString().split('T')[0];
        requests.unshift({
            id: newId,
            equipment,
            description,
            assignee,
            priority,
            status,
            date: today
        });
    }

    saveToStorage();
    renderAll();
    closeModal();
});

window.editRequest = function(id) {
    const req = requests.find(r => r.id === id);
    if (!req) return;

    document.getElementById('requestId').value = req.id;
    document.getElementById('equipmentInput').value = req.equipment;
    document.getElementById('descriptionInput').value = req.description;
    document.getElementById('assigneeInput').value = req.assignee;
    document.getElementById('priorityInput').value = req.priority;
    document.getElementById('statusInput').value = req.status;

    openModal(true);
};

window.deleteRequest = function(id) {
    if (confirm(`Видалити заявку #${id}?`)) {
        requests = requests.filter(r => r.id !== id);
        saveToStorage();
        renderAll();
    }
};

searchInput.addEventListener('input', renderTable);
statusFilter.addEventListener('change', renderTable);
priorityFilter.addEventListener('change', renderTable);

function renderAll() {
    updateStatsAndChart();
    renderTable();
}

renderAll();
