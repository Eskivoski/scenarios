# Midway · IC 004 Server

The server runs the simulation, validates orders, keeps the two sides' information separate, and controls the computer opponent in the solo modes.

| Mode | Scenario | How to start |
| --- | --- | --- |
| Against the AI | Full Midway with seven carriers | Choose a side and start the game after deployment. |
| Two players | Full Midway with seven carriers | Create the game, share the private invitation, and wait for both players to be ready. |
| Demo | Reduced forces with three carriers, Tone, and Midway on the shared map | Open `/demo` or select **Demo** in the lobby and choose a side. |

The full scenario runs for up to 420 simulated minutes. The demo runs for up to 360 simulated minutes. The clock stops while the game is paused. In solo modes you can pause and change speed during play. In two-player mode the host sets the initial speed, and both players must agree to pause or resume.

## Run locally

From the repository root, run these commands with Node.js 22 or later. No package installation is required.

```bash
cd midway-1942/Multiplayer
node server.cjs
```

Open [the game lobby](http://localhost:8080/) or [the demo lobby](http://localhost:8080/demo). To test two-player mode on one computer, open the invitation in a second browser profile or a private window. Each seat can use the invitation once. To rejoin, open the room URL from the same browser profile. Rooms expire seven days after the last action or the end of the game. The server pauses a running game after 12 seconds without contact from a human player. Map notes are private to the browser tab. Replays are available after the game ends.

Run the simulation and recovery tests from this directory.

```bash
node --test test/*.test.cjs
```

### Unit content and balance

The [deployment](deployment/units.json) defines ships, the base and aircraft groups. An entry
with a demo position or count also appears in the demo. The [balance file](deployment/balance.json)
defines combat coefficients, carrier capacity, starting hull and deck values and runway settings.
Change those files and restart the server to apply scenario edits for the units in this release.
The server runs the simulation with the full balance. The client gets the permitted unit data,
artwork and preview rules for its map, orders and guide.
The runtime keeps the existing group IDs and save format.

The runtime copies are checked in so the scenario can still run from a single checkout. To update
them, place `scenarios`, `eskivoski-games-core` and `eskivoski-games-library` in the same parent
directory and run `node tools/sync-midway.cjs` from this directory after changing the
[Library models and artwork](https://github.com/Eskivoski/eskivoski-games-library/tree/main/families/aeronaval/units),
the [Core engine](https://github.com/Eskivoski/eskivoski-games-core/tree/main/engine/modules/aeronaval)
or the list of Library models used in the scenario. Use `node tools/sync-midway.cjs --check`
to verify the copies against their sources.

## Deploy on a VPS

Serve the app at the root of an HTTPS domain or subdomain. Select a port that is free on the VPS and a persistent data directory writable by the service account.

```bash
PUBLIC_ORIGIN=https://midway.example.com DATA_DIR=/var/lib/midway PORT=8081 node server.cjs
```

Replace the example origin with the public HTTPS address. The app binds to loopback by default. Terminate HTTPS at the reverse proxy. For example, with Caddy:

```caddyfile
midway.example.com {
    reverse_proxy 127.0.0.1:8081
}
```

Run it under the VPS service manager with the same working directory, origin, and data directory across restarts. The website's demo link can point to `https://midway.example.com/demo`. The app uses room seats to resume games. Website profiles and per-profile demo allowances belong to the website integration.

### Keep the room creation quota per client

When a reverse proxy connects to Midway, set `TRUSTED_PROXY_IP` to that proxy's exact socket IP.
Keep the backend reachable only from the proxy. The proxy must overwrite the
`X-Midway-Client-IP` request header with the address of the connection it accepted.
For a directly exposed Apache reverse proxy on the same host, set `TRUSTED_PROXY_IP=127.0.0.1`
and add this inside the Midway virtual host:

```apache
RequestHeader set X-Midway-Client-IP "expr=%{CONN_REMOTE_ADDR}"
```

With the Caddy example above, put `header_up X-Midway-Client-IP {remote_host}`
inside the `reverse_proxy` block. Leave `TRUSTED_PROXY_IP` unset for a standalone
server. Missing, invalid or untrusted header values fall back to the socket address.

### Serve the app under a path

Set `PUBLIC_BASE_PATH` to mount the app below a path instead of at the root of a host, so several scenarios can share one domain or a catalogue site can host the game:

```bash
PUBLIC_BASE_PATH=/proyectos/midway DATA_DIR=/var/lib/midway PORT=8081 node server.cjs
```

The value must be one or more `/segment` parts, each made of letters, digits, `_` or `-`, without a trailing slash; anything else stops the server at startup. Every route, asset, session cookie and internal link then lives under that prefix (`/proyectos/midway/`, `/proyectos/midway/demo`, `/proyectos/midway/api/partidas`), and the proxy must forward the prefix unchanged:

```caddyfile
example.com {
    reverse_proxy /juego/* 127.0.0.1:8081
}
```

Leave it unset to serve at the root, which keeps the previous layout. `PUBLIC_ORIGIN` stays the origin only (scheme and host, no path).

### Move existing rooms to a new base path

Keep the same public origin and `DATA_DIR`. Set `PREVIOUS_BASE_PATHS` to the comma-separated
list of paths previously used by this Midway instance, using `/` for the old root. Forward the
old room links and the migration endpoint as well as the new prefix. For a move from
`/` and `/juego` to `/proyectos/midway`, use the following configuration:

```bash
PUBLIC_BASE_PATH=/proyectos/midway PREVIOUS_BASE_PATHS=/,/juego
```

```caddyfile
example.com {
    @midway path /proyectos/midway /proyectos/midway/*
    @oldMidway path_regexp ^(/juego)?/(partida/[a-f0-9]{24}|api/partida/[a-f0-9]{24}/migrar)$
    reverse_proxy @midway 127.0.0.1:8081
    reverse_proxy @oldMidway 127.0.0.1:8081
}
```

In the original browser profile, a saved room opens from either link. The server verifies the
existing seat and sets a room-scoped cookie for the new path. Keep the old paths routed for
at least seven days after the switch, or longer if old bookmarks and invitation links should
continue to work. A different hostname or an expired or cleared seat cookie requires a valid
invitation when one is available.
