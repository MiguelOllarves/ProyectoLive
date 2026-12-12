/* OMAM y Jessika V - Configuracion global del juego */
(() => {
  const app = (window.OMAM = window.OMAM || {});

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
      theme: "omam_jessika_v_theme",
      best: "omam_jessika_v_best",
      wallet: "omam_jessika_v_wallet",
      gifts: "omam_jessika_v_gifts",
      activeGift: "omam_jessika_v_active_gift",
      legacyBest: Object.freeze(["maom_jessika_v_best", "salto_runner_best"])
    })
  });
})();
