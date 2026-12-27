# CraftBot — Minecraft Bedrock control panel

The repository contains a static Cloudflare Pages dashboard and a Node.js Bedrock bot with a small authenticated control API.

## 1. Requirements

- Node.js 20+
- A Minecraft Bedrock server that allows automated clients
- A machine or hosting service that can keep a Node.js process running and supports outbound UDP
- A secure way to expose the control API to your dashboard (for example, a Cloudflare Tunnel)

## 2. Configure the bot machine

1. Clone this repository on the machine that will run the bot.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `CONTROL_TOKEN` to a long, random private value (at least 24 characters). Never commit `.env`.
5. Check the Minecraft host, UDP port and username.
6. Start with `npm start`.

The control API listens on port 8787 by default. It provides:
- `GET /api/status`
- `POST /api/connect`
- `POST /api/disconnect`

All endpoints require `Authorization: Bearer YOUR_CONTROL_TOKEN`.

## 3. Connect the website

Open the Cloudflare Pages dashboard. Enter the API base URL and the same control token in the API connection section. The API must be reachable from the browser over HTTPS. Do not expose port 8787 directly to the public internet; use a secure HTTPS reverse proxy or Cloudflare Tunnel with suitable access restrictions.

## 4. Cloudflare Pages

The `web/` folder is the static dashboard output directory. Pages does not run the persistent Bedrock bot process. The bot and API must run separately on an always-on machine or a host that supports persistent Node.js and UDP.

## Security

- Keep `.env` private and out of Git.
- Use a unique strong control token.
- Use HTTPS for the API URL.
- Restrict the API origin to your dashboard URL.
- Do not put Microsoft/Xbox credentials or server passwords in frontend files.
- This starter does not bypass server AFK rules or server access controls.
