/* José y Jessika V - Mundo: personajes, dialogos, power-ups, eventos epicos y entidades */
(() => {
  const app = (window.JOSE = window.JOSE || {});
  const { W, GROUND_Y, PLAYER_BASE_X } = app.CONFIG;

  const nightStars = Array.from({ length: 34 }, (_, i) => ({
    x: ((i * 97 + 41) % (W - 20)) + 10,
    y: ((i * 53 + 17) % 165) + 14,
    r: (i % 3) * 0.55 + 1.1,
    phase: i * 0.7
  }));

  const player = {
    x: PLAYER_BASE_X,
    y: GROUND_Y,
    w: 36,
    h: 48,
    vy: 0,
    onGround: true,
    airJumpsLeft: 0,
    coyoteTimer: 0,
    runPhase: 0,
    scaleX: 1,
    scaleY: 1,
    blinkTimer: 2.5
  };

  const jessica = {
    x: 644,
    y: GROUND_Y,
    w: 38,
    h: 48,
    vx: 0,
    vy: 0,
    onGround: true,
    runPhase: 1.4,
    scaleX: 1,
    scaleY: 1,
    blinkTimer: 1.8,
    dashTimer: 0,
    inCar: false
  };

  const thoughtBubble = {
    timer: 0,
    maxTime: 3.5,
    partA: app.profile ? app.profile.get().sheShort : "Jessika",
    partB: " la Inalcanzable"
  };

  const joseDialog = {
    text: "",
    timer: 0,
    maxTime: 2.6,
    accent: "#2563eb"
  };

  const jessicaDialog = {
    text: "",
    timer: 0,
    maxTime: 2.8,
    accent: "#db2777"
  };

  const stageBanner = {
    text: "",
    sub: "",
    timer: 0,
    maxTime: 2.8,
    accent: "#fbbf24"
  };

  const superman = {
    active: false,
    x: -140,
    y: 78,
    vx: 310,
    capePhase: 0
  };

  const gameoverCar = {
    active: false,
    phase: "idle",
    timer: 0,
    x: W + 150,
    stopX: 340,
    vx: 0,
    wheelRot: 0,
    boardProgress: 0,
    jessicaStartX: 0,
    jessicaStartY: GROUND_Y,
    hornPlayed: false
  };

  const clouds = [
    { x: 120, y: 62, s: 1.0, v: 18 },
    { x: 370, y: 44, s: 0.75, v: 13 },
    { x: 640, y: 78, s: 1.15, v: 22 }
  ];

  const skyBirds = [
    { x: 180, y: 88, baseY: 88, s: 0.95, v: 52, phase: 0.2, flapSpeed: 8.5, amp: 5 },
    { x: 225, y: 102, baseY: 102, s: 0.75, v: 46, phase: 1.7, flapSpeed: 9.2, amp: 4 },
    { x: 470, y: 64, baseY: 64, s: 1.1, v: 64, phase: 3.1, flapSpeed: 7.8, amp: 6 },
    { x: 690, y: 122, baseY: 122, s: 0.85, v: 58, phase: 4.5, flapSpeed: 8.8, amp: 5 },
    { x: 745, y: 110, baseY: 110, s: 0.68, v: 49, phase: 5.4, flapSpeed: 9.6, amp: 3.5 }
  ];

  app.world = {
    player,
    jessica,
    thoughtBubble,
    jessicaDialog,
    joseDialog,
    stageBanner,
    superman,
    gameoverCar,
    clouds,
    skyBirds,
    nightStars,
    obstacles: [],
    coins: [],
    powerupItems: [],
    particles: [],
    heartSparks: [],
    popups: []
  };
})();
