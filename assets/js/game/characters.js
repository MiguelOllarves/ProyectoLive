/* OMAM y Jessika V - Personajes: OMAM, Jessika y burbuja de pensamiento */
(() => {
  const app = (window.OMAM = window.OMAM || {});

const { W, GROUND_Y } = app.CONFIG;
const { ctx } = app.dom;
const { player, jessica, thoughtBubble } = app.world;
const drawRoundedRect = (x, y, w, h, r) => app.utils.drawRoundedRect(ctx, x, y, w, h, r);
const drawHeartShape = (x, y, size, color) => app.utils.drawHeartShape(ctx, x, y, size, color);

      function drawPlayer() {
        const idleBounce = app.state.mode === "idle" ? Math.abs(Math.sin(app.state.time * 5)) * 10 : 0;
        const px = player.x + player.w / 2;
        const py = player.y - idleBounce;

        const heightAboveGround = Math.max(0, GROUND_Y - py);
        const shadowScale = Math.max(0.35, 1 - heightAboveGround / 220);
        ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
        ctx.beginPath();
        ctx.ellipse(px, GROUND_Y + 3, 18 * shadowScale, 5 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(px, py);
        ctx.scale(player.scaleX, player.scaleY);

        if (!player.onGround && app.state.mode === "playing") {
          const tilt = Math.max(-0.18, Math.min(0.22, player.vy / 2400));
          ctx.rotate(tilt);
        }

        // Bufanda roja ondeando
        const wave = Math.sin(app.state.time * 16) * 4;
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-8, -26);
        ctx.quadraticCurveTo(-20, -26 + wave, -28, -20 - wave * 0.7);
        ctx.stroke();

        // Piernas
        const legSwing = player.onGround
          ? Math.sin(player.runPhase) * (app.state.mode === "idle" ? 2 : 9)
          : 7;

        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";

        ctx.beginPath();
        ctx.moveTo(-4, -14);
        ctx.lineTo(-4 - legSwing, player.onGround ? -3 : -8);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(5, -14);
        ctx.lineTo(5 + legSwing, player.onGround ? -3 : -12);
        ctx.stroke();

        // Cuerpo de OMAM
        ctx.fillStyle = "#2563eb";
        drawRoundedRect(-12, -31, 24, 20, 8);

        ctx.fillStyle = "#f43f5e";
        drawRoundedRect(-11, -31, 22, 6, 3);

        // Brazo
        ctx.strokeStyle = "#60a5fa";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(0, -24);
        ctx.lineTo(player.onGround ? -legSwing * 0.65 : 10, player.onGround ? -15 : -30);
        ctx.stroke();

        // Cabeza
        ctx.fillStyle = "#fde68a";
        ctx.beginPath();
        ctx.arc(0, -40, 13, 0, Math.PI * 2);
        ctx.fill();

        // Gorra
        ctx.fillStyle = "#0ea5e9";
        ctx.beginPath();
        ctx.arc(0, -43, 13, Math.PI, 0);
        ctx.fill();
        drawRoundedRect(-2, -45, 18, 4.5, 2.5);

        // Rostro
        ctx.fillStyle = "#0f172a";
        if (app.state.mode === "gameover") {
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(1, -42); ctx.lineTo(6, -37);
          ctx.moveTo(6, -42); ctx.lineTo(1, -37);
          ctx.stroke();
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
      }

      function drawJessica() {
        const idleBounce = app.state.mode === "idle" ? Math.abs(Math.sin(app.state.time * 5 + 1.2)) * 8 : 0;
        const jx = jessica.x + jessica.w / 2;
        const jy = jessica.y - idleBounce;
        const lookBack = app.state.mode === "idle" || app.state.mode === "gameover";

        const heightAboveGround = Math.max(0, GROUND_Y - jy);
        const shadowScale = Math.max(0.35, 1 - heightAboveGround / 220);
        ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
        ctx.beginPath();
        ctx.ellipse(jx, GROUND_Y + 3, 17 * shadowScale, 4.8 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();

        // Líneas de velocidad cuando Jessika acelera dejándolo atrás
        if (jessica.dashTimer > 0 && app.state.mode === "playing") {
          ctx.save();
          ctx.globalAlpha = Math.min(0.85, jessica.dashTimer * 1.2);
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2.5;
          ctx.lineCap = "round";
          for (let i = 0; i < 3; i++) {
            const ly = jy - 36 + i * 12;
            const lx = jx - 24 - i * 5;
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
          const tilt = Math.max(-0.18, Math.min(0.2, jessica.vy / 2400));
          ctx.rotate(tilt);
        } else if (jessica.dashTimer > 0 && app.state.mode === "playing") {
          ctx.rotate(0.08);
        }

        // Coleta larga ondeando
        const hairWave = Math.sin(app.state.time * 17) * 4.5;
        ctx.strokeStyle = "#4a2511";
        ctx.lineWidth = 7.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-9, -41);
        ctx.quadraticCurveTo(-22, -40 + hairWave, -30, -28 - hairWave * 0.7);
        ctx.stroke();

        ctx.strokeStyle = "#7c3f1d";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-11, -41);
        ctx.quadraticCurveTo(-20, -40 + hairWave, -25, -32 - hairWave * 0.6);
        ctx.stroke();

        ctx.fillStyle = "#f43f5e";
        ctx.beginPath();
        ctx.arc(-10, -41, 3.6, 0, Math.PI * 2);
        ctx.fill();

        // Piernas con tenis blancos
        const legSwing = jessica.onGround
          ? Math.sin(jessica.runPhase) * (app.state.mode === "idle" ? 2 : 9.5)
          : 7.5;

        ctx.strokeStyle = "#1e1b4b";
        ctx.lineWidth = 5.5;
        ctx.lineCap = "round";

        const backFootX = -4 - legSwing;
        const backFootY = jessica.onGround ? -3 : -8;
        ctx.beginPath();
        ctx.moveTo(-4, -14);
        ctx.lineTo(backFootX, backFootY);
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        drawRoundedRect(backFootX - 3, backFootY - 2, 9, 4.5, 2.2);

        const frontFootX = 5 + legSwing;
        const frontFootY = jessica.onGround ? -3 : -12;
        ctx.beginPath();
        ctx.moveTo(4, -14);
        ctx.lineTo(frontFootX, frontFootY);
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        drawRoundedRect(frontFootX - 3, frontFootY - 2, 9, 4.5, 2.2);

        // Falda morada y top fucsia
        ctx.fillStyle = "#7e22ce";
        ctx.beginPath();
        ctx.moveTo(-10, -19);
        ctx.lineTo(10, -19);
        ctx.lineTo(14, -10);
        ctx.lineTo(-14, -10);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#ec4899";
        drawRoundedRect(-11, -32, 22, 16, 7);
        ctx.fillStyle = "#fbcfe8";
        drawRoundedRect(-9, -31, 18, 4, 2);

        // Brazo
        ctx.strokeStyle = "#f9a8d4";
        ctx.lineWidth = 4.6;
        ctx.beginPath();
        ctx.moveTo(0, -25);
        ctx.lineTo(jessica.onGround ? -legSwing * 0.65 : 10, jessica.onGround ? -16 : -31);
        ctx.stroke();

        // Cabeza y cabello
        ctx.fillStyle = "#fde68a";
        ctx.beginPath();
        ctx.arc(0, -40, 12.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#4a2511";
        ctx.beginPath();
        ctx.arc(0, -42, 12.6, Math.PI * 0.95, Math.PI * 2.02);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-7, -40, 4.5, 7, 0.25, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#f472b6";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, -42, 11.4, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();

        // Rostro alegre
        ctx.fillStyle = "#0f172a";
        if (jessica.blinkTimer < 0) {
          ctx.fillRect(2.5, -40, 5.5, 2);
        } else {
          ctx.beginPath();
          ctx.arc(5, -40, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(5.7, -40.8, 0.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(7, -42.2);
          ctx.lineTo(9.2, -43.4);
          ctx.stroke();
        }

        ctx.fillStyle = "rgba(244, 63, 94, 0.38)";
        ctx.beginPath();
        ctx.arc(2, -35.5, 2.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#9f1239";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(4, -36, 2.8, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();

        ctx.restore();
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

        // Burbujas del pensamiento saliendo de la cabeza de OMAM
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

        // Texto: "Jessika la Inalcanzable" + corazón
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

app.characters = { drawPlayer, drawJessica, drawThoughtBubble };

})();
