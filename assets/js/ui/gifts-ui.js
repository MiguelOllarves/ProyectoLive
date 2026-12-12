/* José y Jessika V - Bandeja de detalles y pensamientos secretos */
(() => {
  const app = (window.JOSE = window.JOSE || {});
  let initialized = false;

  function renderReaction(gift, isFirst) {
    const { giftReactionEl } = app.dom;
    if (!giftReactionEl) return;

    giftReactionEl.textContent = "";
    if (!gift) {
      const p = document.createElement("p");
      p.className = "gift-reaction-idle";
      p.textContent = "Atrapa monedas (+50 ♥) en el juego y envíale un detalle a Jessika V para ver su reacción y activar efectos en carrera.";
      giftReactionEl.appendChild(p);
      return;
    }

    const header = document.createElement("div");
    header.className = "gift-reaction-head";

    const tag = document.createElement("span");
    tag.className = `gift-tone tone-${gift.tone}`;
    tag.textContent = `${gift.icon} ${gift.toneLabel}`;

    const sub = document.createElement("span");
    sub.className = "gift-reaction-bonus";
    sub.textContent = isFirst ? `¡Nuevo pensamiento secreto desbloqueado! · ${gift.bonusLabel}` : `Aura activa: ${gift.bonusLabel}`;

    header.append(tag, sub);

    const quote = document.createElement("blockquote");
    quote.className = "gift-reaction-quote";
    quote.textContent = `«${gift.reaction}»`;

    giftReactionEl.append(header, quote);
  }

  function renderSecretThoughts(unlocked) {
    const { secretThoughtsList } = app.dom;
    if (!secretThoughtsList) return;

    secretThoughtsList.textContent = "";
    for (const key of app.GIFT_KEYS) {
      const gift = app.GIFTS[key];
      const isOpen = unlocked.includes(key);

      const item = document.createElement("article");
      item.className = `secret-card${isOpen ? " unlocked" : " locked"}`;

      const head = document.createElement("div");
      head.className = "secret-head";

      const badge = document.createElement("span");
      badge.className = "secret-badge";
      badge.textContent = isOpen ? `${gift.icon} ${gift.name}` : `🔒 ${gift.name}`;

      const stateTag = document.createElement("span");
      stateTag.className = "secret-state";
      stateTag.textContent = isOpen ? "Revelado ♥" : `${gift.cost} ♥`;

      head.append(badge, stateTag);

      const body = document.createElement("p");
      body.textContent = isOpen
        ? `«${gift.secret}»`
        : `Envíale «${gift.name}» desde la bandeja de detalles para desbloquear este pensamiento secreto de Jessika V.`;

      item.append(head, body);
      secretThoughtsList.appendChild(item);
    }
  }

  function render() {
    const { giftWalletEl, giftProgressEl, giftActiveEl, giftGrid } = app.dom;
    const wallet = app.storage.getWallet();
    const unlocked = app.storage.getUnlockedGifts();
    const activeId = app.storage.getActiveGift();

    if (giftWalletEl) giftWalletEl.textContent = `${wallet} ♥`;
    if (giftProgressEl) giftProgressEl.textContent = `${unlocked.length} / ${app.GIFT_KEYS.length}`;
    if (giftActiveEl) {
      giftActiveEl.textContent = activeId && app.GIFTS[activeId] ? `${app.GIFTS[activeId].icon} ${app.GIFTS[activeId].name}` : "Ninguna";
    }

    if (giftGrid) {
      giftGrid.textContent = "";
      for (const key of app.GIFT_KEYS) {
        const gift = app.GIFTS[key];
        const isUnlocked = unlocked.includes(key);
        const isActive = activeId === key;
        const canAfford = wallet >= gift.cost;

        const card = document.createElement("article");
        card.className = `gift-card${isUnlocked ? " unlocked" : ""}${isActive ? " active" : ""}`;
        card.style.setProperty("--gift-accent", gift.accent);

        const top = document.createElement("div");
        top.className = "gift-top";

        const icon = document.createElement("span");
        icon.className = "gift-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = gift.icon;

        const meta = document.createElement("div");
        meta.className = "gift-top-meta";

        const pill = document.createElement("span");
        pill.className = "gift-pill";
        pill.textContent = isActive ? "Aura activa ♥" : (isUnlocked ? "Desbloqueado ♥" : gift.badge);

        const price = document.createElement("span");
        price.className = "gift-cost";
        price.textContent = isUnlocked ? "Gratis al repetir" : `${gift.cost} ♥`;

        meta.append(pill, price);
        top.append(icon, meta);

        const title = document.createElement("h3");
        title.textContent = gift.name;

        const desc = document.createElement("p");
        desc.className = "gift-desc";
        desc.textContent = gift.desc;

        const bonus = document.createElement("div");
        bonus.className = "gift-bonus";
        bonus.textContent = `✦ ${gift.bonusLabel}`;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `btn gift-btn ${isUnlocked || canAfford ? "btn-main" : "btn-ghost"}`;
        btn.dataset.gift = gift.id;

        if (isActive) {
          btn.textContent = "Volver a enviarle este detalle ♥";
        } else if (isUnlocked) {
          btn.textContent = "Activar aura y enviar ♥";
        } else if (canAfford) {
          btn.textContent = `Enviar detalle (${gift.cost} ♥)`;
        } else {
          btn.textContent = `Faltan ${gift.cost - wallet} ♥`;
          btn.disabled = true;
        }

        card.append(top, title, desc, bonus, btn);
        giftGrid.appendChild(card);
      }
    }

    renderSecretThoughts(unlocked);
  }

  function sendGift(giftId) {
    const gift = app.GIFTS[giftId];
    if (!gift) return;

    const unlocked = app.storage.getUnlockedGifts();
    const firstTime = !unlocked.includes(giftId);
    let wallet = app.storage.getWallet();

    if (firstTime) {
      if (wallet < gift.cost) {
        if (app.site) {
          app.site.showToast(`Te faltan ${gift.cost - wallet} ♥ para «${gift.name}». ¡Sigue atrapando monedas en carrera!`);
        }
        return;
      }
      wallet = app.storage.setWallet(wallet - gift.cost);
      app.storage.unlockGift(giftId);
    }

    const activeGift = app.storage.setActiveGift(giftId);
    render();
    renderReaction(gift, firstTime);

    window.dispatchEvent(new CustomEvent("jose:gift", {
      detail: { gift, firstTime, wallet, activeGift }
    }));
  }

  function init() {
    if (initialized) return;
    initialized = true;

    const activeId = app.storage.getActiveGift();
    render();
    renderReaction(activeId ? app.GIFTS[activeId] : null, false);

    if (app.dom.giftGrid) {
      app.dom.giftGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-gift]");
        if (!btn || btn.disabled) return;
        sendGift(btn.dataset.gift);
      });
    }

    window.addEventListener("jose:walletchange", render);
    window.addEventListener("jose:vipunlocked", render);
  }

  app.giftsUI = { init, render, sendGift };
})();
