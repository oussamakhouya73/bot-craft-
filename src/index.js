import 'dotenv/config';
import bedrock from 'bedrock-protocol';

const host = process.env.MC_HOST;
const port = Number(process.env.MC_PORT || 19132);
const username = process.env.MC_USERNAME || 'BedrockBot';
const version = process.env.MC_VERSION || undefined;
const reconnectDelay = Math.max(1000, Number(process.env.RECONNECT_DELAY || 10000));

if (!host) {
  console.error('Missing MC_HOST. Copy .env.example to .env and configure the server.');
  process.exit(1);
}

let stopping = false;
let reconnectTimer;

function connect() {
  if (stopping) return;

  console.log(`Connecting to ${host}:${port} as ${username}...`);

  const options = { host, port, username };
  if (version) options.version = version;

  let client;
  try {
    client = bedrock.createClient(options);
  } catch (error) {
    console.error('Could not create Bedrock client:', error.message);
    scheduleReconnect();
    return;
  }

  client.on('join', () => console.log('Joined server; waiting for spawn...'));
  client.on('spawn', () => console.log('Bot spawned successfully.'));
  client.on('disconnect', (packet) => {
    console.log('Disconnected:', packet);
    scheduleReconnect();
  });
  client.on('close', () => {
    console.log('Connection closed.');
    scheduleReconnect();
  });
  client.on('error', (error) => {
    console.error('Bedrock client error:', error.message);
    scheduleReconnect();
  });
}

function scheduleReconnect() {
  if (stopping || reconnectTimer) return;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = undefined;
    connect();
  }, reconnectDelay);
  console.log(`Reconnecting in ${reconnectDelay} ms...`);
}

function shutdown() {
  stopping = true;
  if (reconnectTimer) clearTimeout(reconnectTimer);
  console.log('Bot process stopping.');
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

connect();
