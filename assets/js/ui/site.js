/* José y Jessika V - Interacciones de la landing romantica e intro MAOM IA */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  const heartPalette = ["#f43f5e", "#ec4899", "#f472b6", "#c084fc", "#fde047"];
  let toastTimer = null;
  let initialized = false;

  function showToast(message) {
    const { toast } = app.dom;
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3800);
  }

  function createAmbientHearts() {
    const { ambientHearts } = app.dom;
    const reducedMotion = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion || !ambientHearts) return;

    const count = 22;
    for (let i = 0; i < count; i++) {
      const span = document.createElement("span");
      span.className = "floating-heart";
      span.textContent = i % 5 === 0 ? "✦" : "♥";
      span.style.left = `${(i * 4.7 + Math.random() * 4) % 98}%`;
      span.style.fontSize = `${12 + Math.random() * 18}px`;
      span.style.color = heartPalette[i % heartPalette.length];
      span.style.setProperty("--dur", `${12 + Math.random() * 12}s`);
      span.style.setProperty("--delay", `${-Math.random() * 20}s`);
      span.style.setProperty("--sway", `${(Math.random() - 0.5) * 90}px`);
      span.style.setProperty("--alpha", (0.18 + Math.random() * 0.28).toFixed(2));
      ambientHearts.appendChild(span);
    }
  }

  function launchHeartBurst(originX, originY, total = 26) {
    const { burstLayer } = app.dom;
    const reducedMotion = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion || !burstLayer) return;

    for (let i = 0; i < total; i++) {
      const el = document.createElement("span");
      el.className = "burst-heart";
      el.textContent = i % 4 === 0 ? "✨" : "♥";
      el.style.left = `${originX + (Math.random() - 0.5) * 260}px`;
      el.style.top = `${originY + (Math.random() - 0.5) * 40}px`;
      el.style.color = heartPalette[i % heartPalette.length];
      el.style.setProperty("--sz", `${16 + Math.random() * 18}px`);
      el.style.setProperty("--dx", `${(Math.random() - 0.5) * 320}px`);
      el.style.setProperty("--dy", `${-160 - Math.random() * 280}px`);
      el.style.setProperty("--rot", `${(Math.random() - 0.5) * 70}deg`);
      el.style.setProperty("--dur", `${1.3 + Math.random() * 1.1}s`);
      burstLayer.appendChild(el);
      setTimeout(() => el.remove(), 2500);
    }
  }

  function initSplashIntro() {
    const { splashIntro, splashEnterBtn } = app.dom;
    if (!splashIntro) return;

    let dismissed = false;
    const isMobileOrApp = () => {
      const standalone = app.pwa && app.pwa.isStandalone && app.pwa.isStandalone();
      const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      return Boolean(standalone || coarse || window.innerWidth <= 900);
    };

    const closeSplash = (userTapped) => {
      if (dismissed) return;
      dismissed = true;
      splashIntro.classList.add("hidden");
      document.body.classList.remove("splash-open");
      if (app.audio) app.audio.ensureAudio();

      if (isMobileOrApp() && app.input && app.input.toggleFullscreen) {
        // Entra directo a pantalla completa horizontal como un juego móvil real
        app.input.toggleFullscreen(true);
      } else if (userTapped) {
        const jugar = document.getElementById("jugar");
        if (jugar) jugar.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      setTimeout(() => {
        splashIntro.setAttribute("aria-hidden", "true");
      }, 450);
    };

    document.body.classList.add("splash-open");

    if (splashEnterBtn) {
      splashEnterBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        closeSplash(true);
      });
    }

    splashIntro.addEventListener("click", (e) => {
      if (e.target.closest("[data-install-pwa]")) return;
      closeSplash(true);
    });

    window.addEventListener("keydown", (e) => {
      if (!dismissed && (e.code === "Enter" || e.code === "Space" || e.code === "Escape")) {
        e.preventDefault();
        closeSplash(false);
      }
    });

    setTimeout(() => closeSplash(false), 3800);
  }

  function initNavigation() {
    const { nav, navToggle, navLinks } = app.dom;
    if (!nav || !navToggle || !navLinks) return;

    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });

    navLinks.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });

    window.addEventListener("scroll", () => {
      nav.classList.toggle("scrolled", window.scrollY > 12);
    }, { passive: true });
  }

  function initReveal() {
    const revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        }
      }, { threshold: 0.14 });
      revealEls.forEach((el) => revealObserver.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("visible"));
    }
  }

  function init() {
    if (initialized) return;
    initialized = true;

    initSplashIntro();
    createAmbientHearts();
    initNavigation();
    initReveal();

    if (app.dom.loveRainBtn) {
      app.dom.loveRainBtn.addEventListener("click", (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        launchHeartBurst(rect.left + rect.width / 2, rect.top, 30);
        showToast("♥ ¡Lluvia de corazones para el Capitán José y la Primera Teniente Jessika V!");
      });
    }

    window.addEventListener("jose:themechange", (e) => {
      showToast(`♥ Escenario activado: ${e.detail.name}`);
    });

    window.addEventListener("jose:newrecord", (e) => {
      launchHeartBurst(window.innerWidth / 2, window.innerHeight * 0.6, 28);
      showToast(`♥ ¡Nuevo récord en José y Jessika V: ${e.detail.score} puntos!`);
    });

    window.addEventListener("jose:gift", (e) => {
      const detail = e && e.detail ? e.detail : null;
      if (!detail || !detail.gift) return;
      launchHeartBurst(window.innerWidth / 2, window.innerHeight * 0.55, detail.firstTime ? 30 : 18);
      showToast(`${detail.gift.icon} Jessika V: «${detail.gift.reaction}»`);
    });

    window.addEventListener("jose:dailyclaimed", (e) => {
      const d = e && e.detail ? e.detail : null;
      if (!d) return;
      launchHeartBurst(window.innerWidth / 2, window.innerHeight * 0.52, 26);
      showToast(`🎁 ¡Racha Día ${d.day}! +${d.reward} ♥ añadidos a tu cartera.`);
    });

    window.addEventListener("jose:vipunlocked", (e) => {
      const d = e && e.detail ? e.detail : null;
      launchHeartBurst(window.innerWidth / 2, window.innerHeight * 0.5, 42);
      if (d && d.firstTime) {
        showToast("👑 ¡PASE VIP ACTIVADO! +2,000 ♥, todas las skins y detalles desbloqueados.");
      }
    });

    if (app.dom.year) {
      app.dom.year.textContent = new Date().getFullYear();
    }
  }

  app.site = { init, showToast, launchHeartBurst };
})();
