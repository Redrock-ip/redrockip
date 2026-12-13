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
        notice:"プレビュー用コードは123456です。"
      };
    },
    registerAccount({code}) {
      return {ok:code === '123456',notice:"登録予告を完了しました。"};
    }
  };
})();
