/* José y Jessika V - Entrada unificada: teclado, rueda tactil, botones moviles, fullscreen y gamepad */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  let gameVisible = true;
  let padConnected = false;
  let padPrevAction = false;
  let wheelPointerId = null;
  let wheelJumping = false;
  let isFullscreen = false;
  const keyDir = { left: false, right: false };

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

  function syncKeyboardWheel() {
    if (wheelPointerId !== null) return;
    app.state.wheelX = (keyDir.right ? 1 : 0) - (keyDir.left ? 1 : 0);
  }

  function setWheelKnob(dx, dy) {
    const { touchWheelKnob } = app.dom;
    if (!touchWheelKnob) return;
    touchWheelKnob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  }

  function updateWheelFromPoint(clientX, clientY) {
    const { touchWheel } = app.dom;
    if (!touchWheel) return;
    const rect = touchWheel.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = Math.max(24, rect.width * 0.34);

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }

    setWheelKnob(dx, dy);
    app.state.wheelX = Math.max(-1, Math.min(1, dx / maxR));

    // Empujar la rueda hacia arriba salta (igual que un joystick arcade)
    if (dy < -maxR * 0.45) {
      if (!wheelJumping) {
        wheelJumping = true;
        app.engine.press();
      }
    } else if (wheelJumping) {
      wheelJumping = false;
      app.engine.release();
    }
  }

  function resetWheel() {
    wheelPointerId = null;
    app.state.wheelX = 0;
    setWheelKnob(0, 0);
    if (wheelJumping) {
      wheelJumping = false;
      app.engine.release();
    }
  }

  function toggleFullscreen(forceState) {
    const { gameShell, fullscreenBtn } = app.dom;
    if (!gameShell) return;

    const target = typeof forceState === "boolean" ? forceState : !isFullscreen;
    isFullscreen = target;
    document.body.classList.toggle("is-game-fullscreen", isFullscreen);
    gameShell.classList.toggle("is-fullscreen", isFullscreen);

    if (fullscreenBtn) {
      fullscreenBtn.textContent = isFullscreen ? "✕" : "⛶";
      fullscreenBtn.title = isFullscreen ? "Salir de pantalla completa" : "Modo pantalla completa horizontal";
    }

    if (isFullscreen) {
      if (gameShell.requestFullscreen) {
        gameShell.requestFullscreen().catch(() => {});
      }
      if (screen.orientation && screen.orientation.lock) {
        screen.orientation.lock("landscape").catch(() => {});
      }
    } else {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      if (screen.orientation && screen.orientation.unlock) {
        try {
          screen.orientation.unlock();
        } catch {
          /* no soportado */
        }
      }
    }

    setTimeout(() => app.engine.initCanvas(), 80);
  }

  function initTouchControls() {
    const { touchWheel, touchJumpBtn, touchBoostBtn, touchToggleBtn, touchControls } = app.dom;

    if (touchWheel) {
      touchWheel.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        wheelPointerId = e.pointerId;
        if (touchWheel.setPointerCapture) {
          try { touchWheel.setPointerCapture(e.pointerId); } catch {}
        }
        updateWheelFromPoint(e.clientX, e.clientY);
      });

      touchWheel.addEventListener("pointermove", (e) => {
        if (wheelPointerId !== e.pointerId) return;
        e.preventDefault();
        updateWheelFromPoint(e.clientX, e.clientY);
      });

      const endWheel = (e) => {
        if (wheelPointerId !== e.pointerId) return;
        e.preventDefault();
        resetWheel();
      };
      touchWheel.addEventListener("pointerup", endWheel);
      touchWheel.addEventListener("pointercancel", endWheel);
    }

    if (touchJumpBtn) {
      touchJumpBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        touchJumpBtn.classList.add("pressed");
        app.engine.press();
      });

      const endJump = (e) => {
        e.preventDefault();
        e.stopPropagation();
        touchJumpBtn.classList.remove("pressed");
        app.engine.release();
      };
      touchJumpBtn.addEventListener("pointerup", endJump);
      touchJumpBtn.addEventListener("pointercancel", endJump);
      touchJumpBtn.addEventListener("pointerleave", () => {
        if (touchJumpBtn.classList.contains("pressed")) {
          touchJumpBtn.classList.remove("pressed");
          app.engine.release();
        }
      });
    }

    if (touchBoostBtn) {
      touchBoostBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        app.engine.boost();
      });
    }

    if (touchToggleBtn && touchControls) {
      touchToggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const forced = touchControls.classList.toggle("force-show");
        touchToggleBtn.classList.toggle("active", forced);
      });
    }
  }

  function init() {
    const { stage, startBtn, fullscreenBtn, fsExitBtn, fsGiftsBtn } = app.dom;

    if ("IntersectionObserver" in window && stage) {
      const stageObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          gameVisible = entry.isIntersecting;
        }
      }, { threshold: 0.25 });
      stageObserver.observe(stage);
    }

    window.addEventListener("keydown", (e) => {
      if (isFormField(e.target)) return;
      if (app.dom.splashIntro && !app.dom.splashIntro.classList.contains("hidden")) return;

      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        if (!gameVisible && app.state.mode !== "playing" && !isFullscreen) return;
        e.preventDefault();
        if (!e.repeat) app.engine.press();
      } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
        keyDir.left = true;
        syncKeyboardWheel();
      } else if (e.code === "ArrowRight" || e.code === "KeyD") {
        keyDir.right = true;
        syncKeyboardWheel();
      } else if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyF") {
        if (!e.repeat) app.engine.boost();
      } else if (e.code === "Escape" && isFullscreen) {
        toggleFullscreen(false);
      }
    });

    window.addEventListener("keyup", (e) => {
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        app.engine.release();
      } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
        keyDir.left = false;
        syncKeyboardWheel();
      } else if (e.code === "ArrowRight" || e.code === "KeyD") {
        keyDir.right = false;
        syncKeyboardWheel();
      }
    });

    if (stage) {
      stage.addEventListener("pointerdown", (e) => {
        if (e.target.closest("#startBtn, #challengeBtn, #reviveBtn, #reviveAdBtn, #shareCardBtn, .overlay .card, #touchControls, #touchBoostBtn, .fs-hud")) return;
        app.engine.press();
      });
    }

    window.addEventListener("pointerup", () => {
      if (!wheelJumping) app.engine.release();
    });

    if (startBtn) {
      startBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        app.engine.start();
      });
    }

    if (fullscreenBtn) {
      fullscreenBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleFullscreen();
      });
    }

    if (fsExitBtn) {
      fsExitBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleFullscreen(false);
      });
    }

    if (fsGiftsBtn) {
      fsGiftsBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleFullscreen(false);
        const target = document.getElementById("detalles");
        if (target) {
          setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
        }
      });
    }

    document.addEventListener("fullscreenchange", () => {
      if (!document.fullscreenElement && isFullscreen) {
        isFullscreen = false;
        document.body.classList.remove("is-game-fullscreen");
        if (app.dom.gameShell) app.dom.gameShell.classList.remove("is-fullscreen");
        if (fullscreenBtn) fullscreenBtn.textContent = "⛶";
      }
      setTimeout(() => app.engine.initCanvas(), 80);
    });

    initTouchControls();

    window.addEventListener("gamepadconnected", () => setPadStatus(true));
    window.addEventListener("gamepaddisconnected", () => setPadStatus(false));
  }

  function pollGamepad() {
    if (!navigator.getGamepads) return;
    if (!gameVisible && app.state.mode !== "playing" && !isFullscreen) {
      padPrevAction = false;
      return;
    }

    const pads = navigator.getGamepads();
    let action = false;
    let boost = false;
    let axisX = 0;
    let anyPad = false;

    for (const pad of pads) {
      if (!pad) continue;
      anyPad = true;

      const pressed = (i) => {
        const button = pad.buttons[i];
        return !!button && (button.pressed || button.value > 0.5);
      };

      if (
        pressed(0) || pressed(2) || pressed(3) ||
        pressed(4) || pressed(5) || pressed(6) || pressed(7) ||
        pressed(9) || pressed(10) || pressed(12)
      ) {
        action = true;
      }

      if (pressed(1)) boost = true;

      if (pad.axes[1] < -0.45 || pad.axes[7] < -0.45) {
        action = true;
      }
      if (Math.abs(pad.axes[0] || 0) > 0.25) {
        axisX = pad.axes[0];
      }
    }

    if (anyPad) setPadStatus(true);
    if (wheelPointerId === null && !keyDir.left && !keyDir.right) {
      app.state.wheelX = axisX;
    }
    if (boost) app.engine.boost();

    if (action && !padPrevAction) app.engine.press();
    else if (!action && padPrevAction) app.engine.release();
    padPrevAction = action;
  }

  app.input = {
    init,
    pollGamepad,
    toggleFullscreen,
    isGameVisible: () => gameVisible
  };
})();
