/* José y Jessika V - Arranque de la aplicacion */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  function syncSoundButtons(enabled) {
    const icon = enabled ? "🔊" : "🔇";
    if (app.dom.soundBtn) app.dom.soundBtn.textContent = icon;
    if (app.dom.fsSoundBtn) app.dom.fsSoundBtn.textContent = icon;
  }

  function boot() {
    const { dom, engine, state, storage, themeUI, giftsUI, viralUI, input, site, audio, pwa } = app;

    engine.initCanvas();
    window.addEventListener("resize", engine.initCanvas);

    state.bestScore = storage.getBest();
    state.wallet = storage.getWallet();
    state.activeGift = storage.getActiveGift();

    if (dom.bestEl) dom.bestEl.textContent = state.bestScore;
    engine.syncWalletHud();
    engine.syncBoostBtn();
    engine.bindEvents();

    themeUI.init();
    if (giftsUI) giftsUI.init();
    if (viralUI) viralUI.init();

    const handleToggleSound = (e) => {
      e.stopPropagation();
      syncSoundButtons(audio.toggle());
    };

    if (dom.soundBtn) dom.soundBtn.addEventListener("click", handleToggleSound);
    if (dom.fsSoundBtn) dom.fsSoundBtn.addEventListener("click", handleToggleSound);

    input.init();
    if (pwa) pwa.init();
    site.init();

    requestAnimationFrame(engine.loop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
