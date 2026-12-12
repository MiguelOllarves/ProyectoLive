/* OMAM y Jessika V - Arranque de la aplicacion */
(() => {
  const app = (window.OMAM = window.OMAM || {});

  function boot() {
    const { dom, engine, state, storage, themeUI, giftsUI, input, site, audio } = app;

    engine.initCanvas();
    window.addEventListener("resize", engine.initCanvas);

    state.bestScore = storage.getBest();
    state.wallet = storage.getWallet();
    state.activeGift = storage.getActiveGift();

    if (dom.bestEl) dom.bestEl.textContent = state.bestScore;
    engine.syncWalletHud();
    engine.bindEvents();

    themeUI.init();
    if (giftsUI) giftsUI.init();

    if (dom.soundBtn) {
      dom.soundBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const enabled = audio.toggle();
        dom.soundBtn.textContent = enabled ? "🔊" : "🔇";
      });
    }

    input.init();
    site.init();

    requestAnimationFrame(engine.loop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
