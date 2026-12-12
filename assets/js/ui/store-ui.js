/* José y Jessika V - Racha diaria 7 dias, Tienda de Skins, Pase VIP, Patrocinio y Paquetes */
(() => {
  const app = (window.JOSE = window.JOSE || {});
  let initialized = false;

  function toast(msg) {
    if (app.site && app.site.showToast) app.site.showToast(msg);
  }

  function renderDaily() {
    const { dailyStrip, dailyClaimBtn, dailyStreakBadge } = app.dom;
    if (!app.retention) return;
    const st = app.retention.getStatus();

    if (dailyStreakBadge) {
      dailyStreakBadge.textContent = st.streak > 0
        ? `🔥 Racha: ${st.streak} ${st.streak === 1 ? "día" : "días"}`
        : "🎁 ¡Empieza tu racha hoy!";
    }

    if (dailyStrip) {
      dailyStrip.textContent = "";
      st.rewards.forEach((amount, idx) => {
        const dayNum = idx + 1;
        const done = st.claimedToday ? dayNum <= st.streak : dayNum < st.nextDay;
        const current = !st.claimedToday && dayNum === st.nextDay;

        const pill = document.createElement("div");
        pill.className = `daily-pill${done ? " is-done" : ""}${current ? " is-current" : ""}`;

        const dLabel = document.createElement("span");
        dLabel.className = "daily-day";
        dLabel.textContent = `Día ${dayNum}`;

        const dVal = document.createElement("strong");
        dVal.textContent = done ? "✓ Listo" : `+${amount} ♥`;

        pill.append(dLabel, dVal);
        dailyStrip.appendChild(pill);
      });
    }

    if (dailyClaimBtn) {
      dailyClaimBtn.disabled = st.claimedToday;
      dailyClaimBtn.textContent = st.claimedToday
        ? "✓ Recompensa de hoy reclamada"
        : `🎁 Reclamar Día ${st.nextDay} (+${st.reward} ♥)`;
    }
  }

  function renderSkins() {
    const { skinGrid } = app.dom;
    if (!skinGrid || !app.SKINS || !app.SKIN_KEYS) return;

    const wallet = app.storage.getWallet();
    const unlocked = app.storage.getUnlockedSkins();
    const activeId = app.storage.getActiveSkin();

    skinGrid.textContent = "";
    for (const key of app.SKIN_KEYS) {
      const skin = app.SKINS[key];
      const isUnlocked = unlocked.includes(key);
      const isActive = activeId === key;
      const canAfford = wallet >= skin.cost;

      const card = document.createElement("article");
      card.className = `skin-card${isUnlocked ? " unlocked" : ""}${isActive ? " active" : ""}`;

      const top = document.createElement("div");
      top.className = "skin-top";

      const icon = document.createElement("span");
      icon.className = "skin-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = skin.icon;

      const swatches = document.createElement("div");
      swatches.className = "skin-swatches";
      swatches.setAttribute("aria-hidden", "true");
      [skin.jacket, skin.cap, skin.scarf].forEach((hex) => {
        const dot = document.createElement("span");
        dot.style.background = hex;
        swatches.appendChild(dot);
      });

      const badge = document.createElement("span");
      badge.className = "skin-badge";
      badge.textContent = isActive ? "Equipada ♥" : skin.badge;

      top.append(icon, swatches, badge);

      const title = document.createElement("h3");
      title.textContent = skin.name;

      const desc = document.createElement("p");
      desc.textContent = skin.desc;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn skin-btn ${isActive ? "btn-ghost" : (isUnlocked || canAfford ? "btn-main" : "btn-ghost")}`;
      btn.dataset.skin = skin.id;

      if (isActive) {
        btn.textContent = "✓ En uso";
        btn.disabled = true;
      } else if (isUnlocked) {
        btn.textContent = "Equipar skin";
      } else if (canAfford) {
        btn.textContent = `Desbloquear (${skin.cost} ♥)`;
      } else {
        btn.textContent = `Faltan ${skin.cost - wallet} ♥`;
        btn.disabled = true;
      }

      card.append(top, title, desc, btn);
      skinGrid.appendChild(card);
    }
  }

  function renderVipStatus() {
    const { vipStatusBadge } = app.dom;
    if (!vipStatusBadge) return;
    const isVip = app.storage.isVip();
    vipStatusBadge.textContent = isVip ? "👑 PASE VIP ACTIVO" : "💎 Pase VIP · Todo desbloqueado";
    vipStatusBadge.classList.toggle("is-vip", isVip);
  }

  function renderBusinessPackages() {
    const { businessPackages } = app.dom;
    if (!businessPackages || !app.MONETIZATION_CONFIG) return;

    businessPackages.textContent = "";
    for (const pkg of app.MONETIZATION_CONFIG.packages) {
      const card = document.createElement("article");
      card.className = `biz-card${pkg.id === "pareja" ? " featured" : ""}`;

      const head = document.createElement("div");
      head.className = "biz-head";

      const badge = document.createElement("span");
      badge.className = "biz-badge";
      badge.textContent = pkg.badge;

      const price = document.createElement("strong");
      price.className = "biz-price";
      price.textContent = pkg.price;

      head.append(badge, price);

      const title = document.createElement("h3");
      title.textContent = pkg.name;

      const desc = document.createElement("p");
      desc.className = "biz-desc";
      desc.textContent = pkg.desc;

      const ul = document.createElement("ul");
      ul.className = "biz-features";
      for (const feat of pkg.features) {
        const li = document.createElement("li");
        li.textContent = feat;
        ul.appendChild(li);
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-wa-lg biz-btn";
      btn.textContent = "💬 Encargar por WhatsApp";
      btn.addEventListener("click", () => {
        app.monetization.openSalesWhatsApp(pkg.waText);
      });

      card.append(head, title, desc, ul, btn);
      businessPackages.appendChild(card);
    }
  }

  function selectSkin(skinId) {
    const skin = app.SKINS && app.SKINS[skinId];
    if (!skin) return;

    const unlocked = app.storage.getUnlockedSkins();
    let wallet = app.storage.getWallet();

    if (!unlocked.includes(skinId)) {
      if (wallet < skin.cost) {
        toast(`Te faltan ${skin.cost - wallet} ♥ para desbloquear «${skin.name}».`);
        return;
      }
      wallet = app.storage.setWallet(wallet - skin.cost);
      app.storage.unlockSkin(skinId);
      app.state.wallet = wallet;
      window.dispatchEvent(new CustomEvent("jose:walletchange", { detail: { wallet } }));
    }

    app.storage.setActiveSkin(skinId);
    app.state.activeSkin = skinId;
    if (app.audio) app.audio.play("gift");
    window.dispatchEvent(new CustomEvent("jose:skinchange", { detail: { skinId, skin } }));
    renderSkins();
    toast(`${skin.icon} Skin equipada: ${skin.name}`);
  }

  function renderAll() {
    renderDaily();
    renderSkins();
    renderVipStatus();
  }

  function init() {
    if (initialized) return;
    initialized = true;

    renderAll();
    renderBusinessPackages();

    const {
      dailyClaimBtn, skinGrid, vipCodeInput, vipRedeemBtn,
      sponsorRewardBtn, reviveBtn, reviveAdBtn, shareCardBtn
    } = app.dom;

    if (dailyClaimBtn) {
      dailyClaimBtn.addEventListener("click", () => {
        if (!app.retention) return;
        const res = app.retention.claim();
        if (res.ok && app.audio) app.audio.play("gift");
        renderAll();
        if (!res.ok) toast(res.message);
      });
    }

    if (skinGrid) {
      skinGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-skin]");
        if (!btn || btn.disabled) return;
        selectSkin(btn.dataset.skin);
      });
    }

    const handleVipRedeem = () => {
      if (!vipCodeInput || !app.monetization) return;
      const res = app.monetization.redeemVipCode(vipCodeInput.value);
      toast(res.message);
      if (res.ok) {
        vipCodeInput.value = "";
        if (app.audio) app.audio.play("level");
        renderAll();
      }
    };

    if (vipRedeemBtn) vipRedeemBtn.addEventListener("click", handleVipRedeem);
    if (vipCodeInput) {
      vipCodeInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          handleVipRedeem();
        }
      });
    }

    if (sponsorRewardBtn && app.monetization) {
      sponsorRewardBtn.addEventListener("click", () => {
        app.monetization.requestRewarded("hearts", () => {
          const wallet = app.storage.addWallet(200);
          app.state.wallet = wallet;
          if (app.audio) app.audio.play("gift");
          window.dispatchEvent(new CustomEvent("jose:walletchange", { detail: { wallet } }));
          if (app.site && app.site.launchHeartBurst) {
            app.site.launchHeartBurst(window.innerWidth / 2, window.innerHeight * 0.55, 24);
          }
          toast("🎁 ¡+200 ♥ acreditados gracias al patrocinador!");
        });
      });
    }

    if (reviveBtn) {
      reviveBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const ok = app.engine && app.engine.revive(false);
        if (!ok) {
          toast(`Necesitas ${app.CONFIG.REVIVE_COST} ♥ para revivir o usa "Revivir Gratis".`);
        }
      });
    }

    if (reviveAdBtn && app.monetization) {
      reviveAdBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        app.monetization.requestRewarded("revive", () => {
          if (app.engine) app.engine.revive(true);
        });
      });
    }

    if (shareCardBtn && app.shareCard) {
      shareCardBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        app.shareCard.generateAndShare();
      });
    }

    window.addEventListener("jose:walletchange", renderAll);
    window.addEventListener("jose:vipunlocked", renderAll);
    window.addEventListener("jose:dailyclaimed", renderDaily);
    window.addEventListener("jose:skinchange", renderSkins);
  }

  app.storeUI = { init, render: renderAll };
})();
