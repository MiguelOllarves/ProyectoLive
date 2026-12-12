/* José y Jessika V - Entidades: particulas, corazones y obstaculos */
(() => {
  const app = (window.JOSE = window.JOSE || {});

const { W, GROUND_Y } = app.CONFIG;
const { particles, heartSparks, obstacles, coins } = app.world;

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

      function spawnObstacle() {
        const roll = Math.random();
        let obs;
        if (roll < 0.34) {
          obs = { type: "crate", x: W + 40, w: 36, h: 38 };
        } else if (roll < 0.6) {
          obs = { type: "cactus", x: W + 40, w: 30, h: 52 };
        } else if (roll < 0.78) {
          obs = { type: "double", x: W + 40, w: 56, h: 32 };
        } else {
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
        }
        obstacles.push(obs);

        if (Math.random() < 0.72) {
          const overObstacle = Math.random() < 0.58;
          const topOffset = obs.type === "bird" ? obs.altitude + obs.h : obs.h;
          const coinX = overObstacle
            ? obs.x + obs.w / 2 - (obs.type === "bird" ? 36 : 0)
            : obs.x + obs.w + 115;
          coins.push({
            x: coinX,
            y: overObstacle ? GROUND_Y - topOffset - 50 : GROUND_Y - 34,
            r: 12.5,
            phase: Math.random() * Math.PI * 2,
            collected: false
          });
        }
      }

app.entities = { spawnParticles, spawnHeartSparks, spawnObstacle };

})();
