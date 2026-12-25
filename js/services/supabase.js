// Zero-dependency Supabase Auth / Sync / Signed-PDF client wrapper
// Never embeds credentials — users/deployers provide their own Project URL & public Anon Key.
import { syncStorageGet, syncStorageSet, syncStorageRemove } from './native.js';
import { verifyServerAdmin } from '../utils/commerce.js';

const CFG_KEY = 'japan_life_supabase_cfg';
const SESSION_KEY = 'japan_life_supabase_session';

export function getSupabaseConfig() {
  const raw = syncStorageGet(CFG_KEY);
  if (!raw) return { url: '', anonKey: '' };
  try {
    const parsed = JSON.parse(raw);
    return {
      url: String(parsed?.url || '').trim().replace(/\/+$/, ''),
      anonKey: String(parsed?.anonKey || '').trim(),
    };
  } catch {
    return { url: '', anonKey: '' };
  }
}

export function saveSupabaseConfig({ url, anonKey }) {
  const cleanUrl = String(url || '').trim().replace(/\/+$/, '');
  const cleanKey = String(anonKey || '').trim();
  if (!cleanUrl || !cleanKey) {
    syncStorageRemove(CFG_KEY);
    return { ok: true, configured: false };
  }
  try {
    const u = new URL(cleanUrl);
    if (u.protocol !== 'https:') return { ok: false, error: 'https_required' };
  } catch {
    return { ok: false, error: 'invalid_url' };
  }
  syncStorageSet(CFG_KEY, JSON.stringify({ url: cleanUrl, anonKey: cleanKey }));
  return { ok: true, configured: true };
}

export function getCloudSession() {
  const raw = syncStorageGet(SESSION_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed?.access_token ? parsed : null;
  } catch {
    return null;
  }
}

export function signOutCloud() {
  syncStorageRemove(SESSION_KEY);
}

export function isServerAdminSession(session = getCloudSession()) {
  return verifyServerAdmin(session?.user);
}

/**
 * Builds OAuth redirect URL for Google or LINE Login via Supabase Auth.
 */
export function buildOAuthLoginUrl(provider, redirectTo) {
  const { url } = getSupabaseConfig();
  if (!url) return null;
  const safeProvider = String(provider || '').toLowerCase();
  if (!['google', 'line'].includes(safeProvider)) return null;
  const dest = redirectTo || (typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '');
  return `${url}/auth/v1/authorize?provider=${encodeURIComponent(safeProvider)}&redirect_to=${encodeURIComponent(dest)}`;
}

async function sbFetch(path, { method = 'GET', body, token } = {}) {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) throw new Error('supabase_not_configured');
  const res = await fetch(`${url}${path}`, {
    method,
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${token || anonKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.msg || json?.error_description || json?.error || `http_${res.status}`);
  return json;
}

export async function signInWithEmail(email, password) {
  const session = await sbFetch('/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: { email, password },
  });
  if (session?.access_token) {
    syncStorageSet(SESSION_KEY, JSON.stringify(session));
  }
  return session;
}

export async function signUpWithEmail(email, password, fullName = '') {
  const res = await sbFetch('/auth/v1/signup', {
    method: 'POST',
    body: {
      email,
      password,
      data: { full_name: String(fullName || '').trim() },
    },
  });
  // If Supabase email confirmation is disabled, a session token is returned immediately
  if (res?.access_token) {
    syncStorageSet(SESSION_KEY, JSON.stringify(res));
  }
  return res;
}

export async function pushUserProgress(stateSnapshot, session = getCloudSession()) {
  if (!session?.access_token || !session?.user?.id) {
    return { ok: false, reason: 'not_signed_in' };
  }
  await sbFetch('/rest/v1/user_progress', {
    method: 'POST',
    token: session.access_token,
    body: {
      user_id: session.user.id,
      state_json: stateSnapshot,
      updated_at: new Date().toISOString(),
    },
  });
  return { ok: true, syncedAt: new Date().toISOString() };
}

export async function pullUserProgress(session = getCloudSession()) {
  if (!session?.access_token || !session?.user?.id) {
    return { ok: false, reason: 'not_signed_in' };
  }
  const rows = await sbFetch(`/rest/v1/user_progress?user_id=eq.${encodeURIComponent(session.user.id)}&select=state_json,updated_at`, {
    method: 'GET',
    token: session.access_token,
  });
  const row = Array.isArray(rows) ? rows[0] : null;
  return row ? { ok: true, state: row.state_json, updatedAt: row.updated_at } : { ok: false, reason: 'empty' };
}

export async function requestSignedPdfUrl(assetId, session = getCloudSession()) {
  if (!session?.access_token) {
    return { ok: false, reason: 'not_signed_in' };
  }
  const data = await sbFetch('/functions/v1/signed-pdf', {
    method: 'POST',
    token: session.access_token,
    body: { assetId },
  });
  return data;
}
