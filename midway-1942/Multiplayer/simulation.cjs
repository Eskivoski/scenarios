"use strict";

const assert = require("node:assert/strict");
const createMidwayEngine = require("./generated/aeronaval-engine.js");
const flightOperations = require("./public/flight-operations.js");
const computerFactory = require("./computer.cjs");
const units = require("./generated/units.json");
const deployment = require("./deployment/units.json");
const balance = require("./deployment/balance.json");

assert.equal(deployment.schemaVersion, 1, "Unsupported Midway deployment schema");
assert.equal(balance.schemaVersion, 1, "Unsupported Midway balance schema");

const surface = new Map(deployment.surface.map(entry => [entry.id, entry]));
assert.equal(surface.size, deployment.surface.length, "Duplicate Midway surface instance ID");
assert.equal(new Set(deployment.groups.map(entry => entry.id)).size, deployment.groups.length,
  "Duplicate Midway aircraft group ID");
for (const entry of deployment.surface) {
  const type = units[entry.typeId];
  assert.ok(type && type.kind !== "aircraft", "Invalid surface type for " + entry.id);
  if (type.kind === "carrier") {
    const capacity = balance.surface.carrierCapacity[entry.id];
    assert.ok(Number.isInteger(capacity) && capacity >= 0, "Invalid deck capacity for " + entry.id);
  }
}
for (const entry of deployment.groups) {
  const base = surface.get(entry.base);
  assert.ok(units[entry.typeId]?.kind === "aircraft" && base, "Invalid aircraft type or base for " + entry.id);
  assert.ok(Number.isInteger(entry.count) && entry.count > 0, "Invalid aircraft count for " + entry.id);
  if (entry.demoCount !== undefined) {
    assert.ok(base.demo && Number.isInteger(entry.demoCount) && entry.demoCount > 0,
      "Invalid demo base or count for " + entry.id);
  }
}

const serverTypes = {};
const clientTypes = {};
for (const [id, unit] of Object.entries(units)) {
  if (unit.kind !== "aircraft") continue;
  const { key, label, role, speed, sea, air, fuel, service, capabilities } = unit;
  const { defense, fighter, strike, land } = balance.aircraft[id] ?? {};
  assert.ok(Number.isFinite(defense) && defense >= 0 && defense <= 1, "Invalid defense for " + id);
  const { scout, recovery, carrierOperations, shoreCarrierTransfer } = capabilities;
  const publicType = { label, role, speed, sea, air, fuel, service, scout, recovery, carrierOperations, shoreCarrierTransfer };
  const coefficients = { defense };
  for (const [field, value] of Object.entries({ fighter, strike, land })) {
    if (!capabilities[field] && value === undefined) continue;
    assert.ok(capabilities[field] && Number.isFinite(value) && value >= 0,
      "Invalid " + field + " coefficient for " + id);
    coefficients[field] = value;
    publicType[field] = value > 0;
  }
  assert.ok(!Object.hasOwn(serverTypes, key), "Duplicate aircraft runtime key: " + key);
  clientTypes[key] = publicType;
  serverTypes[key] = { ...publicType, ...coefficients };
}

const { carrierCapacity, shipVisualRange, cruiserVisualRange, landBase } = balance.surface;
const { initialInstallations, runwayThreshold } = landBase;
const openingPatrol = deployment.groups.find(group => group.openingPatrol);
const patrol = openingPatrol
  ? { type: units[openingPatrol.typeId].key, elapsed: deployment.openingPatrolMinutes }
  : { type: null, elapsed: 0 };
assert.ok(Number.isFinite(patrol.elapsed) && patrol.elapsed >= 0, "Invalid opening patrol time");
const clientConfig = {
  patrol,
  types: clientTypes,
  surface: { carrierCapacity, shipVisualRange, cruiserVisualRange, landBase: { initialInstallations, runwayThreshold } }
};
const engine = createMidwayEngine({ units, deployment, computerFactory, flightOperations,
  configuration: { types: serverTypes, surface: balance.surface, airCombat: balance.airCombat, patrol } });

module.exports = {
  engine,
  clientScript: "const MidwayUnitConfiguration = " + JSON.stringify(clientConfig) + ";\n"
};
