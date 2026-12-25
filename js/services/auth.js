// Unified Auth Service: Supabase Cloud Auth when configured, salted local Web Crypto auth fallback offline
import { syncStorageGet, syncStorageSet, syncStorageRemove } from './native.js';
import {
  getSupabaseConfig,
  getCloudSession,
  signInWithEmail,
  signUpWithEmail,
  signOutCloud,
  isServerAdminSession,
} from './supabase.js';

const LOCAL_USERS_KEY = 'japan_life_local_users_v1';
const LOCAL_SESSION_KEY = 'japan_life_local_session_v1';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isCloudAuthConfigured() {
  const cfg = getSupabaseConfig();
  return Boolean(cfg.url && cfg.anonKey);
}

export function validateEmail(email) {
  return EMAIL_RE.test(String(email || '').trim().toLowerCase());
}

export function validateAuthInput({ mode = 'signin', name = '', email = '', password = '', confirmPassword = '' } = {}) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(name || '').trim();
  const pass = String(password || '');

  if (mode === 'signup' && cleanName.length < 2) {
    return { ok: false, error: 'name_short', messageVi: 'Họ tên cần ít nhất 2 ký tự.', messageEn: 'Name must be at least 2 characters.' };
  }
  if (!validateEmail(cleanEmail)) {
    return { ok: false, error: 'invalid_email', messageVi: 'Email không hợp lệ.', messageEn: 'Please enter a valid email address.' };
  }
  if (pass.length < 6) {
    return { ok: false, error: 'weak_password', messageVi: 'Mật khẩu cần ít nhất 6 ký tự.', messageEn: 'Password must be at least 6 characters.' };
  }
  if (mode === 'signup' && confirmPassword !== pass) {
    return { ok: false, error: 'password_mismatch', messageVi: 'Mật khẩu xác nhận không khớp.', messageEn: 'Passwords do not match.' };
  }
  return { ok: true, email: cleanEmail, name: cleanName };
}

function bytesToHex(bytes) {
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function randomSaltHex() {
  const bytes = new Uint8Array(16);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  return bytesToHex(bytes);
}

/**
 * Hashes a password with a per-user salt using Web Crypto PBKDF2-SHA256 (fallback SHA-256).
 */
export async function hashPassword(password, saltHex = randomSaltHex()) {
  const enc = new TextEncoder();
  if (globalThis.crypto?.subtle) {
    try {
      const key = await globalThis.crypto.subtle.importKey('raw', enc.encode(String(password)), 'PBKDF2', false, ['deriveBits']);
      const bits = await globalThis.crypto.subtle.deriveBits(
        { name: 'PBKDF2', salt: hexToBytes(saltHex), iterations: 60000, hash: 'SHA-256' },
        key,
        256,
      );
      return { salt: saltHex, hash: bytesToHex(new Uint8Array(bits)) };
    } catch {
      const digest = await globalThis.crypto.subtle.digest('SHA-256', enc.encode(`${saltHex}:${password}`));
      return { salt: saltHex, hash: bytesToHex(new Uint8Array(digest)) };
    }
  }
  throw new Error('crypto_unavailable');
}

function readLocalUsers() {
  const raw = syncStorageGet(LOCAL_USERS_KEY);
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(users) {
  syncStorageSet(LOCAL_USERS_KEY, JSON.stringify(users));
}

export function getActiveAuthSession() {
  const cloud = getCloudSession();
  if (cloud?.access_token && cloud?.user) {
    return {
      mode: 'cloud',
      id: cloud.user.id,
      email: cloud.user.email || '',
      name: cloud.user.user_metadata?.full_name || cloud.user.user_metadata?.name || cloud.user.email || 'Member',
      isAdmin: isServerAdminSession(cloud),
    };
  }
  const raw = syncStorageGet(LOCAL_SESSION_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed?.email ? { ...parsed, mode: 'local', isAdmin: false } : null;
  } catch {
    return null;
  }
}

export async function registerAccount({ name, email, password, confirmPassword }) {
  const check = validateAuthInput({ mode: 'signup', name, email, password, confirmPassword });
  if (!check.ok) return check;

  if (isCloudAuthConfigured()) {
    try {
      const res = await signUpWithEmail(check.email, password, check.name);
      const needsConfirm = !res?.access_token;
      return {
        ok: true,
        mode: 'cloud',
        needsConfirm,
        user: { name: check.name, email: check.email },
      };
    } catch (err) {
      return { ok: false, error: 'cloud_error', messageVi: err?.message || 'Đăng ký thất bại.', messageEn: err?.message || 'Sign up failed.' };
    }
  }

  const users = readLocalUsers();
  if (users.some((u) => u.email === check.email)) {
    return { ok: false, error: 'email_exists', messageVi: 'Email này đã được đăng ký.', messageEn: 'This email is already registered.' };
  }
  const { salt, hash } = await hashPassword(password);
  const newUser = {
    id: `local-${Date.now()}`,
    name: check.name,
    email: check.email,
    salt,
    hash,
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  writeLocalUsers(users);
  const session = { id: newUser.id, name: newUser.name, email: newUser.email, signedInAt: newUser.createdAt };
  syncStorageSet(LOCAL_SESSION_KEY, JSON.stringify(session));
  return { ok: true, mode: 'local', needsConfirm: false, user: session };
}

export async function loginAccount({ email, password }) {
  const check = validateAuthInput({ mode: 'signin', email, password });
  if (!check.ok) return check;

  if (isCloudAuthConfigured()) {
    try {
      const res = await signInWithEmail(check.email, password);
      const user = res?.user || {};
      return {
        ok: true,
        mode: 'cloud',
        user: {
          id: user.id,
          email: user.email || check.email,
          name: user.user_metadata?.full_name || user.user_metadata?.name || check.email,
          isAdmin: isServerAdminSession(res),
        },
      };
    } catch (err) {
      return { ok: false, error: 'cloud_error', messageVi: err?.message || 'Email hoặc mật khẩu không đúng.', messageEn: err?.message || 'Invalid email or password.' };
    }
  }

  const users = readLocalUsers();
  const found = users.find((u) => u.email === check.email);
  if (!found) {
    return { ok: false, error: 'not_found', messageVi: 'Không tìm thấy tài khoản với email này.', messageEn: 'No account found with this email.' };
  }
  const { hash } = await hashPassword(password, found.salt);
  if (hash !== found.hash) {
    return { ok: false, error: 'wrong_password', messageVi: 'Mật khẩu không chính xác.', messageEn: 'Incorrect password.' };
  }
  const session = { id: found.id, name: found.name, email: found.email, signedInAt: new Date().toISOString() };
  syncStorageSet(LOCAL_SESSION_KEY, JSON.stringify(session));
  return { ok: true, mode: 'local', user: session };
}

export function logoutAccount() {
  signOutCloud();
  syncStorageRemove(LOCAL_SESSION_KEY);
}
