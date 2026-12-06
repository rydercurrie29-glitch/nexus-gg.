import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './supabase-config.js';

const SESSION_KEY = 'nexusGG.auth.session.v1';
const $ = (id) => document.getElementById(id);
const statusEl = () => $('socialStatus');
let busy = false;

function session() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); }
  catch { return null; }
}
function say(message, tone = '') {
  const el = statusEl();
  if (el) { el.textContent = message; el.dataset.tone = tone; }
}
function headers(token) {
  return { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
}
async function api(path, current, options = {}) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: { ...headers(current.access_token), ...(options.headers || {}) }
  });
  const body = await response.text();
  let data = null;
  try { data = body ? JSON.parse(body) : null; } catch { data = body; }
  if (!response.ok) throw new Error(data?.message || data?.details || data?.hint || `Request failed (${response.status})`);
  return data;
}
function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}
function playerCard(player, actionLabel, action, disabled = false, detail = '') {
  const card = node('article', 'game-row nexus-online-player');
  const avatar = node('div', 'game-art', (player.display_name || player.username || '?').slice(0, 1).toUpperCase());
  const info = node('div', 'game-info');
  info.append(node('b', '', player.display_name || player.username || 'NEXUS PLAYER'));
  info.append(node('small', '', `@${player.username || 'player'}${detail ? ` · ${detail}` : ''}`));
  const button = node('button', 'remove-friend', actionLabel);
  button.type = 'button'; button.disabled = disabled;
  button.addEventListener('click', action);
  card.append(avatar, info, button);
  return card;
}
function currentSession() {
  const s = session();
  return s?.access_token && s?.user?.id ? s : null;
}
async function searchPlayers() {
  if (busy) return;
  const current = currentSession();
  if (!current) { say('SIGN IN TO SEARCH NEXUS PLAYERS', 'error'); return; }
  const term = $('nexusPlayerSearch')?.value.trim() || '';
  const results = $('nexusPlayerResults');
  if (term.length < 2) { say('ENTER AT LEAST 2 CHARACTERS'); return; }
  busy = true; say('SEARCHING NEXUS…'); results.replaceChildren();
  try {
    const rows = await api('rpc/search_public_profiles', current, { method: 'POST', body: JSON.stringify({ p_search: term, p_limit: 20 }) });
    if (!Array.isArray(rows) || !rows.length) results.append(node('div', 'empty-state', 'No discoverable players found.'));
    else rows.forEach(player => {
      const card = playerCard(player, 'ADD FRIEND', async (event) => {
        event.currentTarget.disabled = true;
        try {
          await api('rpc/send_friend_request', current, { method: 'POST', body: JSON.stringify({ p_receiver_id: player.id }) });
          say(`FRIEND REQUEST SENT TO @${player.username}`, 'success');
          await loadFriends();
        } catch (error) { say(error.message, 'error'); event.currentTarget.disabled = false; }
      });
      results.append(card);
    });
    say(`${rows.length} PLAYER${rows.length === 1 ? '' : 'S'} FOUND`, 'success');
  } catch (error) { say(`PLAYER SEARCH ERROR · ${error.message}`, 'error'); }
  finally { busy = false; }
}
async function loadFriends() {
  const current = currentSession();
  const host = $('nexusOnlineFriends');
  if (!current || !host) { if (host) host.replaceChildren(node('div', 'empty-state', 'Sign in to see your online NEXUS friend requests.')); return; }
  try {
    const rows = await api('rpc/get_friend_profiles', current, { method: 'POST', body: '{}' });
    host.replaceChildren();
    if (!Array.isArray(rows) || !rows.length) host.append(node('div', 'empty-state', 'No online friend requests or friends yet. Search for a player above.'));
    (rows || []).forEach(item => {
      const detail = item.request_status === 'accepted' ? 'FRIENDS' : `${item.request_direction === 'received' ? 'INCOMING' : 'SENT'} · PENDING`;
      if (item.request_status === 'accepted') {
        host.append(playerCard(item, 'CONNECTED', () => {}, true, detail));
      } else if (item.request_direction === 'received') {
        const card = node('article', 'game-row nexus-online-player');
        const avatar = node('div', 'game-art', (item.display_name || item.username || '?').slice(0,1).toUpperCase());
        const info = node('div', 'game-info'); info.append(node('b','',item.display_name || item.username || 'NEXUS PLAYER'), node('small','',`@${item.username || 'player'} · INCOMING REQUEST`));
        const actions = node('div','nexus-social-actions');
        for (const [label, status] of [['ACCEPT','accepted'],['DECLINE','declined']]) {
          const b=node('button','remove-friend',label); b.type='button';
          b.addEventListener('click', async () => { b.disabled=true; try { await api('rpc/respond_to_friend_request', current, {method:'POST',body:JSON.stringify({p_request_id:item.request_id,p_status:status})}); say(`REQUEST ${status.toUpperCase()}`, 'success'); await loadFriends(); } catch(e) { say(e.message,'error'); b.disabled=false; } });
          actions.append(b);
        }
        card.append(avatar,info,actions); host.append(card);
      } else {
        host.append(playerCard(item, 'PENDING', () => {}, true, detail));
      }
    });
  } catch (error) { say(`FRIEND LIST ERROR · ${error.message}`, 'error'); }
}
async function setDiscoverable(enabled) {
  const current = currentSession();
  if (!current) { say('SIGN IN TO CHANGE PROFILE DISCOVERABILITY', 'error'); $('nexusDiscoverable').checked = false; return; }
  const controls = [$('nexusEnableDiscoverable'), $('nexusHideDiscoverable')]; controls.forEach(button => { if (button) button.disabled = true; })
  try {
    await api(`profiles?id=eq.${encodeURIComponent(current.user.id)}`, current, {
      method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ discoverable: enabled })
    });
    say(enabled ? 'YOUR PROFILE IS DISCOVERABLE' : 'YOUR PROFILE IS HIDDEN FROM SEARCH', 'success');
  } catch (error) { say(`PRIVACY UPDATE ERROR · ${error.message}`, 'error'); }
  finally { controls.forEach(button => { if (button) button.disabled = false; }); }
}
function refresh() {
  if (!currentSession()) { say('SIGN IN TO USE REAL NEXUS FRIENDS'); $('nexusOnlineFriends')?.replaceChildren(node('div','empty-state','Sign in to connect with other NEXUS players.')); return; }
  say('ACCOUNT CONNECTED · REAL PLAYER NETWORK');
  loadFriends();
}
$('nexusPlayerSearchButton')?.addEventListener('click', searchPlayers);
$('nexusPlayerSearch')?.addEventListener('keydown', e => { if (e.key === 'Enter') searchPlayers(); });
$('nexusEnableDiscoverable')?.addEventListener('click', () => setDiscoverable(true));
$('nexusHideDiscoverable')?.addEventListener('click', () => setDiscoverable(false));
$('nexusRefreshFriends')?.addEventListener('click', loadFriends);
window.addEventListener('nexus-auth-changed', refresh);
document.addEventListener('DOMContentLoaded', refresh);
refresh();
