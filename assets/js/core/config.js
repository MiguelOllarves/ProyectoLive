/* José y Jessika V - Configuracion global del juego */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  app.CONFIG = Object.freeze({
    W: 800,
    H: 360,
    GROUND_Y: 296,
    GRAVITY: 2150,
    JUMP_VELOCITY: -730,
    BASE_SPEED: 320,
    MAX_SPEED: 660,
    CHASE_MAX: 248,
    CHASE_TRIGGER: 88,
    COIN_REWARD: 50,
    STREAK_DIALOG_STEP: 3,
    STORAGE: Object.freeze({
      theme: "jose_jessika_v_theme",
      best: "jose_jessika_v_best",
      wallet: "jose_jessika_v_wallet",
      gifts: "jose_jessika_v_gifts",
      activeGift: "jose_jessika_v_active_gift",
      legacyBest: Object.freeze(["salto_runner_best"])
    })
  });
})();
