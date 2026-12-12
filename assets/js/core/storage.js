/* José y Jessika V - Persistencia de tema, record, corazones y detalles */
(() => {
  const app = (window.JOSE = window.JOSE || {});
  const { STORAGE } = app.CONFIG;

  function safeGet(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* almacenamiento no disponible */
    }
  }

  function getTheme() {
    const stored = safeGet(STORAGE.theme);
    return stored && app.THEMES[stored] ? stored : "day";
  }

  function setTheme(themeKey) {
    safeSet(STORAGE.theme, themeKey);
  }

  function getBest() {
    const stored = Number(safeGet(STORAGE.best) || 0);
    if (stored > 0) return stored;

    for (const key of STORAGE.legacyBest) {
      const legacy = Number(safeGet(key) || 0);
      if (legacy > 0) return legacy;
    }

    return 0;
  }

  function setBest(value) {
    safeSet(STORAGE.best, String(Math.max(0, Math.floor(value))));
  }

  function getWallet() {
    const raw = Number(safeGet(STORAGE.wallet) || 0);
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
  }

  function setWallet(value) {
    const next = Math.max(0, Math.floor(Number(value) || 0));
    safeSet(STORAGE.wallet, String(next));
    return next;
  }

  function addWallet(delta) {
    return setWallet(getWallet() + Math.max(0, Math.floor(delta || 0)));
  }

  function getUnlockedGifts() {
    const raw = safeGet(STORAGE.gifts);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((id) => Boolean(app.GIFTS && app.GIFTS[id]));
    } catch {
      return [];
    }
  }

  function unlockGift(giftId) {
    const current = getUnlockedGifts();
    if (!current.includes(giftId) && app.GIFTS && app.GIFTS[giftId]) {
      current.push(giftId);
      safeSet(STORAGE.gifts, JSON.stringify(current));
    }
    return current;
  }

  function getActiveGift() {
    const id = safeGet(STORAGE.activeGift);
    if (!id || !app.GIFTS || !app.GIFTS[id]) return null;
    return getUnlockedGifts().includes(id) ? id : null;
  }

  function setActiveGift(giftId) {
    if (!giftId) {
      safeSet(STORAGE.activeGift, "");
      return null;
    }
    if (app.GIFTS && app.GIFTS[giftId] && getUnlockedGifts().includes(giftId)) {
      safeSet(STORAGE.activeGift, giftId);
      return giftId;
    }
    return null;
  }

  function getMissionsDone() {
    const raw = Number(safeGet(STORAGE.missionsDone) || 0);
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
  }

  function addMissionsDone(delta = 1) {
    const next = getMissionsDone() + Math.max(0, Math.floor(delta));
    safeSet(STORAGE.missionsDone, String(next));
    return next;
  }

  app.storage = {
    getTheme,
    setTheme,
    getBest,
    setBest,
    getWallet,
    setWallet,
    addWallet,
    getUnlockedGifts,
    unlockGift,
    getActiveGift,
    setActiveGift,
    getMissionsDone,
    addMissionsDone
  };
})();
