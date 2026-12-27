const $ = (selector) => document.querySelector(selector);
const apiUrlInput = $('#api-url');
const tokenInput = $('#api-token');
const connectButton = $('#connect-button');
const disconnectButton = $('#disconnect-button');
const saveButton = $('#save-api');
const feedback = $('#api-feedback');
let pollTimer;

function config() {
  return { url: apiUrlInput.value.trim().replace(/\/$/, ''), token: tokenInput.value.trim() };
}
function showMessage(message, error = false) {
  feedback.textContent = message;
  feedback.dataset.kind = error ? 'error' : 'success';
}
function setState(state, uptime = 0, events = []) {
  const labels = { online: 'Connected', connecting: 'Connecting', reconnecting: 'Reconnecting', offline: 'Disconnected' };
  $('#connection-status').textContent = labels[state] || state;
  $('.demo-label').textContent = (labels[state] || state).toUpperCase();
  $('.status-dot').dataset.state = state;
  $('#uptime').textContent = state === 'online' ? formatDuration(uptime) : '—';
  $('#players').textContent = '—';
  const list = $('#event-list');
  if (!events.length) {
    list.innerHTML = '<div class="empty-state"><div class="empty-icon">⌁</div><strong>No activity yet</strong><p>Bot events will appear here when the API is connected.</p></div>';
  } else {
    list.innerHTML = events.slice(0, 12).map(event => {
      const row = document.createElement('div');
      row.className = 'event-row';
      const time = document.createElement('time');
      time.textContent = new Date(event.time).toLocaleTimeString();
      const message = document.createElement('span');
      message.textContent = event.message;
      row.append(time, message);
      return row.outerHTML;
    }).join('');
  }
}
function formatDuration(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
}
async function request(path, method = 'GET') {
  const { url, token } = config();
  if (!url || !token) throw new Error('Enter the API URL and control token first.');
  const response = await fetch(url + path, {
    method,
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'API request failed (' + response.status + ')');
  return data;
}
async function refresh() {
  try {
    const data = await request('/api/status');
    setState(data.state, data.uptimeSeconds, data.events);
    showMessage('API connected · ' + data.host + ':' + data.port);
    connectButton.disabled = data.state === 'online' || data.state === 'connecting';
    disconnectButton.disabled = data.state === 'offline';
  } catch (error) {
    setState('offline');
    connectButton.disabled = false;
    disconnectButton.disabled = true;
    showMessage(error.message, true);
  }
}
saveButton.addEventListener('click', () => {
  const value = config();
  localStorage.setItem('craftbot-api-url', value.url);
  localStorage.setItem('craftbot-api-token', value.token);
  showMessage('API settings saved in this browser.');
  refresh();
});
connectButton.addEventListener('click', async () => {
  connectButton.disabled = true;
  try { await request('/api/connect', 'POST'); await refresh(); }
  catch (error) { showMessage(error.message, true); connectButton.disabled = false; }
});
disconnectButton.addEventListener('click', async () => {
  disconnectButton.disabled = true;
  try { await request('/api/disconnect', 'POST'); await refresh(); }
  catch (error) { showMessage(error.message, true); disconnectButton.disabled = false; }
});
apiUrlInput.value = localStorage.getItem('craftbot-api-url') || '';
tokenInput.value = localStorage.getItem('craftbot-api-token') || '';
refresh();
pollTimer = setInterval(refresh, 5000);
window.addEventListener('beforeunload', () => clearInterval(pollTimer));
