/**
 * AUTENTICACIÓN LOCAL (INICIAR SESIÓN / CREAR CUENTA) — YANIS5D
 * Permite registrar e iniciar sesión con número de celular y contraseña.
 */

const USERS_KEY = 'yanis5d_users_v1';
const SESSION_KEY = 'yanis5d_session_v1';

export function initAuth() {
  const triggerBtn = document.getElementById('authTrigger');
  const overlay = document.getElementById('authModal');

  if (!triggerBtn || !overlay) return;

  const closeBtn = document.getElementById('authClose');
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
  const toastEl = document.getElementById('toast');

  let mode = 'login'; // 'login' | 'register'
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
      // Ignorar si almacenamiento restringido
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

    if (session) {
      const displayName = session.name || session.phone;
      triggerBtn.title = `Cuenta activa: ${displayName}`;
      triggerBtn.setAttribute('aria-label', `Cuenta activa: ${displayName}`);
      triggerBtn.classList.add('is-authenticated');
      form.hidden = true;
      loggedBox.hidden = false;
      loggedUserEl.textContent = session.name
        ? `${session.name} (${session.phone})`
        : session.phone;

      if (customerNameInput && !customerNameInput.value && session.name) {
        customerNameInput.value = session.name;
      }
    } else {
      triggerBtn.title = 'Iniciar sesión';
      triggerBtn.setAttribute('aria-label', 'Iniciar sesión o crear cuenta');
      triggerBtn.classList.remove('is-authenticated');
      form.hidden = false;
      loggedBox.hidden = true;
    }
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

    const users = loadUsers();

    if (mode === 'register') {
      if (users.some((u) => u.phone === phone)) {
        errorEl.textContent = 'Este número de celular ya tiene una cuenta. Inicia sesión.';
        return;
      }
      const newUser = { name: name || 'Cliente YANIS5D', phone, password };
      users.push(newUser);
      saveUsers(users);
      saveSession({ name: newUser.name, phone: newUser.phone });
      form.reset();
      syncUI();
      closeModal();
      showToast(`¡Bienvenido(a), ${newUser.name}!`);
      return;
    }

    // Modo login
    const found = users.find((u) => u.phone === phone && u.password === password);
    if (!found) {
      errorEl.textContent = 'Número de celular o contraseña incorrectos.';
      return;
    }

    saveSession({ name: found.name, phone: found.phone });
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

  setMode('login');
  syncUI();
}
