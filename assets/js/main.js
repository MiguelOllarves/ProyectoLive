/* José y Jessika V - Arranque de la aplicacion */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  function syncSoundButtons(enabled) {
    const icon = enabled ? "🔊" : "🔇";
    if (app.dom.soundBtn) app.dom.soundBtn.textContent = icon;
    if (app.dom.fsSoundBtn) app.dom.fsSoundBtn.textContent = icon;
  }

  function syncMusicButtons(enabled) {
    const icon = enabled ? "🎶" : "🎵";
    const title = enabled ? "Apagar música arcade" : "Activar música arcade";
    if (app.dom.musicBtn) {
      app.dom.musicBtn.textContent = icon;
      app.dom.musicBtn.title = title;
      app.dom.musicBtn.classList.toggle("active", enabled);
    }
    if (app.dom.fsMusicBtn) {
      app.dom.fsMusicBtn.textContent = icon;
      app.dom.fsMusicBtn.title = title;
      app.dom.fsMusicBtn.classList.toggle("active", enabled);
    }
  }

  function boot() {
    const {
      dom, engine, state, storage, themeUI, giftsUI, viralUI, storeUI,
      input, site, audio, pwa
    } = app;

    engine.initCanvas();
    window.addEventListener("resize", engine.initCanvas);

    state.bestScore = storage.getBest();
    state.wallet = storage.getWallet();
    state.activeGift = storage.getActiveGift();
    state.activeSkin = storage.getActiveSkin();

    if (dom.bestEl) dom.bestEl.textContent = state.bestScore;
    engine.syncWalletHud();
    engine.syncBoostBtn();
    engine.bindEvents();

    themeUI.init();
    if (giftsUI) giftsUI.init();
    if (viralUI) viralUI.init();
    if (storeUI) storeUI.init();

    const handleToggleSound = (e) => {
      e.stopPropagation();
      syncSoundButtons(audio.toggle());
    };

    const handleToggleMusic = (e) => {
      e.stopPropagation();
      const on = audio.toggleMusic();
      syncMusicButtons(on);
      syncSoundButtons(audio.isEnabled());
    };

    if (dom.soundBtn) dom.soundBtn.addEventListener("click", handleToggleSound);
    if (dom.fsSoundBtn) dom.fsSoundBtn.addEventListener("click", handleToggleSound);
    if (dom.musicBtn) dom.musicBtn.addEventListener("click", handleToggleMusic);
    if (dom.fsMusicBtn) dom.fsMusicBtn.addEventListener("click", handleToggleMusic);
    syncMusicButtons(audio.isMusicEnabled());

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
