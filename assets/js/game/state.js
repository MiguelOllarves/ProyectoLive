/* OMAM y Jessika V - Estado mutable de la partida */
(() => {
  const app = (window.OMAM = window.OMAM || {});
  const { BASE_SPEED, CHASE_MAX } = app.CONFIG;

  app.state = {
    mode: "idle",
    speed: BASE_SPEED,
    score: 0,
    bonusScore: 0,
    bestScore: 0,
    wallet: 0,
    activeGift: null,
    coinStreak: 0,
    dialogCooldown: 3.2,
    giftParticleTimer: 0.4,
    time: 0,
    groundOffset: 0,
    hillOffsetFar: 0,
    hillOffsetNear: 0,
    spawnTimer: 1.1,
    gameOverLock: 0,
    jumpHeld: false,
    jumpBuffer: 0,
    loveTrailTimer: 0.5,
    chaseDistance: CHASE_MAX,
    themeKey: "day"
  };
})();
