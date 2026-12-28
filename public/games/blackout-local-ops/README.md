# BLACKOUT — LOCAL OPS

An original browser FPS prototype for PLAYROOM. The visual direction takes inspiration from classic local multiplayer shooter menus, while all game artwork and names are original.

## Files

- `index.html` — game shell and menu markup.
- `css/game.css` — menu, dialog, HUD and split-screen styling.
- `js/game.js` — match flow, local players, bots, arena rendering and keyboard input.
- `js/gamepad.js` — controller discovery, deadzones and standard Gamepad API mapping.
- `cover.svg`, `icon.svg` — original PLAYROOM catalog artwork.
- `achievements.json` — catalog achievement definitions.

## Controllers

The game uses the browser Gamepad API and the standard controller mapping. Xbox/XInput devices exposed by the browser as standard gamepads should work without a separate driver or library.

| Xbox control | In-game action |
| --- | --- |
| Left stick | Move / strafe |
| Right stick horizontal | Turn / aim |
| Right trigger (RT) | Fire |
| X | Reload |
| Menu / Start | Pause and resume |

Controllers are assigned to local player slots in connected-device order. The lobby polls for newly connected devices, and the first detected controller can navigate the lobby. Connecting 2–4 controllers while the menu is open automatically raises the local player count and prepares split-screen. The first four connected controllers are supported. Keyboard controls remain available.

### Keyboard fallback

- Player 1: WASD, arrow keys to turn, Space to fire, R to reload.
- Player 2: IJKL, U/O to turn, P to fire, H to reload.
- Player 3: numpad 8/5/4/6, 7/9 to turn, 0 to fire, decimal to reload.
- Player 4: T/G/F/H, R/Y to turn, V to fire, B to reload.

## Current prototype scope

Playable local arena prototype with up to four local views, bots, three map layouts, selectable match modes, score/time limits, basic weapons, health, eliminations, respawns and pause controls. Mode-specific objectives, richer weapon behavior, polished maps, animation, audio and complete scorestreak effects remain planned work.

## Testing notes

Open the game in a browser with controller access, connect the controllers, and press a button on each device to wake it. Check the lobby status and open **TEST CONTROLLERS** to confirm that axes and buttons are reaching the browser. If the device appears as `non-standard`, the diagnostic panel will show its raw input state. Browser/device Gamepad API support varies; the game currently maps standard Xbox-style controls.
