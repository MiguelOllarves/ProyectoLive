/* José y Jessika V - Configuracion global del juego */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  app.CONFIG = Object.freeze({
    W: 800,
    H: 360,
    GROUND_Y: 296,
    GRAVITY: 2150,
    JUMP_VELOCITY: -730,
    DOUBLE_JUMP_VELOCITY: -680,
    BASE_SPEED: 320,
    MAX_SPEED: 690,
    PLAYER_BASE_X: 104,
    PLAYER_MIN_X: 74,
    PLAYER_MAX_X: 158,
    CHASE_MAX: 252,
    CHASE_TRIGGER: 88,
    COIN_REWARD: 50,
    COMBO_WINDOW: 4.2,
    STREAK_DIALOG_STEP: 3,
    LEVEL_INTERVAL: 18,
    DINO_TRIGGER_TIME: 12,
    BOOST_COOLDOWN: 6,
    POWERUP_INTERVAL_MIN: 9.5,
    POWERUP_INTERVAL_MAX: 13.5,
    MAGNET_DURATION: 9.5,
    DOUBLE_JUMP_DURATION: 12,
    SHIELD_DURATION: 18,
    FEVER_DURATION: 6.5,
    REVIVE_COST: 100,
    STORAGE: Object.freeze({
      theme: "jose_jessika_v_theme",
      best: "jose_jessika_v_best",
      wallet: "jose_jessika_v_wallet",
      gifts: "jose_jessika_v_gifts",
      activeGift: "jose_jessika_v_active_gift",
      skins: "jose_jessika_v_skins",
      activeSkin: "jose_jessika_v_active_skin",
      daily: "jose_jessika_v_daily",
      vip: "jose_jessika_v_vip",
      missionsDone: "jose_jessika_v_missions_done",
      legacyBest: Object.freeze(["salto_runner_best"])
    })
  });
})();
