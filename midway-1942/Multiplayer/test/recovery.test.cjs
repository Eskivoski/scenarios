"use strict";

const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const { mkdtemp, readFile, rm, writeFile } = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { test } = require("node:test");
const { deserialize, serialize } = require("node:v8");

const publicOrigin = "http://midway.example";

async function assertRecovery(t, missingField) {
  const dataDir = await mkdtemp(join(tmpdir(), "midway-recovery-"));
  let server;
  let stderr;

  async function stop() {
    if (!server || server.exitCode !== null || server.signalCode !== null) return;
    const closed = once(server, "close");
    server.kill();
    await closed;
  }

  t.after(async () => {
    await stop();
    await rm(dataDir, { recursive: true, force: true });
  });

  function start() {
    server = spawn(process.execPath, [join(__dirname, "..", "server.cjs")], {
      env: { ...process.env, HOST: "127.0.0.1", PORT: "0", DATA_DIR: dataDir, PUBLIC_ORIGIN: publicOrigin },
      stdio: ["ignore", "pipe", "pipe"]
    });
    let stdout = "";
    stderr = "";
    server.stderr.setEncoding("utf8").on("data", chunk => { stderr += chunk; });
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error("Server did not start: " + stderr)), 4000);
      const finish = (callback, result) => {
        clearTimeout(timeout);
        callback(result);
      };
      server.once("error", error => finish(reject, error));
      server.once("exit", code => finish(reject, new Error("Server exited with code " + code + ": " + stderr)));
      server.stdout.setEncoding("utf8").on("data", chunk => {
        stdout += chunk;
        const address = stdout.match(/Midway listening at (http:\/\/127\.0\.0\.1:\d+)\r?\n/);
        if (address) finish(resolve, address[1]);
      });
    });
  }

  const origin = await start();
  const response = await fetch(origin + "/api/partidas", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Midway": "1", Origin: publicOrigin },
    body: JSON.stringify({ side: "us", speed: 4 }),
    signal: AbortSignal.timeout(3000)
  });
  assert.equal(response.status, 201);
  const { id } = await response.json();
  const cookie = response.headers.get("set-cookie").split(";")[0];
  await stop();

  const savePath = join(dataDir, id + ".bin");
  const savedRoom = deserialize(await readFile(savePath));
  delete savedRoom.mode;
  await writeFile(savePath, serialize(savedRoom));

  const corruptId = "0".repeat(24);
  const corruptName = corruptId + ".bin";
  const corruptPath = join(dataDir, corruptName);
  let corruptData = Buffer.from("unreadable save");
  if (missingField) {
    const incompleteRoom = { ...savedRoom, id: corruptId, state: { ...savedRoom.state } };
    delete incompleteRoom.state[missingField];
    corruptData = serialize(incompleteRoom);
  }
  await writeFile(corruptPath, corruptData);

  const restartedOrigin = await start();
  const restored = await fetch(restartedOrigin + "/api/partida/" + id + "/estado", {
    headers: { Cookie: cookie },
    signal: AbortSignal.timeout(3000)
  });
  assert.equal(restored.status, 200);
  const snapshot = await restored.json();
  assert.equal(snapshot.game.phase, "setup");
  assert.equal(snapshot.mode, "pvp");

  const rejected = await fetch(restartedOrigin + "/api/partida/" + corruptId + "/estado", {
    headers: { Cookie: cookie },
    signal: AbortSignal.timeout(3000)
  });
  assert.equal(rejected.status, 404);
  assert.deepEqual(await rejected.json(), { error: "missing" });
  await stop();
  assert.ok(stderr.includes("Midway could not recover room " + corruptName));
  assert.deepEqual(await readFile(corruptPath), corruptData);
}

test("an unreadable save is preserved and does not prevent recovery of a legacy room", { timeout: 10_000 }, async t => {
  await assertRecovery(t);
});

for (const field of ["intel", "flights", "bases"]) {
  test("a deserializable save missing " + field + " is rejected and preserved", { timeout: 10_000 }, async t => {
    await assertRecovery(t, field);
  });
}
