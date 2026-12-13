(() => {
  'use strict';
  let currentChallenge = '';
  window.RedRockRecoveryPreview = {
    getRecoveryCaptcha() {
      currentChallenge = String(1000+Math.floor(Math.random()*9000));
      return {challengeId:'local-preview',previewText:currentChallenge};
    },
    sendRecoveryCode({challengeId,captcha}) {
      return {ok:challengeId === 'local-preview' && captcha === currentChallenge,retryAfterSeconds:8,notice:"プレビュー用コードは123456です。"};
    },
    resetPassword({code}) {
      return {ok:code === '123456',notice:"パスワード回復プレビューを完了しました。"};
    }
  };
})();
