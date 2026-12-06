"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const M = require("../public/engine.js");

function patrolAt(pos) {
  const game = M.create({ human: "jp", computerSide: "us", rng: () => .5 });
  M.start(game);
  game.time = 90;
  for (const base of Object.values(game.bases)) {
    if (!base.island) base.route = [base.pos];
  }
  for (const group of Object.values(game.flights)) {
    Object.assign(group, { state: "lost", count: 0, elements: [] });
  }
  game.bases.midway.pos = { x: 100, y: 100 };
  for (const [id, x] of [["akagi", 125], ["kaga", 69]]) {
    const base = game.bases[id];
    Object.assign(base, { pos: { x, y: 100 }, route: [] });
    game.intel.us[id] = { id, pos: base.pos, live: true, kind: "naval", unitType: "carrier", seen: game.time };
  }
  const scout = game.flights["midway-pby-1"];
  const element = { id: "scout", group: scout.id, count: 10, pos, status: "air",
    kind: "patrol", fuel: 120, route: [], returning: false, engagement: null };
  Object.assign(scout, { state: "air", count: 10, order: { kind: "patrol" }, elements: [element] });
  return { game, scout };
}

test("the computer scout follows the next priority contact it can reach", () => {
  const { game, scout } = patrolAt({ x: 68, y: 100 });
  M.tick(game);

  assert.equal(game.intel.us.akagi.live, true);
  assert.equal(game.intel.us.kaga.live, true);
  assert.equal(M.canFollow(game, scout, "akagi"), false);
  assert.deepEqual(scout.order, { kind: "follow", target: "kaga" });

  const order = scout.order;
  game.nextAI = game.time;
  M.tick(game);
  assert.equal(scout.order, order);
});

test("the computer scout keeps patrolling when neither contact is in range", () => {
  const { game, scout } = patrolAt({ x: 95, y: 100 });
  M.tick(game);

  for (const id of ["akagi", "kaga"]) {
    assert.equal(game.intel.us[id].live, true);
    assert.equal(M.canFollow(game, scout, id), false);
  }
  assert.deepEqual(scout.order, { kind: "patrol" });
});
