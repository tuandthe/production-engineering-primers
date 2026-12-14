export type Lang = 'vi' | 'en';

export interface BiText {
  vi: string;
  en: string;
}

const listeners = new Set<(lang: Lang) => void>();

export function getLang(): Lang {
  try {
    const saved = localStorage.getItem('whd:lang');
    if (saved === 'vi' || saved === 'en') return saved;
  } catch {
    // ignore
  }
  return 'vi';
}

export function setLang(lang: Lang): void {
  document.documentElement.lang = lang;
  document.documentElement.dataset.lang = lang;
  try {
    localStorage.setItem('whd:lang', lang);
  } catch {
    // ignore
  }
  listeners.forEach((fn) => fn(lang));
}

export function toggleLang(): Lang {
  const next: Lang = getLang() === 'vi' ? 'en' : 'vi';
  setLang(next);
  return next;
}

export function onLangChange(fn: (lang: Lang) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function t(text: BiText | string, lang: Lang = getLang()): string {
  if (typeof text === 'string') return text;
  return text[lang] ?? text.vi;
}
