# Eskivoski Games Scenarios

This repository is the single home for scenario-specific content. Keep one directory per scenario; do not create a repository for each title.

## Four-repository structure

| Repository | Responsibility |
| --- | --- |
| [eskivoski-games-core](https://github.com/Eskivoski/eskivoski-games-core) | Shared game engine and common in-game interface. |
| [eskivoski-website](https://github.com/Eskivoski/eskivoski-website) | Website, its server and deployment work. |
| [eskivoski-games-library](https://github.com/eskivoski-cpu/eskivoski-games-library) | Reusable content pack: units, terrain, capabilities, rules, themes and artwork. It is currently in the personal account `eskivoski-cpu`; its intended home is the Eskivoski organization. |
| **scenarios** | Scenario maps, setup, sides, objectives, events and optional hooks. |

## Layout

Each scenario gets a stable directory ID and a `scenario.json` manifest. Store scenario-specific maps, deployment, objectives, reinforcements, events, documentation and artwork there. Reference reusable unit, terrain, capability, rules and theme IDs from the content pack rather than duplicating shared definitions.

Keep shared simulation rules and the common interface in `eskivoski-games-core`. Use `hooks.js` only for scenario logic that cannot be represented through the shared engine and pack contracts. Record the schema versions used by each playable build.

## Migration status

The Midway demo, single-player and multiplayer source code has **not yet been copied** into this repository. The original source remains in the archived [Midway repository](https://github.com/Eskivoski/Midway). The previous scenario-specific repositories are archived and retained as rollback copies while migration is reviewed.

The Desert War prototype is outside GitHub. The other scenario repositories contained scaffolds only. Coral Sea is excluded from the active lineup. Dardanelles is included as a planned scenario.

## Active scenario catalogue

- Midway (1942)
- Desert War
- The Ardennes
- Battle of Britain
- Operation Barbarossa
- Operation Market Garden
- Dardanelles

## Adding a scenario

1. Add its stable ID and display name to `catalog.json`.
2. Create its directory.
3. Add `scenario.json` and map data referencing versioned pack IDs.
4. Add optional scenario artwork and `hooks.js`.
5. Document historical simplifications, build source and playtest results.
