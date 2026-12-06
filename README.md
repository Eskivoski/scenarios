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
  scenario.json
  map.json
  hooks.js              # optional; only for scenario-specific logic
  assets/
desert-war/
the-ardennes/
battle-of-britain/
operation-barbarossa/
market-garden/
dardanelles/
```

The exact folder slugs are stable IDs. Add scenarios here instead of creating a separate repository for each title.

## Scenario boundaries

- Keep shared simulation rules and the common interface in `eskivoski-games-core`.
- Reference reusable unit, terrain, capability, rules and theme IDs from the content pack. Do not copy shared definitions into a scenario.
- Store scenario maps, initial deployment, sides, objectives, reinforcements and events as data.
- Use `hooks.js` only when a scenario needs logic that cannot be expressed through the engine and pack contracts.
- Record the pack and scenario schema versions used by each playable build.

## Scenario status

| Scenario | Current status |
| --- | --- |
| Midway | Existing demo, single-player and multiplayer builds; migration into this repository is pending. |
| Desert War | Existing prototype; design work is paused. |
| The Ardennes | Design repository exists; scenario content has not yet been consolidated. |
| Battle of Britain | Planned. |
| Operation Barbarossa (Moscow) | Planned. |
| Operation Market Garden | Planned. |
| Dardanelles | In the scenario catalogue; repository content is pending. |

Coral Sea is excluded from the active catalogue because it was dropped from the lineup.

## Adding a scenario

1. Add its stable ID, display name and thumbnail to `catalog.json`.
2. Create a directory named for that ID.
3. Add `scenario.json` and the map data, referencing versioned pack IDs.
4. Add optional scenario-specific artwork and `hooks.js`.
5. Document the rules, historical simplifications, build source and playtest results in the scenario directory.
