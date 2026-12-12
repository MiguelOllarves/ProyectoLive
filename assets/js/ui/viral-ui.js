/* José y Jessika V - Viralidad: reto por WhatsApp y personalizador ?el=...&ella=... */
(() => {
  const app = (window.JOSE = window.JOSE || {});
  let initialized = false;

  function openWhatsApp(text) {
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        if (app.site) app.site.showToast(successMsg);
        return true;
      }
    } catch {
      /* fallback abajo */
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      if (app.site) app.site.showToast(successMsg);
    } catch {
      if (app.site) app.site.showToast(`Copia este enlace: ${text}`);
    }
    ta.remove();
    return true;
  }

  function buildChallengeMessage() {
    const { he, she, sheShort } = app.profile.get();
    const score = app.state.lastRunScore || Math.floor(app.state.score) + app.state.bonusScore;
    const level = app.state.level || 1;
    const combo = app.state.maxCombo || 1;
    const link = app.profile.buildShareUrl(he, she);

    return `🔥 ¡Llegué al Nivel ${level} con ${score} pts (Combo x${combo}) corriendo como ${he} tras ${she}… y llegó otro en carro y se la llevó diciendo «¡PERDISTE!» 🚗💔 ¿Puedes superar mi récord? Juégalo aquí: ${link}`;
  }

  function buildCustomInviteMessage(he, she, link) {
    return `💘 ¡Hice este videojuego con nuestros nombres! Corre como ${he} detrás de ${she} esquivando zombis, fuego y hasta un dinosaurio… si pierdes ¡llega otro en carro y se la lleva! 🚗💔 Pruébalo aquí: ${link}`;
  }

  function syncPreview() {
    const { customHeInput, customSheInput, customPreviewUrl } = app.dom;
    if (!customHeInput || !customSheInput || !customPreviewUrl) return;
    const url = app.profile.buildShareUrl(customHeInput.value, customSheInput.value);
    customPreviewUrl.textContent = url;
  }

  function init() {
    if (initialized) return;
    initialized = true;

    app.profile.applyToDom();

    const {
      challengeBtn, customHeInput, customSheInput,
      customApplyBtn, customCopyBtn, customWaBtn
    } = app.dom;

    if (challengeBtn) {
      challengeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const msg = buildChallengeMessage();
        openWhatsApp(msg);
        if (app.site) app.site.showToast("💬 ¡Abriendo WhatsApp para retar a tus amigos!");
      });
    }

    const p = app.profile.get();
    if (customHeInput) {
      customHeInput.value = p.isCustom ? p.he : "";
      customHeInput.addEventListener("input", syncPreview);
    }
    if (customSheInput) {
      customSheInput.value = p.isCustom ? p.she : "";
      customSheInput.addEventListener("input", syncPreview);
    }
    syncPreview();

    if (customApplyBtn) {
      customApplyBtn.addEventListener("click", () => {
        const updated = app.profile.set(
          customHeInput ? customHeInput.value : "",
          customSheInput ? customSheInput.value : "",
          true
        );
        syncPreview();
        if (app.site) {
          app.site.showToast(`♥ ¡Listo! Ahora juegan ${updated.he} y ${updated.she}.`);
        }
        const jugar = document.getElementById("jugar");
        if (jugar) jugar.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }

    if (customCopyBtn) {
      customCopyBtn.addEventListener("click", () => {
        const he = customHeInput ? customHeInput.value : "";
        const she = customSheInput ? customSheInput.value : "";
        const link = app.profile.buildShareUrl(he, she);
        copyText(link, "📋 ¡Enlace personalizado copiado! Compártelo con tu crush o amigos.");
      });
    }

    if (customWaBtn) {
      customWaBtn.addEventListener("click", () => {
        const heRaw = customHeInput ? customHeInput.value : "";
        const sheRaw = customSheInput ? customSheInput.value : "";
        const updated = app.profile.set(heRaw, sheRaw, true);
        const link = app.profile.buildShareUrl(updated.he, updated.she);
        syncPreview();
        openWhatsApp(buildCustomInviteMessage(updated.he, updated.she, link));
      });
    }
  }

  app.viralUI = { init, buildChallengeMessage, syncPreview };
})();
