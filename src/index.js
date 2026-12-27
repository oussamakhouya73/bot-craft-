import 'dotenv/config';
import http from 'node:http';
import bedrock from 'bedrock-protocol';

const host = process.env.MC_HOST;
const port = Number(process.env.MC_PORT || 19132);
const username = process.env.MC_USERNAME || 'CraftBot';
const version = process.env.MC_VERSION || undefined;
const reconnectDelay = Math.max(1000, Number(process.env.RECONNECT_DELAY || 10000));
const apiPort = Number(process.env.PORT || process.env.API_PORT || 8787);
const controlToken = process.env.CONTROL_TOKEN;
const dashboardOrigin = process.env.DASHBOARD_ORIGIN || '*';

if (!host) throw new Error('Missing MC_HOST. Configure your .env file.');
if (!controlToken || controlToken.length < 24) {
  throw new Error('Set a private CONTROL_TOKEN of at least 24 characters in .env before starting.');
}

let client = null;
let state = 'offline';
let startedAt = null;
let reconnectTimer = null;
let stopping = false;
let intentionalDisconnect = false;
const events = [];

function log(message, level = 'info') {
  const item = { time: new Date().toISOString(), level, message };
  events.unshift(item);
  if (events.length > 60) events.pop();
  console.log(`[${level}] ${message}`);
}

function status() {
  return {
    state,
    host,
    port,
    username,
    uptimeSeconds: startedAt && state === 'online' ? Math.floor((Date.now() - startedAt) / 1000) : 0,
    events
  };
}

function scheduleReconnect() {
  if (stopping || intentionalDisconnect || reconnectTimer) return;
  state = 'reconnecting';
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connectBot();
  }, reconnectDelay);
  log(`Reconnecting in ${reconnectDelay / 1000} seconds`);
}

function connectBot() {
  if (client || stopping) return;
  intentionalDisconnect = false;
  state = 'connecting';
  log(`Connecting to ${host}:${port} as ${username}`);
  const options = { host, port, username };
  if (version) options.version = version;

  try {
    const current = bedrock.createClient(options);
    client = current;
    current.on('join', () => log('Joined server; waiting for spawn'));
    current.on('spawn', () => {
      state = 'online';
      startedAt = Date.now();
      log('Bot spawned successfully');
    });
    current.on('disconnect', (packet) => {
      log(`Disconnected: ${JSON.stringify(packet)}`, 'warning');
      state = 'offline';
      client = null;
      scheduleReconnect();
    });
    current.on('close', () => {
      log('Connection closed', 'warning');
      state = 'offline';
      client = null;
      scheduleReconnect();
    });
    current.on('error', (error) => {
      log(`Bot error: ${error.message}`, 'error');
      state = 'offline';
      client = null;
      scheduleReconnect();
    });
  } catch (error) {
    client = null;
    state = 'offline';
    log(`Could not create client: ${error.message}`, 'error');
    scheduleReconnect();
  }
}

function disconnectBot() {
  intentionalDisconnect = true;
  if (reconnectTimer) clearTimeout(reconnectTimer);
  reconnectTimer = null;
  const current = client;
  client = null;
  state = 'offline';
  startedAt = null;
  if (current) {
    try { current.close(); } catch (error) { log(`Close error: ${error.message}`, 'warning'); }
  }
  log('Bot disconnected by dashboard');
}

const server = http.createServer((req, res) => {
  const origin = req.headers.origin || '';
  if (dashboardOrigin === '*' || origin === dashboardOrigin) {
    res.setHeader('Access-Control-Allow-Origin', dashboardOrigin === '*' ? '*' : dashboardOrigin);
  }
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.headers.authorization !== `Bearer ${controlToken}`) {
    res.writeHead(401); return res.end(JSON.stringify({ error: 'Unauthorized' }));
  }

  if (req.method === 'GET' && req.url === '/api/status') {
    res.writeHead(200); return res.end(JSON.stringify(status()));
  }
  if (req.method === 'POST' && req.url === '/api/connect') {
    if (!client && state !== 'connecting' && state !== 'reconnecting') connectBot();
    res.writeHead(200); return res.end(JSON.stringify(status()));
  }
  if (req.method === 'POST' && req.url === '/api/disconnect') {
    disconnectBot();
    res.writeHead(200); return res.end(JSON.stringify(status()));
  }
  res.writeHead(404); res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(apiPort, '0.0.0.0', () => {
  log(`Control API listening on port ${apiPort}`);
});

function shutdown() {
  stopping = true;
  disconnectBot();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
