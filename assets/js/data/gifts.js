/* José y Jessika V - Catalogo de detalles y dialogos dinamicos */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  const GIFTS = Object.freeze({
    coffee: Object.freeze({
      id: "coffee",
      name: "Café de guardia",
      icon: "☕",
      cost: 100,
      badge: "Turno de TI",
      desc: "Un café recién colado para las guardias largas en el departamento de sistemas.",
      reaction: "Está tibio, Capitán… pero se agradece el intento.",
      bubble: "¿Café de guardia? Mmm… aceptable",
      joseLine: "Recuerdo cómo te gusta, Teniente ♥",
      tone: "desden",
      toneLabel: "Desdén coqueto",
      bonusLabel: "Aura ámbar cálida al correr",
      effect: "coffee",
      accent: "#f59e0b",
      secret: "Aunque frente a la unidad haga cara seria, José siempre recuerda cómo me gusta el café cuando estoy de guardia."
    }),
    chocolates: Object.freeze({
      id: "chocolates",
      name: "Chocolates finos",
      icon: "🍫",
      cost: 200,
      badge: "Dulce detalle",
      desc: "Sin carro ni lujos, pero escogidos uno a uno para robarle una sonrisa.",
      reaction: "Con chocolates no se compra una camioneta… dame dos.",
      bubble: "Con dulces no se paga… dame dos",
      joseLine: "Sin carro, pero con detalle firme ♥",
      tone: "desden",
      toneLabel: "Desdén con sonrisa",
      bonusLabel: "Confeti dorado al recoger monedas",
      effect: "chocolates",
      accent: "#ec4899",
      secret: "Otros prometen el mundo por mensaje; él llega con algo sencillo, sin mentiras y siempre a tiempo."
    }),
    perfume: Object.freeze({
      id: "perfume",
      name: "Perfume elegante",
      icon: "✨",
      cost: 350,
      badge: "Toque coqueto",
      desc: "Una fragancia delicada para una Primera Teniente que no pasa desapercibida.",
      reaction: "¿Con sueldo de TI te alcanzó para este? Buen gusto, Capitán.",
      bubble: "Buen gusto, Capitán… no lo niego",
      joseLine: "Te mereces brillar donde pises ♥",
      tone: "sorpresa",
      toneLabel: "Sorpresa vanidosa",
      bonusLabel: "Bruma estelar lavanda tras Jessika",
      effect: "perfume",
      accent: "#c084fc",
      secret: "Después de la mentira de aquel Mayor casado juré no confiar fácil… pero este Capitán no esconde nada."
    }),
    roses: Object.freeze({
      id: "roses",
      name: "Ramo de rosas",
      icon: "🌹",
      cost: 500,
      badge: "A pie y firme",
      desc: "Rosas rojas entregadas sin carro propio, caminando hasta su puerta.",
      reaction: "¿A pie y con rosas? Qué terco eres, José… no las voy a botar.",
      bubble: "¿A pie con rosas? Qué terco eres ♥",
      joseLine: "Camino mil cuadras por verte reír",
      tone: "sorpresa",
      toneLabel: "Sorpresa romántica",
      bonusLabel: "Estela continua de pétalos rojos",
      effect: "roses",
      accent: "#f43f5e",
      secret: "El teléfono no deja de sonar con mensajes de otros, pero ninguno corre tan lejos por sacarme una sonrisa."
    }),
    kids: Object.freeze({
      id: "kids",
      name: "Detalle para sus hijos",
      icon: "🎁",
      cost: 650,
      badge: "Corazón noble",
      desc: "Un obsequio sincero y respetuoso pensando primero en lo que ella más ama.",
      reaction: "…¿Pensaste en mis hijos? Eso nadie más lo había hecho, José ♥",
      bubble: "¿Pensaste en mis hijos?… Gracias ♥",
      joseLine: "Quien te quiere, quiere tu mundo ♥",
      tone: "emocion",
      toneLabel: "Guardia abajo ♥",
      bonusLabel: "Halo dorado y corazones brillantes",
      effect: "kids",
      accent: "#fde047",
      secret: "Por primera vez en mucho tiempo guardé el teléfono. Tal vez el Capitán humilde vale más que todos los demás juntos."
    })
  });

  const GIFT_KEYS = Object.freeze(Object.keys(GIFTS));

  const DIALOGS = Object.freeze({
    jessika: Object.freeze([
      "¿Y tu carro, Capitán?",
      "Con piropos no se paga",
      "Me escriben otros...",
      "Inalcanzable ♥",
      "Ya me mintió un Mayor...",
      "Mucho código, poca camioneta",
      "Primero mis hijos, Capitán",
      "En TI sí, pero fácil nunca"
    ]),
    jessikaDash: Object.freeze([
      "Inalcanzable ♥",
      "¡Sigue corriendo, Capitán!",
      "Me escriben otros...",
      "¿A pie me vas a alcanzar?"
    ]),
    joseStreak: Object.freeze([
      "Sin carro, pero con corazón ♥",
      "No soy ese Mayor, Teniente",
      "Por ti salto cualquier firewall",
      "De Inteligencia a enamorado",
      "A pie, pero siempre firme",
      "Mi mejor sistema eres tú ♥"
    ])
  });

  app.GIFTS = GIFTS;
  app.GIFT_KEYS = GIFT_KEYS;
  app.DIALOGS = DIALOGS;
})();
