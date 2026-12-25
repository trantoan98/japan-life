// Zero-dependency Capacitor native bridge with safe Web fallbacks

const PHONE_RE = /^[0-9#*+-]+$/;
const UNSAFE_FILENAME_RE = /[<>:"/\\|?*\x00-\x1F]+/g;

function getCapacitor() {
  return typeof window !== 'undefined' ? window.Capacitor : undefined;
}

function getPlugin(name) {
  return getCapacitor()?.Plugins?.[name];
}

function toNumericNotificationId(id) {
  if (typeof id === 'number' && Number.isFinite(id)) {
    return Math.abs(Math.trunc(id)) % 2147483647 || 1;
  }
  const str = String(id ?? '1');
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % 2147483647 || 1;
}

function createGeoError(code, message) {
  const err = new Error(message || code);
  err.code = code;
  return err;
}

export function sanitizeFilename(name, fallback = 'japan-life-export.txt') {
  const cleaned = String(name ?? '')
    .trim()
    .replace(UNSAFE_FILENAME_RE, '_')
    .replace(/\s+/g, '_')
    .replace(/^\.+/, '');
  return cleaned || fallback;
}

export function isNativeApp() {
  const cap = getCapacitor();
  if (!cap) return false;
  if (typeof cap.isNativePlatform === 'function') {
    try {
      return Boolean(cap.isNativePlatform());
    } catch {
      return false;
    }
  }
  const platform = typeof cap.getPlatform === 'function' ? cap.getPlatform() : cap.platform;
  return platform === 'ios' || platform === 'android';
}

export function getPlatform() {
  const cap = getCapacitor();
  const raw = typeof cap?.getPlatform === 'function' ? cap.getPlatform() : cap?.platform;
  if (raw === 'ios' || raw === 'android') return raw;
  return 'web';
}

export function syncStorageGet(key) {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(String(key));
  } catch {
    return null;
  }
}

export function syncStorageSet(key, value) {
  try {
    if (typeof localStorage === 'undefined') return false;
    localStorage.setItem(String(key), String(value));
    return true;
  } catch {
    return false;
  }
}

export function syncStorageRemove(key) {
  try {
    if (typeof localStorage === 'undefined') return false;
    localStorage.removeItem(String(key));
    return true;
  } catch {
    return false;
  }
}

export async function storageGet(key) {
  const prefs = getPlugin('Preferences');
  if (prefs && typeof prefs.get === 'function') {
    try {
      const res = await prefs.get({ key: String(key) });
      if (res && res.value !== null && res.value !== undefined) {
        return res.value;
      }
    } catch {
      // fall through to localStorage
    }
  }
  return syncStorageGet(key);
}

export async function storageSet(key, value) {
  const strValue = String(value);
  const localOk = syncStorageSet(key, strValue);
  const prefs = getPlugin('Preferences');
  if (prefs && typeof prefs.set === 'function') {
    try {
      await prefs.set({ key: String(key), value: strValue });
      return true;
    } catch {
      return localOk;
    }
  }
  return localOk;
}

export async function storageRemove(key) {
  const localOk = syncStorageRemove(key);
  const prefs = getPlugin('Preferences');
  if (prefs && typeof prefs.remove === 'function') {
    try {
      await prefs.remove({ key: String(key) });
      return true;
    } catch {
      return localOk;
    }
  }
  return localOk;
}

export async function speakText(text, { lang = 'ja-JP', rate = 0.9 } = {}) {
  const content = String(text ?? '').trim();
  if (!content) return { ok: false, mode: 'simulated' };

  const tts = getPlugin('TextToSpeech');
  if (tts && typeof tts.speak === 'function') {
    try {
      if (typeof tts.stop === 'function') {
        await tts.stop().catch(() => {});
      }
      await tts.speak({
        text: content,
        lang,
        rate,
        pitch: 1.0,
        volume: 1.0,
        category: 'ambient',
      });
      return { ok: true, mode: 'native' };
    } catch {
      // fall through to Web Speech API
    }
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(content);
      utter.lang = lang;
      utter.rate = rate;
      const voices = typeof window.speechSynthesis.getVoices === 'function'
        ? window.speechSynthesis.getVoices()
        : [];
      const targetLower = String(lang || 'ja-JP').toLowerCase();
      const basePrefix = targetLower.split('-')[0];
      const exactVoice = voices.find((v) => v.lang && v.lang.toLowerCase() === targetLower);
      const prefixVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(basePrefix));
      if (exactVoice || prefixVoice) {
        utter.voice = exactVoice || prefixVoice;
      }
      window.speechSynthesis.speak(utter);
      return { ok: true, mode: 'web' };
    } catch {
      return { ok: false, mode: 'simulated' };
    }
  }

  return { ok: false, mode: 'simulated' };
}

export async function getCurrentPosition(options = {}) {
  const geoOptions = {
    enableHighAccuracy: Boolean(options.enableHighAccuracy),
    timeout: Number.isFinite(Number(options.timeout)) ? Number(options.timeout) : 10000,
    maximumAge: Number.isFinite(Number(options.maximumAge)) ? Number(options.maximumAge) : 60000,
  };

  const geoPlugin = getPlugin('Geolocation');
  if (geoPlugin && typeof geoPlugin.getCurrentPosition === 'function') {
    try {
      if (typeof geoPlugin.checkPermissions === 'function' && typeof geoPlugin.requestPermissions === 'function') {
        const perm = await geoPlugin.checkPermissions();
        if (perm?.location !== 'granted' && perm?.coarseLocation !== 'granted') {
          const requested = await geoPlugin.requestPermissions();
          if (requested?.location !== 'granted' && requested?.coarseLocation !== 'granted') {
            throw createGeoError('PERMISSION_DENIED', 'Location permission denied');
          }
        }
      }
      const pos = await geoPlugin.getCurrentPosition(geoOptions);
      if (!pos?.coords) {
        throw createGeoError('POSITION_UNAVAILABLE', 'No coordinates returned');
      }
      return {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy ?? null,
        source: 'native',
      };
    } catch (err) {
      if (err?.code === 'PERMISSION_DENIED' || err?.code === 'POSITION_UNAVAILABLE') {
        throw err;
      }
      const msg = String(err?.message || '').toLowerCase();
      if (msg.includes('denied') || msg.includes('permission')) {
        throw createGeoError('PERMISSION_DENIED', err.message || 'Permission denied');
      }
      if (msg.includes('timeout')) {
        throw createGeoError('TIMEOUT', err.message || 'Location request timed out');
      }
      throw createGeoError('POSITION_UNAVAILABLE', err?.message || 'Unable to get location');
    }
  }

  if (typeof navigator !== 'undefined' && navigator.geolocation && typeof navigator.geolocation.getCurrentPosition === 'function') {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          resolve({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy ?? null,
            source: 'web',
          });
        },
        (err) => {
          if (err?.code === 1) reject(createGeoError('PERMISSION_DENIED', err.message || 'Location permission denied'));
          else if (err?.code === 3) reject(createGeoError('TIMEOUT', err.message || 'Location request timed out'));
          else reject(createGeoError('POSITION_UNAVAILABLE', err?.message || 'Location unavailable'));
        },
        geoOptions
      );
    });
  }

  throw createGeoError('UNAVAILABLE', 'Geolocation is not available on this device');
}

export async function hapticImpact(style = 'light') {
  const haptics = getPlugin('Haptics');
  if (!haptics || typeof haptics.impact !== 'function') return;
  const styleMap = {
    light: 'LIGHT',
    medium: 'MEDIUM',
    heavy: 'HEAVY',
  };
  try {
    await haptics.impact({ style: styleMap[style] || 'LIGHT' });
  } catch {
    // silent no-op
  }
}

export async function scheduleLocalNotification({ id, title, body, at, hour, minute, weekday } = {}) {
  const notifId = toNumericNotificationId(id);
  const localNotifs = getPlugin('LocalNotifications');

  if (localNotifs && typeof localNotifs.schedule === 'function') {
    try {
      if (typeof localNotifs.requestPermissions === 'function') {
        const perm = await localNotifs.requestPermissions();
        if (perm?.display && perm.display !== 'granted') {
          return { ok: false, mode: 'native', reason: 'permission_denied' };
        }
      }

      let schedule;
      if (at instanceof Date && !Number.isNaN(at.getTime())) {
        schedule = { at, allowWhileIdle: true };
      } else if (typeof at === 'string' && !Number.isNaN(new Date(at).getTime())) {
        schedule = { at: new Date(at), allowWhileIdle: true };
      } else if (Number.isInteger(hour) && Number.isInteger(minute)) {
        const on = { hour, minute };
        if (Number.isInteger(weekday) && weekday >= 1 && weekday <= 7) {
          on.weekday = weekday;
        }
        schedule = { on, repeats: true, allowWhileIdle: true };
      } else {
        schedule = { at: new Date(Date.now() + 1000), allowWhileIdle: true };
      }

      await localNotifs.schedule({
        notifications: [
          {
            id: notifId,
            title: String(title || 'JAPAN LIFE'),
            body: String(body || ''),
            schedule,
          },
        ],
      });
      return { ok: true, mode: 'native', id: notifId };
    } catch (err) {
      return { ok: false, mode: 'native', reason: err?.message || 'schedule_failed' };
    }
  }

  if (typeof window !== 'undefined' && 'Notification' in window) {
    try {
      let permission = window.Notification.permission;
      if (permission === 'default' && typeof window.Notification.requestPermission === 'function') {
        permission = await window.Notification.requestPermission();
      }
      if (permission === 'granted') {
        return { ok: true, mode: 'web', id: notifId };
      }
      return { ok: false, mode: 'web', reason: 'permission_denied' };
    } catch {
      return { ok: false, mode: 'web', reason: 'permission_error' };
    }
  }

  return { ok: false, mode: 'unsupported', reason: 'not_supported' };
}

export async function cancelLocalNotification(id) {
  const localNotifs = getPlugin('LocalNotifications');
  if (!localNotifs || typeof localNotifs.cancel !== 'function') {
    return { ok: false, mode: 'unsupported' };
  }
  try {
    await localNotifs.cancel({ notifications: [{ id: toNumericNotificationId(id) }] });
    return { ok: true, mode: 'native' };
  } catch {
    return { ok: false, mode: 'native' };
  }
}

export async function shareOrExportFile({
  filename,
  content,
  mimeType = 'text/plain;charset=utf-8',
  title,
} = {}) {
  const safeName = sanitizeFilename(filename);
  const textContent = String(content ?? '');
  const shareTitle = String(title || safeName);

  const fsPlugin = getPlugin('Filesystem');
  const sharePlugin = getPlugin('Share');

  if (isNativeApp() && fsPlugin && typeof fsPlugin.writeFile === 'function' && sharePlugin && typeof sharePlugin.share === 'function') {
    try {
      const saved = await fsPlugin.writeFile({
        path: `exports/${safeName}`,
        data: textContent,
        directory: 'CACHE',
        encoding: 'utf8',
        recursive: true,
      });
      await sharePlugin.share({
        title: shareTitle,
        url: saved.uri,
        dialogTitle: shareTitle,
      });
      return { ok: true, mode: 'native_share' };
    } catch {
      // fall through to other strategies
    }
  }

  if (isNativeApp() && sharePlugin && typeof sharePlugin.share === 'function' && mimeType.startsWith('text/plain')) {
    try {
      await sharePlugin.share({
        title: shareTitle,
        text: textContent,
        dialogTitle: shareTitle,
      });
      return { ok: true, mode: 'native_share' };
    } catch {
      // fall through
    }
  }

  if (
    typeof document !== 'undefined' &&
    typeof Blob !== 'undefined' &&
    typeof URL !== 'undefined' &&
    typeof URL.createObjectURL === 'function'
  ) {
    try {
      const blob = new Blob([textContent], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = safeName;
      a.rel = 'noopener';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
      }, 1000);
      return { ok: true, mode: 'download' };
    } catch {
      // fall through to Web Share API
    }
  }

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      if (typeof File !== 'undefined' && typeof navigator.canShare === 'function') {
        const file = new File([textContent], safeName, { type: mimeType });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ title: shareTitle, files: [file] });
          return { ok: true, mode: 'web_share' };
        }
      }
      await navigator.share({ title: shareTitle, text: textContent });
      return { ok: true, mode: 'web_share' };
    } catch {
      return { ok: false, mode: 'web_share', reason: 'share_failed' };
    }
  }

  return { ok: false, mode: 'unsupported' };
}

function sanitizePhone(raw) {
  return String(raw ?? '').replace(/[\s().]/g, '');
}

export async function openExternalUrl(url) {
  const raw = String(url ?? '').trim();
  if (!raw) return { ok: false, reason: 'invalid_url' };

  if (raw.toLowerCase().startsWith('tel:')) {
    const cleaned = sanitizePhone(raw.slice(4));
    if (!cleaned || !PHONE_RE.test(cleaned)) {
      return { ok: false, reason: 'invalid_phone' };
    }
    const telHref = `tel:${cleaned}`;
    if (typeof window !== 'undefined' && window.location) {
      window.location.href = telHref;
      return { ok: true, mode: 'tel', url: telHref };
    }
    return { ok: false, reason: 'no_window' };
  }

  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    return { ok: false, reason: 'invalid_url' };
  }

  if (parsed.protocol !== 'https:') {
    return { ok: false, reason: 'blocked_protocol' };
  }

  const browser = getPlugin('Browser');
  if (isNativeApp() && browser && typeof browser.open === 'function') {
    try {
      await browser.open({ url: parsed.href });
      return { ok: true, mode: 'native_browser', url: parsed.href };
    } catch {
      // fall through to window.open
    }
  }

  if (typeof window !== 'undefined' && typeof window.open === 'function') {
    window.open(parsed.href, '_blank', 'noopener,noreferrer');
    return { ok: true, mode: 'web', url: parsed.href };
  }

  return { ok: false, reason: 'unsupported' };
}

export async function openExternalMaps({ lat, lng, label = '', address = '' } = {}) {
  const hasCoords = Number.isFinite(Number(lat)) && Number.isFinite(Number(lng)) && lat !== '' && lng !== '' && lat !== null && lng !== null;
  const textQuery = String(address || label || '').trim();

  if (!hasCoords && !textQuery) {
    return { ok: false, reason: 'missing_location' };
  }

  let url;
  if (getPlatform() === 'ios') {
    if (hasCoords) {
      const q = encodeURIComponent(label || address || `${lat},${lng}`);
      url = `https://maps.apple.com/?ll=${encodeURIComponent(`${lat},${lng}`)}&q=${q}`;
    } else {
      url = `https://maps.apple.com/?q=${encodeURIComponent(textQuery)}`;
    }
  } else {
    const query = hasCoords ? `${lat},${lng}` : textQuery;
    url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }

  return openExternalUrl(url);
}

export async function confirmAndCall(telNumber, confirmFn) {
  const sanitized = sanitizePhone(telNumber);
  if (!sanitized || !PHONE_RE.test(sanitized) || sanitized.replace(/\D/g, '').length < 3) {
    return { ok: false, reason: 'invalid_phone' };
  }

  if (typeof confirmFn === 'function') {
    const approved = await confirmFn(sanitized);
    if (!approved) return { ok: false, reason: 'cancelled' };
  }

  return openExternalUrl(`tel:${sanitized}`);
}

export async function setSystemBarTheme(isDark) {
  const dark = Boolean(isDark);
  const bgColor = dark ? '#151311' : '#FBF7F0';

  if (typeof document !== 'undefined') {
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta && document.head) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'theme-color');
      document.head.appendChild(meta);
    }
    if (meta) {
      meta.setAttribute('content', bgColor);
    }
  }

  const statusBar = getPlugin('StatusBar');
  if (statusBar) {
    try {
      if (typeof statusBar.setStyle === 'function') {
        await statusBar.setStyle({ style: dark ? 'DARK' : 'LIGHT' });
      }
      if (getPlatform() === 'android' && typeof statusBar.setBackgroundColor === 'function') {
        await statusBar.setBackgroundColor({ color: bgColor });
      }
    } catch {
      // ignore on unsupported WebViews
    }
  }
}

export function initNativeShell({ onBackButton, isDark } = {}) {
  if (typeof isDark === 'boolean') {
    setSystemBarTheme(isDark);
  }

  const splash = getPlugin('SplashScreen');
  if (splash && typeof splash.hide === 'function') {
    try {
      Promise.resolve(splash.hide()).catch(() => {});
    } catch {
      // ignore
    }
  }

  let disposed = false;
  let listenerHandle = null;
  const appPlugin = getPlugin('App');

  if (appPlugin && typeof appPlugin.addListener === 'function' && typeof onBackButton === 'function') {
    try {
      const maybePromise = appPlugin.addListener('backButton', (info) => {
        if (!disposed) onBackButton(info);
      });
      Promise.resolve(maybePromise)
        .then((handle) => {
          if (disposed) {
            handle?.remove?.();
          } else {
            listenerHandle = handle;
          }
        })
        .catch(() => {});
    } catch {
      // ignore
    }
  }

  return () => {
    disposed = true;
    try {
      listenerHandle?.remove?.();
    } catch {
      // ignore
    }
    listenerHandle = null;
  };
}
