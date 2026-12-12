/* OMAM y Jessika V - Escenario: cielo, suelo y ambiente de cada capitulo */
(() => {
  const app = (window.OMAM = window.OMAM || {});

const { W, H, GROUND_Y } = app.CONFIG;
const { ctx } = app.dom;
const { clouds, skyBirds, nightStars } = app.world;
const drawRoundedRect = (x, y, w, h, r) => app.utils.drawRoundedRect(ctx, x, y, w, h, r);
const drawHeartShape = (x, y, size, color) => app.utils.drawHeartShape(ctx, x, y, size, color);

      // Ambiente propio de cada capítulo: pétalos, corazones, luciérnagas, nieve...
      function drawAmbient(ambient) {
        if (!ambient) return;
        ctx.save();

        if (ambient.type === "petals" || ambient.type === "snow") {
          const count = ambient.type === "snow" ? 32 : 18;
          for (let i = 0; i < count; i++) {
            const speed = 24 + (i % 5) * 9;
            const x = (i * 89 + Math.sin(app.state.time * 0.9 + i * 1.7) * 26 + W + 40) % (W + 40) - 20;
            const y = ((app.state.time * speed + i * 57) % (GROUND_Y + 40)) - 20;
            ctx.globalAlpha = 0.5 + 0.4 * Math.abs(Math.sin(app.state.time * 0.8 + i));
            ctx.fillStyle = ambient.color;
            if (ambient.type === "snow") {
              ctx.beginPath();
              ctx.arc(x, y, 1.4 + (i % 3) * 1.1, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.save();
              ctx.translate(x, y);
              ctx.rotate(app.state.time * (0.7 + (i % 4) * 0.25) + i);
              ctx.beginPath();
              ctx.ellipse(0, 0, 4.5, 2.4, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
        } else if (ambient.type === "hearts") {
          for (let i = 0; i < 12; i++) {
            const speed = 18 + (i % 4) * 7;
            const x = (i * 107 + Math.sin(app.state.time * 0.8 + i * 2.1) * 22 + W + 40) % (W + 40) - 20;
            const y = GROUND_Y - ((app.state.time * speed + i * 47) % (GROUND_Y + 30));
            ctx.globalAlpha = 0.35 + 0.35 * Math.abs(Math.sin(app.state.time + i));
            drawHeartShape(x, y, 9 + (i % 3) * 3, ambient.color);
          }
        } else if (ambient.type === "fireflies" || ambient.type === "sparks") {
          for (let i = 0; i < 22; i++) {
            const x = (i * 157 + Math.sin(app.state.time * 0.6 + i) * 38 + W) % W;
            const y = 80 + ((i * 73 + Math.cos(app.state.time * 0.5 + i * 1.3) * 26 + (GROUND_Y - 120)) % (GROUND_Y - 100));
            const glow = 0.3 + 0.7 * Math.abs(Math.sin(app.state.time * 1.4 + i));
            ctx.globalAlpha = glow;
            ctx.fillStyle = ambient.color;
            ctx.beginPath();
            ctx.arc(x, y, ambient.type === "sparks" ? 1.8 : 2.2, 0, Math.PI * 2);
            ctx.fill();
            if (ambient.type === "fireflies") {
              ctx.globalAlpha = glow * 0.22;
              ctx.beginPath();
              ctx.arc(x, y, 6.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else if (ambient.type === "bubbles") {
          for (let i = 0; i < 14; i++) {
            const speed = 14 + (i % 4) * 6;
            const x = (i * 131 + Math.sin(app.state.time * 0.7 + i * 2.2) * 16 + W) % W;
            const y = GROUND_Y - ((app.state.time * speed + i * 41) % (GROUND_Y + 20));
            ctx.globalAlpha = 0.15 + 0.25 * Math.abs(Math.sin(app.state.time + i));
            ctx.strokeStyle = ambient.color;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(x, y, 3 + (i % 4) * 2.2, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else if (ambient.type === "meteors") {
          for (let i = 0; i < 5; i++) {
            const period = 3.6 + (i % 3) * 1.2;
            const prog = ((app.state.time + i * 1.9) % period) / period;
            if (prog > 0.22) continue;
            const x = W * (0.35 + i * 0.12) + prog * 220;
            const y = 26 + (i % 4) * 30 + prog * 110;
            ctx.globalAlpha = (1 - prog / 0.22) * 0.9;
            ctx.strokeStyle = ambient.color;
            ctx.lineWidth = 2;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x - 26, y - 13);
            ctx.stroke();
          }
        }

        ctx.restore();
      }

      function drawBackground() {
        const t = app.THEMES[app.state.themeKey];

        // Cielo degradado según el escenario romántico
        const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
        sky.addColorStop(0, t.sky[0]);
        sky.addColorStop(0.6, t.sky[1]);
        sky.addColorStop(1, t.sky[2]);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, GROUND_Y);

        // Estrellas titilantes en escenario nocturno
        if (t.isNight) {
          for (const st of nightStars) {
            const alpha = 0.4 + 0.6 * Math.abs(Math.sin(app.state.time * 2.1 + st.phase));
            ctx.fillStyle = `rgba(255, 241, 242, ${alpha.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Sol o luna
        ctx.fillStyle = t.sunHalo;
        ctx.beginPath();
        ctx.arc(690, 74, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = t.sunCore;
        ctx.beginPath();
        ctx.arc(690, 74, 27, 0, Math.PI * 2);
        ctx.fill();

        // Nubes
        ctx.fillStyle = t.cloudColor;
        for (const c of clouds) {
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.scale(c.s, c.s);
          ctx.beginPath();
          ctx.arc(0, 0, 18, 0, Math.PI * 2);
          ctx.arc(18, -6, 22, 0, Math.PI * 2);
          ctx.arc(40, 0, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Aves volando en el cielo (fondo)
        for (const b of skyBirds) {
          const wingY = Math.sin(b.phase) * 5.5;
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.scale(b.s, b.s);
          ctx.strokeStyle = t.birdColor;
          ctx.lineWidth = 2.4;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          ctx.moveTo(-11, -wingY);
          ctx.quadraticCurveTo(-5, -4 - wingY * 0.5, 0, 0);
          ctx.quadraticCurveTo(5, -4 - wingY * 0.5, 11, -wingY);
          ctx.stroke();
          ctx.restore();
        }

        // Colinas en paralaje
        ctx.fillStyle = t.hillFar;
        for (let x = -app.state.hillOffsetFar; x < W + 320; x += 320) {
          ctx.beginPath();
          ctx.moveTo(x, GROUND_Y);
          ctx.quadraticCurveTo(x + 90, GROUND_Y - 76, x + 190, GROUND_Y);
          ctx.fill();
        }

        ctx.fillStyle = t.hillNear;
        for (let x = -app.state.hillOffsetNear; x < W + 260; x += 260) {
          ctx.beginPath();
          ctx.moveTo(x - 40, GROUND_Y);
          ctx.quadraticCurveTo(x + 60, GROUND_Y - 48, x + 160, GROUND_Y);
          ctx.fill();
        }

        drawAmbient(t.ambient);
      }

      function drawGround() {
        const t = app.THEMES[app.state.themeKey];
        ctx.fillStyle = t.grassTop;
        ctx.fillRect(0, GROUND_Y, W, 14);
        ctx.fillStyle = t.grassEdge;
        ctx.fillRect(0, GROUND_Y + 11, W, 4);

        ctx.fillStyle = t.dirt;
        ctx.fillRect(0, GROUND_Y + 15, W, H - GROUND_Y - 15);

        ctx.fillStyle = t.dirtSpot;
        for (let x = -app.state.groundOffset; x < W + 48; x += 48) {
          drawRoundedRect(x + 6, GROUND_Y + 24, 18, 6, 3);
          drawRoundedRect(x + 28, GROUND_Y + 40, 12, 5, 2.5);
        }

        ctx.fillStyle = t.grassBlade;
        for (let x = -app.state.groundOffset; x < W + 48; x += 48) {
          ctx.fillRect(x + 12, GROUND_Y + 3, 6, 4);
          ctx.fillRect(x + 34, GROUND_Y + 5, 8, 3);
        }
      }

app.scenery = { drawAmbient, drawBackground, drawGround };

})();
