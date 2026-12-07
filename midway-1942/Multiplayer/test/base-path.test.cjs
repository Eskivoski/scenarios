"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const BASE = "/proyectos/midway";

function startServer(extraEnv = {}) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "midway-base-path-"));
  const child = spawn(process.execPath, [path.join(__dirname, "..", "server.cjs")], {
    env: { ...process.env, HOST: "127.0.0.1", PORT: "0", DATA_DIR: dataDir, ...extraEnv },
    stdio: ["ignore", "pipe", "pipe"]
  });
  return new Promise((resolve, reject) => {
    let output = "";
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error("server did not start in time:\n" + output));
    }, 15000);
    child.stdout.on("data", chunk => {
      output += chunk;
      const match = /listening at http:\/\/[^:]+:(\d+)/.exec(output);
      if (!match) return;
      clearTimeout(timer);
      resolve({
        child,
        dataDir,
        origin: "http://127.0.0.1:" + match[1]
      });
    });
    child.stderr.on("data", chunk => { output += chunk; });
    child.on("exit", code => {
      clearTimeout(timer);
      reject(new Error("server exited with " + code + ":\n" + output));
    });
  });
}

function stopServer(server) {
  server.child.kill();
  fs.rmSync(server.dataDir, { recursive: true, force: true });
}

test("serves the app from the root when PUBLIC_BASE_PATH is unset", async t => {
  const server = await startServer({ PUBLIC_BASE_PATH: "" });
  t.after(() => stopServer(server));

  const page = await fetch(server.origin + "/");
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /<script src="\/game\.js"><\/script>/);
  assert.doesNotMatch(html, /\{\{MIDWAY_BASE_PATH\}\}/);

  const configuration = await (await fetch(server.origin + "/midway-configuration.js")).text();
  assert.match(configuration, /^const MidwayBasePath = "";/m);

  const created = await fetch(server.origin + "/api/partidas", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Midway": "1" },
    body: JSON.stringify({ mode: "demo", side: "us", speed: 1 })
  });
  assert.equal(created.status, 201);
  assert.match(created.headers.get("set-cookie") ?? "", /Path=\/api\/partida\/[a-f0-9]{24};/);
});

test("serves the app under PUBLIC_BASE_PATH without leaking the root", async t => {
  const server = await startServer({ PUBLIC_BASE_PATH: BASE });
  t.after(() => stopServer(server));

  const redirected = await fetch(server.origin + BASE, { redirect: "manual" });
  assert.equal(redirected.status, 308);
  assert.equal(redirected.headers.get("location"), BASE + "/");

  const root = await fetch(server.origin + "/", { redirect: "manual" });
  assert.equal(root.status, 404);
  const api = await fetch(server.origin + "/api/partidas", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Midway": "1" },
    body: JSON.stringify({ mode: "demo", side: "us", speed: 1 })
  });
  assert.equal(api.status, 404);

  const page = await fetch(server.origin + BASE + "/");
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, new RegExp('<script src="' + BASE + '/game\\.js"></script>'));
  assert.match(html, new RegExp('<a class="new-game-link" href="' + BASE + '/"'));
  assert.doesNotMatch(html, /\{\{MIDWAY_BASE_PATH\}\}/);

  const configuration = await (await fetch(server.origin + BASE + "/midway-configuration.js")).text();
  assert.match(configuration, new RegExp('^const MidwayBasePath = "' + BASE + '";', "m"));

  const created = await fetch(server.origin + BASE + "/api/partidas", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Midway": "1" },
    body: JSON.stringify({ mode: "demo", side: "us", speed: 1 })
  });
  assert.equal(created.status, 201);
  const { id } = await created.json();
  assert.match(id, /^[a-f0-9]{24}$/);
  assert.match(created.headers.get("set-cookie") ?? "", new RegExp("Path=" + BASE + "/api/partida/" + id + ";"));

  const room = await fetch(server.origin + BASE + "/partida/" + id);
  assert.equal(room.status, 200);
  assert.equal(room.headers.get("content-type"), "text/html; charset=utf-8");

  const outside = await fetch(server.origin + "/partida/" + id);
  assert.equal(outside.status, 404);
});

test("rejects a malformed PUBLIC_BASE_PATH", async () => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "midway-base-path-"));
  const child = spawn(process.execPath, [path.join(__dirname, "..", "server.cjs")], {
    env: { ...process.env, PORT: "0", DATA_DIR: dataDir, PUBLIC_BASE_PATH: "proyectos/midway/" },
    stdio: ["ignore", "pipe", "pipe"]
  });
  const code = await new Promise(resolve => child.on("exit", resolve));
  fs.rmSync(dataDir, { recursive: true, force: true });
  assert.notEqual(code, 0);
});

function createRoom(server, address) {
  return fetch(server.origin + "/api/partidas", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Midway": "1",
      "X-Midway-Client-IP": address
    },
    body: JSON.stringify({ mode: "demo", side: "us", speed: 1 })
  }).then(async response => {
    await response.arrayBuffer();
    return response.status;
  });
}

test("the configured proxy gets an independent creation quota per client", async t => {
  const server = await startServer({ PUBLIC_BASE_PATH: "", TRUSTED_PROXY_IP: "127.0.0.1" });
  t.after(() => stopServer(server));

  for (let client = 1; client <= 7; client++) {
    assert.equal(await createRoom(server, "192.0.2." + client), 201);
  }
  for (let room = 0; room < 5; room++) {
    assert.equal(await createRoom(server, "::ffff:192.0.2.1"), 201);
  }
  assert.equal(await createRoom(server, "192.0.2.1"), 429);
  assert.equal(await createRoom(server, "192.0.2.2"), 201);
});

for (const trustedProxy of ["", "127.0.0.2"]) {
  test(`ignores the forwarded header when ${trustedProxy ? "the socket peer is untrusted" : "proxy trust is disabled"}`, async t => {
    const server = await startServer({ PUBLIC_BASE_PATH: "", TRUSTED_PROXY_IP: trustedProxy });
    t.after(() => stopServer(server));
    for (let client = 1; client <= 6; client++) {
      assert.equal(await createRoom(server, "192.0.2." + client), 201);
    }
    assert.equal(await createRoom(server, "192.0.2.7"), 429);
  });
}

test("invalid addresses from a trusted proxy share the socket quota", async t => {
  const server = await startServer({ PUBLIC_BASE_PATH: "", TRUSTED_PROXY_IP: "127.0.0.1" });
  t.after(() => stopServer(server));
  for (let client = 1; client <= 6; client++) {
    assert.equal(await createRoom(server, "192.0.2." + client + ", 192.0.2.100"), 201);
  }
  assert.equal(await createRoom(server, "invalid"), 429);
  assert.equal(await createRoom(server, "192.0.2.100"), 201);
});
