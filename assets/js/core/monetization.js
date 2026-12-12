/* José y Jessika V - Configuracion y motor de monetizacion real (Servicios, VIP y Patrocinio) */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  // CONFIGURA AQUI TUS DATOS REALES PARA EMPEZAR A COBRAR HOY:
  const MONETIZATION_CONFIG = Object.freeze({
    // Coloca tu numero con codigo de pais sin + ni espacios (ej: "584121234567"). Vacio abre compartir por WhatsApp.
    whatsappNumber: "",
    // Opcional: tu enlace de PayPal.me, Buy Me a Coffee, Mercado Pago o Ko-fi
    paymentLink: "",
    // Codigos VIP validos para entregar a quienes te paguen por Pago Movil, Zelle o PayPal
    vipCodes: Object.freeze(["VIPMAOM2026", "MAOMORO", "AMORVIP"]),
    // Patrocinador actual en el espacio de "Anuncio / Patrocinio Recompensado" (puedes vender este espacio a comercios locales!)
    sponsor: Object.freeze({
      brand: "MAOM IA Studio",
      tagline: "¿Quieres un videojuego personalizado de tu historia de amor o con la marca de tu negocio?",
      cta: "Encargar mi versión ($15 USD)",
      waitSeconds: 4
    }),
    packages: Object.freeze([
      Object.freeze({
        id: "pareja",
        name: "Edición Pareja",
        price: "$15 USD",
        badge: "Más vendido ♥",
        desc: "Regalo único instalable en celular con sus nombres, frases internas y dedicatoria.",
        features: [
          "Sus nombres, chistes internos y 5 detalles personalizados",
          "Enlace propio listo para abrir e instalar como app (PWA)",
          "Tarjeta de récord personalizada para estados de WhatsApp",
          "Entrega rápida en 24 horas"
        ],
        waText: "Hola! Quiero encargar la *Edición Pareja ($15 USD)* del juego personalizado para celular."
      }),
      Object.freeze({
        id: "creador",
        name: "Edición Viral / Creador",
        price: "$35 USD",
        badge: "Para TikTok / Reels",
        desc: "Juego completo adaptado a tu marca personal, personajes y dinámica viral.",
        features: [
          "Personajes y diálogos 100% diseñados a medida",
          "Botón de reto viral y enlaces a tus redes sociales",
          "Intro animada con tu logo y marca",
          "Código fuente + publicación en Vercel"
        ],
        waText: "Hola! Me interesa la *Edición Viral / Creador ($35 USD)* para mis redes."
      }),
      Object.freeze({
        id: "negocio",
        name: "Edición Negocio / Promo",
        price: "$90 USD",
        badge: "Empresas",
        desc: "Mini-juego promocional con tu logo y cupones de descuento para atraer clientes.",
        features: [
          "Branding completo (logo, colores y productos como obstáculos/premios)",
          "Cupón automático al superar un puntaje objetivo",
          "Espacio de patrocinio y enlace directo a tu WhatsApp de ventas",
          "Ideal para cafeterías, tiendas, barberías y eventos"
        ],
        waText: "Hola! Quiero cotizar la *Edición Negocio / Promo ($90 USD)* para promocionar mi marca."
      })
    ])
  });

  let rewardOverlayEl = null;
  let rewardInterval = null;

  function buildWhatsAppUrl(message) {
    const phone = MONETIZATION_CONFIG.whatsappNumber.replace(/\D/g, "");
    const base = phone ? `https://wa.me/${phone}` : "https://wa.me/";
    return `${base}?text=${encodeURIComponent(message)}`;
  }

  function openSalesWhatsApp(message) {
    window.open(buildWhatsAppUrl(message), "_blank", "noopener,noreferrer");
  }

  function redeemVipCode(rawCode) {
    const code = String(rawCode || "").trim().toUpperCase();
    if (!code) return { ok: false, message: "Escribe tu código VIP primero." };

    if (!MONETIZATION_CONFIG.vipCodes.includes(code)) {
      return { ok: false, message: "Código no válido. Solicita tu Pase VIP por WhatsApp." };
    }

    const alreadyVip = app.storage.isVip();
    app.storage.setVip(true);

    // Desbloquea TODAS las skins y los 5 detalles + bono de 2000 corazones la primera vez
    if (app.SKIN_KEYS) {
      for (const s of app.SKIN_KEYS) app.storage.unlockSkin(s);
    }
    if (app.GIFT_KEYS) {
      for (const g of app.GIFT_KEYS) app.storage.unlockGift(g);
    }
    let wallet = app.storage.getWallet();
    if (!alreadyVip) {
      wallet = app.storage.addWallet(2000);
      app.state.wallet = wallet;
      window.dispatchEvent(new CustomEvent("jose:walletchange", { detail: { wallet } }));
    }

    window.dispatchEvent(new CustomEvent("jose:vipunlocked", { detail: { wallet, firstTime: !alreadyVip } }));
    return {
      ok: true,
      message: alreadyVip
        ? "👑 ¡Tu Pase VIP ya está activo con todo desbloqueado!"
        : "👑 ¡PASE VIP ACTIVADO! +2,000 ♥, todas las skins y todos los detalles desbloqueados."
    };
  }

  // Abstraccion lista para SDK de anuncios recompensados (CrazyGames, GameDistribution, AdSense H5) o Patrocinio local
  function requestRewarded(reason, onSuccess, onCancel) {
    // Hook futuro si conectas CrazyGames / GameDistribution SDK:
    if (window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.ad) {
      window.CrazyGames.SDK.ad.requestAd("rewarded", {
        adFinished: () => onSuccess && onSuccess(),
        adError: () => showSponsorRewardModal(reason, onSuccess, onCancel)
      });
      return;
    }

    showSponsorRewardModal(reason, onSuccess, onCancel);
  }

  function ensureRewardModal() {
    if (rewardOverlayEl) return rewardOverlayEl;
    const modal = document.createElement("div");
    modal.className = "sponsor-modal hidden";
    modal.id = "sponsorModal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.innerHTML = `
      <div class="sponsor-box">
        <span class="sponsor-tag">⚡ Espacio Patrocinado · Recompensa</span>
        <h3 id="sponsorTitle"></h3>
        <p id="sponsorText"></p>
        <div class="sponsor-timer" id="sponsorTimer"></div>
        <div class="sponsor-actions">
          <button class="btn btn-main" id="sponsorClaimBtn" type="button" disabled>Espera 4s…</button>
          <a class="btn btn-ghost" id="sponsorCtaLink" target="_blank" rel="noopener noreferrer"></a>
          <button class="btn btn-ghost sponsor-cancel" id="sponsorCancelBtn" type="button">Cancelar</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    rewardOverlayEl = modal;
    return modal;
  }

  function showSponsorRewardModal(reason, onSuccess, onCancel) {
    const modal = ensureRewardModal();
    const { sponsor } = MONETIZATION_CONFIG;
    const titleEl = modal.querySelector("#sponsorTitle");
    const textEl = modal.querySelector("#sponsorText");
    const timerEl = modal.querySelector("#sponsorTimer");
    const claimBtn = modal.querySelector("#sponsorClaimBtn");
    const ctaLink = modal.querySelector("#sponsorCtaLink");
    const cancelBtn = modal.querySelector("#sponsorCancelBtn");

    titleEl.textContent = reason === "revive"
      ? `⚡ ¡Frena el carro! — ${sponsor.brand}`
      : `🎁 +200 ♥ Gratis — ${sponsor.brand}`;
    textEl.textContent = sponsor.tagline;
    ctaLink.textContent = sponsor.cta;
    ctaLink.href = MONETIZATION_CONFIG.paymentLink || buildWhatsAppUrl(MONETIZATION_CONFIG.packages[0].waText);

    let left = sponsor.waitSeconds;
    claimBtn.disabled = true;
    claimBtn.textContent = `Desbloqueando en ${left}s…`;
    timerEl.textContent = `Tu recompensa se activa en ${left} segundos`;

    modal.classList.remove("hidden");
    clearInterval(rewardInterval);

    rewardInterval = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        clearInterval(rewardInterval);
        claimBtn.disabled = false;
        claimBtn.textContent = reason === "revive" ? "⚡ ¡REVIVIR AHORA!" : "♥ Reclamar +200 ♥";
        timerEl.textContent = "¡Recompensa lista!";
      } else {
        claimBtn.textContent = `Desbloqueando en ${left}s…`;
        timerEl.textContent = `Tu recompensa se activa en ${left} segundos`;
      }
    }, 1000);

    const cleanup = () => {
      clearInterval(rewardInterval);
      modal.classList.add("hidden");
    };

    claimBtn.onclick = () => {
      if (claimBtn.disabled) return;
      cleanup();
      if (onSuccess) onSuccess();
    };

    cancelBtn.onclick = () => {
      cleanup();
      if (onCancel) onCancel();
    };
  }

  app.MONETIZATION_CONFIG = MONETIZATION_CONFIG;
  app.monetization = {
    buildWhatsAppUrl,
    openSalesWhatsApp,
    redeemVipCode,
    requestRewarded
  };
})();
