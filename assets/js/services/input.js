/* José y Jessika V - Entrada unificada: teclado, puntero y gamepad */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  let gameVisible = true;
  let padConnected = false;
  let padPrevAction = false;

  function setPadStatus(connected) {
    if (padConnected === connected) return;
    padConnected = connected;
    if (!app.dom.padStatusEl) return;
    app.dom.padStatusEl.textContent = connected ? "🎮 Control conectado" : "🎮 Control no detectado";
    app.dom.padStatusEl.classList.toggle("connected", connected);
  }

  function isFormField(target) {
    if (!target) return false;
    const tag = target.tagName ? target.tagName.toLowerCase() : "";
    return tag === "select" || tag === "input" || tag === "textarea" || target.isContentEditable;
  }

  function init() {
    const { stage, startBtn } = app.dom;

    if ("IntersectionObserver" in window && stage) {
      const stageObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          gameVisible = entry.isIntersecting;
        }
      }, { threshold: 0.25 });
      stageObserver.observe(stage);
    }

    window.addEventListener("keydown", (e) => {
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        if (isFormField(e.target)) return;
        if (!gameVisible && app.state.mode !== "playing") return;
        e.preventDefault();
        if (!e.repeat) app.engine.press();
      }
    });

    window.addEventListener("keyup", (e) => {
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        app.engine.release();
      }
    });

    if (stage) {
      stage.addEventListener("pointerdown", (e) => {
        if (e.target === startBtn) return;
        app.engine.press();
      });
    }

    window.addEventListener("pointerup", () => app.engine.release());

    if (startBtn) {
      startBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        app.engine.start();
      });
    }

    window.addEventListener("gamepadconnected", () => setPadStatus(true));
    window.addEventListener("gamepaddisconnected", () => setPadStatus(false));
  }

  function pollGamepad() {
    if (!navigator.getGamepads) return;
    if (!gameVisible && app.state.mode !== "playing") {
      padPrevAction = false;
      return;
    }

    const pads = navigator.getGamepads();
    let action = false;
    let anyPad = false;

    for (const pad of pads) {
      if (!pad) continue;
      anyPad = true;

      const pressed = (i) => {
        const button = pad.buttons[i];
        return !!button && (button.pressed || button.value > 0.5);
      };

      if (
        pressed(0) || pressed(1) || pressed(2) || pressed(3) ||
        pressed(4) || pressed(5) || pressed(6) || pressed(7) ||
        pressed(9) || pressed(10) || pressed(12)
      ) {
        action = true;
      }

      if (pad.axes[1] < -0.45 || pad.axes[7] < -0.45) {
        action = true;
      }
    }

    if (anyPad) setPadStatus(true);

    if (action && !padPrevAction) app.engine.press();
    else if (!action && padPrevAction) app.engine.release();
    padPrevAction = action;
  }

  app.input = { init, pollGamepad, isGameVisible: () => gameVisible };
})();
