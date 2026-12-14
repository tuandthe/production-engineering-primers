import type { AppId } from './theme';

export interface RouteState {
  app: AppId;
  segments: string[];
  raw: string;
}

const listeners = new Set<(route: RouteState) => void>();

export function parseHash(hash: string = location.hash): RouteState {
  const cleaned = (hash || '#/').replace(/^#\/?/, '').replace(/\/+$/, '');
  const parts = cleaned ? cleaned.split('/').map(decodeURIComponent) : [];
  if (parts[0] === 'war-rooms') {
    return { app: 'war-rooms', segments: parts.slice(1), raw: hash };
  }
  if (parts[0] === 'trace-explorer') {
    return { app: 'trace-explorer', segments: parts.slice(1), raw: hash };
  }
  return { app: 'hub', segments: parts, raw: hash };
}

export function navigate(path: string, replace = false): void {
  const normalized = path.startsWith('#') ? path : `#${path.startsWith('/') ? path : '/' + path}`;
  if (location.hash === normalized) {
    emit();
    return;
  }
  if (replace) {
    history.replaceState(null, '', normalized);
    emit();
  } else {
    location.hash = normalized;
  }
}

function emit(): void {
  const route = parseHash();
  listeners.forEach((fn) => fn(route));
}

let initialized = false;

export function startRouter(fn: (route: RouteState) => void): () => void {
  listeners.add(fn);
  if (!initialized) {
    initialized = true;
    window.addEventListener('hashchange', emit);
  }
  fn(parseHash());
  return () => listeners.delete(fn);
}
