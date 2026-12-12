/* OMAM y Jessika V - Referencias unicas al DOM de la pagina y del juego */
(() => {
  const app = (window.OMAM = window.OMAM || {});
  const byId = (id) => document.getElementById(id);

  const canvas = byId("gameCanvas");

  app.dom = {
    canvas,
    ctx: canvas ? canvas.getContext("2d") : null,
    stage: byId("stage"),
    overlay: byId("overlay"),
    overlayTitle: byId("overlayTitle"),
    overlayDesc: byId("overlayDesc"),
    startBtn: byId("startBtn"),
    scoreEl: byId("scoreEl"),
    bestEl: byId("bestEl"),
    soundBtn: byId("soundBtn"),
    padStatusEl: byId("padStatus"),
    themeSelect: byId("themeSelect"),
    themeGallery: byId("themeGallery"),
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
