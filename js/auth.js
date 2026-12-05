/**
 * AUTENTICACIÓN LOCAL + MODO CEO — YANIS5D
 * Permite iniciar sesión con la cuenta CEO (3113606690) o cuentas de clientes.
 */

const USERS_KEY = 'yanis5d_users_v1';
const SESSION_KEY = 'yanis5d_session_v1';

const CEO_ACCOUNT = {
  name: 'CEO YANIS5D',
  phone: '3113606690',
  password: 'Daniel1',
  role: 'ceo',
};

export function isCeoSession() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    return session?.role === 'ceo';
  } catch {
    return false;
  }
}

export function initAuth() {
  const triggerBtn = document.getElementById('authTrigger');
  const overlay = document.getElementById('authModal');

  if (!triggerBtn || !overlay) return;

  const closeBtn = document.getElementById('authClose');
  const authTabs = document.getElementById('authTabs');
  const tabLogin = document.getElementById('authTabLogin');
  const tabRegister = document.getElementById('authTabRegister');
  const form = document.getElementById('authForm');
  const nameGroup = document.getElementById('authNameGroup');
  const nameInput = document.getElementById('authName');
  const phoneInput = document.getElementById('authPhone');
  const passInput = document.getElementById('authPassword');
  const submitBtn = document.getElementById('authSubmitBtn');
  const errorEl = document.getElementById('authError');
  const loggedBox = document.getElementById('authLoggedBox');
  const loggedUserEl = document.getElementById('authLoggedUser');
  const logoutBtn = document.getElementById('authLogoutBtn');
  const deleteBtn = document.getElementById('authDeleteBtn');
  const toastEl = document.getElementById('toast');

  let mode = 'login';
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2500);
  }

  function loadUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch {
      // Ignorar
    }
  }

  function loadSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    } catch {
      return null;
    }
  }

  function saveSession(session) {
    try {
      if (session) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignorar
    }
  }

  function syncUI() {
    const session = loadSession();
    const customerNameInput = document.getElementById('customerName');
    const isCeo = Boolean(
      session && (session.role === 'ceo' || session.phone === CEO_ACCOUNT.phone)
    );

    if (session && isCeo && session.role !== 'ceo') {
      session.role = 'ceo';
      saveSession(session);
    }

    document.body.classList.toggle('is-ceo', isCeo);

    if (session) {
      const displayRole = isCeo ? 'CEO' : 'Cliente';
      triggerBtn.title = `Cuenta activa: ${displayRole}`;
      triggerBtn.setAttribute('aria-label', `Cuenta activa: ${displayRole}`);
      triggerBtn.classList.add('is-authenticated');
      if (authTabs) authTabs.hidden = true;
      form.hidden = true;
      loggedBox.hidden = false;
      loggedUserEl.textContent = displayRole;

      if (customerNameInput && !customerNameInput.value && session.name) {
        customerNameInput.value = session.name;
      }
    } else {
      triggerBtn.title = 'Iniciar sesión';
      triggerBtn.setAttribute('aria-label', 'Iniciar sesión o crear cuenta');
      triggerBtn.classList.remove('is-authenticated');
      if (authTabs) authTabs.hidden = false;
      form.hidden = false;
      loggedBox.hidden = true;
    }

    window.dispatchEvent(new CustomEvent('yanis5d:auth-change', { detail: { session, isCeo } }));
  }

  function setMode(nextMode) {
    mode = nextMode;
    errorEl.textContent = '';
    tabLogin.classList.toggle('is-active', mode === 'login');
    tabRegister.classList.toggle('is-active', mode === 'register');
    nameGroup.hidden = mode === 'login';
    submitBtn.textContent = mode === 'login' ? 'Entrar a mi cuenta' : 'Crear cuenta';
  }

  function openModal() {
    errorEl.textContent = '';
    syncUI();
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
  }

  triggerBtn.addEventListener('click', openModal);
  closeBtn?.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
      closeModal();
    }
  });

  tabLogin?.addEventListener('click', () => setMode('login'));
  tabRegister?.addEventListener('click', () => setMode('register'));

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    errorEl.textContent = '';

    const phone = phoneInput.value.replace(/\D/g, '').trim();
    const password = passInput.value.trim();
    const name = nameInput.value.trim();

    if (phone.length < 7) {
      errorEl.textContent = 'Ingresa un número de celular válido.';
      return;
    }
    if (password.length < 4) {
      errorEl.textContent = 'La contraseña debe tener al menos 4 caracteres.';
      return;
    }

    if (mode === 'register') {
      if (phone === CEO_ACCOUNT.phone) {
        errorEl.textContent = 'Este número pertenece a la cuenta CEO. Inicia sesión directamente.';
        return;
      }
      const users = loadUsers();
      if (users.some((u) => u.phone === phone)) {
        errorEl.textContent = 'Este número de celular ya tiene una cuenta. Inicia sesión.';
        return;
      }
      const newUser = { name: name || 'Cliente YANIS5D', phone, password, role: 'customer' };
      users.push(newUser);
      saveUsers(users);
      saveSession({ name: newUser.name, phone: newUser.phone, role: 'customer' });
      form.reset();
      syncUI();
      closeModal();
      showToast(`¡Bienvenido(a), ${newUser.name}!`);
      return;
    }

    // Verificar cuenta CEO primero
    if (phone === CEO_ACCOUNT.phone && password === CEO_ACCOUNT.password) {
      saveSession({ name: CEO_ACCOUNT.name, phone: CEO_ACCOUNT.phone, role: 'ceo' });
      form.reset();
      syncUI();
      closeModal();
      showToast('Modo CEO activado · Ya puedes editar precios en el catálogo');
      return;
    }

    const users = loadUsers();
    const found = users.find((u) => u.phone === phone && u.password === password);
    if (!found) {
      errorEl.textContent = 'Número de celular o contraseña incorrectos.';
      return;
    }

    saveSession({ name: found.name, phone: found.phone, role: found.role || 'customer' });
    form.reset();
    syncUI();
    closeModal();
    showToast(`Sesión iniciada: ${found.name}`);
  });

  logoutBtn?.addEventListener('click', () => {
    saveSession(null);
    syncUI();
    setMode('login');
    showToast('Has cerrado sesión');
  });

  deleteBtn?.addEventListener('click', () => {
    const session = loadSession();
    if (session?.phone) {
      const remaining = loadUsers().filter((u) => u.phone !== session.phone);
      saveUsers(remaining);
    }
    saveSession(null);
    syncUI();
    setMode('login');
    showToast('Cuenta eliminada');
  });

  setMode('login');
  syncUI();
}
