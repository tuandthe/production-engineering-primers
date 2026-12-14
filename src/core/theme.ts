export type AppId = 'hub' | 'war-rooms' | 'trace-explorer';
export type Theme = 'light' | 'dark';

const THEME_COLORS: Record<AppId, Record<Theme, string>> = {
  hub: { light: '#e2e6e9', dark: '#15181b' },
  'war-rooms': { light: '#f4ebe0', dark: '#0b0c11' },
  'trace-explorer': { light: '#fdfdfe', dark: '#0b1020' },
};

const listeners = new Set<(theme: Theme, app: AppId) => void>();

export function getDefaultTheme(app: AppId): Theme {
  return app === 'trace-explorer' ? 'dark' : 'light';
}

export function getTheme(app: AppId): Theme {
  try {
    const saved = localStorage.getItem(`whd:theme:${app}`);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return getDefaultTheme(app);
}

export function applyAppTheme(app: AppId, theme?: Theme, _animate = false): Theme {
  const next = theme ?? getTheme(app);
  document.documentElement.dataset.app = app;
  document.documentElement.dataset.theme = next;
  document.documentElement.style.colorScheme = next;
  const meta = document.getElementById('meta-theme-color');
  if (meta) meta.setAttribute('content', THEME_COLORS[app][next]);
  try {
    localStorage.setItem(`whd:theme:${app}`, next);
  } catch {
    // ignore
  }
  listeners.forEach((fn) => fn(next, app));
  return next;
}

export function toggleAppTheme(app: AppId): Theme {
  const current = (document.documentElement.dataset.theme as Theme) || getTheme(app);
  return applyAppTheme(app, current === 'dark' ? 'light' : 'dark', true);
}

export function onThemeChange(fn: (theme: Theme, app: AppId) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
