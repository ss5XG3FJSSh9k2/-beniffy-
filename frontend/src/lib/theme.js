export const THEME_APPS = ['marketing', 'customer', 'stockist', 'admin', 'partner'];
export const THEME_KEY = 'beniffy.themes.v1';
export const LEGACY_THEME_KEY = 'fastnet.themes.v1';

export function migrateLegacyStorage() {
  try {
    if (typeof window === 'undefined') return;
    const storages = [window.localStorage, window.sessionStorage];
    for (const storage of storages) {
      if (!storage) continue;
      const keysToMigrate = [];
      for (let i = 0; i < storage.length; i++) {
        const k = storage.key(i);
        if (k && k.startsWith('fastnet')) {
          keysToMigrate.push(k);
        }
      }
      for (const oldKey of keysToMigrate) {
        let newKey;
        if (oldKey === 'fastnet.themes.v1') {
          newKey = 'beniffy.themes.v1';
        } else if (oldKey.startsWith('fastnet.')) {
          newKey = 'beniffy.' + oldKey.slice(8);
        } else if (oldKey.startsWith('fastnet_')) {
          newKey = 'beniffy_' + oldKey.slice(8);
        } else {
          newKey = 'beniffy' + oldKey.slice(7);
        }
        const val = storage.getItem(oldKey);
        if (val !== null) {
          if (storage.getItem(newKey) === null) {
            storage.setItem(newKey, val);
          }
          storage.removeItem(oldKey);
        }
      }
    }
  } catch (e) {
    // ignore
  }
}

migrateLegacyStorage();

export const loadThemes = () => {
  const all = (v) => Object.fromEntries(THEME_APPS.map(a => [a, v]));
  try {
    migrateLegacyStorage();
    const raw = window.localStorage.getItem(THEME_KEY) || window.localStorage.getItem(LEGACY_THEME_KEY);
    if (raw) {
      const saved = JSON.parse(raw) || {};
      return Object.fromEntries(THEME_APPS.map(a => [a, ['light', 'dark', 'system'].includes(saved[a]) ? saved[a] : 'system']));
    }
    return all('system');
  } catch (e) { return all('system'); }
};

export const systemDark = () => typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
