/* José y Jessika V - Objetos: obstaculos, dinosaurio, Superman, carro y efectos */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  const { W, H, GROUND_Y } = app.CONFIG;
  const { ctx } = app.dom;
  const { heartSparks, particles, popups, superman, gameoverCar, stageBanner, jessica } = app.world;
  const drawRoundedRect = (x, y, w, h, r) => app.utils.drawRoundedRect(ctx, x, y, w, h, r);
  const drawHeartShape = (x, y, size, color) => app.utils.drawHeartShape(ctx, x, y, size, color);

  function drawPowerupItem(item) {
    const bob = Math.sin(item.phase) * 5;
    const pulse = 1 + Math.sin(item.phase * 1.4) * 0.08;

    ctx.save();
    ctx.translate(item.x, item.y + bob);
    ctx.scale(pulse, pulse);

    // Halo luminoso exterior
    ctx.fillStyle = item.glow;
    ctx.beginPath();
    ctx.arc(0, 0, item.r + 7, 0, Math.PI * 2);
    ctx.fill();

    // Orbe oscuro con borde de color
    ctx.fillStyle = "rgba(15, 6, 30, 0.9)";
    ctx.beginPath();
    ctx.arc(0, 0, item.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = item.color;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, item.r, 0, Math.PI * 2);
    ctx.stroke();

    // Icono centrado
    ctx.font = "16px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(item.icon, 0, 1);

    ctx.restore();
  }

  function drawArcadeHud() {
    if (app.state.mode !== "playing") return;

    // 0. Resplandor dorado-fuego en bordes de pantalla durante Modo Fiebre (Moto Turbo)
    if (app.state.feverTimer > 0) {
      const pulse = 0.32 + Math.sin(app.state.time * 14) * 0.14;
      ctx.save();
      ctx.strokeStyle = `rgba(249, 115, 22, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, W - 10, H - 10);
      ctx.strokeStyle = `rgba(253, 224, 71, ${(pulse * 0.85).toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, W - 4, H - 4);
      ctx.restore();
    }

    // 1. Píldora de Combo x2–x5 (izquierda)
    if (app.state.comboMultiplier >= 2 && app.state.comboTimer > 0) {
      const mult = app.state.comboMultiplier;
      const ratio = Math.max(0, Math.min(1, app.state.comboTimer / app.CONFIG.COMBO_WINDOW));
      const color = mult >= 5 ? "#f97316" : mult >= 4 ? "#ec4899" : mult >= 3 ? "#f43f5e" : "#fbbf24";
      const label = mult >= 5 ? "COMBO x5 🔥" : `COMBO x${mult} ♥`;

      ctx.save();
      ctx.font = '900 12.5px "Outfit", system-ui, sans-serif';
      const tw = ctx.measureText(label).width;
      const bw = Math.max(106, tw + 24);
      const bx = 14;
      const by = 48;

      ctx.fillStyle = "rgba(15, 6, 30, 0.82)";
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 32, 11);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, bx + bw / 2, by + 13);

      // Barra de tiempo del combo
      ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
      drawRoundedRect(bx + 8, by + 23, bw - 16, 4, 2);
      ctx.fillStyle = color;
      drawRoundedRect(bx + 8, by + 23, (bw - 16) * ratio, 4, 2);
      ctx.restore();
    }

    // 2. Power-ups activos (derecha)
    const activePows = [];
    if (app.state.powerups.shield > 0) activePows.push({ icon: "🛡️", sec: Math.ceil(app.state.powerups.shield), color: "#38bdf8" });
    if (app.state.powerups.magnet > 0) activePows.push({ icon: "🧲", sec: Math.ceil(app.state.powerups.magnet), color: "#f43f5e" });
    if (app.state.powerups.doubleJump > 0) activePows.push({ icon: "🪽", sec: Math.ceil(app.state.powerups.doubleJump), color: "#fde047" });

    if (activePows.length) {
      ctx.save();
      ctx.font = '800 11.5px "Outfit", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      let rightEdge = W - 14;
      for (let i = activePows.length - 1; i >= 0; i--) {
        const p = activePows[i];
        const txt = `${p.icon} ${p.sec}s`;
        const bw = 60;
        const bx = rightEdge - bw;
        const by = 48;
        ctx.fillStyle = "rgba(15, 6, 30, 0.82)";
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, 26, 13);
        ctx.fill();
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.fillStyle = "#fff5f9";
        ctx.fillText(txt, bx + bw / 2, by + 13.5);
        rightEdge -= bw + 6;
      }
      ctx.restore();
    }

    // 3. Misión rápida activa (centro superior, cede paso si hay stageBanner)
    const activeM = app.missions && app.missions.getActive();
    if (activeM && (!stageBanner || stageBanner.timer <= 0)) {
      const { mission, progress, target, justCompleted } = activeM;
      const ratio = Math.max(0, Math.min(1, progress / target));
      const label = justCompleted
        ? `🏆 ¡Listo! +${mission.reward} ♥`
        : `🎯 ${mission.label} (${progress}/${target}) · +${mission.reward} ♥`;

      ctx.save();
      ctx.font = '700 11px "Outfit", system-ui, sans-serif';
      const tw = ctx.measureText(label).width;
      const bw = Math.max(190, tw + 24);
      const bx = W / 2 - bw / 2;
      const by = 10;

      ctx.fillStyle = "rgba(15, 6, 30, 0.78)";
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 26, 13);
      ctx.fill();
      ctx.strokeStyle = justCompleted ? "#4ade80" : "rgba(244, 114, 182, 0.55)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Progreso sutil debajo del texto
      ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
      drawRoundedRect(bx + 12, by + 20, bw - 24, 3, 1.5);
      ctx.fillStyle = justCompleted ? "#4ade80" : "#fbbf24";
      drawRoundedRect(bx + 12, by + 20, (bw - 24) * ratio, 3, 1.5);

      ctx.fillStyle = justCompleted ? "#86efac" : "#fff5f9";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, W / 2, by + 11.5);
      ctx.restore();
    }

    // 4. Barra de Fiebre / Moto Turbo en la franja inferior izquierda del suelo (nunca tapa nada)
    const feverPct = Math.max(0, Math.min(100, app.state.fever || 0));
    const feverActive = app.state.feverTimer > 0;
    if (feverPct > 0 || feverActive) {
      const bx = 14;
      const by = 323;
      const bw = 156;
      const bh = 25;
      const fillRatio = feverPct / 100;

      ctx.save();
      ctx.fillStyle = "rgba(15, 6, 30, 0.84)";
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 12.5);
      ctx.fill();
      ctx.strokeStyle = feverActive ? "#fde047" : "rgba(249, 115, 22, 0.72)";
      ctx.lineWidth = feverActive ? 2.2 : 1.5;
      ctx.stroke();

      // Fondo y relleno de la barra de fiebre
      const barX = bx + 9;
      const barY = by + 16;
      const barW = bw - 18;
      ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
      drawRoundedRect(barX, barY, barW, 4.5, 2.2);

      const grad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
      grad.addColorStop(0, "#f97316");
      grad.addColorStop(0.55, "#ec4899");
      grad.addColorStop(1, "#fde047");
      ctx.fillStyle = grad;
      drawRoundedRect(barX, barY, Math.max(4, barW * fillRatio), 4.5, 2.2);

      ctx.font = '800 10.5px "Outfit", system-ui, sans-serif';
      ctx.fillStyle = feverActive ? "#fde047" : "#fed7aa";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        feverActive ? "🔥 ¡MOTO TURBO ACTIVA! 🏍️" : `🔥 FIEBRE ${Math.round(feverPct)}%`,
        bx + bw / 2,
        by + 9.5
      );
      ctx.restore();
    }
  }

  function drawObstacle(o) {
    const y = GROUND_Y - o.h;

    if (o.type === "crate") {
      ctx.fillStyle = "#b45309";
      drawRoundedRect(o.x, y, o.w, o.h, 6);
      ctx.fillStyle = "#d97706";
      drawRoundedRect(o.x + 4, y + 4, o.w - 8, o.h - 8, 4);

      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(o.x + 6, y + 6);
      ctx.lineTo(o.x + o.w - 6, y + o.h - 6);
      ctx.moveTo(o.x + o.w - 6, y + 6);
      ctx.lineTo(o.x + 6, y + o.h - 6);
      ctx.stroke();
    } else if (o.type === "cactus") {
      ctx.fillStyle = "#e11d48";
      drawRoundedRect(o.x + 6, y, o.w - 12, o.h, 8);
      drawRoundedRect(o.x, y + 14, 10, 18, 5);
      drawRoundedRect(o.x + o.w - 10, y + 20, 10, 16, 5);

      ctx.fillStyle = "#fb7185";
      drawRoundedRect(o.x + 9, y + 4, 4, o.h - 10, 2);
      ctx.fillStyle = "#fff";
      ctx.fillRect(o.x + 11, y + 14, 3, 4);
      ctx.fillRect(o.x + 17, y + 14, 3, 4);
    } else if (o.type === "bird") {
      const bob = Math.sin(o.flapPhase * 0.45) * 4;
      const cy = GROUND_Y - o.altitude - o.h / 2 + bob;
      const cx = o.x + o.w / 2;
      const wing = Math.sin(o.flapPhase) * 11;

      ctx.fillStyle = "rgba(15, 23, 42, 0.16)";
      ctx.beginPath();
      ctx.ellipse(cx, GROUND_Y + 3, 14, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, cy);

      ctx.fillStyle = "#c2410c";
      ctx.beginPath();
      ctx.moveTo(-2, -3);
      ctx.quadraticCurveTo(5, -14 + wing * 0.85, 14, -5 + wing * 0.85);
      ctx.lineTo(6, 1);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.moveTo(14, -2);
      ctx.lineTo(24, -7);
      ctx.lineTo(21, 0);
      ctx.lineTo(24, 6);
      ctx.lineTo(13, 4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffedd5";
      ctx.beginPath();
      ctx.ellipse(-4, 4, 10, 5.5, 0.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(-14, -2);
      ctx.lineTo(-23, 2);
      ctx.lineTo(-14, 5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(-8, -3, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(-9, -3, 1.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fb923c";
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.quadraticCurveTo(2, -14 + wing, 12, -2 + wing);
      ctx.lineTo(4, 4);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    } else if (o.type === "zombie") {
      const cx = o.x + o.w / 2;
      const sway = Math.sin(o.walkPhase) * 3;
      const leg = Math.sin(o.walkPhase) * 7;

      ctx.fillStyle = "rgba(15, 23, 42, 0.24)";
      ctx.beginPath();
      ctx.ellipse(cx, GROUND_Y + 3, 15, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, GROUND_Y);
      ctx.rotate(-0.08 + sway * 0.015);

      // Piernas tambaleantes
      ctx.strokeStyle = "#1e1b4b";
      ctx.lineWidth = 5.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-4, -14);
      ctx.lineTo(-4 - leg, -2);
      ctx.moveTo(4, -14);
      ctx.lineTo(4 + leg, -2);
      ctx.stroke();

      // Torso rasgado morado oscuro
      ctx.fillStyle = "#4c1d95";
      drawRoundedRect(-10, -31, 20, 19, 6);
      ctx.fillStyle = "#1e1b4b";
      ctx.fillRect(-9, -18, 18, 5);

      // Brazos zombi estirados hacia la izquierda
      ctx.strokeStyle = "#4ade80";
      ctx.lineWidth = 4.8;
      ctx.beginPath();
      ctx.moveTo(-4, -25);
      ctx.lineTo(-22, -27 + sway * 0.4);
      ctx.moveTo(2, -22);
      ctx.lineTo(-19, -22 - sway * 0.3);
      ctx.stroke();

      // Cabeza verde zombi
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.arc(-1, -39, 11.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#15803d";
      drawRoundedRect(-10, -49, 18, 5, 2.5);

      // Ojo brillante amarillo-rojo
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(-6, -40, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.arc(-6.6, -40, 1.3, 0, Math.PI * 2);
      ctx.fill();

      // Boca cosida
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-10, -34);
      ctx.lineTo(-3, -34);
      ctx.stroke();

      ctx.restore();
    } else if (o.type === "boulder") {
      // Piedra grande rodando
      const r = o.w / 2;
      const cx = o.x + r;
      const cy = GROUND_Y - r + 2;

      ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
      ctx.beginPath();
      ctx.ellipse(cx, GROUND_Y + 3, r * 0.9, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(o.rot);

      ctx.fillStyle = "#475569";
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#64748b";
      ctx.beginPath();
      ctx.arc(-3, -3, r * 0.82, 0, Math.PI * 2);
      ctx.fill();

      // Facetas y grietas de roca
      ctx.fillStyle = "#94a3b8";
      ctx.beginPath();
      ctx.ellipse(-7, -8, 6.5, 4.5, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.arc(8, 6, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-9, 8, 3.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(-2, 4);
      ctx.lineTo(7, -6);
      ctx.stroke();

      ctx.restore();
    } else if (o.type === "fire") {
      // Muro de fuego vivo con llamas ondulantes
      const cx = o.x + o.w / 2;
      const t = o.flamePhase;

      // Resplandor de calor
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = "#fb923c";
      ctx.beginPath();
      ctx.arc(cx, GROUND_Y - 18, 28 + Math.sin(t * 2) * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Brasas y troncos
      ctx.fillStyle = "#451a03";
      drawRoundedRect(o.x + 3, GROUND_Y - 8, o.w - 6, 8, 4);

      const drawFlame = (fx, h, w, color, phaseOffset) => {
        const sway = Math.sin(t * 2.2 + phaseOffset) * 4;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(fx - w, GROUND_Y - 5);
        ctx.quadraticCurveTo(fx - w * 0.8, GROUND_Y - h * 0.65, fx + sway, GROUND_Y - h);
        ctx.quadraticCurveTo(fx + w * 0.8, GROUND_Y - h * 0.65, fx + w, GROUND_Y - 5);
        ctx.closePath();
        ctx.fill();
      };

      drawFlame(cx - 10, 34, 11, "#dc2626", 0);
      drawFlame(cx + 10, 32, 11, "#dc2626", 1.8);
      drawFlame(cx, 44, 15, "#f97316", 0.9);
      drawFlame(cx, 28, 9, "#fde047", 2.4);
    } else if (o.type === "dino") {
      // Dinosaurio T-Rex epico corriendo (1 vez por partida)
      const cx = o.x + o.w / 2;
      const stride = Math.sin(o.walkPhase) * 10;
      const bounce = Math.abs(Math.sin(o.walkPhase)) * 3.5;
      const jaw = Math.abs(Math.sin(o.jawPhase)) * 5;

      ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
      ctx.beginPath();
      ctx.ellipse(cx, GROUND_Y + 3, 28, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, GROUND_Y - bounce);

      // Cola poderosa oscilando a la derecha
      ctx.fillStyle = "#15803d";
      ctx.beginPath();
      ctx.moveTo(10, -24);
      ctx.quadraticCurveTo(32, -28 + stride * 0.25, 44, -18 - stride * 0.2);
      ctx.quadraticCurveTo(26, -12, 8, -12);
      ctx.closePath();
      ctx.fill();

      // Pierna trasera
      ctx.fillStyle = "#166534";
      drawRoundedRect(2 - stride * 0.5, -20, 11, 18, 5);
      drawRoundedRect(-2 - stride * 0.5, -5, 14, 5, 2.5);

      // Cuerpo robusto verde esmeralda
      ctx.fillStyle = "#16a34a";
      ctx.beginPath();
      ctx.ellipse(2, -25, 20, 14, -0.22, 0, Math.PI * 2);
      ctx.fill();

      // Barriga clara
      ctx.fillStyle = "#bef264";
      ctx.beginPath();
      ctx.ellipse(-2, -19, 13, 6.5, -0.18, 0, Math.PI * 2);
      ctx.fill();

      // Espinas dorsales
      ctx.fillStyle = "#fde047";
      for (let i = 0; i < 4; i++) {
        const sx = -4 + i * 7;
        const sy = -38 + i * 2.4;
        ctx.beginPath();
        ctx.moveTo(sx, sy + 5);
        ctx.lineTo(sx + 3, sy - 2);
        ctx.lineTo(sx + 6, sy + 5);
        ctx.closePath();
        ctx.fill();
      }

      // Pierna delantera
      ctx.fillStyle = "#15803d";
      drawRoundedRect(-8 + stride * 0.5, -20, 11, 18, 5);
      drawRoundedRect(-12 + stride * 0.5, -5, 14, 5, 2.5);

      // Bracito T-Rex
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-12, -24);
      ctx.lineTo(-20, -21);
      ctx.stroke();

      // Cabeza grande de T-Rex mirando a la izquierda
      ctx.fillStyle = "#16a34a";
      drawRoundedRect(-32, -52, 26, 17, 7);

      // Mandibula inferior abriendo y cerrando
      ctx.fillStyle = "#15803d";
      drawRoundedRect(-30, -37 + jaw * 0.6, 20, 7, 3.5);

      // Dientes blancos
      ctx.fillStyle = "#ffffff";
      for (let t = 0; t < 3; t++) {
        ctx.beginPath();
        ctx.moveTo(-29 + t * 5, -36);
        ctx.lineTo(-27 + t * 5, -31.5);
        ctx.lineTo(-25 + t * 5, -36);
        ctx.closePath();
        ctx.fill();
      }

      // Ojo feroz amarillo
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(-14, -45, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(-15, -45, 1.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    } else {
      ctx.fillStyle = "#7c3aed";
      drawRoundedRect(o.x, y + 8, o.w, o.h - 8, 6);
      ctx.fillStyle = "#a78bfa";
      for (let sx = o.x + 4; sx < o.x + o.w - 8; sx += 16) {
        ctx.beginPath();
        ctx.moveTo(sx, y + 9);
        ctx.lineTo(sx + 7, y);
        ctx.lineTo(sx + 14, y + 9);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  function drawSuperman() {
    if (!superman.active) return;

    const sx = superman.x;
    const sy = superman.y + Math.sin(app.state.time * 5) * 4;
    const capeWave = Math.sin(superman.capePhase) * 7;

    ctx.save();
    ctx.translate(sx, sy);

    // Estela sonica detras de Superman
    ctx.strokeStyle = "rgba(253, 224, 71, 0.55)";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-36, -4);
    ctx.lineTo(-82, -4);
    ctx.moveTo(-32, 6);
    ctx.lineTo(-68, 6);
    ctx.stroke();

    // Capa roja ondeando
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.moveTo(4, -6);
    ctx.quadraticCurveTo(-24, -18 + capeWave, -48, -6 + capeWave * 0.8);
    ctx.quadraticCurveTo(-30, 8 + capeWave * 0.4, -10, 4);
    ctx.closePath();
    ctx.fill();

    // Botas rojas y piernas extendidas
    ctx.fillStyle = "#2563eb";
    drawRoundedRect(-28, -3, 24, 9, 4.5);
    ctx.fillStyle = "#dc2626";
    drawRoundedRect(-34, -3, 10, 9, 4);

    // Calzon rojo clasico y torso azul
    ctx.fillStyle = "#dc2626";
    drawRoundedRect(-12, -4, 10, 11, 3);
    ctx.fillStyle = "#1d4ed8";
    drawRoundedRect(-4, -7, 24, 14, 7);

    // Emblema dorado y rojo en el pecho
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.lineTo(15, 2);
    ctx.lineTo(10, 6);
    ctx.lineTo(5, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(8.5, 0.5, 3, 3);

    // Brazo derecho estirado al frente (pose de vuelo)
    ctx.fillStyle = "#2563eb";
    drawRoundedRect(14, -7, 22, 6, 3);
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(37, -4, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Cabeza con rizo clasico
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(22, -2, 8.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(20, -4.5, 7.6, Math.PI * 0.9, Math.PI * 2.05);
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(26.5, -5.5, 2.2, 0, Math.PI * 1.3);
    ctx.stroke();

    ctx.restore();
  }

  function drawGameoverCar() {
    if (!gameoverCar.active) return;

    const cx = gameoverCar.x;
    const cy = GROUND_Y;

    ctx.save();
    ctx.translate(cx, cy);

    // Sombra del deportivo
    ctx.fillStyle = "rgba(15, 23, 42, 0.34)";
    ctx.beginPath();
    ctx.ellipse(0, 4, 68, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Humo del escape al arrancar
    if (gameoverCar.phase === "leaving") {
      ctx.fillStyle = "rgba(226, 232, 240, 0.65)";
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(-72 - i * 14, -10 - (i % 2) * 5, 6 + i * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Interior oscuro del convertible
    ctx.fillStyle = "#1e293b";
    drawRoundedRect(-36, -42, 74, 20, 8);

    // Tipo con lentes oscuros manejando en el asiento delantero derecho
    ctx.save();
    ctx.translate(16, -44);
    ctx.fillStyle = "#0f172a";
    drawRoundedRect(-9, 0, 18, 12, 5);
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(0, -7, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(0, -10, 9.5, Math.PI, 0);
    ctx.fill();
    // Lentes oscuros presumidos
    ctx.fillStyle = "#020617";
    drawRoundedRect(-6, -9, 13, 4.5, 2);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(-4, -8, 4, 1.5);
    ctx.fillRect(2, -8, 4, 1.5);
    ctx.restore();

    // Jessika V montada en el asiento del carro (cuando ya abordó!)
    if (jessica.inCar) {
      ctx.save();
      ctx.translate(-14, -43);
      // Coleta ondeando
      ctx.strokeStyle = "#4a2511";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-6, -8);
      ctx.quadraticCurveTo(-18, -10, -24, -1);
      ctx.stroke();
      ctx.fillStyle = "#ec4899";
      drawRoundedRect(-11, -1, 22, 13, 6);
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.ellipse(0, -8, 10.5, 9.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#4a2511";
      ctx.beginPath();
      ctx.ellipse(0, -10.5, 10.6, 8.5, 0, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
      ctx.strokeStyle = "#f472b6";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -10, 9.5, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      // Mirando atras hacia José con sonrisa
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(-4, -8, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(244, 63, 94, 0.45)";
      ctx.beginPath();
      ctx.arc(-2, -4.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
      // Manito despidiendose con el celular
      ctx.strokeStyle = "#fde68a";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-9, 1);
      ctx.lineTo(-16, -9);
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      drawRoundedRect(-19, -15, 5, 8, 1.4);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(-18, -14, 3, 6);
      ctx.restore();
    }

    // Carroceria deportiva roja brillante
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.moveTo(-66, -12);
    ctx.lineTo(-62, -29);
    ctx.quadraticCurveTo(-48, -34, -26, -33);
    ctx.lineTo(36, -33);
    ctx.quadraticCurveTo(58, -32, 68, -22);
    ctx.lineTo(68, -10);
    ctx.closePath();
    ctx.fill();

    // Franja deportiva dorada + brillo metalico
    ctx.fillStyle = "#ef4444";
    drawRoundedRect(-56, -29, 114, 8, 4);
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(-58, -18, 120, 3);

    // Parabrisas inclinado
    ctx.strokeStyle = "#bae6fd";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(28, -33);
    ctx.lineTo(18, -51);
    ctx.stroke();

    // Faros delantero y trasero
    ctx.fillStyle = "#fef08a";
    drawRoundedRect(60, -24, 8, 6, 3);
    ctx.fillStyle = "#fb7185";
    drawRoundedRect(-66, -24, 6, 6, 2);

    // Ruedas cromadas girando
    const drawWheel = (wx) => {
      ctx.save();
      ctx.translate(wx, -10);
      ctx.rotate(gameoverCar.wheelRot);
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, 0); ctx.lineTo(6, 0);
      ctx.moveTo(0, -6); ctx.lineTo(0, 6);
      ctx.stroke();
      ctx.restore();
    };
    drawWheel(-38);
    drawWheel(38);

    // Cartel comico dramatico: "¡PERDISTE!"
    if (gameoverCar.phase === "boarding" || gameoverCar.phase === "leaving") {
      const label = "¡PERDISTE! 🚗💨";
      ctx.font = '900 16px "Fredoka", "Outfit", sans-serif';
      const tw = ctx.measureText(label).width;
      const bw = tw + 28;
      const by = -94;

      ctx.save();
      ctx.shadowColor = "rgba(15, 23, 42, 0.35)";
      ctx.shadowBlur = 12;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(-bw / 2, by - 18, bw, 36, 18);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = "#e11d48";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, by - 18, bw, 36, 18);
      ctx.stroke();

      ctx.fillStyle = "#be123c";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, 0, by + 1);
    }

    ctx.restore();
  }

  function drawStageBanner() {
    if (!stageBanner || stageBanner.timer <= 0 || !stageBanner.text) return;

    const elapsed = stageBanner.maxTime - stageBanner.timer;
    const enter = Math.min(1, elapsed / 0.25);
    const exit = stageBanner.timer < 0.4 ? stageBanner.timer / 0.4 : 1;
    const alpha = Math.max(0, Math.min(1, enter * exit));

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '800 13px "Outfit", system-ui, sans-serif';
    const wMain = ctx.measureText(stageBanner.text).width;
    ctx.font = '600 10.5px "Outfit", system-ui, sans-serif';
    const wSub = stageBanner.sub ? ctx.measureText(stageBanner.sub).width : 0;
    const bw = Math.max(210, Math.max(wMain, wSub) + 34);
    const bh = stageBanner.sub ? 42 : 28;
    const bx = W / 2;
    const by = 24 + (1 - enter) * -14;

    ctx.fillStyle = "rgba(15, 6, 30, 0.86)";
    ctx.beginPath();
    ctx.roundRect(bx - bw / 2, by, bw, bh, 14);
    ctx.fill();

    ctx.strokeStyle = stageBanner.accent || "#fbbf24";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bx - bw / 2, by, bw, bh, 14);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '800 13px "Outfit", system-ui, sans-serif';
    ctx.fillStyle = "#fff5f9";
    ctx.fillText(stageBanner.text, bx, by + (stageBanner.sub ? 15 : bh / 2));

    if (stageBanner.sub) {
      ctx.font = '600 10.5px "Outfit", system-ui, sans-serif';
      ctx.fillStyle = "#fde68a";
      ctx.fillText(stageBanner.sub, bx, by + 31);
    }

    ctx.restore();
  }

  function drawCoin(c) {
    const bob = Math.sin(c.phase) * 3.5;
    const spin = Math.max(0.28, Math.abs(Math.cos(c.phase * 0.7)));
    ctx.save();
    ctx.translate(c.x, c.y + bob);
    ctx.scale(spin, 1);

    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(0, 0, c.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(0, 0, c.r - 3, 0, Math.PI * 2);
    ctx.fill();

    drawHeartShape(0, -4.6, 8.5, "#f43f5e");
    ctx.restore();
  }

  function drawEffects() {
    for (const h of heartSparks) {
      ctx.globalAlpha = Math.max(0, h.life / h.maxLife);
      drawHeartShape(h.x, h.y, h.size, h.color);
    }
    ctx.globalAlpha = 1;

    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.font = '800 15px "Outfit", system-ui, sans-serif';
    ctx.textAlign = "center";
    for (const pop of popups) {
      ctx.globalAlpha = Math.max(0, pop.life / 0.78);
      ctx.fillStyle = "#1e1b4b";
      ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
      ctx.fillStyle = "#fde047";
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.globalAlpha = 1;
  }

  app.props = {
    drawObstacle,
    drawPowerupItem,
    drawArcadeHud,
    drawSuperman,
    drawGameoverCar,
    drawStageBanner,
    drawCoin,
    drawEffects
  };
})();
