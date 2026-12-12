/* José y Jessika V - Servicio PWA: registro de Service Worker e instalacion */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  let deferredPrompt = null;
  let initialized = false;

  function isStandalone() {
    return (
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      (window.matchMedia && window.matchMedia("(display-mode: fullscreen)").matches) ||
      window.navigator.standalone === true
    );
  }

  function isIOS() {
    return /iphone|ipad|ipod/i.test(window.navigator.userAgent || "");
  }

  function getInstallButtons() {
    return Array.from(document.querySelectorAll("[data-install-pwa]"));
  }

  function updateButtons() {
    const installed = isStandalone();
    for (const btn of getInstallButtons()) {
      if (installed) {
        btn.hidden = true;
      } else {
        btn.hidden = false;
        btn.dataset.ready = deferredPrompt ? "true" : "false";
      }
    }
  }

  async function triggerInstall() {
    if (isStandalone()) {
      if (app.site) app.site.showToast("♥ La app ya está instalada en tu dispositivo.");
      return;
    }

    if (deferredPrompt) {
      deferredPrompt.prompt();
      try {
        const choice = await deferredPrompt.userChoice;
        if (choice && choice.outcome === "accepted") {
          if (app.site) app.site.showToast("♥ ¡Instalando José y Jessika V en tu pantalla de inicio!");
        }
      } catch {
        /* usuario cancelo */
      }
      deferredPrompt = null;
      updateButtons();
      return;
    }

    if (isIOS()) {
      if (app.site) {
        app.site.showToast("📲 En iPhone/iPad toca Compartir (□↑) → «Añadir a pantalla de inicio».");
      }
    } else if (app.site) {
      app.site.showToast("📲 Abre el menú del navegador (⋮) y elige «Instalar aplicación» o «Añadir a pantalla de inicio».");
    }
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    if (window.location.protocol !== "https:" && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1") {
      return;
    }
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  function init() {
    if (initialized) return;
    initialized = true;

    registerServiceWorker();
    updateButtons();

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredPrompt = e;
      updateButtons();
    });

    window.addEventListener("appinstalled", () => {
      deferredPrompt = null;
      updateButtons();
      if (app.site) app.site.showToast("♥ ¡José y Jessika V instalada! Ábrela desde tu pantalla de inicio.");
    });

    for (const btn of getInstallButtons()) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        triggerInstall();
      });
    }
  }

  app.pwa = { init, triggerInstall, isStandalone };
})();
