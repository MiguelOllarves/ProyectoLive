/* José y Jessika V - Estado mutable de la partida */
(() => {
  const app = (window.JOSE = window.JOSE || {});
  const { BASE_SPEED, CHASE_MAX, LEVEL_INTERVAL } = app.CONFIG;

  app.state = {
    mode: "idle",
    speed: BASE_SPEED,
    score: 0,
    bonusScore: 0,
    bestScore: 0,
    lastRunScore: 0,
    wallet: 0,
    activeGift: null,
    activeSkin: "capitan",
    level: 1,
    levelTimer: LEVEL_INTERVAL,
    runTime: 0,
    dinoSpawned: false,
    supermanCooldown: 8,
    boostCooldown: 0,
    boostTimer: 0,
    fever: 0,
    feverTimer: 0,
    revivedThisRun: false,
    musicEnabled: false,
    wheelX: 0,
    shakeTimer: 0,
    overlayDelay: 0,
    coinStreak: 0,
    comboCount: 0,
    comboMultiplier: 1,
    maxCombo: 1,
    comboTimer: 0,
    invincibleTimer: 0,
    powerupTimer: 7.5,
    powerups: {
      shield: 0,
      magnet: 0,
      doubleJump: 0
    },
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
