# CraftBot — Minecraft Bedrock control panel

The repository contains a static Cloudflare Pages dashboard and a Node.js Bedrock bot with an authenticated control API.

## Hosting choice: HidenCloud free Node.js

HidenCloud currently advertises a free Node.js plan with 2 shared CPU cores, 3 GB RAM and 15 GB disk on ARM64. It requires manual free renewal every 7 days. This is a candidate host, not a confirmed working deployment: its public documentation does not clearly guarantee outbound Bedrock UDP traffic, so test the bot connection before relying on it.

- Plan: [HidenCloud free Node.js hosting](https://www.hidencloud.com/service/free-node-hosting)
- Deployment: create a free Node.js server, choose Node.js 20 or newer, then upload this repository's files (do not upload `node_modules`).
- Startup file: `src/index.js`
- Dependencies: installed automatically from `package.json` according to the provider's instructions.
- Main listening port: set `PORT` to the port assigned in the host's Network page if the panel does not inject it automatically.

**Important:** The free plan is ARM64 and must be renewed manually every week. It may not suit a bot that must never stop.

## Configure the bot

Set these environment variables in the host's environment-variable panel, or use a private `.env` file:

```env
MC_HOST=your-bedrock-server-host
MC_PORT=19132
MC_USERNAME=CraftBot
MC_VERSION=
RECONNECT_DELAY=10000
PORT=assigned-host-port
CONTROL_TOKEN=use-a-long-random-secret-at-least-24-characters
DASHBOARD_ORIGIN=https://craftbot-control.pages.dev
```

Do not commit `.env` or put the control token in frontend code.

## Control API

The API listens on `0.0.0.0` using the host's `PORT` environment variable (or `API_PORT`, default 8787). Routes:

- `GET /api/status`
- `POST /api/connect`
- `POST /api/disconnect`

All routes require `Authorization: Bearer YOUR_CONTROL_TOKEN`.

Use the HTTPS application address provided by the host as the API URL in the Cloudflare Pages dashboard. If the provider does not expose the Node service through HTTPS, put it behind a secure HTTPS reverse proxy or Cloudflare Tunnel. Never expose the API without its private token.

## Cloudflare Pages

Cloudflare Pages hosts only the static dashboard in `web/`. The Bedrock bot and its control API run separately on the Node.js host.

## Network compatibility check

Minecraft Bedrock clients connect over UDP. HidenCloud advertises Node.js hosting but its public plan page does not explicitly confirm outbound UDP support for this runtime. After deployment, press Connect and inspect the service logs. If the host blocks outbound UDP, this provider cannot run this Bedrock bot; use a VPS with documented UDP support instead.

## Security and server rules

- Keep `.env` private.
- Use a unique, strong control token and HTTPS.
- Do not put Microsoft/Xbox credentials or server passwords in frontend files.
- Follow the Minecraft server's rules; this project does not bypass AFK or access restrictions.
