# Bedrock AFK Bot

A small Minecraft Bedrock client built with Node.js. It connects to a server you own or are explicitly allowed to automate, and retries after connection loss.

## Server settings

- Address: `wedowox154-VHli.aternos.me`
- UDP port: `49475`
- Bot username: `CraftBot`

These values are prefilled in `.env.example`. Copy it to `.env` before running the bot. Keep `.env` private and never commit passwords or authentication tokens.

## Requirements

- Node.js 20 or newer
- A Minecraft Bedrock server that permits automated clients
- Server address, UDP port, and any required authentication details

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env`.
3. Check `MC_HOST`, `MC_PORT`, and `MC_USERNAME` in `.env`.
4. Start the client:

   ```bash
   npm start
   ```

## Configuration

| Variable | Purpose | Current value |
|---|---|---|
| `MC_HOST` | Server hostname or IP | `wedowox154-VHli.aternos.me` |
| `MC_PORT` | Bedrock UDP port | `49475` |
| `MC_USERNAME` | Bot display name | `CraftBot` |
| `MC_VERSION` | Optional protocol version | Automatic |
| `RECONNECT_DELAY` | Delay before reconnecting (ms) | `10000` |

## Running 24/7

Run this Node.js process on an always-on machine or hosting service that permits persistent UDP connections and automated game clients. A static website host or Cloudflare Worker is not a suitable host for a persistent Bedrock game connection.

Use a process manager such as PM2 or your host's service manager to restart the process after crashes or machine reboots.

## Dashboard status

The `web/` folder contains a visual dashboard preview. It displays the configured server details, but it is not yet connected to the bot process and cannot start or stop the bot.

## Notes

- This starter does not bypass server AFK rules or access controls.
- Some servers require Microsoft/Xbox authentication. Configure authentication according to the server and library documentation; do not publish credentials.
- Keep your `.env` file private. It is excluded from Git.
- Test against a server where you have permission to run a bot.
