/* José y Jessika V - Misiones rapidas en vivo con recompensas de corazones */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  const POOL = Object.freeze([
    Object.freeze({ id: "coins4", label: "Atrapa 4 monedas", event: "coin", target: 4, reward: 120 }),
    Object.freeze({ id: "obs5", label: "Salta 5 obstáculos", event: "obstacle", target: 5, reward: 120 }),
    Object.freeze({ id: "combo3", label: "Alcanza Combo x3", event: "combo", target: 3, reward: 180, mode: "max" }),
    Object.freeze({ id: "powerup1", label: "Recoge 1 power-up", event: "powerup", target: 1, reward: 150 }),
    Object.freeze({ id: "hard2", label: "Salta 2 zombis o piedras", event: "hardObstacle", target: 2, reward: 180 }),
    Object.freeze({ id: "boost1", label: "Usa el Impulso 🔥", event: "boost", target: 1, reward: 150 }),
    Object.freeze({ id: "level2", label: "Llega al Nivel 2", event: "level", target: 2, reward: 200, mode: "max" }),
    Object.freeze({ id: "dino1", label: "Sobrevive al Dinosaurio 🦕", event: "dino", target: 1, reward: 250 }),
    Object.freeze({ id: "combo5", label: "Alcanza Combo x5 🔥", event: "combo", target: 5, reward: 300, mode: "max" })
  ]);

  let cursor = 0;
  let active = null;
  let progress = 0;
  let cooldown = 0;
  let completedThisRun = 0;

  function pickNext() {
    active = POOL[cursor % POOL.length];
    cursor = (cursor + 1) % POOL.length;
    progress = 0;
    cooldown = 0;
  }

  function resetForRun() {
    cursor = app.storage ? app.storage.getMissionsDone() % POOL.length : 0;
    completedThisRun = 0;
    pickNext();
  }

  function update(dt) {
    if (cooldown > 0) {
      cooldown -= dt;
      if (cooldown <= 0) {
        pickNext();
      }
    }
  }

  function record(eventType, value = 1) {
    if (!active || cooldown > 0) return null;
    if (active.event !== eventType) return null;

    if (active.mode === "max") {
      progress = Math.max(progress, value);
    } else {
      progress += value;
    }

    if (progress >= active.target) {
      const done = active;
      completedThisRun += 1;
      cooldown = 1.6;
      const wallet = app.storage ? app.storage.addWallet(done.reward) : app.state.wallet + done.reward;
      app.state.wallet = wallet;
      if (app.storage) app.storage.addMissionsDone(1);
      window.dispatchEvent(new CustomEvent("jose:walletchange", { detail: { wallet } }));
      return { completed: true, mission: done, wallet };
    }

    return { completed: false, mission: active, progress };
  }

  function getActive() {
    if (!active) return null;
    return {
      mission: active,
      progress: Math.min(progress, active.target),
      target: active.target,
      justCompleted: cooldown > 0,
      completedThisRun
    };
  }

  app.missions = { POOL, resetForRun, update, record, getActive };
})();
