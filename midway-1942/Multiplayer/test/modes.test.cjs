"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const M = require("../public/engine.js");

for (const demo of [false, true]) {
  for (const human of ["us", "jp"]) {
    test(`${demo ? "demo" : "full game"} runs against the AI from either side (${human})`, () => {
      let seed = 1642;
      const rng = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      const computerSide = M.other(human);
      const game = M.create({ rng, human, computerSide, demo });
      const carriers = Object.values(game.bases).filter(base => base.kind === "carrier");
      assert.equal(carriers.length, demo ? 3 : 7);
      assert.equal(M.start(game), true);
      const limit = demo ? M.DEMO_LIMIT : M.LIMIT;
      for (let tick = 0; tick < 4 * limit && game.phase === "play"; tick++) M.tick(game);
      assert.equal(game.phase, "end");
      assert.ok(game.results);
      assert.ok(game.time <= limit);
      assert.ok(game.reports.some(report => report.side === computerSide && report.key === "evLaunch"));
    });
  }
}

test("a full two-player room preserves both players' deployments when starting", () => {
  const game = M.create({ human: "us", rng: () => .5 });
  const bases = Object.values(game.bases);
  const deployed = bases.map(base => ({ ...base.pos }));
  assert.equal(M.start(game), true);
  assert.deepEqual(bases.map(base => base.pos), deployed);
  for (let tick = 0; tick < 24; tick++) M.tick(game);
  assert.equal(game.computerSide, null);
  assert.equal(game.nextAI, 0);
});
