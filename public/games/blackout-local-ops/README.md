# BLACKOUT — LOCAL OPS

An original browser-based local multiplayer FPS prototype for PLAYROOM.

## Architecture

- `index.html` — application shell, script loading and Three.js import map.
- `css/game.css` — menu, class selection, HUD and split-screen styling.
- `js/game.js` — match orchestration, input handling, bots, combat and HUD updates.
- `js/game-data.js` — named configuration for maps, modes, player controls and class loadouts.
- `js/engine3d.js` — Three.js renderer, viewport cameras, scene setup and actor synchronization.
- `js/3d/materials.js` — reusable arena materials and procedural concrete texture.
- `js/3d/models.js` — procedural 3D soldier and first-person weapon models.
- `js/gamepad.js` — controller discovery and standard Gamepad API mapping.
- `js/controller-ui.js` — controller diagnostics and menu integration.
- `img/` — class-selection illustrations and image assets.

## 3D rendering

The arena is now rendered with Three.js/WebGL. Each local viewport owns a first-person camera and renderer, while arena geometry and model definitions are reusable. The current soldiers and rifle are procedural low-poly models; they are a foundation for replacing them with authored GLB assets and animation clips later. Three.js is loaded from jsDelivr through an import map, so the game needs an internet connection to load the rendering library.

## Controls

| Xbox control | Action |
| --- | --- |
| Left stick | Move / strafe |
| Right stick horizontal | Aim |
| Right trigger | Fire |
| X | Reload |
| Menu / Start | Pause |

Keyboard fallback remains available for up to four local players. See `game.js` for the current per-player key bindings.

## Current prototype scope

The project keeps its existing match flow, class selection, bots, local split-screen, score/time limits, health, eliminations, respawns and pause controls. Mode-specific objectives, animation, audio and full scorestreak effects remain planned work.

## Development

The gameplay code is separated from game data and rendering. Keep map/loadout values in `game-data.js`, 3D geometry/materials in `js/3d/`, and viewport/camera behavior in `engine3d.js`. Do not place build or lint output in this game folder.
