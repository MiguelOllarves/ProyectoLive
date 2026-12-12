/* OMAM y Jessika V - Persistencia de tema y record */
(() => {
  const app = (window.OMAM = window.OMAM || {});
  const { STORAGE } = app.CONFIG;

  function getTheme() {
    const stored = localStorage.getItem(STORAGE.theme);
    return stored && app.THEMES[stored] ? stored : "day";
  }

  function setTheme(themeKey) {
    localStorage.setItem(STORAGE.theme, themeKey);
  }

  function getBest() {
    const stored = Number(localStorage.getItem(STORAGE.best) || 0);
    if (stored > 0) return stored;

    for (const key of STORAGE.legacyBest) {
      const legacy = Number(localStorage.getItem(key) || 0);
      if (legacy > 0) return legacy;
    }

    return 0;
  }

  function setBest(value) {
    localStorage.setItem(STORAGE.best, String(value));
  }

  app.storage = { getTheme, setTheme, getBest, setBest };
})();
