/* OMAM y Jessika V - Motor: estados, fisica, colisiones, render y bucle */
(() => {
  const app = (window.OMAM = window.OMAM || {});

const {
  W, H, GROUND_Y, GRAVITY, JUMP_VELOCITY, BASE_SPEED, MAX_SPEED,
  CHASE_MAX, CHASE_TRIGGER
} = app.CONFIG;
const { ctx, canvas, overlay, overlayTitle, overlayDesc, startBtn, scoreEl, bestEl } = app.dom;
const { player, jessica, thoughtBubble, obstacles, coins, particles, heartSparks, popups, clouds, skyBirds } = app.world;
const { spawnParticles, spawnHeartSparks, spawnObstacle } = app.entities;
const { drawBackground, drawGround } = app.scenery;
const { drawObstacle, drawCoin, drawEffects } = app.props;
const { drawPlayer, drawJessica, drawThoughtBubble } = app.characters;
const playTone = app.audio.play;

      function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function startGame() {
        const wasIdle = app.state.mode === "idle";
        app.state.mode = "playing";
        app.state.speed = BASE_SPEED;
        app.state.score = 0;
        app.state.bonusScore = 0;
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
          window.dispatchEvent(new CustomEvent("omam:newrecord", { detail: { score: app.state.bestScore } }));
        }

        overlayTitle.textContent = isNewRecord ? "¡Nuevo récord de amor! ♥" : "¡Casi la alcanzas, OMAM!";
        overlayDesc.textContent = `Lograste ${total} puntos persiguiendo a Jessika V. Pulsa Espacio, toca la pantalla o tu mando para volver a intentarlo.`;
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
          spawnParticles(player.x + player.w * 0.45, GROUND_Y, "#fbcfe8", 7, 90);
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

      // Actualización lógica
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

        // Parpadeo de OMAM y Jessika V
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

        // Corazoncitos flotantes sutiles
        for (let i = heartSparks.length - 1; i >= 0; i--) {
          const h = heartSparks[i];
          h.x += h.vx * dt;
          h.y += h.vy * dt;
          h.vy *= 0.985;
          h.life -= dt;
          if (h.life <= 0) heartSparks.splice(i, 1);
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

        // Partículas y textos flotantes se actualizan incluso en gameover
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

        // Velocidad progresiva y puntuación
        app.state.speed = Math.min(MAX_SPEED, app.state.speed + 7.5 * dt);
        app.state.score += (app.state.speed * 0.045) * dt;
        scoreEl.textContent = Math.floor(app.state.score) + app.state.bonusScore;

        app.state.groundOffset = (app.state.groundOffset + app.state.speed * dt) % 48;
        app.state.hillOffsetFar = (app.state.hillOffsetFar + app.state.speed * 0.2 * dt) % 320;
        app.state.hillOffsetNear = (app.state.hillOffsetNear + app.state.speed * 0.32 * dt) % 260;

        // Física de OMAM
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

        // Generación de obstáculos
        app.state.spawnTimer -= dt;
        if (app.state.spawnTimer <= 0) {
          spawnObstacle();
          const minGap = Math.max(0.75, 1.38 - (app.state.speed - BASE_SPEED) / 700);
          app.state.spawnTimer = minGap + Math.random() * 0.65;
        }

        // Dinámica romántica de persecución
        if (jessica.dashTimer > 0) {
          jessica.dashTimer = Math.max(0, jessica.dashTimer - dt);
        } else {
          app.state.chaseDistance = Math.max(CHASE_TRIGGER - 16, app.state.chaseDistance - 10 * dt);
        }

        const targetJessicaX = player.x + app.state.chaseDistance;
        const desiredVx = (targetJessicaX - jessica.x) * (jessica.dashTimer > 0 ? 4.4 : 2.8);
        jessica.vx = Math.max(-220, Math.min(275, desiredVx));
        jessica.x += jessica.vx * dt;

        // Estela sutil de corazoncitos que deja Jessika al correr
        app.state.loveTrailTimer -= dt;
        if (app.state.loveTrailTimer <= 0) {
          app.state.loveTrailTimer = jessica.dashTimer > 0 ? 0.14 : 0.72;
          spawnHeartSparks(jessica.x + 6, jessica.y - 34, 1);
        }

        // Justo cuando OMAM casi la alcanza: pensamiento "Jessika la Inalcanzable" y acelerón de ella
        if (jessica.x - player.x <= CHASE_TRIGGER && jessica.dashTimer <= 0) {
          thoughtBubble.timer = thoughtBubble.maxTime;
          jessica.dashTimer = 0.9;
          app.state.chaseDistance = CHASE_MAX;
          playTone("whoosh");
          spawnHeartSparks(jessica.x + 8, jessica.y - 32, 6);
          spawnParticles(jessica.x + 12, jessica.y - 20, "#fde047", 8, 120);
        }

        // IA de salto automático para Jessika V
        if (jessica.onGround) {
          jessica.runPhase += dt * (app.state.speed / (jessica.dashTimer > 0 ? 22 : 28));
          for (const o of obstacles) {
            const vObs = app.state.speed + (o.extraSpeed || 0);
            const relSpeed = Math.max(180, vObs + jessica.vx);
            const gap = o.x - (jessica.x + jessica.w);
            const timeToImpact = gap / relSpeed;
            if (o.x + o.w > jessica.x - 4 && timeToImpact <= 0.22) {
              jessica.vy = JUMP_VELOCITY;
              jessica.onGround = false;
              jessica.scaleX = 0.82;
              jessica.scaleY = 1.22;
              spawnParticles(jessica.x + jessica.w * 0.4, GROUND_Y, "#fbcfe8", 6, 85);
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
            jessica.scaleX = 1.18;
            jessica.scaleY = 0.84;
            spawnParticles(jessica.x + jessica.w * 0.5, GROUND_Y, "#f1f5f9", 4, 60);
          }
        }

        // Hitbox amigable de OMAM
        const px = player.x + 7;
        const py = player.y - player.h + 6;
        const pw = player.w - 14;
        const ph = player.h - 8;

        // Obstáculos y colisiones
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

        // Monedas de amor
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
              app.state.bonusScore += 50;
              scoreEl.textContent = Math.floor(app.state.score) + app.state.bonusScore;
              if (jessica.dashTimer <= 0) {
                app.state.chaseDistance = Math.max(CHASE_TRIGGER - 16, app.state.chaseDistance - 38);
              }
              playTone("coin");
              spawnParticles(c.x, c.y, "#fbbf24", 8, 145);
              spawnHeartSparks(c.x, c.y, 2);
              popups.push({ x: c.x, y: c.y - 10, text: "+50 ♥", life: 0.78 });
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
