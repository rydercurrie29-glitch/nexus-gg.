import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './supabase-config.js';

const SESSION_KEY = 'nexusGG.auth.session.v1';
const SAVE_KEY = 'app_state_v12';
let syncTimer = null;
let syncing = false;
let lastLocalSave = null;

const $ = (id) => document.getElementById(id);
function status(message, tone = '') {
  const el = $('cloudSyncStatus');
  if (el) {
    el.textContent = message;
    el.dataset.tone = tone;
  }
}
function session() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); }
  catch { return null; }
}
function headers(token, extra = {}) {
  return {
    apikey: SUPABASE_PUBLISHABLE_KEY,
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    ...extra
  };
}
async function request(path, token, options = {}) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: headers(token, options.headers || {})
  });
  const body = await response.text();
  let data = null;
  try { data = body ? JSON.parse(body) : null; } catch { data = body; }
  if (!response.ok) {
    const message = data?.message || data?.hint || data?.details || `Supabase request failed (${response.status})`;
    throw new Error(message);
  }
  return data;
}
function localAppState() {
  try { return JSON.parse(localStorage.getItem('nexusGG.v12') || '{}'); }
  catch { return {}; }
}
async function syncProfile(token, user) {
  const rows = await request(`profiles?id=eq.${encodeURIComponent(user.id)}&select=id,username,display_name,bio,updated_at`, token);
  const profile = Array.isArray(rows) ? rows[0] : null;
  if (profile) {
    window.dispatchEvent(new CustomEvent('nexus-cloud-profile', { detail: profile }));
  }
}
async function saveCloudState() {
  const current = session();
  if (!current?.access_token || !current?.user?.id) {
    status('SIGN IN TO ENABLE CLOUD SAVES');
    return;
  }
  if (syncing) { lastLocalSave = localAppState(); return; }
  syncing = true;
  try {
    const saveData = lastLocalSave || localAppState();
    lastLocalSave = null;
    await request('cloud_saves?on_conflict=user_id%2Csave_key', current.access_token, {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ user_id: current.user.id, save_key: SAVE_KEY, save_data: saveData, updated_at: new Date().toISOString() })
    });
    status('CLOUD SAVED · JUST NOW', 'success');
  } catch (error) {
    status(`CLOUD SAVE ERROR · ${error.message}`, 'error');
  } finally {
    syncing = false;
    if (lastLocalSave) scheduleSave();
  }
}
function scheduleSave() {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(saveCloudState, 1200);
}
async function connectAndRestore() {
  const current = session();
  if (!current?.access_token || !current?.user?.id) {
    status('SIGN IN TO ENABLE CLOUD SAVES');
    return;
  }
  status('CONNECTING TO NEXUS CLOUD…');
  try {
    await syncProfile(current.access_token, current.user);
    const rows = await request(`cloud_saves?user_id=eq.${encodeURIComponent(current.user.id)}&save_key=eq.${SAVE_KEY}&select=save_data,updated_at&limit=1`, current.access_token);
    if (Array.isArray(rows) && rows[0]?.save_data && typeof rows[0].save_data === 'object') {
      window.dispatchEvent(new CustomEvent('nexus-cloud-restore', { detail: rows[0].save_data }));
      status('CLOUD SAVE RESTORED', 'success');
    } else {
      status('FIRST CLOUD SAVE PENDING');
      scheduleSave();
    }
  } catch (error) {
    status(`CLOUD CONNECTION ERROR · ${error.message}`, 'error');
  }
}
async function saveProfileToCloud(detail) {
  const current = session();
  if (!current?.access_token || !current?.user?.id) {
    status('SIGN IN TO SYNC YOUR PROFILE');
    return;
  }
  try {
    await request(`profiles?id=eq.${encodeURIComponent(current.user.id)}`, current.access_token, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ display_name: detail.display_name, bio: detail.bio, updated_at: new Date().toISOString() })
    });
    status('PROFILE SYNCED TO CLOUD', 'success');
  } catch (error) {
    status(`PROFILE SYNC ERROR · ${error.message}`, 'error');
  }
}

document.addEventListener('nexus-local-save', () => {
  lastLocalSave = localAppState();
  scheduleSave();
});
document.addEventListener('nexus-profile-save', (event) => saveProfileToCloud(event.detail || {}));
window.addEventListener('nexus-auth-changed', connectAndRestore);
$('cloudSyncNow')?.addEventListener('click', () => {
  lastLocalSave = localAppState();
  saveCloudState();
});
connectAndRestore();
