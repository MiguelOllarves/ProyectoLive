/* José y Jessika V - Referencias unicas al DOM de la pagina y del juego */
(() => {
  const app = (window.JOSE = window.JOSE || {});
  const byId = (id) => document.getElementById(id);

  const canvas = byId("gameCanvas");

  app.dom = {
    canvas,
    ctx: canvas ? canvas.getContext("2d") : null,
    gameShell: byId("gameShell"),
    stage: byId("stage"),
    overlay: byId("overlay"),
    overlayTitle: byId("overlayTitle"),
    overlayDesc: byId("overlayDesc"),
    startBtn: byId("startBtn"),
    scoreEl: byId("scoreEl"),
    bestEl: byId("bestEl"),
    walletEl: byId("walletEl"),
    levelEl: byId("levelEl"),
    fsScoreEl: byId("fsScoreEl"),
    fsLevelEl: byId("fsLevelEl"),
    fsWalletEl: byId("fsWalletEl"),
    fsGiftsBtn: byId("fsGiftsBtn"),
    fsSoundBtn: byId("fsSoundBtn"),
    fsExitBtn: byId("fsExitBtn"),
    soundBtn: byId("soundBtn"),
    fullscreenBtn: byId("fullscreenBtn"),
    touchToggleBtn: byId("touchToggleBtn"),
    padStatusEl: byId("padStatus"),
    touchControls: byId("touchControls"),
    touchWheel: byId("touchWheel"),
    touchWheelKnob: byId("touchWheelKnob"),
    touchJumpBtn: byId("touchJumpBtn"),
    touchBoostBtn: byId("touchBoostBtn"),
    themeSelect: byId("themeSelect"),
    themeGallery: byId("themeGallery"),
    giftWalletEl: byId("giftWalletEl"),
    giftProgressEl: byId("giftProgressEl"),
    giftActiveEl: byId("giftActiveEl"),
    giftReactionEl: byId("giftReactionEl"),
    giftGrid: byId("giftGrid"),
    secretThoughtsList: byId("secretThoughtsList"),
    splashIntro: byId("splashIntro"),
    splashEnterBtn: byId("splashEnterBtn"),
    toast: byId("toast"),
    ambientHearts: byId("ambientHearts"),
    burstLayer: byId("burstLayer"),
    loveRainBtn: byId("loveRainBtn"),
    nav: byId("siteNav"),
    navToggle: byId("navToggle"),
    navLinks: byId("navLinks"),
    year: byId("year")
  };
})();
