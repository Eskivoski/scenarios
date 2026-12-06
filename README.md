# Eskivoski Games Scenarios

This repository holds the scenario-specific content for every Eskivoski Games title.

## Four-repository structure

| Repository | Responsibility |
| --- | --- |
| [eskivoski-games-core](https://github.com/Eskivoski/eskivoski-games-core) | Shared game engine and common in-game interface. |
| [eskivoski-website](https://github.com/Eskivoski/eskivoski-website) | Public website and its server. |
| [eskivoski-games-library](https://github.com/eskivoski-cpu/eskivoski-games-library) | Reusable content pack: units, terrain, capabilities, rules, themes and artwork. |
| **scenarios** | Scenario-specific maps, setup, sides, objectives, events and optional hooks. |

The content library is currently hosted under the personal account `eskivoski-cpu`; its intended home is the Eskivoski organization.

## Repository layout

```text
catalog.json
midway-1942/
  README.md
  Demo/
  Single Player/
  Multiplayer/
desert-war/
the-ardennes/
battle-of-britain/
operation-barbarossa/
market-garden/
dardanelles/
```

The exact folder slugs are stable IDs. Add scenarios here instead of creating a separate repository for each title. The existing Midway builds have been copied intact; they have not yet been refactored to load scenario data and shared packs.

## Scenario boundaries

- Keep shared simulation rules and the common interface in `eskivoski-games-core`.
- Reference reusable unit, terrain, capability, rules and theme IDs from the content pack. Do not copy shared definitions into a scenario.
- Store scenario maps, initial deployment, sides, objectives, reinforcements and events as data.
- Use `hooks.js` only when a scenario needs logic that cannot be expressed through the engine and pack contracts.
- Record the pack and scenario schema versions used by each playable build.

## Scenario status

| Scenario | Current status |
| --- | --- |
| Midway | Demo, single-player and multiplayer source builds are consolidated here. |
| Desert War | The GitHub repository contained only a scaffold; the playable prototype remains outside GitHub. Work is paused. |
| The Ardennes | The GitHub repository contained only a scaffold; design and map material still needs to be added. |
| Battle of Britain | Planned; the GitHub repository contained only a scaffold. |
| Operation Barbarossa (Moscow) | Planned; the GitHub repository contained only a scaffold. |
| Operation Market Garden | Planned; the GitHub repository contained only a scaffold. |
| Dardanelles | In the scenario catalogue; design and implementation are pending. |

Coral Sea is excluded from the active catalogue because it was dropped from the lineup.

## Adding a scenario

1. Add its stable ID, display name and thumbnail to `catalog.json`.
2. Create a directory named for that ID.
3. Add `scenario.json` and the map data, referencing versioned pack IDs.
4. Add optional scenario-specific artwork and `hooks.js`.
5. Document the rules, historical simplifications, build source and playtest results in the scenario directory.

The original per-scenario repositories remain intact until the consolidated files and repository references have been reviewed.
