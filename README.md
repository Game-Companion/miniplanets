# Miniplanets

A [Game Companion](https://game-companion.github.io/) for Miniplanets (Mega Drive). The whole planet on a flat map: the keys, the enemies, the rafts and the goal, with an arrow to where to go next.

Miniplanets is a free game: this companion is the one to start from when you want to make yours.

## Use it

1. Get the game, free, from [its author's page](https://sik.itch.io/miniplanets). The version is REMIX Ver. (REV04).
2. Download [`miniplanets.companion`](https://github.com/Game-Companion/miniplanets/releases/latest/download/miniplanets.companion) and put it in the folder of the game.
3. Start the game in an emulator that shows companions, such as [OmniRetro](https://neolao.github.io/OmniRetro/) 0.26.0 or later.

Tried on an Android emulator, on ten stages of the game, two of them with a boss. False springs, false walls and pits look on the map as they do in the game: finding them is up to you.

## Work on it

The `companion/` folder holds everything. Change it, open it in the simulator of Game Companion and press Pack to get the `.companion` file, then start the game with it. The simulator runs no game: there, this companion only says that it waits for a planet.

| File | What it does |
|---|---|
| `companion.json` | the game it is for, and where its numbers are in memory |
| `planet.js` | what the memory means: squares, objects, distances on a round planet |
| `map.js` | draws the map |
| `companion.js` | follows the game and redraws |

The map is not in the companion: it is read in the memory of the game, and compared with the plan of the stage in the player's own copy, so that menus are never taken for a planet.

## Credits

[Miniplanets](https://github.com/sikthehedgehog/miniplanets) is by Javier Degirolmo (zlib licence). The addresses come from its source. This companion is under the MIT licence.

No part of the game is included.
