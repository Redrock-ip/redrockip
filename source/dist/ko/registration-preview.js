(() => {
  'use strict';

  let current = '';
  window.RedRockRegistrationPreview = {
    getRegistrationCaptcha() {
      current = String(1000+Math.floor(Math.random()*9000));
      return {challengeId:'registration-preview',previewText:current};
    },
    sendRegistrationCode({challengeId,captcha}) {
      return {
        ok:challengeId === 'registration-preview' && captcha === current,
        retryAfterSeconds:8,
        notice:"미리보기 코드는 123456입니다."
      };
    },
    registerAccount({code}) {
      return {ok:code === '123456',notice:"당신은 등록 사전 검토를 완료했습니다."};
    }
  };
})();
