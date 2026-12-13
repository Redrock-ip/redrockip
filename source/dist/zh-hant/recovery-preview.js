(() => {
  'use strict';
  let currentChallenge = '';
  window.RedRockRecoveryPreview = {
    getRecoveryCaptcha() {
      currentChallenge = String(1000+Math.floor(Math.random()*9000));
      return {challengeId:'local-preview',previewText:currentChallenge};
    },
    sendRecoveryCode({challengeId,captcha}) {
      return {ok:challengeId === 'local-preview' && captcha === currentChallenge,retryAfterSeconds:8,notice:'預覽驗證碼為 123456。'};
    },
    resetPassword({code}) {
      return {ok:code === '123456',notice:'找回密碼流程演示完成。'};
    }
  };
})();
