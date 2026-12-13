(() => {
  'use strict';
  let currentChallenge = '';
  window.RedRockRecoveryPreview = {
    getRecoveryCaptcha() {
      currentChallenge = String(1000+Math.floor(Math.random()*9000));
      return {challengeId:'local-preview',previewText:currentChallenge};
    },
    sendRecoveryCode({challengeId,captcha}) {
      return {ok:challengeId === 'local-preview' && captcha === currentChallenge,retryAfterSeconds:8,notice:"미리보기 코드는 123456입니다."};
    },
    resetPassword({code}) {
      return {ok:code === '123456',notice:"당신은 암호 복구 예보를 완료했습니다."};
    }
  };
})();
