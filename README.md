# Bedrock AFK Bot

A small Minecraft Bedrock client built with Node.js. It connects to a server you own or are explicitly allowed to automate, and retries after connection loss.

## Requirements

- Node.js 20 or newer
- A Minecraft Bedrock server that permits automated clients
- Server address, UDP port (usually 19132), and any required authentication details

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env`.
3. Set `MC_HOST`, `MC_PORT`, and `MC_USERNAME`.
4. Start the client:

   ```bash
   npm start
   ```

## Configuration

| Variable | Purpose | Default |
|---|---|---|
| `MC_HOST` | Server hostname or IP | Required |
| `MC_PORT` | Bedrock UDP port | `19132` |
| `MC_USERNAME` | Bot display name | `BedrockBot` |
| `MC_VERSION` | Optional protocol version | Automatic |
| `RECONNECT_DELAY` | Delay before reconnecting (ms) | `10000` |

## Running 24/7

Run this Node.js process on an always-on VPS or hosting service that permits persistent UDP connections and automated game clients. A Cloudflare Worker is not a suitable host for a persistent Bedrock game connection.

Use a process manager such as PM2 or your host's service manager to restart the process after crashes or machine reboots.

## Notes

- This starter does not bypass server AFK rules or access controls.
- Some servers require Microsoft/Xbox authentication. Configure authentication according to the server and library documentation; do not publish credentials.
- Keep your `.env` file private. It is excluded from Git.
- Server versions and authentication requirements can change; test against a server where you have permission to run a bot.
