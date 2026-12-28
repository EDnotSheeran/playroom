# 2048

A standalone number puzzle built for the PLAYROOM arcade.

## Controls

- Arrow keys or WASD: move the tiles.
- Touch: swipe in any direction.
- On-screen direction buttons: tap to move on small screens.

## Rules

- Matching tiles merge into their sum.
- A successful move spawns a new tile (usually 2, sometimes 4).
- Reach 2048 to unlock the option to keep playing.
- The game ends when no empty cells or valid merges remain.

## Progress and achievements

2048 uses the shared PLAYROOM storage helper loaded by `index.html`.

Achievements:

- **First Play**: make your first move.
- **Getting Started**: make 10 moves.
- **Big Merger**: create a 512 tile.
- **Almost There**: create a 1024 tile.
- **2048 Master**: create the 2048 tile.

The game also records games played, total moves, best score, and highest tile. The best score remains available in the in-game score display for compatibility with existing local saves.

The game uses plain HTML, CSS, and JavaScript and has no build-time dependencies.
