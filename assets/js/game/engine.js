/* José y Jessika V - Motor: estados, niveles, obstaculos epicos, carro gameover y bucle */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  const {
    W, H, GROUND_Y, GRAVITY, JUMP_VELOCITY, BASE_SPEED, MAX_SPEED,
    PLAYER_BASE_X, PLAYER_MIN_X, PLAYER_MAX_X,
    CHASE_MAX, CHASE_TRIGGER, COIN_REWARD, STREAK_DIALOG_STEP,
    LEVEL_INTERVAL, BOOST_COOLDOWN
  } = app.CONFIG;
  const {
    ctx, canvas, overlay, overlayTitle, overlayDesc, startBtn,
    scoreEl, bestEl, walletEl, levelEl,
    fsScoreEl, fsLevelEl, fsWalletEl, touchBoostBtn
  } = app.dom;
  const {
    player, jessica, thoughtBubble, jessicaDialog, joseDialog, stageBanner,
    superman, gameoverCar, obstacles, coins, particles, heartSparks, popups, clouds, skyBirds
  } = app.world;
  const { spawnParticles, spawnHeartSparks, spawnObstacle } = app.entities;
  const { drawBackground, drawGround } = app.scenery;
  const { drawObstacle, drawSuperman, drawGameoverCar, drawStageBanner, drawCoin, drawEffects } = app.props;
  const { drawPlayer, drawJessica, drawDialogs, drawThoughtBubble } = app.characters;
  const playTone = app.audio.play;

  let jessicaLineIndex = 0;
  let dashLineIndex = 0;
  let joseLineIndex = 0;
  let giftEventsBound = false;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function syncHudCounters(scoreVal) {
    const sc = String(scoreVal);
    if (scoreEl) scoreEl.textContent = sc;
    if (fsScoreEl) fsScoreEl.textContent = sc;
    if (levelEl) levelEl.textContent = `Nv. ${app.state.level}`;
    if (fsLevelEl) fsLevelEl.textContent = `Nv. ${app.state.level}`;
  }

  function syncWalletHud() {
    const w = String(app.state.wallet);
    if (walletEl) walletEl.textContent = w;
    if (fsWalletEl) fsWalletEl.textContent = `${w} ♥`;
  }

  function syncBoostBtn() {
    if (!touchBoostBtn) return;
    const ready = app.state.boostCooldown <= 0 && app.state.mode === "playing";
    touchBoostBtn.classList.toggle("ready", ready);
    touchBoostBtn.classList.toggle("cooling", app.state.boostCooldown > 0);
  }

  function showStageBanner(text, sub = "", accent = "#fbbf24", duration = 2.7) {
    stageBanner.text = text;
    stageBanner.sub = sub;
    stageBanner.accent = accent;
    stageBanner.maxTime = duration;
    stageBanner.timer = duration;
  }

  function showJessicaLine(text, duration = 2.7, accent = "#db2777") {
    jessicaDialog.text = text;
    jessicaDialog.maxTime = duration;
    jessicaDialog.timer = duration;
    jessicaDialog.accent = accent;
  }

  function showJoseLine(text, duration = 2.5, accent = "#2563eb") {
    if (thoughtBubble.timer > 0) return;
    joseDialog.text = text;
    joseDialog.maxTime = duration;
    joseDialog.timer = duration;
    joseDialog.accent = accent;
  }

  function nextFrom(list, index) {
    if (!list || !list.length) return { text: "", next: 0 };
    return { text: list[index % list.length], next: (index + 1) % list.length };
  }

  function advanceScenarioLevel() {
    app.state.level += 1;
    app.state.levelTimer = LEVEL_INTERVAL;

    const keys = app.THEME_KEYS || [];
    if (keys.length) {
      const idx = keys.indexOf(app.state.themeKey);
      const nextKey = keys[(idx + 1) % keys.length];
      if (app.themeUI) app.themeUI.set(nextKey, false);
      const theme = app.THEMES[nextKey];
      showStageBanner(
        `✦ NIVEL ${app.state.level} · ${theme.chapter} ✦`,
        theme.name,
        "#f472b6",
        2.9
      );
    }

    playTone("level");
    spawnHeartSparks(W * 0.5, 90, 5);
    syncHudCounters(Math.floor(app.state.score) + app.state.bonusScore);

    // En ciertos niveles (Nv. 2, 4, 6...) pasa Superman volando por encima
    if (app.state.level >= 2 && !superman.active) {
      launchSuperman();
    }
  }

  function launchSuperman() {
    superman.active = true;
    superman.x = -110;
    superman.y = 64 + Math.random() * 28;
    superman.vx = 300 + Math.min(120, app.state.level * 18);
    superman.capePhase = 0;
    playTone("superman");
    showStageBanner("🦸 ¡MIRA ARRIBA! ¡SUPERMAN!", "Ni volando alcanza a Jessika V", "#38bdf8", 2.5);
  }

  function emitActiveGiftTrail() {
    const giftId = app.state.activeGift;
    if (!giftId) return;

    if (giftId === "coffee") {
      spawnParticles(jessica.x + 12, jessica.y - 34, "#fbbf24", 2, 70);
    } else if (giftId === "perfume") {
      spawnParticles(jessica.x + 10, jessica.y - 36, "#c084fc", 3, 95);
    } else if (giftId === "roses") {
      spawnParticles(jessica.x + 8, jessica.y - 30, "#f43f5e", 3, 80);
      spawnParticles(player.x + 10, player.y - 26, "#fb7185", 1, 60);
    } else if (giftId === "kids") {
      spawnHeartSparks(jessica.x + 10, jessica.y - 36, 2);
      spawnParticles(player.x + 16, player.y - 34, "#fde047", 2, 95);
    }
  }

  function triggerBoost() {
    if (app.state.mode !== "playing" || app.state.boostCooldown > 0) return;

    app.state.boostCooldown = BOOST_COOLDOWN;
    app.state.boostTimer = 0.85;
    if (jessica.dashTimer <= 0) {
      app.state.chaseDistance = Math.max(CHASE_TRIGGER - 16, app.state.chaseDistance - 28);
    }
    playTone("boost");
    spawnParticles(player.x + 4, player.y - 22, "#f97316", 12, 130);
    spawnHeartSparks(player.x + 20, player.y - 36, 3);

    const line = nextFrom(app.DIALOGS && app.DIALOGS.joseStreak, joseLineIndex);
    joseLineIndex = line.next;
    if (line.text) showJoseLine(`🔥 ${line.text}`, 2.4, "#f97316");
    syncBoostBtn();
  }

  function handleGiftEvent(e) {
    const detail = e && e.detail ? e.detail : null;
    if (!detail) return;

    app.state.activeGift = detail.activeGift || null;
    if (typeof detail.wallet === "number") {
      app.state.wallet = detail.wallet;
      syncWalletHud();
    }

    const gift = detail.gift;
    if (!gift) return;

    playTone("gift");
    showJessicaLine(gift.bubble, 3.2, gift.accent || "#db2777");
    showJoseLine(gift.joseLine, 2.9, "#2563eb");
    spawnHeartSparks(jessica.x + jessica.w / 2, jessica.y - 34, 6);
    spawnParticles(jessica.x + jessica.w / 2, jessica.y - 28, gift.accent || "#f472b6", 12, 160);
  }

  function bindEvents() {
    if (giftEventsBound) return;
    giftEventsBound = true;
    window.addEventListener("jose:gift", handleGiftEvent);
  }

  function startGame() {
    const wasIdle = app.state.mode === "idle";
    app.state.mode = "playing";
    app.state.speed = BASE_SPEED;
    app.state.score = 0;
    app.state.bonusScore = 0;
    app.state.level = 1;
    app.state.levelTimer = LEVEL_INTERVAL;
    app.state.runTime = 0;
    app.state.dinoSpawned = false;
    app.state.supermanCooldown = 14;
    app.state.boostCooldown = 0;
    app.state.boostTimer = 0;
    app.state.shakeTimer = 0;
    app.state.overlayDelay = 0;
    app.state.coinStreak = 0;
    app.state.dialogCooldown = 3.2;
    app.state.giftParticleTimer = 0.4;
    app.state.spawnTimer = 0.95;

    obstacles.length = 0;
    coins.length = 0;
    particles.length = 0;
    heartSparks.length = 0;
    popups.length = 0;

    player.x = PLAYER_BASE_X;
    player.y = GROUND_Y;
    player.vy = 0;
    player.onGround = true;
    player.coyoteTimer = 0;
    player.scaleX = 1;
    player.scaleY = 1;

    app.state.chaseDistance = CHASE_MAX;
    jessica.x = wasIdle ? 520 : player.x + CHASE_MAX;
    jessica.y = GROUND_Y;
    jessica.vx = 0;
    jessica.vy = 0;
    jessica.onGround = true;
    jessica.scaleX = 1;
    jessica.scaleY = 1;
    jessica.dashTimer = 0;
    jessica.inCar = false;

    superman.active = false;
    gameoverCar.active = false;
    gameoverCar.phase = "idle";
    gameoverCar.hornPlayed = false;

    thoughtBubble.timer = 0;
    jessicaDialog.timer = 0;
    joseDialog.timer = 0;
    stageBanner.timer = 0;

    syncHudCounters(0);
    syncBoostBtn();
    overlay.classList.add("hidden");
    triggerJump();
  }

  function endGame() {
    app.state.mode = "gameover";
    app.state.gameOverLock = 0.7;
    app.state.shakeTimer = 0.34;
    app.state.overlayDelay = 2.05;
    app.state.boostTimer = 0;
    playTone("hit");
    spawnParticles(player.x + player.w / 2, player.y - player.h / 2, "#f43f5e", 18, 230);

    const total = Math.floor(app.state.score) + app.state.bonusScore;
    let isNewRecord = false;
    if (total > app.state.bestScore) {
      app.state.bestScore = total;
      isNewRecord = true;
      app.storage.setBest(app.state.bestScore);
      bestEl.textContent = app.state.bestScore;
      window.dispatchEvent(new CustomEvent("jose:newrecord", { detail: { score: app.state.bestScore } }));
    }

    // Arranca la escena cinemática: llega el tipo en carro, Jessika se monta y se va diciendo "¡PERDISTE!"
    jessica.inCar = false;
    gameoverCar.active = true;
    gameoverCar.phase = "arriving";
    gameoverCar.timer = 0;
    gameoverCar.x = W + 115;
    gameoverCar.stopX = Math.max(255, Math.min(545, jessica.x + 12));
    gameoverCar.vx = -420;
    gameoverCar.wheelRot = 0;
    gameoverCar.boardProgress = 0;
    gameoverCar.hornPlayed = false;

    thoughtBubble.timer = 0;
    joseDialog.timer = 0;
    showJessicaLine("¡Llegó mi aventón, Capitán! 🚗", 1.3, "#e11d48");

    overlayTitle.textContent = isNewRecord
      ? "¡PERDISTE… pero rompiste récord! ♥"
      : "¡PERDISTE! Se fue en carro 🚗💔";
    overlayDesc.textContent = `Llegaste al Nivel ${app.state.level} con ${total} puntos y acumulas ${app.state.wallet} ♥ para detalles. ¡Vuelve a correr a pie y no te rindas!`;
    startBtn.textContent = "Volver a correr 🔥";
    syncBoostBtn();
  }

  function triggerJump() {
    if (player.onGround || player.coyoteTimer > 0) {
      player.vy = JUMP_VELOCITY;
      player.onGround = false;
      player.coyoteTimer = 0;
      player.scaleX = 0.8;
      player.scaleY = 1.24;
      app.state.jumpBuffer = 0;
      playTone("jump");
      const dustColor = app.state.activeGift === "coffee" ? "#fde68a" : "#fbcfe8";
      spawnParticles(player.x + player.w * 0.45, GROUND_Y, dustColor, 7, 90);
    } else {
      app.state.jumpBuffer = 0.12;
    }
  }

  function handlePress() {
    app.state.jumpHeld = true;
    if (app.state.mode === "idle") {
      startGame();
    } else if (app.state.mode === "playing") {
      triggerJump();
    } else if (app.state.mode === "gameover" && app.state.gameOverLock <= 0) {
      startGame();
    }
  }

  function handleRelease() {
    app.state.jumpHeld = false;
    if (app.state.mode === "playing" && player.vy < -280) {
      player.vy *= 0.56;
    }
  }

  function updateGameoverCutscene(dt) {
    if (!gameoverCar.active) return;

    gameoverCar.timer += dt;

    if (gameoverCar.phase === "arriving") {
      const dx = gameoverCar.stopX - gameoverCar.x;
      const step = Math.max(-470, dx * 5.2);
      gameoverCar.x += step * dt;
      gameoverCar.wheelRot += (step * dt) / 14;

      if (Math.abs(dx) < 12) {
        gameoverCar.x = gameoverCar.stopX;
        gameoverCar.phase = "boarding";
        gameoverCar.boardProgress = 0;
        gameoverCar.jessicaStartX = jessica.x;
        gameoverCar.jessicaStartY = jessica.y;
        if (!gameoverCar.hornPlayed) {
          gameoverCar.hornPlayed = true;
          playTone("carHorn");
        }
        showJessicaLine("¡PERDISTE! Bye, Capitán 💋", 2.4, "#e11d48");
      }
    } else if (gameoverCar.phase === "boarding") {
      gameoverCar.boardProgress = Math.min(1, gameoverCar.boardProgress + dt * 2.1);
      const t = gameoverCar.boardProgress;
      const targetX = gameoverCar.x - 30;
      const targetY = GROUND_Y - 26;
      jessica.x = gameoverCar.jessicaStartX + (targetX - gameoverCar.jessicaStartX) * t;
      jessica.y = gameoverCar.jessicaStartY + (targetY - gameoverCar.jessicaStartY) * t - Math.sin(t * Math.PI) * 52;

      if (t >= 1) {
        jessica.inCar = true;
        gameoverCar.phase = "leaving";
        gameoverCar.vx = 90;
        spawnParticles(gameoverCar.x - 56, GROUND_Y - 6, "#e2e8f0", 12, 90);
        spawnHeartSparks(gameoverCar.x - 10, GROUND_Y - 58, 5);
      }
    } else if (gameoverCar.phase === "leaving") {
      gameoverCar.vx = Math.min(720, gameoverCar.vx + 680 * dt);
      gameoverCar.x += gameoverCar.vx * dt;
      gameoverCar.wheelRot += (gameoverCar.vx * dt) / 14;

      if (Math.random() < 0.45) {
        spawnParticles(gameoverCar.x - 66, GROUND_Y - 10, "#cbd5e1", 1, 45);
      }

      if (gameoverCar.x > W + 160) {
        gameoverCar.phase = "gone";
        gameoverCar.active = false;
      }
    }
  }

  function update(dt) {
    app.state.time += dt;

    if (app.state.gameOverLock > 0) {
      app.state.gameOverLock = Math.max(0, app.state.gameOverLock - dt);
    }
    if (app.state.shakeTimer > 0) {
      app.state.shakeTimer = Math.max(0, app.state.shakeTimer - dt);
    }
    if (stageBanner.timer > 0) {
      stageBanner.timer = Math.max(0, stageBanner.timer - dt);
    }

    // Nubes
    for (const c of clouds) {
      c.x -= (app.state.mode === "playing" ? c.v + app.state.speed * 0.04 : c.v) * dt;
      if (c.x < -100) c.x = W + 80;
    }

    // Aves decorativas volando en el cielo
    for (const b of skyBirds) {
      b.phase += b.flapSpeed * dt;
      b.x -= (app.state.mode === "playing" ? b.v + app.state.speed * 0.08 : b.v) * dt;
      b.y = b.baseY + Math.sin(b.phase * 0.35) * b.amp;
      if (b.x < -45) {
        b.x = W + 30 + Math.random() * 140;
        b.baseY = 44 + Math.random() * 104;
        b.y = b.baseY;
      }
    }

    // Superman cruzando el cielo
    if (superman.active) {
      superman.x += superman.vx * dt;
      superman.capePhase += dt * 18;
      if (Math.random() < 0.3) {
        spawnParticles(superman.x - 36, superman.y, "#fde047", 1, 40);
      }
      if (superman.x > W + 140) {
        superman.active = false;
      }
    }

    // Parpadeo de José y Jessika V
    player.blinkTimer -= dt;
    if (player.blinkTimer < -0.12) {
      player.blinkTimer = 2.2 + Math.random() * 2.5;
    }
    jessica.blinkTimer -= dt;
    if (jessica.blinkTimer < -0.12) {
      jessica.blinkTimer = 2.0 + Math.random() * 2.6;
    }

    // Suavizado squash & stretch
    player.scaleX += (1 - player.scaleX) * Math.min(1, dt * 14);
    player.scaleY += (1 - player.scaleY) * Math.min(1, dt * 14);
    jessica.scaleX += (1 - jessica.scaleX) * Math.min(1, dt * 14);
    jessica.scaleY += (1 - jessica.scaleY) * Math.min(1, dt * 14);

    if (thoughtBubble.timer > 0) thoughtBubble.timer = Math.max(0, thoughtBubble.timer - dt);
    if (jessicaDialog.timer > 0) jessicaDialog.timer = Math.max(0, jessicaDialog.timer - dt);
    if (joseDialog.timer > 0) joseDialog.timer = Math.max(0, joseDialog.timer - dt);

    // Corazoncitos flotantes
    for (let i = heartSparks.length - 1; i >= 0; i--) {
      const h = heartSparks[i];
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.vy *= 0.985;
      h.life -= dt;
      if (h.life <= 0) heartSparks.splice(i, 1);
    }

    // Partículas y textos flotantes
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += 650 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y -= 48 * dt;
      pop.life -= dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }

    if (app.state.mode === "idle") {
      player.runPhase += dt * 4;
      jessica.runPhase += dt * 4.4;
      app.state.loveTrailTimer -= dt;
      if (app.state.loveTrailTimer <= 0) {
        app.state.loveTrailTimer = 1.1;
        spawnHeartSparks(jessica.x + 12, jessica.y - 46, 1);
      }
      return;
    }

    if (app.state.mode !== "playing") {
      // Aterrizaje suave de Jessika antes de subir al carro
      if (!jessica.onGround && gameoverCar.phase === "arriving") {
        jessica.vy += GRAVITY * dt;
        jessica.y += jessica.vy * dt;
        if (jessica.y >= GROUND_Y) {
          jessica.y = GROUND_Y;
          jessica.vy = 0;
          jessica.onGround = true;
          jessica.scaleX = 1.16;
          jessica.scaleY = 0.85;
        }
      }
      jessica.vx = 0;

      updateGameoverCutscene(dt);

      if (app.state.overlayDelay > 0) {
        app.state.overlayDelay -= dt;
        if (app.state.overlayDelay <= 0) {
          overlay.classList.remove("hidden");
        }
      }
      return;
    }

    // Progresion de partida, niveles y cambio automatico de escenario
    app.state.runTime += dt;
    app.state.levelTimer -= dt;
    if (app.state.levelTimer <= 0) {
      advanceScenarioLevel();
    }

    if (app.state.boostCooldown > 0) {
      app.state.boostCooldown = Math.max(0, app.state.boostCooldown - dt);
      if (app.state.boostCooldown === 0) syncBoostBtn();
    }
    if (app.state.boostTimer > 0) {
      app.state.boostTimer = Math.max(0, app.state.boostTimer - dt);
      if (Math.random() < 0.5) {
        spawnParticles(player.x + 4, player.y - 18, "#f97316", 1, 70);
      }
    }

    // Superman adicional periodico en niveles altos
    if (app.state.level >= 2 && !superman.active) {
      app.state.supermanCooldown -= dt;
      if (app.state.supermanCooldown <= 0) {
        app.state.supermanCooldown = 19 + Math.random() * 8;
        launchSuperman();
      }
    }

    const boostMult = app.state.boostTimer > 0 ? 1.12 : 1;
    app.state.speed = Math.min(MAX_SPEED, app.state.speed + 7.5 * dt);
    const activeSpeed = app.state.speed * boostMult;
    app.state.score += (activeSpeed * 0.045) * dt;
    syncHudCounters(Math.floor(app.state.score) + app.state.bonusScore);

    app.state.groundOffset = (app.state.groundOffset + activeSpeed * dt) % 48;
    app.state.hillOffsetFar = (app.state.hillOffsetFar + activeSpeed * 0.2 * dt) % 320;
    app.state.hillOffsetNear = (app.state.hillOffsetNear + activeSpeed * 0.32 * dt) % 260;

    // Control horizontal sutil con rueda tactil o flechas izquierda/derecha
    const targetPlayerX = Math.max(
      PLAYER_MIN_X,
      Math.min(PLAYER_MAX_X, PLAYER_BASE_X + app.state.wheelX * 42)
    );
    player.x += (targetPlayerX - player.x) * Math.min(1, dt * 8);

    // Fisica vertical de José
    if (player.onGround) {
      player.coyoteTimer = 0.08;
      player.runPhase += dt * (activeSpeed / 28);
    } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
    }

    if (app.state.jumpBuffer > 0) {
      app.state.jumpBuffer -= dt;
      if (player.onGround) triggerJump();
    }

    const wasInAir = !player.onGround;
    player.vy += GRAVITY * dt;
    player.y += player.vy * dt;

    if (player.y >= GROUND_Y) {
      player.y = GROUND_Y;
      player.vy = 0;
      player.onGround = true;
      if (wasInAir) {
        player.scaleX = 1.2;
        player.scaleY = 0.82;
        spawnParticles(player.x + player.w * 0.5, GROUND_Y, "#fbcfe8", 5, 65);
      }
    }

    // Generacion de obstaculos (incluye dinosaurio 1 sola vez por partida)
    app.state.spawnTimer -= dt;
    if (app.state.spawnTimer <= 0) {
      const created = spawnObstacle();
      if (created && created.type === "dino") {
        playTone("roar");
        app.state.shakeTimer = 0.48;
        showStageBanner("🦕 ¡CUIDADO! ¡UN DINOSAURIO!", "¡Solo aparece una vez por partida!", "#4ade80", 2.8);
      }
      const minGap = Math.max(0.78, 1.38 - (app.state.speed - BASE_SPEED) / 700);
      const extraBreath = created && created.type === "dino" ? 0.38 : 0;
      app.state.spawnTimer = minGap + extraBreath + Math.random() * 0.62;
    }

    // Dinamica romantica de persecucion
    if (jessica.dashTimer > 0) {
      jessica.dashTimer = Math.max(0, jessica.dashTimer - dt);
    } else {
      const wheelBonus = app.state.wheelX > 0.35 ? 6 : 0;
      app.state.chaseDistance = Math.max(CHASE_TRIGGER - 16, app.state.chaseDistance - (10 + wheelBonus) * dt);
    }

    const targetJessicaX = player.x + app.state.chaseDistance;
    const desiredVx = (targetJessicaX - jessica.x) * (jessica.dashTimer > 0 ? 4.4 : 2.8);
    jessica.vx = Math.max(-220, Math.min(275, desiredVx));
    jessica.x += jessica.vx * dt;

    // Estela de corazones y bonificaciones por detalle
    app.state.loveTrailTimer -= dt;
    if (app.state.loveTrailTimer <= 0) {
      app.state.loveTrailTimer = jessica.dashTimer > 0 ? 0.14 : 0.72;
      spawnHeartSparks(jessica.x + 8, jessica.y - 34, 1);
    }

    if (app.state.activeGift) {
      app.state.giftParticleTimer -= dt;
      if (app.state.giftParticleTimer <= 0) {
        app.state.giftParticleTimer = app.state.activeGift === "roses" ? 0.24 : 0.45;
        emitActiveGiftTrail();
      }
    }

    // Dialogos periodicos de Jessika V
    app.state.dialogCooldown -= dt;
    if (app.state.dialogCooldown <= 0 && jessicaDialog.timer <= 0 && thoughtBubble.timer <= 0) {
      const picked = nextFrom(app.DIALOGS && app.DIALOGS.jessika, jessicaLineIndex);
      jessicaLineIndex = picked.next;
      if (picked.text) showJessicaLine(picked.text, 2.7, "#db2777");
      app.state.dialogCooldown = 5.4 + Math.random() * 2.8;
    }

    // Pensamiento "Jessika la Inalcanzable" cuando José casi la alcanza
    if (jessica.x - player.x <= CHASE_TRIGGER && jessica.dashTimer <= 0) {
      thoughtBubble.timer = thoughtBubble.maxTime;
      joseDialog.timer = 0;
      jessica.dashTimer = 0.9;
      app.state.chaseDistance = CHASE_MAX;
      playTone("whoosh");
      spawnHeartSparks(jessica.x + 10, jessica.y - 32, 6);
      spawnParticles(jessica.x + 14, jessica.y - 20, "#fde047", 8, 120);

      const dashLine = nextFrom(app.DIALOGS && app.DIALOGS.jessikaDash, dashLineIndex);
      dashLineIndex = dashLine.next;
      if (dashLine.text) showJessicaLine(dashLine.text, 2.2, "#ec4899");
      app.state.dialogCooldown = 5.0;
    }

    // IA de salto automatico para Jessika V (esquiva cajas, cactus, puas, aves, zombis, piedras, fuego y dinosaurio)
    if (jessica.onGround) {
      jessica.runPhase += dt * (activeSpeed / (jessica.dashTimer > 0 ? 22 : 28));
      for (const o of obstacles) {
        const vObs = activeSpeed + (o.extraSpeed || 0);
        const relSpeed = Math.max(180, vObs + jessica.vx);
        const gap = o.x - (jessica.x + jessica.w);
        const timeToImpact = gap / relSpeed;
        const lookahead = o.type === "dino" || o.type === "boulder" ? 0.27 : 0.24;
        if (o.x + o.w > jessica.x - 6 && timeToImpact <= lookahead) {
          jessica.vy = JUMP_VELOCITY;
          jessica.onGround = false;
          jessica.scaleX = 0.84;
          jessica.scaleY = 1.2;
          spawnParticles(jessica.x + jessica.w * 0.45, GROUND_Y, "#fbcfe8", 6, 85);
          break;
        }
      }
    }

    const jessicaWasInAir = !jessica.onGround;
    jessica.vy += GRAVITY * dt;
    jessica.y += jessica.vy * dt;
    if (jessica.y >= GROUND_Y) {
      jessica.y = GROUND_Y;
      jessica.vy = 0;
      jessica.onGround = true;
      if (jessicaWasInAir) {
        jessica.scaleX = 1.16;
        jessica.scaleY = 0.86;
        spawnParticles(jessica.x + jessica.w * 0.5, GROUND_Y, "#f1f5f9", 4, 60);
      }
    }

    // Hitbox amigable de José
    const px = player.x + 7;
    const py = player.y - player.h + 6;
    const pw = player.w - 14;
    const ph = player.h - 8;

    // Obstaculos y colisiones
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const o = obstacles[i];
      const obsSpeed = activeSpeed + (o.extraSpeed || 0);
      o.x -= obsSpeed * dt;

      let oy;
      if (o.type === "bird") {
        o.flapPhase += dt * 13;
        const bob = Math.sin(o.flapPhase * 0.45) * 4;
        oy = GROUND_Y - o.altitude - o.h + bob + 4;
      } else {
        if (o.type === "zombie") {
          o.walkPhase += dt * 8.5;
        } else if (o.type === "boulder") {
          o.rot -= (obsSpeed * dt) / (o.w / 2);
          if (Math.random() < 0.28) {
            spawnParticles(o.x + o.w * 0.5, GROUND_Y, "#94a3b8", 1, 45);
          }
        } else if (o.type === "fire") {
          o.flamePhase += dt * 10;
          if (Math.random() < 0.25) {
            spawnParticles(o.x + o.w * 0.5, GROUND_Y - 26, "#fde047", 1, 90);
          }
        } else if (o.type === "dino") {
          o.walkPhase += dt * 11;
          o.jawPhase += dt * 9;
          if (Math.random() < 0.35) {
            spawnParticles(o.x + o.w * 0.6, GROUND_Y, "#cbd5e1", 1, 55);
          }
        }
        oy = GROUND_Y - o.h + 6;
      }

      const insetX = o.type === "dino" ? 9 : 6;
      const ox = o.x + insetX;
      const ow = o.w - insetX * 2;
      const oh = o.h - 8;

      if (px < ox + ow && px + pw > ox && py < oy + oh && py + ph > oy) {
        endGame();
        return;
      }

      if (!o.clearedByPlayer && o.x + o.w < player.x) {
        o.clearedByPlayer = true;
        if (jessica.dashTimer <= 0) {
          app.state.chaseDistance = Math.max(CHASE_TRIGGER - 16, app.state.chaseDistance - 12);
        }
      }

      if (o.x + o.w < -64) obstacles.splice(i, 1);
    }

    // Monedas de amor
    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i];
      c.x -= activeSpeed * dt;
      c.phase += dt * 6;

      if (!c.collected) {
        const cx = player.x + player.w / 2;
        const cy = player.y - player.h / 2;
        const dist = Math.hypot(cx - c.x, cy - c.y);
        if (dist < c.r + 22) {
          c.collected = true;
          app.state.bonusScore += COIN_REWARD;
          app.state.coinStreak += 1;
          app.state.wallet = app.storage.addWallet(COIN_REWARD);
          syncHudCounters(Math.floor(app.state.score) + app.state.bonusScore);
          syncWalletHud();
          window.dispatchEvent(new CustomEvent("jose:walletchange", { detail: { wallet: app.state.wallet } }));

          if (jessica.dashTimer <= 0) {
            app.state.chaseDistance = Math.max(CHASE_TRIGGER - 16, app.state.chaseDistance - 38);
          }

          playTone("coin");
          spawnParticles(c.x, c.y, "#fbbf24", 8, 145);
          if (app.state.activeGift === "chocolates" || app.state.activeGift === "kids") {
            spawnParticles(c.x, c.y, "#f472b6", 7, 165);
          }
          spawnHeartSparks(c.x, c.y, 2);
          popups.push({ x: c.x, y: c.y - 10, text: `+${COIN_REWARD} ♥`, life: 0.78 });

          if (app.state.coinStreak % STREAK_DIALOG_STEP === 0 && thoughtBubble.timer <= 0) {
            const line = nextFrom(app.DIALOGS && app.DIALOGS.joseStreak, joseLineIndex);
            joseLineIndex = line.next;
            if (line.text) showJoseLine(line.text, 2.6, "#2563eb");
          }
        }
      }

      if (c.collected || c.x < -30) coins.splice(i, 1);
    }
  }

  function render() {
    ctx.save();
    if (app.state.shakeTimer > 0) {
      const mag = app.state.shakeTimer * 10;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    drawBackground();
    drawSuperman();
    drawGround();
    for (const c of coins) drawCoin(c);
    for (const o of obstacles) drawObstacle(o);
    drawJessica();
    drawGameoverCar();
    drawPlayer();
    drawEffects();
    drawDialogs();
    drawThoughtBubble();
    drawStageBanner();

    ctx.restore();
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    app.input.pollGamepad();
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  app.engine = {
    initCanvas: resizeCanvas,
    bindEvents,
    syncWalletHud,
    syncBoostBtn,
    start: startGame,
    end: endGame,
    triggerJump,
    boost: triggerBoost,
    press: handlePress,
    release: handleRelease,
    update,
    render,
    loop
  };
})();
