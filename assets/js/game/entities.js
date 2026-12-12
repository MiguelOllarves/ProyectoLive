/* José y Jessika V - Entidades: particulas, corazones, power-ups y obstaculos epicos */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  const { W, GROUND_Y, DINO_TRIGGER_TIME } = app.CONFIG;
  const { particles, heartSparks, obstacles, coins, powerupItems } = app.world;

  const POWERUP_META = Object.freeze({
    shield: Object.freeze({ type: "shield", icon: "🛡️", label: "ESCUDO", color: "#38bdf8", glow: "rgba(56, 189, 248, 0.35)" }),
    magnet: Object.freeze({ type: "magnet", icon: "🧲", label: "IMÁN", color: "#f43f5e", glow: "rgba(244, 63, 94, 0.35)" }),
    doubleJump: Object.freeze({ type: "doubleJump", icon: "🪽", label: "DOBLE SALTO", color: "#fde047", glow: "rgba(253, 224, 71, 0.35)" })
  });
  const POWERUP_KEYS = Object.freeze(Object.keys(POWERUP_META));

  function spawnParticles(x, y, color, count, spreadY = 140) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 180 - 40,
        vy: -Math.random() * spreadY - 30,
        size: Math.random() * 4.5 + 2.5,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        color
      });
    }
  }

  function spawnHeartSparks(x, y, count = 4) {
    for (let i = 0; i < count; i++) {
      heartSparks.push({
        x: x + (Math.random() - 0.5) * 16,
        y: y + (Math.random() - 0.5) * 12,
        vx: -35 - Math.random() * 55,
        vy: -45 - Math.random() * 55,
        size: 5 + Math.random() * 4.5,
        life: 0.75 + Math.random() * 0.45,
        maxLife: 1.2,
        color: i % 2 === 0 ? "#f43f5e" : "#f472b6"
      });
    }
  }

  function spawnPowerup() {
    const key = POWERUP_KEYS[Math.floor(Math.random() * POWERUP_KEYS.length)];
    const meta = POWERUP_META[key];
    const y = GROUND_Y - (Math.random() < 0.5 ? 74 : 112);
    powerupItems.push({
      type: meta.type,
      icon: meta.icon,
      label: meta.label,
      color: meta.color,
      glow: meta.glow,
      x: W + 48,
      y,
      r: 17,
      phase: Math.random() * Math.PI * 2,
      collected: false
    });
  }

  function spawnObstacle() {
    let obs;

    // Dinosaurio legendario: aparece UNA SOLA VEZ corriendo por partida
    if (!app.state.dinoSpawned && app.state.runTime >= DINO_TRIGGER_TIME) {
      app.state.dinoSpawned = true;
      obs = {
        type: "dino",
        x: W + 64,
        w: 62,
        h: 54,
        extraSpeed: 42,
        walkPhase: 0,
        jawPhase: 0
      };
      obstacles.push(obs);
      return obs;
    }

    const roll = Math.random();
    if (roll < 0.16) {
      obs = { type: "crate", x: W + 40, w: 36, h: 38 };
    } else if (roll < 0.3) {
      obs = { type: "cactus", x: W + 40, w: 30, h: 52 };
    } else if (roll < 0.42) {
      obs = { type: "double", x: W + 40, w: 56, h: 32 };
    } else if (roll < 0.58) {
      const altitude = Math.random() < 0.55 ? 20 : 34;
      obs = {
        type: "bird",
        x: W + 40,
        w: 42,
        h: 24,
        altitude,
        extraSpeed: 28,
        flapPhase: Math.random() * Math.PI * 2
      };
    } else if (roll < 0.74) {
      obs = {
        type: "zombie",
        x: W + 40,
        w: 34,
        h: 46,
        extraSpeed: 18,
        walkPhase: Math.random() * Math.PI * 2
      };
    } else if (roll < 0.88) {
      obs = {
        type: "boulder",
        x: W + 44,
        w: 44,
        h: 44,
        extraSpeed: 48,
        rot: 0
      };
    } else {
      obs = {
        type: "fire",
        x: W + 40,
        w: 44,
        h: 42,
        flamePhase: Math.random() * Math.PI * 2
      };
    }

    obstacles.push(obs);

    // Monedas (a veces en arcos de 2-3 para alimentar combos x2-x5!)
    if (Math.random() < 0.8) {
      const overObstacle = Math.random() < 0.62;
      const topOffset = obs.type === "bird" ? obs.altitude + obs.h : obs.h;
      const leadAdjust = obs.extraSpeed ? Math.round(obs.extraSpeed * 1.1) : 0;
      const baseCoinX = overObstacle
        ? obs.x + obs.w / 2 - leadAdjust
        : obs.x + obs.w + 108;
      const baseCoinY = overObstacle ? Math.max(152, GROUND_Y - topOffset - 48) : GROUND_Y - 34;
      const pack = Math.random() < 0.34 ? 3 : 1;

      for (let k = 0; k < pack; k++) {
        const offsetX = pack === 3 ? (k - 1) * 32 : 0;
        const arcY = pack === 3 && k === 1 ? -14 : 0;
        coins.push({
          x: baseCoinX + offsetX,
          y: Math.max(138, baseCoinY + arcY),
          r: 12.5,
          phase: Math.random() * Math.PI * 2 + k * 0.6,
          collected: false
        });
      }
    }

    return obs;
  }

  app.entities = { POWERUP_META, spawnParticles, spawnHeartSparks, spawnPowerup, spawnObstacle };
})();
