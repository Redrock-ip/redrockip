(() => {
  'use strict';

  function init() {
    const $ = id => document.getElementById(id);
    const requestForm = $('recovery-email-form');
    if (!requestForm) return;
    const resetForm = $('recovery-reset-form');
    const release = window.RedRockRelease;
    const preview = release ? null : window.RedRockRecoveryPreview;
    const connected = ['getRecoveryCaptcha','sendRecoveryCode','resetPassword'].every(name => release?.has(name));
    const invoke = connected ? (name,payload) => release.call(name,payload) : (name,payload) => preview[name](payload);
    const email = $('recovery-email');
    const captcha = $('recovery-captcha');
    const captchaImage = $('recovery-captcha-image');
    const sample = $('recovery-captcha-sample');
    const send = $('recovery-send');
    const refresh = $('recovery-refresh');
    const resend = $('recovery-resend');
    const code = $('recovery-email-code');
    const password = $('recovery-new-password');
    const repeated = $('recovery-repeat-password');
    const submit = $('recovery-submit');
    const cancelResend = $('recovery-cancel-resend');
    const status = $('recovery-status');
    const intro = $('recovery-intro');
    const initialCopy = intro.textContent;
    const resendCopy = resend.textContent;
    const back = $('recovery-back');
    const visibilityButtons = [...resetForm.querySelectorAll('[data-recovery-password]')];
    let verifying = false;
    let inFlight = false;
    let imageLoading = false;
    let challengeId = '';
    let recoveryEmail = '';
    let nextSendAt = 0;
    let timer;

    function showStatus(message) {
      status.textContent = message;
      status.hidden = !message;
    }

    if (!connected && !preview) {
      showStatus("암호 복구는 사용할 수 없습니다. 나중에 다시 시도하거나 연락 지원.");
      return;
    }

    $('recovery-preview-note').hidden = !preview;

    function updateControls() {
      const seconds = Math.max(0,Math.ceil((nextSendAt - Date.now())/1000));
      resend.textContent = seconds ? `${resendCopy} (${seconds}s)` : resendCopy;
      resend.disabled = inFlight || seconds > 0;
      email.disabled = inFlight;
      captcha.disabled = inFlight || imageLoading || !challengeId;
      refresh.disabled = inFlight || imageLoading;
      send.disabled = captcha.disabled;
      for (const input of [code,password,repeated,submit,cancelResend,$('recovery-change-email'),...visibilityButtons]) {
        input.disabled = inFlight;
      }
    }

    function startCooldown(seconds) {
      nextSendAt = Date.now() + seconds*1000;
      clearInterval(timer);
      updateControls();
      timer = setInterval(() => {
        updateControls();
        if (Date.now() >= nextSendAt) clearInterval(timer);
      },250);
    }

    async function loadChallenge() {
      if (imageLoading || inFlight) return;
      imageLoading = true;
      challengeId = '';
      captcha.value = '';
      updateControls();
      try {
        challengeId = await window.RedRockAccountChallenge.load({
          read:() => invoke('getRecoveryCaptcha',{}),image:captchaImage,sample,preview
        });
      } catch {
        showStatus("사진이 충전되지 않았습니다. 새로운 이미지를 요청합니다.");
      } finally {
        imageLoading = false;
        updateControls();
      }
    }

    function setStep(reset) {
      verifying = reset;
      requestForm.hidden = reset;
      resetForm.hidden = !reset;
      const current = $(reset ? 'recovery-reset-indicator' : 'recovery-email-indicator');
      const other = $(reset ? 'recovery-email-indicator' : 'recovery-reset-indicator');
      current.setAttribute('aria-current','step');
      other.removeAttribute('aria-current');
      intro.textContent = reset ? "이메일에서 코드를 입력하고 새로운 암호를 선택합니다." : initialCopy;
      updateControls();
      (reset ? code : email).focus();
    }

    function clearPasswords() {
      for (const button of visibilityButtons) {
        const field = $(button.dataset.recoveryPassword);
        field.value = '';
        field.type = 'password';
        button.textContent = "표시";
        button.setAttribute('aria-pressed','false');
      }
      repeated.setCustomValidity('');
    }

    requestForm.addEventListener('submit',async event => {
      event.preventDefault();
      if (send.disabled || verifying || !requestForm.reportValidity()) return;
      const destination = email.value.trim();
      if (destination === recoveryEmail && Date.now() < nextSendAt) {
        showStatus("다른 코드를 요청하기 전에 잠시 기다리십시오.");
        return;
      }
      inFlight = true;
      updateControls();
      showStatus("이메일 확인 코드를 요청하려면 ...");
      try {
        const result = await invoke('sendRecoveryCode',{email:destination,challengeId,captcha:captcha.value.trim()});
        if (result?.ok !== true) throw new Error('Could not request code');
        recoveryEmail = destination;
        $('recovery-destination').textContent = destination;
        code.value = '';
        clearPasswords();
        startCooldown(Math.max(preview ? 0 : 60,Number.isFinite(result.retryAfterSeconds) ? result.retryAfterSeconds : 60));
        setStep(true);
        showStatus(preview ? result.notice : "이 이메일이 활성 계정에 연결되어 있는 경우 확인 코드를 받게 됩니다.");
      } catch {
        showStatus("코드를 요청할 수 없습니다. 그림 코드를 확인하고 다시 시도하십시오.");
      } finally {
        inFlight = false;
        updateControls();
        if (verifying) code.focus();
        else loadChallenge();
      }
    });

    resetForm.addEventListener('submit',async event => {
      event.preventDefault();
      if (inFlight || !verifying) return;
      repeated.setCustomValidity(password.value === repeated.value ? '' : "암호는 일치하지 않습니다.");
      if (!resetForm.reportValidity()) return;
      inFlight = true;
      updateControls();
      showStatus("당신의 암호를 업데이트하십시오 ...");
      try {
        const result = await invoke('resetPassword',{email:recoveryEmail,code:code.value.trim(),newPassword:password.value});
        if (result?.ok !== true) throw new Error('Could not reset password');
        clearPasswords();
        code.value = '';
        email.value = '';
        recoveryEmail = '';
        captcha.value = '';
        resetForm.hidden = true;
        document.querySelector('.recovery-steps').hidden = true;
        intro.hidden = true;
        $('recovery-title').textContent = "암호 복구 완료";
        showStatus(preview ? result.notice : "새 암호로 다시 로그인하십시오.");
        clearInterval(timer);
        back.focus();
      } catch {
        showStatus("암호를 다시 설정할 수 없습니다. 이메일 코드를 확인하고 다시 시도하십시오.");
      } finally {
        inFlight = false;
        updateControls();
      }
    });

    refresh.addEventListener('click', () => {
      showStatus('');
      loadChallenge();
    });
    resend.addEventListener('click',() => {
      showStatus('');
      cancelResend.hidden = false;
      email.value = recoveryEmail;
      setStep(false);
      loadChallenge();
    });
    cancelResend.addEventListener('click',() => {showStatus(''); setStep(true);});
    $('recovery-change-email').addEventListener('click',() => {
      showStatus('');
      cancelResend.hidden = true;
      code.value = '';
      clearPasswords();
      setStep(false);
      email.select();
      loadChallenge();
    });
    for (const button of visibilityButtons) {
      button.addEventListener('click',() => {
        const field = $(button.dataset.recoveryPassword);
        const visible = field.type === 'password';
        field.type = visible ? 'text' : 'password';
        button.textContent = visible ? "숨기기" : "표시";
        button.setAttribute('aria-pressed',String(visible));
      });
    }
    for (const field of [password,repeated]) field.addEventListener('input',() => repeated.setCustomValidity(''));
    loadChallenge();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
