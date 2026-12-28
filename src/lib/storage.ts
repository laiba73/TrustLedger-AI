const PREFIX = 'trustledger.';
const LEGACY_PREFIXES = ['creditledger.', 'trustledger-ai.'];

// Move any data saved under an old key prefix to the current one.
try {
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key) continue;
    for (const legacy of LEGACY_PREFIXES) {
      if (key.startsWith(legacy)) {
        const newKey = PREFIX + key.slice(legacy.length);
        if (!localStorage.getItem(newKey)) {
          localStorage.setItem(newKey, localStorage.getItem(key) as string);
        }
        localStorage.removeItem(key);
        i--; // list shrank by one; recheck the entry now at this index
        break;
      }
    }
  }
} catch (err) {
  console.warn('TrustLedger: could not migrate old local storage data', err);
}

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch (err) {
    console.warn(`TrustLedger: could not read "${key}" from local storage`, err);
    return fallback;
  }
}

export function save<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`TrustLedger: could not save "${key}" to local storage`, err);
    return false;
  }
}

export function uid(): string {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  } catch {
    /* fall through */
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function todayISO(): string {
  const d = new Date();
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}
