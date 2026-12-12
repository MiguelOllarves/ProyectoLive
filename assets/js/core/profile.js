/* José y Jessika V - Perfil dinamico por URL (?el=...&ella=...) */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  const DEFAULT_HE = "José";
  const DEFAULT_SHE = "Jessika V";

  function cleanName(raw, fallback) {
    if (!raw || typeof raw !== "string") return fallback;
    const cleaned = raw.replace(/[<>"]/g, "").replace(/\s+/g, " ").trim().slice(0, 18);
    return cleaned || fallback;
  }

  function extractShort(fullName) {
    return fullName.split(" ")[0] || fullName;
  }

  function readFromUrl() {
    let params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch {
      return { he: DEFAULT_HE, she: DEFAULT_SHE, isCustom: false };
    }
    const rawHe = params.get("el");
    const rawShe = params.get("ella");
    const he = cleanName(rawHe, DEFAULT_HE);
    const she = cleanName(rawShe, DEFAULT_SHE);
    const isCustom = Boolean((rawHe && rawHe.trim()) || (rawShe && rawShe.trim()));
    return { he, she, isCustom };
  }

  const initial = readFromUrl();
  const current = {
    he: initial.he,
    she: initial.she,
    sheShort: extractShort(initial.she),
    isCustom: initial.isCustom
  };

  function get() {
    return { ...current };
  }

  function buildShareUrl(heName, sheName) {
    const he = cleanName(heName || current.he, DEFAULT_HE);
    const she = cleanName(sheName || current.she, DEFAULT_SHE);
    const custom = he !== DEFAULT_HE || she !== DEFAULT_SHE;

    if (window.location.protocol === "file:") {
      const base = "https://proyecto-live.vercel.app/";
      return custom ? `${base}?el=${encodeURIComponent(he)}&ella=${encodeURIComponent(she)}` : base;
    }

    const url = new URL(window.location.href);
    url.hash = "";
    if (custom) {
      url.searchParams.set("el", he);
      url.searchParams.set("ella", she);
    } else {
      url.searchParams.delete("el");
      url.searchParams.delete("ella");
    }
    return url.toString();
  }

  function applyToDom() {
    const { he, she, sheShort } = current;
    const titlePair = `${he} y ${she}`;
    document.title = `${titlePair} — Una historia de amor sin fin`;

    document.querySelectorAll("[data-name-pair]").forEach((el) => {
      el.textContent = titlePair;
    });
    document.querySelectorAll("[data-name-he]").forEach((el) => {
      el.textContent = he;
    });
    document.querySelectorAll("[data-name-she]").forEach((el) => {
      el.textContent = she;
    });
    document.querySelectorAll("[data-name-she-short]").forEach((el) => {
      el.textContent = sheShort;
    });

    if (app.world && app.world.thoughtBubble) {
      app.world.thoughtBubble.partA = sheShort;
    }
  }

  function set(heName, sheName, updateUrl = true) {
    current.he = cleanName(heName, DEFAULT_HE);
    current.she = cleanName(sheName, DEFAULT_SHE);
    current.sheShort = extractShort(current.she);
    current.isCustom = current.he !== DEFAULT_HE || current.she !== DEFAULT_SHE;

    if (updateUrl && window.history && window.history.replaceState && window.location.protocol !== "file:") {
      try {
        window.history.replaceState({}, "", buildShareUrl(current.he, current.she));
      } catch {
        /* ignore */
      }
    }

    applyToDom();
    window.dispatchEvent(new CustomEvent("jose:profilechange", { detail: get() }));
    return get();
  }

  app.profile = {
    DEFAULT_HE,
    DEFAULT_SHE,
    get,
    set,
    applyToDom,
    buildShareUrl
  };
})();
