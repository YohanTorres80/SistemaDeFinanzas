// ==================== BASE DE DATOS LOCAL (LOCALSTORAGE) ====================
let users = JSON.parse(localStorage.getItem('sys_users')) || [];
let transactions = JSON.parse(localStorage.getItem('sys_transactions')) || [];
let categories = JSON.parse(localStorage.getItem('sys_categories')) || {}; // { userId: ['Comida', 'Luz'] }
let budgets = JSON.parse(localStorage.getItem('sys_budgets')) || {}; // { userId: 1500 }
let currentUser = JSON.parse(localStorage.getItem('sys_session')) || null;

// ==================== ELEMENTOS DEL DOM ====================
// Auth
const authScreen = document.getElementById('auth-screen');
const appScreen = document.getElementById('app-screen');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const authTitle = document.getElementById('auth-title');
const showRegisterLink = document.getElementById('show-register');
const showLoginLink = document.getElementById('show-login');
const logoutBtn = document.getElementById('logout-btn');

// Header App
const welcomeMessage = document.getElementById('welcome-message');
const userRoleBadge = document.getElementById('user-role-badge');

// Dashboards
const userDashboard = document.getElementById('user-dashboard');
const adminDashboard = document.getElementById('admin-dashboard');

// Usuario Estándar Elements
const transactionForm = document.getElementById('transaction-form');
const budgetForm = document.getElementById('budget-form');
const categoryForm = document.getElementById('category-form');
const userTransactionList = document.getElementById('user-transaction-list');

const userBalanceEl = document.getElementById('user-balance');
const userIncomeEl = document.getElementById('user-income');
const userExpenseEl = document.getElementById('user-expense');
const userBudgetRemainingEl = document.getElementById('user-budget-remaining');

const filterDate = document.getElementById('filter-date');
const filterCategory = document.getElementById('filter-category');
const clearFiltersBtn = document.getElementById('clear-filters');

// Administrador Elements
const adminTotalUsers = document.getElementById('admin-total-users');
const adminGlobalIncome = document.getElementById('admin-global-income');
const adminGlobalExpense = document.getElementById('admin-global-expense');
const adminOverbudgetCount = document.getElementById('admin-overbudget-count');
const adminUsersList = document.getElementById('admin-users-list');

// ==================== INICIALIZACIÓN ====================
document.addEventListener('DOMContentLoaded', () => {
  // Inicialización de la fecha actual por defecto en formulario de transacciones
  document.getElementById('t-date').valueToDate = new Date();
  document.getElementById('t-date').value = new Date().toISOString().split('T')[0];
  
  if (currentUser) {
    showApp();
  } else {
    showAuth();
  }
});

// Sync con LocalStorage
function saveData() {
  localStorage.setItem('sys_users', JSON.stringify(users));
  localStorage.setItem('sys_transactions', JSON.stringify(transactions));
  localStorage.setItem('sys_categories', JSON.stringify(categories));
  localStorage.setItem('sys_budgets', JSON.stringify(budgets));
  localStorage.setItem('sys_session', JSON.stringify(currentUser));
}

// ==================== AUTENTICACIÓN (LOGIN Y REGISTRO) ====================
showRegisterLink.addEventListener('click', (e) => {
  e.preventDefault();
  loginForm.classList.add('hidden');
  registerForm.classList.remove('hidden');
  authTitle.textContent = 'Registro de Usuario';
});

showLoginLink.addEventListener('click', (e) => {
  e.preventDefault();
  registerForm.classList.add('hidden');
  loginForm.classList.remove('hidden');
  authTitle.textContent = 'Iniciar Sesión';
});

// Registro
registerForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const name = document.getElementById('reg-name').value.trim();
  const role = document.getElementById('reg-role').value;

  if (users.find(u => u.email === email)) {
    alert('El correo electrónico ya está registrado.');
    return;
  }

  const newUser = { id: Date.now(), name, email, password, role };
  users.push(newUser);

  // Asignar categorías por defecto al nuevo usuario
  categories[newUser.id] = ['General', 'Alimentación', 'Servicios', 'Transporte'];
  
  saveData();
  alert('Cuenta creada exitosamente. Ahora puedes iniciar sesión.');
  showLoginLink.click();
  registerForm.reset();
});

// Login
loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    alert('Credenciales incorrectas.');
    return;
  }

  currentUser = user;
  saveData();
  loginForm.reset();
  showApp();
});

// Logout
logoutBtn.addEventListener('click', () => {
  currentUser = null;
  localStorage.removeItem('sys_session');
  showAuth();
});

function showAuth() {
  authScreen.classList.remove('hidden');
  appScreen.classList.add('hidden');
}

function showApp() {
  authScreen.classList.add('hidden');
  appScreen.classList.remove('hidden');

  welcomeMessage.textContent = `Hola, ${currentUser.name}`;
  userRoleBadge.textContent = currentUser.role === 'admin' ? 'Administrador' : 'Usuario';
  userRoleBadge.className = `badge ${currentUser.role === 'admin' ? 'badge-admin' : 'badge-user'}`;

  if (currentUser.role === 'admin') {
    userDashboard.classList.add('hidden');
    adminDashboard.classList.remove('hidden');
    renderAdminDashboard();
  } else {
    adminDashboard.classList.add('hidden');
    userDashboard.classList.remove('hidden');
    initUserCategories();
    renderUserDashboard();
  }
}

// ==================== MÓDULO DE USUARIO (CRUD Y REPORTES) ====================

// Cargar categorías del usuario en Selects
function initUserCategories() {
  const userCats = categories[currentUser.id] || ['General'];
  const tCatSelect = document.getElementById('t-category');
  
  tCatSelect.innerHTML = '';
  filterCategory.innerHTML = '<option value="all">Todas las Categorías</option>';

  userCats.forEach(cat => {
    tCatSelect.innerHTML += `<option value="${cat}">${cat}</option>`;
    filterCategory.innerHTML += `<option value="${cat}">${cat}</option>`;
  });
}

// Crear Categoría Personalizada (Create)
categoryForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const catName = document.getElementById('category-name').value.trim();

  if (!categories[currentUser.id]) {
    categories[currentUser.id] = ['General'];
  }

  if (categories[currentUser.id].includes(catName)) {
    alert('Esta categoría ya existe.');
    return;
  }

  categories[currentUser.id].push(catName);
  saveData();
  initUserCategories();
  categoryForm.reset();
  alert('Categoría agregada.');
});

// Definir Presupuesto
budgetForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const amount = parseFloat(document.getElementById('budget-input').value);
  budgets[currentUser.id] = amount;
  saveData();
  renderUserDashboard();
  budgetForm.reset();
});

// Crear Transacción (Create)
transactionForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const newTransaction = {
    id: Date.now(),
    userId: currentUser.id,
    type: document.getElementById('t-type').value,
    category: document.getElementById('t-category').value,
    description: document.getElementById('t-desc').value.trim(),
    amount: parseFloat(document.getElementById('t-amount').value),
    date: document.getElementById('t-date').value
  };

  transactions.push(newTransaction);
  saveData();
  renderUserDashboard();
  transactionForm.reset();
  document.getElementById('t-date').value = new Date().toISOString().split('T')[0];
});

// Eliminar Transacción (Delete)
function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveData();
  renderUserDashboard();
}

// Renderizado de Dashboard y Reportes de Usuario (Read & Filter)
function renderUserDashboard() {
  const userTransactions = transactions.filter(t => t.userId === currentUser.id);

  // Cálculos de Balance
  const income = userTransactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const expense = userTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const userBudget = budgets[currentUser.id] || 0;
  const budgetRemaining = userBudget - expense;

  userIncomeEl.textContent = formatCurrency(income);
  userExpenseEl.textContent = formatCurrency(expense);
  userBalanceEl.textContent = formatCurrency(income - expense);
  userBudgetRemainingEl.textContent = formatCurrency(budgetRemaining);

  userBudgetRemainingEl.style.color = budgetRemaining < 0 ? 'var(--danger)' : 'var(--text-color)';

  // Aplicar Filtros (Fecha / Categoría)
  const selectedDate = filterDate.value;
  const selectedCategory = filterCategory.value;

  const filtered = userTransactions.filter(t => {
    const matchDate = selectedDate ? t.date === selectedDate : true;
    const matchCategory = selectedCategory !== 'all' ? t.category === selectedCategory : true;
    return matchDate && matchCategory;
  });

  // Render Tabla de Historial
  userTransactionList.innerHTML = '';

  if (filtered.length === 0) {
    userTransactionList.innerHTML = `<tr><td colspan="6" style="text-align:center;">No hay registros encontrados.</td></tr>`;
    return;
  }

  filtered.forEach(t => {
    const isIncome = t.type === 'income';
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${t.date}</td>
      <td><span class="badge ${isIncome ? 'badge-income' : 'badge-expense'}">${isIncome ? 'Ingreso' : 'Gasto'}</span></td>
      <td>${t.category}</td>
      <td>${t.description}</td>
      <td style="font-weight: bold; color: ${isIncome ? 'var(--success)' : 'var(--danger)'}">
        ${isIncome ? '+' : '-'}${formatCurrency(t.amount)}
      </td>
      <td>
        <button class="btn btn-danger btn-sm" onclick="deleteTransaction(${t.id})">Eliminar</button>
      </td>
    `;
    userTransactionList.appendChild(row);
  });
}

// Event Listeners de Filtros
filterDate.addEventListener('change', renderUserDashboard);
filterCategory.addEventListener('change', renderUserDashboard);
clearFiltersBtn.addEventListener('click', () => {
  filterDate.value = '';
  filterCategory.value = 'all';
  renderUserDashboard();
});

// ==================== MÓDULO DE ADMINISTRADOR (SOLO LECTURA) ====================
function renderAdminDashboard() {
  const standardUsers = users.filter(u => u.role === 'user');
  
  adminTotalUsers.textContent = standardUsers.length;

  // Calculos globales de ingresos y gastos
  const globalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const globalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  adminGlobalIncome.textContent = formatCurrency(globalIncome);
  adminGlobalExpense.textContent = formatCurrency(globalExpense);

  let overbudgetCount = 0;
  adminUsersList.innerHTML = '';

  standardUsers.forEach(u => {
    const userTx = transactions.filter(t => t.userId === u.id);
    const userExpense = userTx
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    
    const userBudget = budgets[u.id] || 0;
    const isOverbudget = userBudget > 0 && userExpense > userBudget;

    if (isOverbudget) overbudgetCount++;

    const row = document.createElement('tr');
    row.innerHTML = `
      <td><strong>${u.name}</strong></td>
      <td>${u.email}</td>
      <td>${formatCurrency(userBudget)}</td>
      <td>${formatCurrency(userExpense)}</td>
      <td>
        <span class="badge ${isOverbudget ? 'badge-alert' : 'badge-ok'}">
          ${isOverbudget ? 'Excedido' : 'En Límite'}
        </span>
      </td>
      <td>${userTx.length} registros</td>
    `;
    adminUsersList.appendChild(row);
  });

  adminOverbudgetCount.textContent = overbudgetCount;
}

// Helper: Formateador
function formatCurrency(amount) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'USD' }).format(amount);
}