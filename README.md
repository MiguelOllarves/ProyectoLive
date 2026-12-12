# 💘 OMAM y Jessika V — Una historia de amor sin fin

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FMiguelOllarves%2FProyectoLive)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Canvas 2D](https://img.shields.io/badge/Canvas_2D-EC4899?style=for-the-badge)
![Vercel Ready](https://img.shields.io/badge/Vercel-Ready-000000?style=for-the-badge&logo=vercel&logoColor=white)

> **OMAM y Jessika V** es una página interactiva y mini videojuego *endless runner* centrado en una historia de amor, construido con **HTML, CSS y JavaScript puro**, sin frameworks, dependencias de JavaScript ni paso de compilación. Solo se apoya en Google Fonts para la tipografía.

Controla a **OMAM** mientras corre sin rendirse detrás de **Jessika V**, esquivando obstáculos y atrapando monedas doradas de amor. Cuando estés a punto de alcanzarla, aparece sobre la cabeza de OMAM el pensamiento **«Jessika la Inalcanzable ♥»** mientras ella acelera entre corazones, chispas y líneas de velocidad.

---

## ✨ Características principales

- **Historia interactiva animada**: toda la página está ambientada con orbes luminosos, corazones flotantes, portada SVG animada, capítulos narrativos, diario de pensamientos y lluvia celebratoria de corazones.
- **Persecución dinámica con dos personajes**:
  - **OMAM** (jugador): salto con altura variable, *coyote time*, *jump buffer*, parpadeo, bufanda ondeante y efecto *squash & stretch*.
  - **Jessika V** (IA): corre adelante, salta automáticamente todos los obstáculos y acelera cuando OMAM casi la alcanza.
- **Pensamiento «Jessika la Inalcanzable ♥»**: nube estilo cómic que brota sobre OMAM justo antes de que Jessika tome ventaja otra vez.
- **Obstáculos y ambiente vivo**: cajas, cactus, bloques dobles con púas, aves volando a baja altura y bandadas de aves en el cielo.
- **Monedas de amor (`+50 ♥`)**: monedas doradas con corazón grabado que suman puntos y acercan a OMAM hacia Jessika.
- **12 escenarios románticos jugables** con efectos ambientales propios (pétalos, corazones, burbujas, luciérnagas, chispas, nieve y meteoros).
- **Audio sintetizado en vivo**: efectos retro con **Web Audio API** (sin archivos externos) y botón de silencio.
- **Soporte multiplataforma**: teclado, clic/pantalla táctil y mandos USB/Bluetooth mediante **Gamepad API**.
- **Récord y tema persistentes**: guardados automáticamente en `localStorage`.

---

## 🌌 Los 12 escenarios (Capítulos de la historia)

| Capítulo | Escenario | Ambiente | Efecto especial |
| :---: | :--- | :--- | :--- |
| **I** | Tarde de Flechazo | Día luminoso | Pétalos rosados |
| **II** | Atardecer Romántico | Cielo rosa dorado | Pétalos dorados |
| **III** | Noche de Estrellas | Bajo la luna | Estrellas titilantes |
| **IV** | Amanecer de Promesas | Alba rosa | Corazones flotantes |
| **V** | Playa del Primer Beso | Olas doradas | Burbujas suaves |
| **VI** | Bosque de Luciérnagas | Verde mágico | Luciérnagas brillantes |
| **VII** | Ciudad Neón de Amor | Luces violetas | Chispas neón |
| **VIII** | Lluvia de Pétalos | Rosa pastel | Lluvia de pétalos |
| **IX** | Cima de los Abrazos | Nieve suave | Copos de nieve |
| **X** | Galaxia de los Dos | Cosmos rosa | Meteoros y estrellas |
| **XI** | Muelle de los Te Quiero | Mar al alba | Burbujas marinas |
| **XII** | Jardín de las Promesas | Jardín floral | Pétalos florales |

---

## 🎮 Controles

| Dispositivo | Acción (Saltar / Empezar / Reiniciar) |
| :--- | :--- |
| **Teclado** | `Espacio`, `↑` o `W` |
| **Ratón / Táctil** | Clic o toque sobre el área del juego |
| **Mando / Gamepad** | Cualquier botón de acción, gatillos, D-pad arriba o stick arriba |

> **Tip:** un toque rápido realiza un salto corto; mantener pulsado permite alcanzar mayor altura para recoger monedas altas y sortear obstáculos seguidos.

---

## 📁 Estructura del proyecto

```text
ProyectoLive/
├── index.html                  # Estructura semántica de la landing y el juego
├── vercel.json                 # Configuración de despliegue estático, cabeceras y rutas
├── .gitignore                  # Archivos excluidos del control de versiones
├── README.md                   # Documentación del proyecto
└── assets/
    ├── css/
    │   ├── base.css            # Reset, variables y estilos globales
    │   ├── layout.css          # Navegación, hero, secciones y pie
    │   ├── components.css      # Tarjetas, botones, stats y acordeón
    │   ├── game.css            # Escenario del juego, HUD y overlays
    │   ├── animations.css      # Keyframes y movimiento reducido
    │   └── responsive.css      # Adaptaciones móvil/tablet (se carga al final)
    └── js/
        ├── core/
        │   ├── config.js       # Constantes de canvas, física y almacenamiento
        │   ├── dom.js          # Referencias centralizadas del DOM
        │   ├── storage.js      # Tema y récord con compatibilidad de claves
        │   └── utils.js        # Helpers de dibujo y matemáticas
        ├── data/
        │   └── themes.js       # Los 12 escenarios y sus paletas/ambientes
        ├── game/
        │   ├── state.js        # Estado mutable de la partida
        │   ├── world.js        # Personajes, cielo y entidades del mundo
        │   ├── entities.js     # Spawns de partículas, corazones y obstáculos
        │   ├── scenery.js      # Fondo, suelo y ambiente por capítulo
        │   ├── props.js        # Obstáculos, monedas y efectos
        │   ├── characters.js   # Dibujo de OMAM, Jessika y pensamiento
        │   └── engine.js       # Estados, física, colisiones, render y bucle
        ├── services/
        │   ├── audio.js        # Efectos sintetizados con Web Audio API
        │   └── input.js        # Teclado, puntero y Gamepad
        ├── ui/
        │   ├── theme-ui.js     # Galería, selector y cambio de escenario
        │   └── site.js         # Navegación, reveal, corazones y toasts
        └── main.js             # Arranque y coordinación de todos los módulos
```

### Arquitectura modular

- `index.html` contiene únicamente el marcado; enlaza 6 hojas de estilo y 17 scripts clásicos con `defer` en orden de dependencias.
- Cada archivo JS se registra en el namespace global `window.OMAM` (`app.CONFIG`, `app.THEMES`, `app.world`, `app.engine`, `app.themeUI`...), sin *bundler* ni módulos ES.
- Esta decisión mantiene la compatibilidad con abrir el proyecto directamente mediante `file://`, además de funcionar en Vercel sin paso de compilación.
- Los módulos de UI y servicios (`themeUI`, `input`, `site`) se inicializan desde `main.js`; el motor solo se arranca cuando el DOM y todos los módulos están listos.


---

## 🚀 Ejecutar en local

No requiere instalación de paquetes ni paso de compilación:

1. Clona el repositorio:
   ```bash
   git clone https://github.com/MiguelOllarves/ProyectoLive.git
   cd ProyectoLive
   ```
2. Abre `index.html` directamente en tu navegador, o inicia un servidor local rápido:
   ```bash
   npx serve .
   ```

---

## ☁️ Desplegar en Vercel

El proyecto ya incluye `vercel.json` listo para producción (sitio estático sin build, cabeceras de seguridad y `cleanUrls`).

### Opción 1 — Desde la web de Vercel (recomendada)
1. Haz clic en el botón **Deploy with Vercel** al inicio de este README, o entra en [vercel.com/new](https://vercel.com/new).
2. Importa el repositorio `MiguelOllarves/ProyectoLive`.
3. Mantén **Framework Preset** en **Other** (sin *Build Command* y con *Output Directory* en `.`) y pulsa **Deploy**.

### Opción 2 — Desde la terminal con Vercel CLI
```bash
npx vercel --prod
```

---

## 💖 Créditos

Creado con cariño para **OMAM y Jessika V** usando HTML5 Canvas, CSS Animations, Web Audio API y Gamepad API.
