const PREFIX = "ohb:";

function prefixed(key: string): string {
  return key.startsWith(PREFIX) ? key : `${PREFIX}${key}`;
}

export function readStorage<T>(key: string): T | null {
  try {
    if (typeof localStorage === "undefined") return null;
    const raw = localStorage.getItem(prefixed(key));
    if (raw == null) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(prefixed(key), JSON.stringify(value));
  } catch {
    // ignore quota / private mode errors
  }
}

export function clearStorage(key: string): void {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.removeItem(prefixed(key));
  } catch {
    // ignore
  }
}
