# Eskivoski Games Scenarios

This repository is the single home for scenario-specific content. Keep one directory per scenario; do not create a repository for each title.

## Four-repository structure

| Repository | Responsibility |
| --- | --- |
| [Core](https://github.com/Eskivoski/Core) | Shared game engine and common in-game interface. |
| [Website](https://github.com/Eskivoski/Website) | Website, its server and deployment work. |
| [Library](https://github.com/Eskivoski/Library) | Reusable content pack: units, terrain, capabilities, rules, themes and artwork. |
| **scenarios** | Scenario maps, setup, sides, objectives, events and optional hooks. |

## Layout

Each scenario gets a stable directory ID and a `scenario.json` manifest. Store scenario-specific maps, deployment, objectives, reinforcements, events, documentation and artwork there. Reference reusable unit, terrain, capability, rules and theme IDs from the content pack rather than duplicating shared definitions.

Keep shared simulation rules and the common interface in `Core`. Use `hooks.js` only for scenario logic that cannot be represented through the shared engine and pack contracts. Record the schema versions used by each playable build.

## Play Midway 1942

[Download Midway-1942.zip](https://github.com/Eskivoski/scenarios/raw/refs/heads/main/midway-1942/Midway-1942.zip) and extract it. Open `Play Offline/index.html` in your browser for the full single-player game, or open `Play Offline/demo.html` for the shorter demo.

The package also includes the IC 004 server edition with a demo, full single-player, and two-player modes. With Node.js 22 or later, run `node server.cjs` from the extracted `Server` directory and open [the lobby](http://localhost:8080/). See `README.txt` inside the ZIP for setup details.

The [Midway unit catalogue](https://github.com/Eskivoski/Library/tree/main/scenarios/midway-1942) documents the standalone edition's starting forces and links to the shared unit definitions.

The Desert War prototype is outside GitHub. The archived scenario repositories preserve earlier work. Dardanelles is a planned scenario.

## Active scenario catalogue

- Midway (1942)
- Desert War
- The Ardennes
- Battle of Britain
- Operation Barbarossa
- Operation Market Garden
- Dardanelles

The scenario IDs and families are recorded in [catalog.json](catalog.json).

## Adding a scenario

1. Add its stable ID and display name to `catalog.json`.
2. Create its directory.
3. Add `scenario.json` and map data referencing versioned pack IDs.
4. Add optional scenario artwork and `hooks.js`.
5. Document historical simplifications, build source and playtest results.
