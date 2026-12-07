# Eskivoski Games Scenarios

This repository is the single home for scenario-specific content. Keep one directory per scenario; do not create a repository for each title.

## Four-repository structure

| Repository | Responsibility |
| --- | --- |
| [eskivoski-games-core](https://github.com/Eskivoski/eskivoski-games-core) | Shared game engine and common in-game interface. |
| [eskivoski-website](https://github.com/Eskivoski/eskivoski-website) | Website, its server and deployment work. |
| [eskivoski-games-library](https://github.com/Eskivoski/eskivoski-games-library) | Reusable content pack: units, terrain, capabilities, rules, themes and artwork. |
| **scenarios** | Scenario maps, setup, sides, objectives, events and optional hooks. |

## Layout

Each scenario gets a stable directory ID and a `scenario.json` manifest. Store scenario-specific maps, deployment, objectives, reinforcements, events, documentation and artwork there. Reference reusable unit, terrain, capability, rules and theme IDs from the content pack rather than duplicating shared definitions.

Keep shared simulation rules and the common interface in `eskivoski-games-core`. Use `hooks.js` only for scenario logic that cannot be represented through the shared engine and pack contracts. Record the schema versions used by each playable build.

## Migration status

The [Midway IC 004 server](midway-1942/Multiplayer/) runs the demo, full single-player and two-player modes.
It loads [unit deployment](midway-1942/Multiplayer/deployment/units.json) and
[balance](midway-1942/Multiplayer/deployment/balance.json), using reusable unit definitions from Library
and simulation rules from Core. The standalone `Demo/` and `Single Player/` directories
preserve the older builds. The archived [Midway repository](https://github.com/Eskivoski/Midway) remains
as a rollback copy.

The Desert War prototype is outside GitHub. The other scenario repositories contained scaffolds only and remain archived as rollback copies. Coral Sea is excluded from the active lineup. Dardanelles is included as a planned scenario.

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
