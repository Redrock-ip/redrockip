(() => {
  'use strict';
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionButton = document.querySelector('.motion-control');
  const motionLabel = document.querySelector('#motion-label');
  const motionIcon = document.querySelector('.motion-icon');
  let storedMotion;
  try { storedMotion = localStorage.getItem('redrock-motion'); } catch { /* Session-only preference. */ }
  let motionEnabled = storedMotion ? storedMotion === 'on' : !reducedMotion.matches;
  function applyMotion() {
    root.dataset.motion = motionEnabled ? 'on' : 'off';
    motionButton.setAttribute('aria-pressed', String(motionEnabled));
    motionButton.setAttribute('aria-label', motionEnabled ? '暫停頁面動態效果' : '開啟頁面動態效果');
    motionLabel.textContent = motionEnabled ? '暫停動畫' : '開啟動效';
    motionIcon.textContent = motionEnabled ? 'Ⅱ' : '▷';
  }
  applyMotion();
  motionButton.addEventListener('click', () => {
    motionEnabled = !motionEnabled;
    storedMotion = motionEnabled ? 'on' : 'off';
    try { localStorage.setItem('redrock-motion', storedMotion); } catch { /* Keep preference in memory. */ }
    applyMotion();
  });
  reducedMotion.addEventListener('change', () => {
    if (storedMotion === null || storedMotion === undefined) {
      motionEnabled = !reducedMotion.matches;
      applyMotion();
    }
  });

  const form = document.querySelector('#login-form');
  if (!form) return;
  const email = document.querySelector('#auth-email');
  const password = document.querySelector('#auth-password');
  const remember = document.querySelector('#remember-email');
  const toggle = document.querySelector('#password-toggle');
  const emailError = document.querySelector('#email-error');
  const passwordError = document.querySelector('#password-error');
  const status = document.querySelector('#form-status');
  const caps = document.querySelector('#caps-warning');
  try {
    const remembered = localStorage.getItem('redrock_remember_email');
    if (remembered) { email.value = remembered; remember.checked = true; }
  } catch { /* The preview works when storage is blocked. */ }
  function clearError(input, error) {
    input.removeAttribute('aria-invalid');
    error.textContent = '';
    error.hidden = true;
  }
  function setError(input, error, message) {
    input.setAttribute('aria-invalid', 'true');
    error.textContent = message;
    error.hidden = false;
  }
  function showStatus(message) {
    status.textContent = message;
    status.hidden = false;
  }
  email.addEventListener('input', () => { clearError(email, emailError); status.hidden = true; });
  password.addEventListener('input', () => { clearError(password, passwordError); status.hidden = true; });
  toggle.addEventListener('click', () => {
    const visible = password.type === 'password';
    password.type = visible ? 'text' : 'password';
    toggle.setAttribute('aria-label', visible ? '隱藏密碼' : '顯示密碼');
    toggle.setAttribute('aria-pressed', String(visible));
  });
  ['keydown', 'keyup'].forEach(eventName => password.addEventListener(eventName, event => {
    caps.hidden = !(event.getModifierState && event.getModifierState('CapsLock'));
  }));
  password.addEventListener('blur', () => { caps.hidden = true; });
  remember.addEventListener('change', () => {
    if (!remember.checked) {
      try { localStorage.removeItem('redrock_remember_email'); } catch { /* No stored data to clear. */ }
    }
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    clearError(email, emailError);
    clearError(password, passwordError);
    status.hidden = true;
    let invalid = null;
    if (!email.value.trim()) {
      setError(email, emailError, '請輸入電子郵件地址');
      invalid = email;
    } else if (email.validity.typeMismatch) {
      setError(email, emailError, '請輸入有效的電子郵件地址');
      invalid = email;
    }
    if (!password.value) {
      setError(password, passwordError, '請輸入演示密碼');
      invalid ||= password;
    }
    if (invalid) { invalid.focus(); return; }
    // This is an isolated design preview. No credentials are submitted or logged.
    // Remember only the email after the visitor explicitly checks the box.
    try {
      if (remember.checked) localStorage.setItem('redrock_remember_email', email.value.trim());
      else localStorage.removeItem('redrock_remember_email');
    } catch { /* Validation remains available without storage. */ }
    showStatus('預覽驗證完成。此頁面未連線登入服務，請透過下方“前往原站登入”使用現有帳戶。');
  });
  const preview = document.querySelector('#provider-demo');
  document.querySelector('#provider-cancel').addEventListener('click', () => preview.close());
  for (const button of document.querySelectorAll('[data-signin-provider]')) {
    button.disabled = false;
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', preview.id);
    button.addEventListener('click', () => {
      const logo = button.querySelector('img').cloneNode();
      logo.width = logo.height = 24;
      preview.querySelector('#provider-name').replaceChildren(logo, button.getAttribute('aria-label'));
      preview.dataset.provider = button.dataset.signinProvider;
      preview.showModal();
    });
  }
  document.querySelector('#login-submit').disabled = false;
})();
