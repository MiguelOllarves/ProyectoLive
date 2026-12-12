/* José y Jessika V - Motor: estados, fisica, dialogos, colisiones, render y bucle */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  const {
    W, H, GROUND_Y, GRAVITY, JUMP_VELOCITY, BASE_SPEED, MAX_SPEED,
    CHASE_MAX, CHASE_TRIGGER, COIN_REWARD, STREAK_DIALOG_STEP
  } = app.CONFIG;
  const { ctx, canvas, overlay, overlayTitle, overlayDesc, startBtn, scoreEl, bestEl, walletEl } = app.dom;
  const {
    player, jessica, thoughtBubble, jessicaDialog, joseDialog,
    obstacles, coins, particles, heartSparks, popups, clouds, skyBirds
  } = app.world;
  const { spawnParticles, spawnHeartSparks, spawnObstacle } = app.entities;
  const { drawBackground, drawGround } = app.scenery;
  const { drawObstacle, drawCoin, drawEffects } = app.props;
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

  function syncWalletHud() {
    if (walletEl) walletEl.textContent = app.state.wallet;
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
    app.state.coinStreak = 0;
    app.state.dialogCooldown = 3.2;
    app.state.giftParticleTimer = 0.4;
    app.state.spawnTimer = 0.95;
    obstacles.length = 0;
    coins.length = 0;
    particles.length = 0;
    heartSparks.length = 0;
    popups.length = 0;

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
    thoughtBubble.timer = 0;
    jessicaDialog.timer = 0;
    joseDialog.timer = 0;

    scoreEl.textContent = "0";
    overlay.classList.add("hidden");
    triggerJump();
  }

  function endGame() {
    app.state.mode = "gameover";
    app.state.gameOverLock = 0.35;
    playTone("hit");
    spawnParticles(player.x + player.w / 2, player.y - player.h / 2, "#f43f5e", 16, 220);

    const total = Math.floor(app.state.score) + app.state.bonusScore;
    let isNewRecord = false;
    if (total > app.state.bestScore) {
      app.state.bestScore = total;
      isNewRecord = true;
      app.storage.setBest(app.state.bestScore);
      bestEl.textContent = app.state.bestScore;
      window.dispatchEvent(new CustomEvent("jose:newrecord", { detail: { score: app.state.bestScore } }));
    }

    showJessicaLine("¡Casi, Capitán! Te faltó carro ♥", 2.8, "#db2777");
    overlayTitle.textContent = isNewRecord ? "¡Nuevo récord de amor! ♥" : "¡Casi la alcanzas, José!";
    overlayDesc.textContent = `Lograste ${total} puntos y acumulas ${app.state.wallet} ♥ para detalles. Pulsa Espacio, toca la pantalla o tu mando para volver a correr.`;
    startBtn.textContent = "Seguir persiguiéndola";
    overlay.classList.remove("hidden");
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

  function update(dt) {
    app.state.time += dt;

    if (app.state.gameOverLock > 0) {
      app.state.gameOverLock -= dt;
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

    if (thoughtBubble.timer > 0) {
      thoughtBubble.timer = Math.max(0, thoughtBubble.timer - dt);
    }
    if (jessicaDialog.timer > 0) {
      jessicaDialog.timer = Math.max(0, jessicaDialog.timer - dt);
    }
    if (joseDialog.timer > 0) {
      joseDialog.timer = Math.max(0, joseDialog.timer - dt);
    }

    // Corazoncitos flotantes sutiles
    for (let i = heartSparks.length - 1; i >= 0; i--) {
      const h = heartSparks[i];
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.vy *= 0.985;
      h.life -= dt;
      if (h.life <= 0) heartSparks.splice(i, 1);
    }

    // Particulas y textos flotantes se actualizan en todos los estados (incluye regalos en espera)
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
      if (!jessica.onGround) {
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
      return;
    }

    // Velocidad progresiva y puntuacion
    app.state.speed = Math.min(MAX_SPEED, app.state.speed + 7.5 * dt);
    app.state.score += (app.state.speed * 0.045) * dt;
    scoreEl.textContent = Math.floor(app.state.score) + app.state.bonusScore;

    app.state.groundOffset = (app.state.groundOffset + app.state.speed * dt) % 48;
    app.state.hillOffsetFar = (app.state.hillOffsetFar + app.state.speed * 0.2 * dt) % 320;
    app.state.hillOffsetNear = (app.state.hillOffsetNear + app.state.speed * 0.32 * dt) % 260;

    // Fisica de José
    if (player.onGround) {
      player.coyoteTimer = 0.08;
      player.runPhase += dt * (app.state.speed / 28);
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

    // Generacion de obstaculos
    app.state.spawnTimer -= dt;
    if (app.state.spawnTimer <= 0) {
      spawnObstacle();
      const minGap = Math.max(0.75, 1.38 - (app.state.speed - BASE_SPEED) / 700);
      app.state.spawnTimer = minGap + Math.random() * 0.65;
    }

    // Dinamica romantica de persecucion
    if (jessica.dashTimer > 0) {
      jessica.dashTimer = Math.max(0, jessica.dashTimer - dt);
    } else {
      app.state.chaseDistance = Math.max(CHASE_TRIGGER - 16, app.state.chaseDistance - 10 * dt);
    }

    const targetJessicaX = player.x + app.state.chaseDistance;
    const desiredVx = (targetJessicaX - jessica.x) * (jessica.dashTimer > 0 ? 4.4 : 2.8);
    jessica.vx = Math.max(-220, Math.min(275, desiredVx));
    jessica.x += jessica.vx * dt;

    // Estela de corazoncitos y bonificaciones visuales por detalle activo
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

    // Dialogos breves periodicos de Jessika V en carrera
    app.state.dialogCooldown -= dt;
    if (app.state.dialogCooldown <= 0 && jessicaDialog.timer <= 0 && thoughtBubble.timer <= 0) {
      const picked = nextFrom(app.DIALOGS && app.DIALOGS.jessika, jessicaLineIndex);
      jessicaLineIndex = picked.next;
      if (picked.text) showJessicaLine(picked.text, 2.7, "#db2777");
      app.state.dialogCooldown = 5.4 + Math.random() * 2.8;
    }

    // Justo cuando José casi la alcanza: pensamiento "Jessika la Inalcanzable" y aceleron de ella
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

    // IA de salto automatico para Jessika V (ajustada a su silueta curvilinea w=38)
    if (jessica.onGround) {
      jessica.runPhase += dt * (app.state.speed / (jessica.dashTimer > 0 ? 22 : 28));
      for (const o of obstacles) {
        const vObs = app.state.speed + (o.extraSpeed || 0);
        const relSpeed = Math.max(180, vObs + jessica.vx);
        const gap = o.x - (jessica.x + jessica.w);
        const timeToImpact = gap / relSpeed;
        if (o.x + o.w > jessica.x - 6 && timeToImpact <= 0.24) {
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
      o.x -= (app.state.speed + (o.extraSpeed || 0)) * dt;

      let oy;
      if (o.type === "bird") {
        o.flapPhase += dt * 13;
        const bob = Math.sin(o.flapPhase * 0.45) * 4;
        oy = GROUND_Y - o.altitude - o.h + bob + 4;
      } else {
        oy = GROUND_Y - o.h + 4;
      }

      const ox = o.x + 5;
      const ow = o.w - 10;
      const oh = o.h - 6;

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

      if (o.x + o.w < -40) obstacles.splice(i, 1);
    }

    // Monedas de amor (+50 puntos y +50 corazones a la bandeja de detalles)
    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i];
      c.x -= app.state.speed * dt;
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
          scoreEl.textContent = Math.floor(app.state.score) + app.state.bonusScore;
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

          // Piropo / respuesta de José al lograr una racha de monedas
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
    drawBackground();
    drawGround();
    for (const c of coins) drawCoin(c);
    for (const o of obstacles) drawObstacle(o);
    drawJessica();
    drawPlayer();
    drawEffects();
    drawDialogs();
    drawThoughtBubble();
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
    start: startGame,
    end: endGame,
    triggerJump,
    press: handlePress,
    release: handleRelease,
    update,
    render,
    loop
  };
})();
