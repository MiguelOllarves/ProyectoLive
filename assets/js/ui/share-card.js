/* José y Jessika V - Generador de Tarjeta PNG Vertical 1080x1920 para Estados/TikTok/IG */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function drawMiniHeart(ctx, x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.35);
    ctx.bezierCurveTo(-size * 0.65, -size * 0.25, -size * 0.9, size * 0.45, 0, size * 1.05);
    ctx.bezierCurveTo(size * 0.9, size * 0.45, size * 0.65, -size * 0.25, 0, size * 0.35);
    ctx.fill();
    ctx.restore();
  }

  function buildStoryCanvas() {
    const W = 1080;
    const H = 1920;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");

    const names = app.profile ? app.profile.get() : { he: "José", she: "Jessika V", sheShort: "Jessika" };
    const score = app.state.lastRunScore || app.state.bestScore || 0;
    const best = Math.max(score, app.state.bestScore || 0);
    const isRecord = score > 0 && score >= best;
    const level = app.state.level || 1;
    const maxCombo = app.state.maxCombo || 1;
    const wallet = app.state.wallet || 0;
    const skin = (app.SKINS && app.SKINS[app.state.activeSkin]) || { icon: "🧢", name: "Capitán TI" };
    const shareUrl = app.profile ? app.profile.buildShareUrl(names.he, names.she) : window.location.href;
    const shortUrl = shareUrl.replace(/^https?:\/\//, "").slice(0, 48);

    // 1. Fondo noche romantica violeta-rosa-dorado
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#120521");
    bg.addColorStop(0.45, "#230a3c");
    bg.addColorStop(0.85, "#3a104c");
    bg.addColorStop(1, "#120521");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Nebulosas luminosas
    const glow1 = ctx.createRadialGradient(220, 340, 20, 220, 340, 420);
    glow1.addColorStop(0, "rgba(244, 63, 94, 0.32)");
    glow1.addColorStop(1, "rgba(244, 63, 94, 0)");
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, W, H);

    const glow2 = ctx.createRadialGradient(860, 1460, 20, 860, 1460, 460);
    glow2.addColorStop(0, "rgba(192, 132, 252, 0.3)");
    glow2.addColorStop(1, "rgba(192, 132, 252, 0)");
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, W, H);

    // Estrellas y corazones decorativos
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 239 + 71) % 980) + 50;
      const sy = ((i * 389 + 113) % 1780) + 70;
      const r = 2 + (i % 4);
      ctx.fillStyle = i % 3 === 0 ? "rgba(251, 191, 36, 0.6)" : "rgba(255, 255, 255, 0.45)";
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    drawMiniHeart(ctx, 130, 240, 24, "rgba(244, 114, 182, 0.38)");
    drawMiniHeart(ctx, 940, 380, 30, "rgba(251, 191, 36, 0.34)");
    drawMiniHeart(ctx, 160, 1520, 28, "rgba(192, 132, 252, 0.35)");
    drawMiniHeart(ctx, 920, 1620, 26, "rgba(244, 63, 94, 0.38)");

    // Marco interior elegante
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 4;
    roundRect(ctx, 42, 42, W - 84, H - 84, 54);
    ctx.stroke();

    // 2. Badge Creado por MAOM IA
    ctx.fillStyle = "rgba(251, 191, 36, 0.14)";
    roundRect(ctx, W / 2 - 260, 108, 520, 68, 34);
    ctx.fill();
    ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.font = '800 30px "Outfit", system-ui, sans-serif';
    ctx.fillStyle = "#fde68a";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✨ CREADO POR MAOM IA ✨", W / 2, 143);

    // 3. Título de la pareja
    ctx.font = '700 44px "Outfit", system-ui, sans-serif';
    ctx.fillStyle = "#f9a8d4";
    ctx.fillText("Una historia de amor sin fin", W / 2, 248);

    const titleGrad = ctx.createLinearGradient(220, 300, 860, 390);
    titleGrad.addColorStop(0, "#ffffff");
    titleGrad.addColorStop(0.5, "#fde68a");
    titleGrad.addColorStop(1, "#f472b6");
    ctx.font = '900 94px "Fredoka", "Outfit", system-ui, sans-serif';
    ctx.fillStyle = titleGrad;
    ctx.fillText(`${names.he} y ${names.she}`, W / 2, 342);

    // 4. Sello viral / cómico
    const stampText = isRecord
      ? "👑 ¡NUEVO RÉCORD INALCANZABLE! 👑"
      : `🚗💨 ¡${names.sheShort.toUpperCase()} SE FUE EN CARRO! 💔`;
    ctx.fillStyle = isRecord ? "rgba(251, 191, 36, 0.2)" : "rgba(225, 29, 72, 0.24)";
    roundRect(ctx, 110, 434, W - 220, 86, 43);
    ctx.fill();
    ctx.strokeStyle = isRecord ? "#fbbf24" : "#fb7185";
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.font = '900 36px "Outfit", system-ui, sans-serif';
    ctx.fillStyle = isRecord ? "#fef08a" : "#ffe4e6";
    ctx.fillText(stampText, W / 2, 479);

    // 5. Tarjeta central de Puntaje Gigante
    ctx.fillStyle = "rgba(18, 6, 36, 0.82)";
    roundRect(ctx, 94, 578, W - 188, 640, 48);
    ctx.fill();
    ctx.strokeStyle = "rgba(244, 114, 182, 0.45)";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.font = '800 34px "Outfit", system-ui, sans-serif';
    ctx.fillStyle = "#f9a8d4";
    ctx.fillText("MI PUNTAJE OFICIAL", W / 2, 654);

    const scoreGrad = ctx.createLinearGradient(0, 690, 0, 880);
    scoreGrad.addColorStop(0, "#fef08a");
    scoreGrad.addColorStop(0.6, "#fbbf24");
    scoreGrad.addColorStop(1, "#f43f5e");
    ctx.font = '900 186px "Fredoka", "Outfit", system-ui, sans-serif';
    ctx.fillStyle = scoreGrad;
    ctx.fillText(String(score), W / 2, 804);

    ctx.font = '700 32px "Outfit", system-ui, sans-serif';
    ctx.fillStyle = "#e2e8f0";
    ctx.fillText(`Récord personal: ${best} pts · Skin: ${skin.icon} ${skin.name}`, W / 2, 926);

    // 3 Píldoras de estadísticas
    const stats = [
      { label: "NIVEL", val: `Nv. ${level}`, color: "#38bdf8" },
      { label: "COMBO MÁX", val: `x${maxCombo} 🔥`, color: "#f97316" },
      { label: "CORAZONES", val: `${wallet} ♥`, color: "#f472b6" }
    ];
    const pillW = 266;
    const gap = 26;
    const startX = (W - (pillW * 3 + gap * 2)) / 2;
    stats.forEach((st, idx) => {
      const px = startX + idx * (pillW + gap);
      const py = 994;
      ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
      roundRect(ctx, px, py, pillW, 154, 28);
      ctx.fill();
      ctx.strokeStyle = st.color;
      ctx.lineWidth = 2.8;
      ctx.stroke();

      ctx.font = '800 24px "Outfit", system-ui, sans-serif';
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText(st.label, px + pillW / 2, py + 48);

      ctx.font = '900 44px "Fredoka", "Outfit", system-ui, sans-serif';
      ctx.fillStyle = st.color;
      ctx.fillText(st.val, px + pillW / 2, py + 106);
    });

    // 6. Ilustración minimalista de persecución en la pista
    const trackY = 1444;
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    roundRect(ctx, 110, trackY, W - 220, 14, 7);
    ctx.fill();

    // Silueta simpática de José corriendo (izquierda) y Jessika / Carro (derecha)
    ctx.font = "96px system-ui, sans-serif";
    ctx.fillText("🏃‍♂️", 290, trackY - 58);
    ctx.font = "54px system-ui, sans-serif";
    ctx.fillText("💨  ♥  ♥", 480, trackY - 64);
    ctx.font = "96px system-ui, sans-serif";
    ctx.fillText(isRecord ? "💃📱" : "🚗💨", 740, trackY - 58);

    ctx.font = '700 34px "Outfit", system-ui, sans-serif';
    ctx.fillStyle = "#fbcfe8";
    ctx.fillText(`«${names.sheShort} la Inalcanzable ♥»`, W / 2, trackY + 74);

    // 7. Llamado viral inferior
    ctx.fillStyle = "rgba(244, 63, 94, 0.18)";
    roundRect(ctx, 108, 1600, W - 216, 206, 38);
    ctx.fill();
    ctx.strokeStyle = "rgba(251, 191, 36, 0.5)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.font = '900 42px "Fredoka", "Outfit", system-ui, sans-serif';
    ctx.fillStyle = "#ffffff";
    ctx.fillText("¿PUEDES SUPERAR MI RÉCORD? 🔥", W / 2, 1668);

    ctx.font = '700 28px "Outfit", system-ui, sans-serif';
    ctx.fillStyle = "#fde68a";
    ctx.fillText("Juega gratis desde tu celular o personaliza los nombres:", W / 2, 1724);

    ctx.font = '700 24px monospace';
    ctx.fillStyle = "#f9a8d4";
    ctx.fillText(shortUrl, W / 2, 1768);

    return c;
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function generateAndShare() {
    const toast = app.site && app.site.showToast;
    const names = app.profile ? app.profile.get() : { he: "José", she: "Jessika V" };
    const score = app.state.lastRunScore || app.state.bestScore || 0;
    const cardCanvas = buildStoryCanvas();
    const filename = `record-${names.he.toLowerCase().replace(/[^a-z0-9]+/g, "")}-${score}.png`;

    cardCanvas.toBlob(async (blob) => {
      if (!blob) {
        if (toast) toast("No se pudo generar la tarjeta.");
        return;
      }

      const file = new File([blob], filename, { type: "image/png" });
      const text = `🔥 Hice ${score} puntos en "${names.he} y ${names.she}" (Creado por MAOM IA). ¿Puedes superarme?`;

      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            title: `${names.he} y ${names.she} — Récord ${score} pts`,
            text,
            files: [file]
          });
          if (toast) toast("📸 ¡Tarjeta lista para tu Estado o TikTok!");
          return;
        } catch {
          // Si cancela o falla compartir nativo, descargamos el PNG directamente
        }
      }

      downloadBlob(blob, filename);
      if (toast) toast("📸 ¡Tarjeta PNG descargada! Súbela a tu Estado o TikTok 🔥");
    }, "image/png");
  }

  app.shareCard = { generateAndShare };
})();
