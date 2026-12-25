// Zero-dependency shell handler registry to break circular ES module imports
const handlers = {
  openLanguageModal: null,
  switchLocale: null,
  applyTheme: null,
  setLeaveGuard: null,
};

export function registerShellHandlers(next = {}) {
  if (typeof next.openLanguageModal === 'function') handlers.openLanguageModal = next.openLanguageModal;
  if (typeof next.switchLocale === 'function') handlers.switchLocale = next.switchLocale;
  if (typeof next.applyTheme === 'function') handlers.applyTheme = next.applyTheme;
  if (typeof next.setLeaveGuard === 'function') handlers.setLeaveGuard = next.setLeaveGuard;
}

export function openLanguageModal() {
  return handlers.openLanguageModal ? handlers.openLanguageModal() : undefined;
}

export function switchLocale(code) {
  return handlers.switchLocale ? handlers.switchLocale(code) : undefined;
}

export function applyTheme(themeMode) {
  return handlers.applyTheme ? handlers.applyTheme(themeMode) : undefined;
}

export function setLeaveGuard(fn) {
  return handlers.setLeaveGuard ? handlers.setLeaveGuard(fn) : undefined;
}
