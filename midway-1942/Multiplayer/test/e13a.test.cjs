"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const M = require("../public/engine.js");
const deployment = require("../deployment/units.json");
const balance = require("../deployment/balance.json");
const library = require("../generated/units.json");

test("the server takes E13A defense from Midway's balance settings", () => {
  assert.equal(Object.hasOwn(library["ww2-pacific.e13a"], "defense"), false);
  assert.equal(M.TYPES.e13a.defense, balance.aircraft["ww2-pacific.e13a"].defense);
});

for (const demo of [false, true]) {
  test(`E13A deployment keeps the existing groups in ${demo ? "demo" : "full Midway"}`, () => {
    const game = M.create({ demo, human: "jp" });
    const expected = deployment.groups.filter(group =>
      group.typeId === "ww2-pacific.e13a" && (!demo || group.demoCount !== undefined));
    const flights = Object.values(game.flights).filter(flight => flight.type === "e13a");
    assert.deepEqual(flights.map(({ id, base, count, firstLaunchAt }) => ({ id, base, count, firstLaunchAt })),
      expected.map(({ id, base, count, demoCount, firstLaunchAt }) =>
        ({ id, base, count: demo ? demoCount : count, firstLaunchAt })));
    const { side, id, typeId, start, demo: demoPosition } = deployment.surface.find(entry => entry.id === "tone");
    const { fraction } = start;
    const range = demo ? demoPosition.range : start.range;
    assert.equal(game.bases[id].kind, library[typeId].kind);
    assert.deepEqual(game.bases[id].pos, M.sectorPoint(side, fraction, range));
    assert.ok(game.flights["tone-e13a-2"].order);
    assert.equal(M.create({ demo, computerSide: "jp" }).flights["tone-e13a-2"].order, null);
  });
}

test("the second Tone scout can queue a search in setup and launches at its configured time", () => {
  const game = M.create({ human: "jp", rng: () => 0.5 });
  const scout = game.flights["tone-e13a-2"];
  const order = { kind: "search", pos: M.sectorPoint("us", 0.4, 75) };
  assert.deepEqual(M.order(game, "jp", ["tone-e13a-1"], order), []);
  assert.deepEqual(M.order(game, "jp", [scout.id], order), [scout.id]);
  assert.equal(M.start(game), true);

  while (game.time < scout.firstLaunchAt - 0.25) M.tick(game);
  assert.equal(scout.state, "launching");
  assert.equal(scout.launchReadyAt, scout.firstLaunchAt);
  assert.equal(scout.elements.length, 0);
  assert.equal(M.validOrder(game, scout, { kind: "transfer", target: "chikuma" }), false);

  M.tick(game);
  assert.equal(game.time, scout.firstLaunchAt);
  assert.equal(scout.state, "air");
  assert.equal(scout.sorties, 1);
  assert.equal(M.validOrder(game, scout, { kind: "transfer", target: "chikuma" }), true);
  assert.equal(M.validOrder(game, scout, { kind: "transfer", target: "kaga" }), true);
  assert.equal(M.validOrder(game, scout, { kind: "transfer", target: "yorktown" }), false);
  assert.equal(M.validOrder(game, scout, { kind: "transfer", target: "midway" }), false);
});
