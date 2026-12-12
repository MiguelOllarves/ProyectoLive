/* OMAM y Jessika V - Interacciones de la landing romantica */
(() => {
  const app = (window.OMAM = window.OMAM || {});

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

    createAmbientHearts();
    initNavigation();
    initReveal();

    if (app.dom.loveRainBtn) {
      app.dom.loveRainBtn.addEventListener("click", (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        launchHeartBurst(rect.left + rect.width / 2, rect.top, 30);
        showToast("♥ ¡Lluvia de corazones para el Capitán OMAM y la Primera Teniente Jessika V!");
      });
    }

    window.addEventListener("omam:themechange", (e) => {
      showToast(`♥ Escenario activado: ${e.detail.name}`);
    });

    window.addEventListener("omam:newrecord", (e) => {
      launchHeartBurst(window.innerWidth / 2, window.innerHeight * 0.6, 28);
      showToast(`♥ ¡Nuevo récord en OMAM y Jessika V: ${e.detail.score} puntos!`);
    });

    window.addEventListener("omam:gift", (e) => {
      const detail = e && e.detail ? e.detail : null;
      if (!detail || !detail.gift) return;
      launchHeartBurst(window.innerWidth / 2, window.innerHeight * 0.55, detail.firstTime ? 30 : 18);
      showToast(`${detail.gift.icon} Jessika V: «${detail.gift.reaction}»`);
    });

    if (app.dom.year) {
      app.dom.year.textContent = new Date().getFullYear();
    }
  }

  app.site = { init, showToast, launchHeartBurst };
})();
