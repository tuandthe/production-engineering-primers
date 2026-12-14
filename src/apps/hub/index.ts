import '@fontsource-variable/inter';
import '@fontsource-variable/geist-mono';
import './hub.css';

import { clear, el } from '../../core/dom';
import { getLang, onLangChange, t, toggleLang, type BiText, type Lang } from '../../core/i18n';
import { navigate } from '../../core/router';
import { getTheme, onThemeChange, toggleAppTheme } from '../../core/theme';
import { renderPrimerThumbnail } from './thumbnails';

interface PrimerEntry {
  id: string;
  index: string;
  category: BiText;
  title: BiText;
  description: BiText;
  route: string;
  prefetchApp: 'war-rooms' | 'trace-explorer';
}

const PRIMERS: PrimerEntry[] = [
  {
    id: 'war-rooms',
    index: '01',
    category: { vi: 'PRODUCTION ENGINEERING', en: 'PRODUCTION ENGINEERING' },
    title: { vi: 'Production War Rooms', en: 'Production War Rooms' },
    description: {
      vi: 'Lộ trình toàn diện 10 chương · 33 bài học trực quan (5–7 bước liên kết/bài kèm ẩn dụ, so sánh code ❌/✅ & kịch bản phỏng vấn): từ Tư duy Giải quyết vấn đề, OS/Memory, Trình duyệt 16ms đến Database sâu, Phân tán, K8s, Bảo mật OWASP, AI/LLM & Phỏng vấn thời AI.',
      en: 'Complete 10-chapter · 33-lesson visual curriculum (5–7 connected steps each with analogies, ❌/✅ code diffs & interview scripts): from Problem Solving, OS/Memory & 16ms Browser to deep DBs, Distributed, K8s, OWASP, AI/LLM & AI-Era Interviews.',
    },
    route: '#/war-rooms',
    prefetchApp: 'war-rooms',
  },
  {
    id: 'trace-explorer',
    index: '02',
    category: { vi: 'INTERNALS & DEBUGGING', en: 'INTERNALS & DEBUGGING' },
    title: { vi: 'Internals & Trace Explorer', en: 'Internals & Trace Explorer' },
    description: {
      vi: 'Quan sát 13 kịch bản tầng sâu chạy từng frame trên bản vẽ CAD: PG MVCC Deadlock, Incident DDRP Triage 2 AM, Browser 16ms Layout Thrashing, OWASP IDOR/BOLA, LLM Hybrid RAG SSE, PgBouncer, K8s SIGTERM Drain & Event Loop — soi từng byte.',
      en: 'Watch 13 deep-dive traces execute frame by frame on a CAD blueprint: PG Deadlocks, 2 AM DDRP Incident Triage, Browser 16ms Reflows, OWASP IDOR, LLM Hybrid RAG SSE, PgBouncer, K8s Drain & Event Loop — down to every byte.',
    },
    route: '#/trace-explorer',
    prefetchApp: 'trace-explorer',
  },
  {
    id: 'db-pain',
    index: '03',
    category: { vi: 'AI-ERA INTERVIEW & PROBLEM SOLVING', en: 'AI-ERA INTERVIEW & PROBLEM SOLVING' },
    title: { vi: 'Tư Duy Giải Quyết Vấn Đề & Phỏng Vấn Thời AI', en: 'Problem Solving & AI-Era Interviews' },
    description: {
      vi: 'Đi thẳng vào 5 bài chiến lược phỏng vấn 2025–2026: Giải đề mơ hồ (4C + First Principles), Review Code AI & Săn Silent Bugs (S-C-P-E-A), Cấp cứu sự cố 2 AM (DDRP + STAR-RCA), Live Debug repo 50K dòng (Heisenbugs) và Phản biện đánh đổi ("Tại sao không dùng X?").',
      en: 'Jump straight into 5 modern 2025–2026 interview masterclasses: 4C Problem Decomposition, AI Code Review & Silent Bugs (S-C-P-E-A), 2 AM DDRP Incident Triage, Live Debugging unfamiliar repos, and defending architectural trade-offs.',
    },
    route: '#/war-rooms/learn/problem-decomposition/1',
    prefetchApp: 'war-rooms',
  },
  {
    id: 'practice',
    index: '04',
    category: { vi: 'INCIDENT SIMULATOR', en: 'INCIDENT SIMULATOR' },
    title: { vi: 'Phòng Cấp Cứu Sự Cố (Practice)', en: 'Incident War Simulator (Practice)' },
    description: {
      vi: 'Thực hành xử lý 16 tình huống sự cố & phỏng vấn thực chiến trên sơ đồ sống: DDRP 2 AM, Review PR AI săn Silent Bugs, Heisenbug Live Debug, DB Pool, Cache Stampede, IDOR, AI RAG Hallucination & Quiz phỏng vấn thời AI.',
      en: 'Practice 16 real-world outages & AI-era interview drills on live diagrams: 2 AM DDRP Triage, AI PR Code Review, Live Heisenbug Debug, DB Pools, Stampedes, IDOR, LLM RAG & Interview Reflex Quiz.',
    },
    route: '#/war-rooms/practice',
    prefetchApp: 'war-rooms',
  },
  {
    id: 'blueprints',
    index: '05',
    category: { vi: 'SCALE ARCHITECTURE', en: 'SCALE ARCHITECTURE' },
    title: { vi: 'Production Scale Blueprints', en: 'Production Scale Blueprints' },
    description: {
      vi: 'Kéo thanh trượt tải từ 100 đến 100.000 RPS cho 4 bài toán thực tế: Flash Sale E-Commerce, Cổng Thanh toán Fintech, SaaS Multi-Tenant B2B và AI Copilot Enterprise RAG — thấy rõ điểm gãy ở từng mốc tải.',
      en: 'Slide traffic from 100 to 100K RPS across 4 production architectures: Flash Sale Commerce, Fintech Payment Gateway, Multi-Tenant SaaS and Enterprise AI RAG — see what breaks at every scale.',
    },
    route: '#/war-rooms/blueprints',
    prefetchApp: 'war-rooms',
  },
];

const MOON_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
const SUN_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`;
const GLOBE_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;
const ARROW_UP_RIGHT = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg>`;
const ARROW_RIGHT = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>`;
const LOGO_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 7.5 12 12l8-4.5L12 3Z"/><path d="m4 12 8 4.5 8-4.5"/><path d="m4 16.5 8 4.5 8-4.5"/></svg>`;

export function mountHub(
  root: HTMLElement,
  prefetch: (app: 'war-rooms' | 'trace-explorer') => void
): () => void {
  const render = (lang: Lang) => {
    document.title =
      lang === 'vi'
        ? 'Primers — Học Kỹ Thuật Thực Chiến Trực Quan'
        : 'Primers — Visual Production Engineering Labs';

    const theme = getTheme('hub');

    const logo = el('span', { className: 'hub-logo' });
    logo.innerHTML = LOGO_SVG;

    const brand = el(
      'a',
      { className: 'hub-brand', href: '#/' },
      logo,
      el(
        'span',
        { className: 'hub-brand-text' },
        el('span', { className: 'hub-wordmark' }, 'ENG LAB'),
        el('span', { className: 'hub-tagline' }, 'PRODUCTION PRIMERS')
      )
    );

    const navItems: Array<{ label: BiText; route: string; current?: boolean; prefetch?: 'war-rooms' | 'trace-explorer' }> = [
      { label: { vi: 'PRIMERS', en: 'PRIMERS' }, route: '#/', current: true },
      { label: { vi: 'WAR ROOMS', en: 'WAR ROOMS' }, route: '#/war-rooms', prefetch: 'war-rooms' },
      { label: { vi: 'TRACE LAB', en: 'TRACE LAB' }, route: '#/trace-explorer', prefetch: 'trace-explorer' },
      { label: { vi: 'SỰ CỐ', en: 'INCIDENTS' }, route: '#/war-rooms/practice', prefetch: 'war-rooms' },
      { label: { vi: 'BLUEPRINTS', en: 'BLUEPRINTS' }, route: '#/war-rooms/blueprints', prefetch: 'war-rooms' },
    ];

    const navList = el(
      'ul',
      { className: 'hub-links' },
      ...navItems.map((item) => {
        const a = el(
          'a',
          {
            className: 'hub-link',
            href: item.route,
            'aria-current': item.current ? 'page' : undefined,
          },
          item.current ? el('span', { className: 'hub-link-dot', 'aria-hidden': 'true' }) : null,
          t(item.label, lang)
        );
        if (item.prefetch) {
          a.addEventListener('pointerenter', () => prefetch(item.prefetch!), { once: true });
        }
        return el('li', {}, a);
      })
    );

    const langBtn = el('button', {
      type: 'button',
      className: 'hub-lang-btn',
      title: lang === 'vi' ? 'Chuyển sang tiếng Anh' : 'Switch to Vietnamese',
    });
    langBtn.innerHTML = `${GLOBE_SVG}<span>${lang.toUpperCase()}</span>`;
    langBtn.addEventListener('click', () => toggleLang());

    const themeBtn = el('button', {
      type: 'button',
      className: 'hub-theme-btn',
      'aria-label': lang === 'vi' ? 'Chuyển giao diện sáng tối' : 'Toggle light and dark theme',
      title: lang === 'vi' ? 'Đổi giao diện Sáng / Tối' : 'Toggle theme',
    });
    themeBtn.innerHTML = theme === 'dark' ? SUN_SVG : MOON_SVG;
    themeBtn.addEventListener('click', () => toggleAppTheme('hub'));

    const header = el(
      'header',
      { className: 'hub-header' },
      el(
        'div',
        { className: 'hub-container' },
        el(
          'div',
          { className: 'hub-bar' },
          brand,
          el('nav', { className: 'hub-nav', 'aria-label': 'Primary' }, navList),
          el('div', { className: 'hub-actions' }, langBtn, themeBtn)
        )
      )
    );

    const hero = el(
      'header',
      { className: 'hub-hero' },
      el('h1', { className: 'hub-title' }, 'Primers'),
      el(
        'p',
        { className: 'hub-desc' },
        lang === 'vi'
          ? 'Ứng dụng học tương tác dành cho những bài toán và nỗi đau thực chiến khi đi làm: soi deadlock database, cấp cứu cache stampede, kéo tải flash sale và đọc từng frame hệ thống ngay trên trình duyệt — siêu nhanh, không chờ đợi.'
          : 'Interactive apps for mastering real-world production engineering by doing: trace database deadlocks, patch cache stampedes, scale flash-sale blueprints and inspect every frame right in the browser — instant and zero-framework.'
      )
    );

    const cards = el(
      'ul',
      { className: 'hub-list' },
      ...PRIMERS.map((p) => {
        const media = el('div', { className: 'hub-media' });
        media.innerHTML = renderPrimerThumbnail(p.id);

        const cta = el('span', { className: 'hub-cta' }, lang === 'vi' ? 'Bắt đầu học' : 'Start learning');
        const ext = el('span', { 'aria-hidden': 'true' });
        ext.innerHTML = ARROW_UP_RIGHT;
        cta.append(ext);

        const circle = el('span', { className: 'hub-circle', 'aria-hidden': 'true' });
        circle.innerHTML = ARROW_RIGHT;

        const a = el(
          'a',
          { className: 'hub-card', href: p.route },
          el(
            'div',
            { className: 'hub-card-inner' },
            media,
            el(
              'div',
              { className: 'hub-body' },
              el(
                'p',
                { className: 'hub-meta' },
                el('span', { className: 'hub-meta-index' }, p.index),
                el('span', { className: 'hub-meta-dash', 'aria-hidden': 'true' }),
                el('span', {}, t(p.category, lang))
              ),
              el('h2', { className: 'hub-card-title' }, t(p.title, lang)),
              el('p', { className: 'hub-card-desc' }, t(p.description, lang)),
              el('div', { className: 'hub-card-footer' }, cta, circle)
            )
          )
        );
        a.addEventListener('pointerenter', () => prefetch(p.prefetchApp), { once: true });
        a.addEventListener('click', (e) => {
          e.preventDefault();
          navigate(p.route);
        });
        return el('li', {}, a);
      })
    );

    const main = el('main', { className: 'hub-container hub-main' }, hero, cards);

    const footer = el(
      'footer',
      { className: 'hub-footer' },
      el(
        'div',
        { className: 'hub-container' },
        el(
          'div',
          { className: 'hub-footer-grid' },
          el(
            'div',
            { className: 'hub-panel' },
            el('span', {}, 'Vite · Vanilla TS · LightningCSS')
          ),
          el(
            'div',
            { className: 'hub-dock' },
            el('span', { className: 'hub-dock-label' }, lang === 'vi' ? 'KHÁM PHÁ' : 'EXPLORE'),
            el('a', { className: 'hub-dock-pill', href: '#/war-rooms' }, 'War Rooms'),
            el('a', { className: 'hub-dock-pill', href: '#/trace-explorer' }, 'Trace Lab'),
            el('a', { className: 'hub-dock-pill', href: '#/war-rooms/cheatsheets' }, 'Cheatsheets')
          ),
          el(
            'div',
            { className: 'hub-panel' },
            el(
              'div',
              { className: 'hub-stat-badges' },
              el('span', { className: 'hub-stat-chip' }, '33 Lessons'),
              el('span', { className: 'hub-stat-chip' }, '16 Drills'),
              el('span', { className: 'hub-stat-chip' }, '13 Traces')
            )
          )
        )
      )
    );

    const shell = el('div', { className: 'hub-shell' }, header, main, footer);
    clear(root);
    root.append(shell);
  };

  render(getLang());
  const unsubLang = onLangChange(render);
  const unsubTheme = onThemeChange((theme, app) => {
    if (app !== 'hub') return;
    const btn = root.querySelector('.hub-theme-btn');
    if (btn) btn.innerHTML = theme === 'dark' ? SUN_SVG : MOON_SVG;
  });

  return () => {
    unsubLang();
    unsubTheme();
  };
}
