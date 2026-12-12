/* José y Jessika V - Objetos: obstaculos, monedas de amor y efectos */
(() => {
  const app = (window.JOSE = window.JOSE || {});

const { GROUND_Y } = app.CONFIG;
const { ctx } = app.dom;
const { heartSparks, particles, popups } = app.world;
const drawRoundedRect = (x, y, w, h, r) => app.utils.drawRoundedRect(ctx, x, y, w, h, r);
const drawHeartShape = (x, y, size, color) => app.utils.drawHeartShape(ctx, x, y, size, color);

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

          // Ala trasera
          ctx.fillStyle = "#c2410c";
          ctx.beginPath();
          ctx.moveTo(-2, -3);
          ctx.quadraticCurveTo(5, -14 + wing * 0.85, 14, -5 + wing * 0.85);
          ctx.lineTo(6, 1);
          ctx.closePath();
          ctx.fill();

          // Plumas de la cola
          ctx.fillStyle = "#ea580c";
          ctx.beginPath();
          ctx.moveTo(14, -2);
          ctx.lineTo(24, -7);
          ctx.lineTo(21, 0);
          ctx.lineTo(24, 6);
          ctx.lineTo(13, 4);
          ctx.closePath();
          ctx.fill();

          // Cuerpo
          ctx.fillStyle = "#f97316";
          ctx.beginPath();
          ctx.ellipse(0, 0, 16, 10, 0, 0, Math.PI * 2);
          ctx.fill();

          // Pecho
          ctx.fillStyle = "#ffedd5";
          ctx.beginPath();
          ctx.ellipse(-4, 4, 10, 5.5, 0.15, 0, Math.PI * 2);
          ctx.fill();

          // Pico
          ctx.fillStyle = "#facc15";
          ctx.beginPath();
          ctx.moveTo(-14, -2);
          ctx.lineTo(-23, 2);
          ctx.lineTo(-14, 5);
          ctx.closePath();
          ctx.fill();

          // Ojo
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(-8, -3, 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#0f172a";
          ctx.beginPath();
          ctx.arc(-9, -3, 1.8, 0, Math.PI * 2);
          ctx.fill();

          // Ala delantera
          ctx.fillStyle = "#fb923c";
          ctx.beginPath();
          ctx.moveTo(-4, 0);
          ctx.quadraticCurveTo(2, -14 + wing, 12, -2 + wing);
          ctx.lineTo(4, 4);
          ctx.closePath();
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

        // Pequeño corazón grabado dentro de la moneda dorada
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

app.props = { drawObstacle, drawCoin, drawEffects };

})();
