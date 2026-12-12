/* José y Jessika V - Catalogo de 5 skins desbloqueables para el corredor */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  const SKINS = Object.freeze({
    capitan: Object.freeze({
      id: "capitan",
      name: "Capitán TI",
      icon: "🧢",
      cost: 0,
      badge: "Clásico",
      desc: "Chaqueta azul, bufanda roja ondeante, gorra celeste y galón de Capitán.",
      jacket: "#2563eb",
      collar: "#f43f5e",
      scarf: "#f43f5e",
      arm: "#60a5fa",
      cap: "#0ea5e9",
      pants: "#1e293b",
      rank: "#fde047",
      glasses: null,
      cape: false,
      trailColor: "#fbcfe8"
    }),
    gala: Object.freeze({
      id: "gala",
      name: "Uniforme de Gala",
      icon: "🎖️",
      cost: 250,
      badge: "Elegante",
      desc: "Guerrera azul marino con charreteras doradas, medalla y bufanda blanca.",
      jacket: "#1e3a8a",
      collar: "#ffffff",
      scarf: "#f8fafc",
      arm: "#3b82f6",
      cap: "#172554",
      pants: "#0f172a",
      rank: "#fbbf24",
      glasses: null,
      cape: false,
      trailColor: "#fde68a"
    }),
    hacker: Object.freeze({
      id: "hacker",
      name: "Hacker Cyber TI",
      icon: "🕶️",
      cost: 400,
      badge: "Neón",
      desc: "Hoodie oscuro de sistemas, visor cian brillante y estela digital.",
      jacket: "#0f172a",
      collar: "#22d3ee",
      scarf: "#06b6d4",
      arm: "#334155",
      cap: "#1e293b",
      pants: "#020617",
      rank: "#4ade80",
      glasses: "#22d3ee",
      cape: false,
      trailColor: "#22d3ee"
    }),
    super: Object.freeze({
      id: "super",
      name: "Modo Superhéroe",
      icon: "🦸",
      cost: 600,
      badge: "Épico",
      desc: "Traje azul eléctrico, emblema dorado en el pecho y capa roja voladora.",
      jacket: "#1d4ed8",
      collar: "#dc2626",
      scarf: "#dc2626",
      arm: "#3b82f6",
      cap: "#dc2626",
      pants: "#1e40af",
      rank: "#facc15",
      glasses: null,
      cape: true,
      trailColor: "#facc15"
    }),
    millonario: Object.freeze({
      id: "millonario",
      name: "Capitán Millonario",
      icon: "💵",
      cost: 900,
      badge: "VIP · Oro",
      desc: "Traje negro de lujo, corbata dorada, lentes oscuros y estela de billetes.",
      jacket: "#111827",
      collar: "#fbbf24",
      scarf: "#facc15",
      arm: "#374151",
      cap: "#fbbf24",
      pants: "#030712",
      rank: "#fde047",
      glasses: "#020617",
      cape: false,
      goldChain: true,
      trailColor: "#4ade80"
    })
  });

  app.SKINS = SKINS;
  app.SKIN_KEYS = Object.freeze(Object.keys(SKINS));
})();
