# Midway 014 for VPS

This browser game supports two modes. The server runs the simulation in both modes and controls the computer opponent in solo games.

## Run locally

1. Download or clone the repository. Open a terminal in the `Multiplayer` folder, which contains `server.cjs`.
2. Run `node server.cjs` with Node.js 22 or later. No dependencies need to be installed.
3. Open [http://localhost:8080](http://localhost:8080). Select **Against the AI** or **Two players**, then choose your side and speed and select **Create game**.

- **Against the AI:** Deploy your forces and select **Start game**. You can pause and change the speed during play.
- **Two players:** Copy the invitation link and send it to the other player. For local testing, open it in a separate browser profile. The game starts when both players select **Ready to start**. The host sets the speed when creating the game, and both players must agree to pause or resume.

The invitation can be used once. To rejoin, open the room URL from the same browser profile. The server saves the game and pauses it after 12 seconds without contact from a human player. Rooms expire seven days after the last action or the end of the game. Both players can view and download the replay after the game ends. Map notes stay private in the browser tab.

## Deploy on a VPS

Serve the app at the root of an HTTPS domain or subdomain. Use a separate data directory for this installation and a different port if another service already uses port 8080.

From the `Multiplayer` folder, run the following command as an unprivileged user with write access to the data directory:

```bash
PUBLIC_ORIGIN=https://midway.example.com DATA_DIR=/var/lib/midway-014 PORT=8081 node server.cjs
```

Replace the example domain with the real one. The app listens on `127.0.0.1` by default. Configure a reverse proxy to terminate HTTPS and forward requests to the local port. For example, with Caddy:

```caddyfile
midway.example.com {
    reverse_proxy 127.0.0.1:8081
}
```

To keep the app running after you close the terminal, use the VPS service manager with the same working directory and environment variables. Keep the same domain and data directory when restarting.
