/* José y Jessika V - Personajes: José, Jessika V curvilinea y bocadillos */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  const { W, GROUND_Y } = app.CONFIG;
  const { ctx } = app.dom;
  const { player, jessica, thoughtBubble, jessicaDialog, joseDialog, stageBanner } = app.world;
  const drawRoundedRect = (x, y, w, h, r) => app.utils.drawRoundedRect(ctx, x, y, w, h, r);
  const drawHeartShape = (x, y, size, color) => app.utils.drawHeartShape(ctx, x, y, size, color);

  function drawGiftAura(cx, cy, radius, color) {
    const pulse = 1 + Math.sin(app.state.time * 5) * 0.09;
    ctx.save();
    ctx.globalAlpha = 0.26;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMotoTurbo(wheelRot) {
    // Llama trasera del escape
    const flameLen = 20 + Math.sin(app.state.time * 42) * 7;
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.moveTo(-24, -10);
    ctx.lineTo(-24 - flameLen, -7);
    ctx.lineTo(-24, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.moveTo(-24, -9);
    ctx.lineTo(-24 - flameLen * 0.58, -7);
    ctx.lineTo(-24, -5);
    ctx.closePath();
    ctx.fill();

    // Haz de luz del faro delantero
    ctx.save();
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.moveTo(26, -21);
    ctx.lineTo(86, -34);
    ctx.lineTo(86, -4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Ruedas deportivas girando con aros de fuego
    const drawMotoWheel = (wx) => {
      ctx.save();
      ctx.translate(wx, -9);
      ctx.rotate(wheelRot);
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#f97316";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-5, 0); ctx.lineTo(5, 0);
      ctx.moveTo(0, -5); ctx.lineTo(0, 5);
      ctx.stroke();
      ctx.restore();
    };
    drawMotoWheel(-17);
    drawMotoWheel(19);

    // Chasis deportivo rojo-dorado
    ctx.fillStyle = "#b91c1c";
    ctx.beginPath();
    ctx.moveTo(-23, -12);
    ctx.lineTo(-14, -22);
    ctx.lineTo(15, -24);
    ctx.lineTo(27, -18);
    ctx.lineTo(22, -10);
    ctx.lineTo(-19, -9);
    ctx.closePath();
    ctx.fill();

    // Franja dorada y asiento
    ctx.fillStyle = "#fbbf24";
    drawRoundedRect(-11, -18, 28, 3.6, 1.8);
    ctx.fillStyle = "#0f172a";
    drawRoundedRect(-15, -24, 15, 4.5, 2.2);

    // Parabrisas y manillar
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(15, -24);
    ctx.lineTo(21, -31);
    ctx.stroke();

    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(26, -20, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPlayer() {
    const idleBounce = app.state.mode === "idle" ? Math.abs(Math.sin(app.state.time * 5)) * 10 : 0;
    const px = player.x + player.w / 2;
    const py = player.y - idleBounce;
    const feverOn = app.state.feverTimer > 0 && app.state.mode === "playing";
    const skin = (app.SKINS && app.SKINS[app.state.activeSkin]) || (app.SKINS && app.SKINS.capitan) || {
      id: "capitan",
      jacket: "#2563eb",
      collar: "#f43f5e",
      scarf: "#f43f5e",
      arm: "#60a5fa",
      cap: "#0ea5e9",
      pants: "#1e293b",
      rank: "#fde047",
      glasses: null,
      cape: false,
      goldChain: false
    };

    const heightAboveGround = Math.max(0, GROUND_Y - py);
    const shadowScale = Math.max(0.35, 1 - heightAboveGround / 220);
    ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
    ctx.beginPath();
    ctx.ellipse(px, GROUND_Y + 3, (feverOn ? 27 : 18) * shadowScale, 5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (feverOn) {
      drawGiftAura(px, py - 24, 34, "#f97316");
    } else if (app.state.activeGift === "kids") {
      drawGiftAura(px, py - 24, 26, "#fde047");
    } else if (app.state.activeGift === "coffee") {
      drawGiftAura(px, py - 24, 22, "#f59e0b");
    }

    // Power-up Iman: ondas magneticas atrayendo monedas
    if (app.state.powerups && app.state.powerups.magnet > 0 && app.state.mode === "playing") {
      ctx.save();
      const ring = 24 + ((app.state.time * 28) % 18);
      ctx.strokeStyle = "rgba(244, 63, 94, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py - 24, ring, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Estela de fuego cuando José activa el Impulso, Fiebre o Combo x5
    if ((feverOn || app.state.boostTimer > 0 || app.state.comboMultiplier >= 5) && app.state.mode === "playing") {
      ctx.save();
      ctx.globalAlpha = feverOn ? 0.92 : (app.state.boostTimer > 0 ? Math.min(0.9, app.state.boostTimer * 1.4) : 0.65);
      ctx.strokeStyle = feverOn ? "#fde047" : "#f97316";
      ctx.lineWidth = feverOn ? 3.4 : 3;
      ctx.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        const fy = py - 36 + i * 11;
        ctx.beginPath();
        ctx.moveTo(px - 22, fy);
        ctx.lineTo(px - 44 - (i % 2) * 12, fy);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Parpadeo breve de invencibilidad tras salvarse con Escudo (no en Fiebre)
    if (!feverOn && app.state.invincibleTimer > 0 && Math.floor(app.state.time * 18) % 2 === 0) {
      ctx.save();
      ctx.globalAlpha = 0.52;
    } else {
      ctx.save();
    }

    // Alas doradas de Doble Salto detras de la espalda
    if (app.state.powerups && app.state.powerups.doubleJump > 0 && app.state.mode === "playing") {
      const flap = Math.sin(app.state.time * 16) * 5;
      ctx.save();
      ctx.translate(px, py - (feverOn ? 36 : 28));
      ctx.fillStyle = "rgba(254, 240, 138, 0.9)";
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.quadraticCurveTo(-24, -14 + flap, -30, -2 + flap);
      ctx.quadraticCurveTo(-18, 6, -8, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(player.scaleX, player.scaleY);

    if (!player.onGround && app.state.mode === "playing") {
      const tilt = Math.max(-0.2, Math.min(0.22, player.vy / 2400));
      ctx.rotate(tilt);
    } else if (feverOn) {
      ctx.rotate(-0.07);
    }

    // Moto de Fuego debajo de José durante Modo Fiebre!
    if (feverOn) {
      drawMotoTurbo(app.state.time * 24);
      ctx.translate(-3, -11);
    }

    // Capa de Superheroe o Bufanda ondeando
    const wave = Math.sin(app.state.time * 16) * 4;
    if (skin.cape) {
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(-6, -30);
      ctx.quadraticCurveTo(-22, -32 + wave, -36, -18 - wave * 0.7);
      ctx.quadraticCurveTo(-22, -10 + wave * 0.4, -8, -14);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.strokeStyle = skin.scarf;
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-8, -26);
      ctx.quadraticCurveTo(-20, -26 + wave, -28, -20 - wave * 0.7);
      ctx.stroke();
    }

    // Piernas (sentado en moto o corriendo)
    const legSwing = player.onGround
      ? Math.sin(player.runPhase) * (app.state.mode === "idle" ? 2 : 9)
      : 7;

    ctx.strokeStyle = skin.pants;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";

    if (feverOn) {
      ctx.beginPath();
      ctx.moveTo(-2, -14);
      ctx.lineTo(8, -7);
      ctx.lineTo(3, -1);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-4, -14);
      ctx.lineTo(-4 - legSwing, player.onGround ? -3 : -8);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(5, -14);
      ctx.lineTo(5 + legSwing, player.onGround ? -3 : -12);
      ctx.stroke();
    }

    // Cuerpo de José (con skin activa)
    ctx.fillStyle = skin.jacket;
    drawRoundedRect(-12, -31, 24, 20, 8);

    ctx.fillStyle = skin.collar;
    drawRoundedRect(-11, -31, 22, 6, 3);

    // Emblema especial de Skin (Superheroe, Millonario o Galon Capitan)
    if (skin.id === "super") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(3, -24);
      ctx.lineTo(8, -20);
      ctx.lineTo(3, -16);
      ctx.lineTo(-2, -20);
      ctx.closePath();
      ctx.fill();
    } else if (skin.goldChain) {
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-5, -26);
      ctx.quadraticCurveTo(2, -16, 7, -26);
      ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(2, -19, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = skin.rank;
      drawRoundedRect(-9, -24, 5, 2.4, 1);
    }

    // Brazo
    ctx.strokeStyle = skin.arm;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    if (feverOn) {
      ctx.lineTo(16, -21);
    } else {
      ctx.lineTo(player.onGround ? -legSwing * 0.65 : 10, player.onGround ? -15 : -30);
    }
    ctx.stroke();

    // Cabeza
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(0, -40, 13, 0, Math.PI * 2);
    ctx.fill();

    // Gorra / casco de la skin
    ctx.fillStyle = skin.cap;
    ctx.beginPath();
    ctx.arc(0, -43, 13, Math.PI, 0);
    ctx.fill();
    drawRoundedRect(-2, -45, 18, 4.5, 2.5);

    // Rostro y lentes/visor opcionales de la skin
    ctx.fillStyle = "#0f172a";
    if (app.state.mode === "gameover") {
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(1, -42); ctx.lineTo(6, -37);
      ctx.moveTo(6, -42); ctx.lineTo(1, -37);
      ctx.stroke();
    } else if (skin.glasses) {
      ctx.fillStyle = skin.glasses;
      drawRoundedRect(-1, -43, 12.5, 5, 2.2);
      ctx.fillStyle = skin.id === "hacker" ? "#ecfeff" : "#fde047";
      ctx.fillRect(1, -41.6, 5, 1.4);
    } else if (player.blinkTimer < 0) {
      ctx.fillRect(2, -40, 6, 2);
    } else {
      ctx.beginPath();
      ctx.arc(5, -40, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(5.8, -40.8, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "rgba(244, 63, 94, 0.38)";
    ctx.beginPath();
    ctx.arc(2, -35, 2.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Billete flotante sutil para la skin Capitán Millonario
    if (skin.goldChain && app.state.mode === "playing" && Math.sin(app.state.time * 12) > 0.2) {
      ctx.save();
      ctx.font = '800 11px "Outfit", sans-serif';
      ctx.fillStyle = "#4ade80";
      ctx.fillText("$", px - 26, py - 34 + Math.sin(app.state.time * 9) * 5);
      ctx.restore();
    }

    // Burbuja de Escudo protector alrededor de José
    if (app.state.powerups && app.state.powerups.shield > 0 && app.state.mode === "playing") {
      const pulse = 1 + Math.sin(app.state.time * 7) * 0.05;
      ctx.save();
      ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(px, py - (feverOn ? 30 : 25), (feverOn ? 34 : 29) * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawJessica() {
    if (jessica.inCar) return;
    const idleBounce = app.state.mode === "idle" ? Math.abs(Math.sin(app.state.time * 5 + 1.2)) * 8 : 0;
    const jx = jessica.x + jessica.w / 2;
    const jy = jessica.y - idleBounce;
    const lookBack = app.state.mode === "idle" || app.state.mode === "gameover";
    const activeGift = app.state.activeGift;

    const heightAboveGround = Math.max(0, GROUND_Y - jy);
    const shadowScale = Math.max(0.35, 1 - heightAboveGround / 220);
    ctx.fillStyle = "rgba(15, 23, 42, 0.24)";
    ctx.beginPath();
    ctx.ellipse(jx, GROUND_Y + 3, 20 * shadowScale, 5.2 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bonificacion visual segun el detalle activo
    if (activeGift === "perfume") {
      drawGiftAura(jx, jy - 26, 27, "#c084fc");
    } else if (activeGift === "roses") {
      drawGiftAura(jx, jy - 26, 27, "#f43f5e");
    } else if (activeGift === "kids") {
      drawGiftAura(jx, jy - 26, 30, "#fde047");
    } else if (activeGift === "chocolates") {
      drawGiftAura(jx, jy - 26, 25, "#f472b6");
    } else if (activeGift === "coffee") {
      drawGiftAura(jx, jy - 26, 24, "#fbbf24");
    }

    // Lineas de velocidad cuando Jessika acelera dejandolo atras
    if (jessica.dashTimer > 0 && app.state.mode === "playing") {
      ctx.save();
      ctx.globalAlpha = Math.min(0.85, jessica.dashTimer * 1.2);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        const ly = jy - 38 + i * 12;
        const lx = jx - 27 - i * 5;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx - 18 - (i % 2) * 8, ly);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();
    ctx.translate(jx, jy);
    ctx.scale(jessica.scaleX * (lookBack ? -1 : 1), jessica.scaleY);

    if (!jessica.onGround && app.state.mode === "playing") {
      const tilt = Math.max(-0.16, Math.min(0.18, jessica.vy / 2500));
      ctx.rotate(tilt);
    } else if (jessica.dashTimer > 0 && app.state.mode === "playing") {
      ctx.rotate(0.07);
    }

    // Coleta larga y voluminosa ondeando con porte coqueto
    const hairWave = Math.sin(app.state.time * 17) * 4.8;
    ctx.strokeStyle = "#4a2511";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-10, -42);
    ctx.quadraticCurveTo(-24, -41 + hairWave, -33, -27 - hairWave * 0.7);
    ctx.stroke();

    ctx.strokeStyle = "#7c3f1d";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-12, -42);
    ctx.quadraticCurveTo(-22, -41 + hairWave, -28, -31 - hairWave * 0.6);
    ctx.stroke();

    ctx.fillStyle = "#f43f5e";
    ctx.beginPath();
    ctx.arc(-11, -42, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Piernas un poco mas llenitas con tenis blancos y suela fucsia
    const legSwing = jessica.onGround
      ? Math.sin(jessica.runPhase) * (app.state.mode === "idle" ? 2 : 9)
      : 7.2;

    ctx.strokeStyle = "#1e1b4b";
    ctx.lineWidth = 6.4;
    ctx.lineCap = "round";

    const backFootX = -5 - legSwing;
    const backFootY = jessica.onGround ? -3 : -8;
    ctx.beginPath();
    ctx.moveTo(-5, -14);
    ctx.lineTo(backFootX, backFootY);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    drawRoundedRect(backFootX - 3.5, backFootY - 2.4, 9.5, 4.8, 2.3);
    ctx.fillStyle = "#ec4899";
    ctx.fillRect(backFootX - 3, backFootY + 1.4, 8.5, 1.3);

    const frontFootX = 5 + legSwing;
    const frontFootY = jessica.onGround ? -3 : -12;
    ctx.beginPath();
    ctx.moveTo(5, -14);
    ctx.lineTo(frontFootX, frontFootY);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    drawRoundedRect(frontFootX - 3.5, frontFootY - 2.4, 9.5, 4.8, 2.3);
    ctx.fillStyle = "#ec4899";
    ctx.fillRect(frontFootX - 3, frontFootY + 1.4, 8.5, 1.3);

    // Brazo trasero suave
    ctx.strokeStyle = "#f9a8d4";
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-7, -26);
    ctx.lineTo(-11 - legSwing * 0.35, jessica.onGround ? -17 : -23);
    ctx.stroke();

    // Caderas mas anchas y redondeadas (falda curvilinea morada)
    ctx.fillStyle = "#7e22ce";
    ctx.beginPath();
    ctx.moveTo(-12.5, -20.5);
    ctx.quadraticCurveTo(-17.5, -15, -16, -9.5);
    ctx.quadraticCurveTo(0, -7, 16, -9.5);
    ctx.quadraticCurveTo(17.5, -15, 12.5, -20.5);
    ctx.closePath();
    ctx.fill();

    // Brillo lateral de la falda y cinturon dorado coqueto
    ctx.fillStyle = "rgba(192, 132, 252, 0.35)";
    ctx.beginPath();
    ctx.ellipse(-6, -14.5, 4, 3.6, -0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fbbf24";
    drawRoundedRect(-12, -21, 24, 2.8, 1.4);

    // Torso ligeramente mas ancho y redondeado (blusa fucsia arreglada)
    ctx.fillStyle = "#ec4899";
    ctx.beginPath();
    ctx.ellipse(0, -26, 14.2, 8.6, 0, 0, Math.PI * 2);
    ctx.fill();
    drawRoundedRect(-12.5, -32.5, 25, 12, 6);

    // Cuello claro y detalle dorado (porte de Primera Teniente)
    ctx.fillStyle = "#fbcfe8";
    drawRoundedRect(-10, -32.5, 20, 4.2, 2.2);
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(-8, -28.5, 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Brazo delantero coqueto sosteniendo su telefono en mano
    const phoneLift = jessica.onGround ? Math.sin(jessica.runPhase) * 1.4 : -3;
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = 4.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(6, -26);
    ctx.quadraticCurveTo(13, -24 + phoneLift, 15.5, -30.5 + phoneLift);
    ctx.stroke();

    // Telefono brillante en mano con notificacion de mensajes
    ctx.save();
    ctx.translate(16.8, -34.2 + phoneLift);
    ctx.rotate(0.22);
    ctx.fillStyle = "#0f172a";
    drawRoundedRect(-3.4, -5.8, 6.8, 11.4, 1.8);
    ctx.fillStyle = Math.sin(app.state.time * 6) > 0 ? "#38bdf8" : "#f472b6";
    drawRoundedRect(-2.3, -4.4, 4.6, 8.4, 1);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-1.4, -2.5, 2.8, 1.2);
    ctx.fillRect(-1.4, -0.4, 2.1, 1);
    // Notificacion parpadeante sobre el telefono
    if (Math.sin(app.state.time * 7) > -0.1) {
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.arc(3.4, -5.8, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(3.4, -5.8, 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Cabeza con mejillas mas llenitas y expresivas
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.ellipse(0, -40.8, 13.8, 12.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cabello superior y mechon lateral
    ctx.fillStyle = "#4a2511";
    ctx.beginPath();
    ctx.ellipse(0, -43.2, 14, 11.2, 0, Math.PI * 0.94, Math.PI * 2.04);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-8.2, -40.5, 5, 7.6, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Arete dorado coqueto
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(-5.6, -35.8, 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Diadema brillante
    ctx.strokeStyle = "#f472b6";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, -42.5, 12.4, Math.PI * 1.14, Math.PI * 1.86);
    ctx.stroke();

    // Rostro seguro y coqueto
    ctx.fillStyle = "#0f172a";
    if (jessica.blinkTimer < 0) {
      ctx.fillRect(2.6, -40.8, 5.8, 2);
    } else {
      ctx.beginPath();
      ctx.arc(5.4, -40.8, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(6.2, -41.6, 0.95, 0, Math.PI * 2);
      ctx.fill();
      // Pestanas definidas
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(7.4, -42.6);
      ctx.lineTo(10, -44);
      ctx.moveTo(7.8, -41.2);
      ctx.lineTo(10.2, -42);
      ctx.stroke();
    }

    // Ceja arqueada con actitud
    ctx.strokeStyle = "#4a2511";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(2.4, -44.6);
    ctx.quadraticCurveTo(5.8, -46.2, 8.6, -44.6);
    ctx.stroke();

    // Mejilla llenita y sonrosada
    ctx.fillStyle = "rgba(244, 63, 94, 0.46)";
    ctx.beginPath();
    ctx.ellipse(2.6, -35.6, 3.8, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sonrisa coqueta
    ctx.strokeStyle = "#9f1239";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(4.8, -36.4, 3, 0.12 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    ctx.restore();
  }

  function drawSpeechBubble(dialog, anchorX, side, blockedLeftEdge) {
    if (!dialog || dialog.timer <= 0 || !dialog.text) return;

    const elapsed = dialog.maxTime - dialog.timer;
    const popIn = elapsed < 0.18 ? 0.72 + 0.28 * Math.sin((elapsed / 0.18) * (Math.PI / 2)) : 1;
    const alpha = dialog.timer < 0.35 ? dialog.timer / 0.35 : 1;
    const floatY = Math.sin(app.state.time * 5.2 + (side === "jessika" ? 1.5 : 0)) * 2;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.font = '700 11.5px "Outfit", system-ui, sans-serif';

    const textW = ctx.measureText(dialog.text).width;
    const bw = Math.max(118, textW + 26);
    const bh = 27;

    let minX = bw / 2 + 12;
    if (side === "jessika" && blockedLeftEdge > 0) {
      minX = Math.max(minX, blockedLeftEdge + bw / 2 + 12);
    }
    const maxX = W - bw / 2 - 12;
    const bx = minX <= maxX ? Math.max(minX, Math.min(maxX, anchorX)) : maxX;
    // Franja superior del cielo: nunca tapa obstaculos, aves bajas ni monedas
    const bannerShift = stageBanner && stageBanner.timer > 0 ? 30 : 0;
    const by = (side === "jessika" ? 42 : 76) + bannerShift + floatY;

    ctx.translate(bx, by);
    ctx.scale(popIn, popIn);

    // Sombra suave y cuerpo de alto contraste (legible en los 12 escenarios)
    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.28)";
    ctx.shadowBlur = 9;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 13.5);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = dialog.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 13.5);
    ctx.stroke();

    // Piquito apuntando hacia el personaje
    const tipX = Math.max(-bw / 2 + 16, Math.min(bw / 2 - 16, anchorX - bx));
    ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
    ctx.beginPath();
    ctx.moveTo(tipX - 5, bh / 2 - 1);
    ctx.lineTo(tipX, bh / 2 + 6);
    ctx.lineTo(tipX + 5, bh / 2 - 1);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = dialog.accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(tipX - 5, bh / 2);
    ctx.lineTo(tipX, bh / 2 + 6);
    ctx.lineTo(tipX + 5, bh / 2);
    ctx.stroke();

    // Texto nitido
    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(dialog.text, 0, 0.5);

    ctx.restore();
  }

  function drawDialogs() {
    const thoughtActive = thoughtBubble.timer > 0;
    const blockedEdge = thoughtActive ? 298 : (joseDialog.timer > 0 ? 255 : 0);

    if (!thoughtActive && joseDialog.timer > 0) {
      drawSpeechBubble(joseDialog, player.x + player.w / 2 + 24, "jose", 0);
    }

    if (jessicaDialog.timer > 0) {
      drawSpeechBubble(jessicaDialog, jessica.x + jessica.w / 2, "jessika", blockedEdge);
    }
  }

  function drawThoughtBubble() {
    if (thoughtBubble.timer <= 0) return;

    const elapsed = thoughtBubble.maxTime - thoughtBubble.timer;
    const popIn = elapsed < 0.22 ? 0.65 + 0.35 * Math.sin((elapsed / 0.22) * (Math.PI / 2)) : 1;
    const alpha = thoughtBubble.timer < 0.4 ? thoughtBubble.timer / 0.4 : 1;
    const floatY = Math.sin(app.state.time * 6) * 2.5;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.font = '800 12.5px "Outfit", system-ui, sans-serif';

    const wA = ctx.measureText(thoughtBubble.partA).width;
    const wB = ctx.measureText(thoughtBubble.partB).width;
    const totalTextW = wA + wB + 14;
    const bw = Math.max(186, totalTextW + 30);
    const bh = 34;

    const headX = player.x + player.w / 2 + 8;
    const headY = player.y - player.h - 4;
    const bx = Math.max(bw / 2 + 18, Math.min(W - bw / 2 - 18, headX + 38));
    const by = Math.max(bh / 2 + 18, headY - 46 + floatY);

    // Burbujas del pensamiento saliendo de la cabeza de José
    const dots = [
      { x: headX + 4, y: Math.max(by + 28, headY - 7), r: 3.3 },
      { x: headX + 14, y: Math.max(by + 21, headY - 19), r: 5.2 }
    ];
    for (const d of dots) {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#4c1d95";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.translate(bx, by);
    ctx.scale(popIn, popIn);

    const puffs = [
      { x: -bw / 2 + 13, y: 0, r: 15.5 },
      { x: bw / 2 - 13, y: 0, r: 15.5 },
      { x: -bw * 0.27, y: -9.5, r: 14.5 },
      { x: 0, y: -12, r: 16.5 },
      { x: bw * 0.27, y: -9.5, r: 14.5 },
      { x: -bw * 0.25, y: 9.5, r: 13.5 },
      { x: 0, y: 11.5, r: 14.5 },
      { x: bw * 0.25, y: 9.5, r: 13.5 }
    ];

    // Pasada 1: sombra y contorno exterior
    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.24)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = "#4c1d95";
    ctx.fillRect(-bw / 2 + 12, -14, bw - 24, 28);
    for (const p of puffs) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Pasada 2: nube blanca interior limpia
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-bw / 2 + 12, -13, bw - 24, 26);
    for (const p of puffs) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Texto: "Jessika la Inalcanzable" + corazon
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const startX = -totalTextW / 2;
    ctx.fillStyle = "#db2777";
    ctx.fillText(thoughtBubble.partA, startX, 0.5);
    ctx.fillStyle = "#0f172a";
    ctx.fillText(thoughtBubble.partB, startX + wA, 0.5);
    drawHeartShape(startX + wA + wB + 8, -4.2, 8.5, "#f43f5e");

    ctx.restore();
  }

  app.characters = { drawPlayer, drawJessica, drawDialogs, drawThoughtBubble };
})();
