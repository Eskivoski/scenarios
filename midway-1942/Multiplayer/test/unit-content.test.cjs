"use strict";

const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");
const { engine, clientScript } = require("../simulation.cjs");
const deployment = require("../deployment/units.json");
const balance = require("../deployment/balance.json");
const units = require("../generated/units.json");

test("the public unit configuration exposes capabilities without private balance or deployment", () => {
  const projection = runInNewContext(clientScript + "MidwayUnitConfiguration");
  assert.equal(Object.keys(projection.types).length, Object.keys(balance.aircraft).length);
  for (const [typeId, coefficients] of Object.entries(balance.aircraft)) {
    const { key } = units[typeId];
    assert.equal(engine.TYPES[key].defense, coefficients.defense);
    assert.equal(Object.hasOwn(projection.types[key], "defense"), false);
    for (const field of ["fighter", "strike", "land"]) {
      if (Object.hasOwn(coefficients, field)) {
        assert.equal(engine.TYPES[key][field], coefficients[field]);
        assert.equal(projection.types[key][field], coefficients[field] > 0);
      }
    }
  }
  assert.equal(Object.hasOwn(projection.surface, "cruiserAA"), false);
  assert.equal(Object.hasOwn(projection.surface.landBase, "runwayDamage"), false);
  for (const group of deployment.groups) assert.ok(!clientScript.includes(group.id));
});

test("the browser build supports previews and omits authoritative simulation", () => {
  const asset = name => readFileSync(join(__dirname, "../public", name), "utf8");
  const preview = asset("aeronaval-engine.js");
  const client = runInNewContext([clientScript, asset("flight-operations.js"), preview, asset("engine.js"), "Midway"].join("\n"));
  const game = asset("game.js");
  const uiMethods = new Set([...game.matchAll(/\bM\.([A-Za-z0-9_]+)/g)].map(match => match[1]));
  for (const name of uiMethods) assert.ok(Object.hasOwn(client, name), "Missing browser preview: " + name);
  for (const name of ["create", "order", "tick", "normalizeLoadedMidway"]) assert.equal(client[name], undefined);
  assert.doesNotMatch(preview, /function (combatEnd|airstrike|cruiserDefense)\(/);

  const initial = engine.create({ human: "jp" });
  const scout = initial.flights["tone-e13a-2"];
  const route = [engine.sectorPoint("us", 0.4, 75)];
  assert.equal(client.validOrder(initial, scout, { kind: "search", route }), true);
  assert.ok(client.searchPreview(initial, scout, { kind: "search", route }).center.length > 1);
});

for (const demo of [false, true]) {
  test(`all deployed units use the configured IDs and counts in ${demo ? "demo" : "full Midway"}`, () => {
    const game = engine.create({ demo });
    const ships = deployment.surface.filter(entry => !demo || entry.demo);
    assert.deepEqual(Object.keys(game.bases), ships.map(ship => ship.id));
    for (const entry of ships) {
      const base = game.bases[entry.id];
      const model = units[entry.typeId];
      assert.equal(base.kind, model.kind);
      assert.equal(base.side, entry.side);
      assert.equal(base.hp, balance.surface.initialHull);
      if (model.kind === "carrier") {
        assert.equal(engine.carrierCapacity(base), balance.surface.carrierCapacity[entry.id]);
      }
    }
    const groups = deployment.groups.filter(entry => !demo || entry.demoCount !== undefined);
    assert.deepEqual(Object.keys(game.flights), groups.map(group => group.id));
    for (const group of groups) {
      const flight = game.flights[group.id];
      assert.equal(flight.type, units[group.typeId].key);
      assert.equal(flight.base, group.base);
      assert.equal(flight.count, demo ? group.demoCount : group.count);
    }
  });
}
