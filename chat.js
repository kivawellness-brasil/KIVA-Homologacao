'use strict';

const el = (selector) => document.querySelector(selector);
const config = window.KIVA_CONFIG;
const loginPanel = el('#login');
const loginForm = el('#login-form');
const loginStatus = el('#login-status');
const chatPanel = el('#chat');
const messageForm = el('#message-form');
const input = el('textarea');
const log = el('#log');
const statusBox = el('#status');
const SESSION_KEY = 'kiva-pages-hml-session-v1';
const HISTORY_KEY = 'kiva-pages-hml-history-v1';
let basicCredential = '';
let busy = false;
let messages = [];
let sessionId = '';

function uuid() {
  return crypto.randomUUID();
}
function safeSession() {
  try {
    const value = sessionStorage.getItem(SESSION_KEY);
    if (value && /^[a-f0-9-]{36}$/i.test(value)) return value;
  } catch (_) {}
  const fresh = uuid();
  sessionStorage.setItem(SESSION_KEY, fresh);
  return fresh;
}
function loadHistory() {
  try {
    const value = JSON.parse(sessionStorage.getItem(HISTORY_KEY) || '[]');
    return Array.isArray(value) ? value.filter(x => Array.isArray(x) && x.length === 2 && ['user','bot'].includes(x[0]) && typeof x[1] === 'string').slice(-80) : [];
  } catch (_) { return []; }
}
function saveHistory() {
  try { sessionStorage.setItem(HISTORY_KEY, JSON.stringify(messages.slice(-80))); } catch (_) {}
}
function addMessage(role, text) {
  const message = [role, text];
  messages.push(message);
  renderMessage(message);
  saveHistory();
}
function renderMessage([role, text]) {
  el('#inicio').hidden = true;
  const row = document.createElement('article');
  const label = document.createElement('b');
  row.className = role;
  label.textContent = role === 'user' ? 'Você' : 'KIVA';
  row.append(label);
  for (const part of text.split(/(https:\/\/[^\s]+)/g)) {
    if (role === 'bot' && /^https:\/\/(?:kiva-wellness-brazil\.myshopify\.com|(?:www\.)?kivawellness\.com\.br)\//i.test(part)) {
      const anchor = document.createElement('a');
      anchor.href = part; anchor.rel = 'noopener noreferrer'; anchor.target = '_blank'; anchor.textContent = part;
      row.append(anchor);
    } else row.append(document.createTextNode(part));
  }
  log.append(row);
  log.scrollTop = log.scrollHeight;
}
function showLogin(message = '') {
  basicCredential = '';
  chatPanel.hidden = true;
  loginPanel.hidden = false;
  loginStatus.textContent = message;
  el('#password').value = '';
}
function showChat() {
  loginPanel.hidden = true;
  chatPanel.hidden = false;
  input.focus();
}
function clearMessages() {
  messages = [];
  try { sessionStorage.removeItem(HISTORY_KEY); } catch (_) {}
  log.querySelectorAll('article').forEach(node => node.remove());
  el('#inicio').hidden = false;
  statusBox.textContent = '';
}

loginForm.addEventListener('submit', event => {
  event.preventDefault();
  const username = el('#username').value.trim();
  const password = el('#password').value;
  if (!username || !password) return;
  basicCredential = `Basic ${btoa(unescape(encodeURIComponent(`${username}:${password}`)))}`;
  el('#password').value = '';
  loginStatus.textContent = 'A credencial será validada pelo n8n ao enviar a primeira pergunta.';
  showChat();
});

el('#logout').addEventListener('click', () => {
  clearMessages();
  showLogin('Credencial removida desta aba.');
});
el('#nova').addEventListener('click', () => {
  sessionId = uuid();
  sessionStorage.setItem(SESSION_KEY, sessionId);
  clearMessages();
  input.focus();
});
el('#sugestao').addEventListener('click', event => {
  input.value = event.currentTarget.textContent;
  input.focus();
});
input.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    messageForm.requestSubmit();
  }
});

messageForm.addEventListener('submit', async event => {
  event.preventDefault();
  const chatInput = input.value.trim();
  if (!chatInput || busy) return;
  if (!basicCredential) return showLogin('Entre com a credencial temporária para continuar.');
  if (!config || !/^https:\/\/kivawellnessbrasil\.app\.n8n\.cloud\/webhook\/kiva-pages-hml-[a-f0-9-]+$/.test(config.webhookUrl)) {
    statusBox.textContent = 'Webhook exclusivo ainda não configurado.';
    return;
  }
  busy = true;
  input.value = '';
  const messageId = uuid();
  addMessage('user', chatInput);
  document.querySelectorAll('#chat button, #message-form textarea').forEach(node => { node.disabled = true; });
  statusBox.className = 'busy';
  statusBox.textContent = 'Consultando a KIVA…';
  try {
    const response = await fetch(config.webhookUrl, {
      method: 'POST',
      mode: 'cors',
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json', 'Authorization': basicCredential },
      body: JSON.stringify({ sessionId, messageId, chatInput }),
      signal: AbortSignal.timeout(100000)
    });
    if (response.status === 401 || response.status === 403) {
      showLogin('A credencial não foi aceita pelo n8n. Confira os dados e tente novamente.');
      throw new Error('Acesso negado. A mensagem não foi reenviada.');
    }
    if (response.status === 429) throw new Error('Limite temporário atingido. Aguarde antes de enviar outra pergunta.');
    if (!response.ok) throw new Error(`HTTP ${response.status}. A mensagem não foi reenviada.`);
    const result = await response.json();
    if (typeof result.output !== 'string' || !result.output.trim()) throw new Error('A inteligência não confirmou uma resposta. Sem reenvio automático.');
    addMessage('bot', result.output);
    statusBox.textContent = '';
  } catch (error) {
    statusBox.textContent = error?.name === 'TimeoutError' ? 'Tempo excedido. O resultado é incerto; não reenvie esta pergunta automaticamente.' : (error.message || 'Resposta não confirmada. Sem reenvio automático.');
  } finally {
    busy = false;
    statusBox.className = '';
    document.querySelectorAll('#chat button, #message-form textarea').forEach(node => { node.disabled = false; });
    if (!chatPanel.hidden) input.focus();
  }
});

sessionId = safeSession();
messages = loadHistory();
if (messages.length) {
  messages.forEach(renderMessage);
  showLogin('Digite novamente a credencial temporária para continuar nesta sessão.');
} else {
  // A interface só libera o chat após a credencial ser digitada; o n8n a valida por Basic Auth.
}