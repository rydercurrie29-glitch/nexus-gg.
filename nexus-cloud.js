import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './supabase-config.js';

const SESSION_KEY = 'nexusGG.auth.session.v1';
const SAVE_KEY = 'app_state_v12'; // Keep the existing cloud row so V12 saves migrate forward.
const LOCAL_UPDATED_KEY = 'nexusGG.v14.localUpdatedAt';
let syncTimer = null;
let syncing = false;
let pendingSave = false;
let lastSyncAt = 0;
const $ = (id) => document.getElementById(id);

function status(message, tone = '') {
  const el = $('cloudSyncStatus');
  if (el) { el.textContent = message; el.dataset.tone = tone; }
}
function readSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); }
  catch { return null; }
}
function storeSession(value) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(value));
}
function headers(token, extra = {}) {
  return { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...extra };
}
async function freshSession() {
  let current = readSession();
  if (!current?.access_token || !current?.user?.id) return null;
  const expiresAt = Number(current.expires_at || 0);
  if (expiresAt && expiresAt * 1000 > Date.now() + 60_000) return current;
  if (!current.refresh_token) return current;
  const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
    method: 'POST',
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: current.refresh_token })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) throw new Error(data.msg || data.message || 'Your session expired. Please sign in again.');
  current = { ...current, ...data, user: data.user || current.user };
  storeSession(current);
  return current;
}
async function request(path, current, options = {}, retry = true) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: headers(current.access_token, options.headers || {})
  });
  const body = await response.text();
  let data = null;
  try { data = body ? JSON.parse(body) : null; } catch { data = body; }
  if (response.status === 401 && retry && current.refresh_token) {
    const renewed = await freshSession();
    if (renewed?.access_token !== current.access_token) return request(path, renewed, options, false);
  }
  if (!response.ok) {
    const message = data?.message || data?.hint || data?.details || `Supabase request failed (${response.status})`;
    throw new Error(message);
  }
  return data;
}
function getLocalState() {
  if (window.NEXUS_APP?.getState) return window.NEXUS_APP.getState();
  try { return JSON.parse(localStorage.getItem('nexusGG.v14') || localStorage.getItem('nexusGG.v13') || localStorage.getItem('nexusGG.v12') || '{}'); }
  catch { return {}; }
}
function setStatusForAccount() {
  const current = readSession();
  if (!current?.access_token || !current?.user?.id) status('SIGN IN TO ENABLE CLOUD SAVES');
}
async function writeCloud(current) {
  const payload = {
    user_id: current.user.id,
    save_key: SAVE_KEY,
    save_data: getLocalState(),
    updated_at: new Date().toISOString()
  };
  await request('cloud_saves?on_conflict=user_id%2Csave_key', current, {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify(payload)
  });
  lastSyncAt = Date.now();
  status('CLOUD SAVED · JUST NOW', 'success');
}
async function syncNow() {
  if (syncing) { pendingSave = true; return; }
  syncing = true;
  const button = $('cloudSyncNow');
  if (button) button.disabled = true;
  try {
    let current = await freshSession();
    if (!current?.access_token || !current?.user?.id) { status('SIGN IN TO ENABLE CLOUD SAVES'); return; }
    await writeCloud(current);
  } catch (error) {
    status(`CLOUD SAVE ERROR · ${error.message}`, 'error');
  } finally {
    syncing = false;
    if (button) button.disabled = false;
    if (pendingSave) { pendingSave = false; scheduleSave(400); }
  }
}
function scheduleSave(delay = 1600) {
  clearTimeout(syncTimer);
  const current = readSession();
  if (!current?.access_token) return;
  status(navigator.onLine ? 'AUTO-SYNC QUEUED' : 'OFFLINE · SAVE QUEUED');
  syncTimer = setTimeout(() => { if (navigator.onLine) syncNow(); }, delay);
}
async function restoreOrUpload() {
  if (!navigator.onLine) { status('OFFLINE · LOCAL DATA SAFE'); return; }
  status('CONNECTING TO NEXUS CLOUD…');
  try {
    const current = await freshSession();
    if (!current?.access_token || !current?.user?.id) { status('SIGN IN TO ENABLE CLOUD SAVES'); return; }
    const rows = await request(`cloud_saves?user_id=eq.${encodeURIComponent(current.user.id)}&save_key=eq.${SAVE_KEY}&select=save_data,updated_at&limit=1`, current);
    const cloudRow = Array.isArray(rows) ? rows[0] : null;
    if (!cloudRow?.save_data || typeof cloudRow.save_data !== 'object' || Array.isArray(cloudRow.save_data)) {
      status('FIRST CLOUD SAVE PENDING');
      await writeCloud(current);
      return;
    }
    const localUpdated = Number(localStorage.getItem(LOCAL_UPDATED_KEY) || 0);
    const cloudUpdated = Date.parse(cloudRow.updated_at || '') || 0;
    if (localUpdated > cloudUpdated) {
      await writeCloud(current);
      return;
    }
    window.dispatchEvent(new CustomEvent('nexus-cloud-restore', { detail: cloudRow.save_data }));
    lastSyncAt = cloudUpdated || Date.now();
    status('CLOUD SAVE RESTORED · SYNCED', 'success');
  } catch (error) {
    status(`CLOUD CONNECTION ERROR · ${error.message}`, 'error');
  }
}
document.addEventListener('nexus-local-save', () => scheduleSave());
window.addEventListener('nexus-auth-changed', restoreOrUpload);
window.addEventListener('online', () => { status('BACK ONLINE · SYNCING…'); restoreOrUpload(); });
window.addEventListener('offline', () => status('OFFLINE · LOCAL DATA SAFE'));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && navigator.onLine && Date.now() - lastSyncAt > 30_000) restoreOrUpload();
});
$('cloudSyncNow')?.addEventListener('click', syncNow);
setStatusForAccount();
restoreOrUpload();
