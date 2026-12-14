const PREFIX = 'whd:';

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJSON<T>(key: string, value: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function getCompletedSet(namespace: string): Set<string> {
  return new Set(readJSON<string[]>(`done:${namespace}`, []));
}

export function markCompleted(namespace: string, id: string): Set<string> {
  const set = getCompletedSet(namespace);
  set.add(id);
  writeJSON(`done:${namespace}`, Array.from(set));
  return set;
}
