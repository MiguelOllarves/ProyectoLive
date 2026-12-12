/* José y Jessika V - Interfaz de escenarios: galeria, selector y tema activo */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  const THEMES = app.THEMES;
  const THEME_KEYS = app.THEME_KEYS;

  function sceneBackground(theme) {
    return [
      `radial-gradient(circle at 76% 26%, ${theme.sunCore} 0 18px, ${theme.sunHalo} 19px 33px, transparent 34px)`,
      `radial-gradient(110% 80% at 15% 100%, ${theme.hillFar} 0 42%, transparent 43%)`,
      `radial-gradient(120% 90% at 88% 100%, ${theme.hillNear} 0 38%, transparent 39%)`,
      `linear-gradient(${theme.sky[0]}, ${theme.sky[1]} 58%, ${theme.sky[2]})`
    ].join(", ");
  }

  function build() {
    const { themeGallery, themeSelect } = app.dom;

    if (themeGallery) {
      themeGallery.innerHTML = THEME_KEYS.map((key) => {
        const theme = THEMES[key];
        return `
          <button class="scene-card" type="button" data-theme="${key}">
            <div class="scene" style="background: ${sceneBackground(theme)}">
              <span class="scene-badge">Seleccionar</span>
              <span class="scene-chapter">${theme.chapter}</span>
            </div>
            <div class="scene-meta">
              <h3>${theme.name}</h3>
              <span>${theme.tag}</span>
            </div>
            <p class="scene-line">${theme.line}</p>
          </button>`;
      }).join("");
    }

    if (themeSelect) {
      themeSelect.innerHTML = THEME_KEYS
        .map((key) => `<option value="${key}">${THEMES[key].name}</option>`)
        .join("");
    }
  }

  function set(themeKey, notify = false) {
    if (!THEMES[themeKey]) return;

    app.state.themeKey = themeKey;
    app.storage.setTheme(themeKey);

    const { themeSelect } = app.dom;
    if (themeSelect) {
      themeSelect.value = themeKey;
      themeSelect.title = THEMES[themeKey].name;
    }

    document.querySelectorAll(".scene-card").forEach((card) => {
      const isActive = card.dataset.theme === themeKey;
      card.classList.toggle("active", isActive);
      const badge = card.querySelector(".scene-badge");
      if (badge) badge.textContent = isActive ? "Activo ♥" : "Seleccionar";
    });

    if (notify) {
      window.dispatchEvent(new CustomEvent("jose:themechange", {
        detail: { name: THEMES[themeKey].name }
      }));
    }
  }

  function init() {
    build();

    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-theme]");
      if (!trigger) return;
      e.stopPropagation();
      set(trigger.dataset.theme, true);
    });

    if (app.dom.themeSelect) {
      app.dom.themeSelect.addEventListener("change", () => {
        set(app.dom.themeSelect.value, true);
      });
    }

    set(app.storage.getTheme(), false);
  }

  app.themeUI = { init, build, set, sceneBackground };
})();
