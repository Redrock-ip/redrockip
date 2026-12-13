(() => {
  'use strict';
  let currentChallenge = '';
  window.RedRockRecoveryPreview = {
    getRecoveryCaptcha() {
      currentChallenge = String(1000+Math.floor(Math.random()*9000));
      return {challengeId:'local-preview',previewText:currentChallenge};
    },
    sendRecoveryCode({challengeId,captcha}) {
      return {ok:challengeId === 'local-preview' && captcha === currentChallenge,retryAfterSeconds:8,notice:"Le code de test est 123456."};
    },
    resetPassword({code}) {
      return {ok:code === '123456',notice:"Vous avez complété l'aperçu de récupération de mot de passe."};
    }
  };
})();
