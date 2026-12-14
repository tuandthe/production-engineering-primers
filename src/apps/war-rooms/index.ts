import '@fontsource-variable/jetbrains-mono';
import './war-rooms.css';

import { clear, el, richEl } from '../../core/dom';
import { getLang, onLangChange, t, toggleLang, type Lang } from '../../core/i18n';
import { navigate, type RouteState } from '../../core/router';
import { FrameScheduler } from '../../core/scheduler';
import { FastSearchIndex, type SearchItem } from '../../core/search';
import { getCompletedSet, markCompleted } from '../../core/storage';
import { getTheme, onThemeChange, toggleAppTheme } from '../../core/theme';
import { renderBlueprintDetail, renderBlueprintsHub } from './blueprints-view';
import { renderCheatsheetDetail, renderCheatsheetsHub } from './cheatsheets-view';
import { BLUEPRINTS } from './data/blueprints';
import { CHAPTERS } from './data/chapters';
import { CHEATSHEETS } from './data/cheatsheets';
import { PRACTICE_EXERCISES } from './data/practice';
import { renderPracticeDetail, renderPracticeHub } from './practice-view';
import { createIsoStage, type StageController } from './stage-renderer';
import type { Chapter, Lesson } from './types';

function getAllLessons(): Array<{ chapter: Chapter; lesson: Lesson; indexInChapter: number }> {
  const list: Array<{ chapter: Chapter; lesson: Lesson; indexInChapter: number }> = [];
  CHAPTERS.forEach((ch) => {
    ch.lessons.forEach((lesson, idx) => {
      list.push({ chapter: ch, lesson, indexInChapter: idx + 1 });
    });
  });
  return list;
}

function buildSearchIndex(lang: Lang): FastSearchIndex {
  const index = new FastSearchIndex();
  const items: SearchItem[] = [];

  for (const { chapter, lesson } of getAllLessons()) {
    items.push({
      id: `lesson:${lesson.id}`,
      title: t(lesson.title, lang),
      subtitle: t(lesson.subtitle, lang),
      category: `${chapter.num}. ${t(chapter.title, lang)}`,
      keywords: lesson.steps.map((s) => `${t(s.title, lang)} ${t(s.shortLabel, lang)}`).join(' '),
      route: `#/war-rooms/learn/${lesson.id}/1`,
      badge: lang === 'vi' ? 'Bài học' : 'Lesson',
    });
  }

  for (const ex of PRACTICE_EXERCISES) {
    items.push({
      id: `practice:${ex.id}`,
      title: t(ex.title, lang),
      subtitle: t(ex.topic, lang),
      category: lang === 'vi' ? 'Thực hành' : 'Practice',
      keywords: ex.kind,
      route: `#/war-rooms/practice/${ex.id}`,
      badge: ex.kind.toUpperCase(),
    });
  }

  for (const bp of BLUEPRINTS) {
    items.push({
      id: `bp:${bp.id}`,
      title: t(bp.title, lang),
      subtitle: t(bp.subtitle, lang),
      category: 'Blueprints',
      keywords: bp.tags.map((tg) => t(tg, lang)).join(' '),
      route: `#/war-rooms/blueprints/${bp.id}/1`,
      badge: 'BLUEPRINT',
    });
  }

  for (const cs of CHEATSHEETS) {
    items.push({
      id: `cs:${cs.id}`,
      title: t(cs.title, lang),
      subtitle: t(cs.subtitle, lang),
      category: 'Cheatsheets',
      keywords: cs.rows.map((r) => t(r.name, lang)).join(' '),
      route: `#/war-rooms/cheatsheets/${cs.id}`,
      badge: 'SHEET',
    });
  }

  index.setItems(items);
  return index;
}

interface PersistentLearnRefs {
  sidebar: HTMLElement;
  chaptersEl: HTMLElement;
  progressValueEl: HTMLElement;
  lessonHeadEl: HTMLElement;
  stage: StageController;
  timelineEl: HTMLElement;
  guideEl: HTMLElement;
  goalsEl: HTMLElement;
  lessonId: string;
  stepIdx: number;
}

export function mountWarRooms(
  root: HTMLElement,
  initialRoute: RouteState
): { update: (r: RouteState) => void; unmount: () => void } {
  const scheduler = new FrameScheduler();
  let currentRoute = initialRoute;
  let activePageCleanup: (() => void) | null = null;
  let learnRefs: PersistentLearnRefs | null = null;
  let renderedSection: string | null = null;
  let renderedLang: Lang = getLang();
  let searchModal: HTMLElement | null = null;
  let searchIndex = buildSearchIndex(getLang());
  const openChapters = new Set<string>([CHAPTERS[0].id]);

  const cleanupView = () => {
    if (learnRefs) {
      learnRefs.stage.destroy();
      learnRefs = null;
    }
    if (activePageCleanup) {
      activePageCleanup();
      activePageCleanup = null;
    }
    renderedSection = null;
  };

  const closeSearch = () => {
    if (searchModal) {
      searchModal.remove();
      searchModal = null;
    }
  };

  const openSearch = () => {
    if (searchModal) return;
    const lang = getLang();
    let selectedIdx = 0;
    let results = searchIndex.query('');

    const input = el('input', {
      type: 'text',
      className: 'wr-modal-input',
      placeholder:
        lang === 'vi'
          ? 'Tìm bài học, sự cố, DNS, Index, deadlock, cache, migration...'
          : 'Search lessons, incidents, DNS, index, deadlock, cache...',
    });
    const listEl = el('div', { className: 'wr-modal-results' });

    const renderList = () => {
      clear(listEl);
      results.forEach((item, i) => {
        const btn = el(
          'button',
          { type: 'button', className: `wr-modal-item${i === selectedIdx ? ' is-selected' : ''}` },
          el(
            'div',
            {},
            el('div', { style: 'font-weight: 800; font-size: 12.5px;' }, item.title),
            el('div', { style: 'font-size: 11px; color: var(--muted);' }, `${item.category} · ${item.subtitle}`)
          ),
          item.badge ? el('span', { className: 'wr-kbd' }, item.badge) : null
        );
        btn.addEventListener('click', () => {
          closeSearch();
          navigate(item.route);
        });
        listEl.append(btn);
      });
    };

    input.addEventListener('input', () => {
      results = searchIndex.query(input.value);
      selectedIdx = 0;
      renderList();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeSearch();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx = Math.min(results.length - 1, selectedIdx + 1);
        renderList();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx = Math.max(0, selectedIdx - 1);
        renderList();
      } else if (e.key === 'Enter' && results[selectedIdx]) {
        e.preventDefault();
        const target = results[selectedIdx].route;
        closeSearch();
        navigate(target);
      }
    });

    const backdrop = el('div', { className: 'wr-modal-backdrop' }, el('div', { className: 'wr-modal' }, input, listEl));
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeSearch();
    });

    searchModal = backdrop;
    document.body.append(backdrop);
    renderList();
    input.focus();
  };

  const renderSidebarContent = (
    chaptersEl: HTMLElement,
    progressValueEl: HTMLElement,
    activeLessonId: string,
    lang: Lang
  ) => {
    const allLessons = getAllLessons();
    const doneLessons = getCompletedSet('wr-lessons');
    const prevScroll = chaptersEl.scrollTop;
    clear(chaptersEl);

    for (const ch of CHAPTERS) {
      const isOpen = openChapters.has(ch.id);
      const doneInCh = ch.lessons.filter((l) => doneLessons.has(l.id)).length;
      const dot = el('span', { className: 'wr-folder-dot' });
      dot.style.background = ch.color;

      const chBtn = el(
        'button',
        { type: 'button', className: 'wr-chapter-btn' },
        el('span', { style: 'width: 10px; color: var(--muted);' }, isOpen ? '⌄' : '›'),
        dot,
        el('span', {}, `${ch.num}. ${t(ch.title, lang)}`),
        el('span', { className: 'wr-chapter-prog' }, `${doneInCh}/${ch.lessons.length}`)
      );
      chBtn.addEventListener('click', () => {
        if (openChapters.has(ch.id)) openChapters.delete(ch.id);
        else openChapters.add(ch.id);
        renderSidebarContent(chaptersEl, progressValueEl, activeLessonId, lang);
      });
      chaptersEl.append(chBtn);

      if (isOpen) {
        const list = el(
          'div',
          { className: 'wr-lesson-list' },
          ...ch.lessons.map((l) => {
            const btn = el(
              'button',
              { type: 'button', className: `wr-lesson-item${l.id === activeLessonId ? ' is-active' : ''}` },
              el('span', {}, t(l.title, lang)),
              doneLessons.has(l.id) ? el('span', { className: 'wr-lesson-done' }, '✓') : null
            );
            btn.addEventListener('click', () => navigate(`#/war-rooms/learn/${l.id}/1`));
            return btn;
          })
        );
        chaptersEl.append(list);
      }
    }

    chaptersEl.scrollTop = prevScroll;
    progressValueEl.textContent = `${doneLessons.size} / ${allLessons.length}`;
  };

  const patchLearnView = (
    refs: PersistentLearnRefs,
    chapter: Chapter,
    lesson: Lesson,
    indexInChapter: number,
    stepIdx: number,
    lang: Lang
  ) => {
    const allLessons = getAllLessons();
    const isSameLesson = refs.lessonId === lesson.id;
    const slidePx = !isSameLesson ? 10 : stepIdx >= refs.stepIdx ? 12 : -12;
    const step = lesson.steps[stepIdx];

    if (stepIdx === lesson.steps.length - 1) {
      markCompleted('wr-lessons', lesson.id);
    }

    openChapters.add(chapter.id);
    renderSidebarContent(refs.chaptersEl, refs.progressValueEl, lesson.id, lang);

    // Update Lesson Head
    clear(refs.lessonHeadEl);
    refs.lessonHeadEl.append(
      el(
        'div',
        {},
        el(
          'div',
          { className: 'wr-breadcrumb' },
          `${chapter.num}. ${t(chapter.title, lang)} / ${lang === 'vi' ? 'Bài' : 'Lesson'} ${indexInChapter} / ${chapter.lessons.length}`
        ),
        el('h1', { className: 'wr-title' }, t(lesson.title, lang)),
        el('p', { className: 'wr-subtitle' }, t(lesson.subtitle, lang))
      ),
      el(
        'div',
        { className: 'wr-tags' },
        el('span', { className: 'wr-tag wr-tag--time' }, `⏱ ${lesson.duration}`),
        el('span', { className: 'wr-tag wr-tag--level' }, `▮ ${lesson.level}`),
        el('span', { className: 'wr-tag wr-tag--steps' }, `☰ ${lesson.steps.length} ${lang === 'vi' ? 'bước' : 'steps'}`)
      )
    );

    // Smooth Stage Update (reset camera only when switching to a different lesson!)
    if (!isSameLesson) {
      refs.stage.resetCamera();
    }
    refs.stage.render(step.scene, step.metrics, lang);

    // Update Timeline
    clear(refs.timelineEl);
    refs.timelineEl.append(
      el(
        'div',
        { className: 'wr-timeline-head' },
        el('span', {}, lang === 'vi' ? 'TRONG BÀI HỌC NÀY' : 'IN THIS LESSON'),
        el('span', {}, `${lang === 'vi' ? 'Bước' : 'Step'} ${stepIdx + 1} / ${lesson.steps.length}`)
      ),
      el(
        'div',
        { className: 'wr-steps-track' },
        ...lesson.steps.map((st, i) => {
          const btn = el(
            'button',
            {
              type: 'button',
              className: `wr-step-btn${i === stepIdx ? ' is-active' : i < stepIdx ? ' is-done' : ''}`,
            },
            el('span', { className: 'wr-step-dot' }, String(i + 1)),
            el('span', { className: 'wr-step-label' }, t(st.shortLabel, lang))
          );
          btn.addEventListener('click', () => navigate(`#/war-rooms/learn/${lesson.id}/${i + 1}`));
          return btn;
        })
      )
    );

    // Update Guide Panel with smooth staggered entrance
    const guideBody = el('div', { className: 'wr-guide-body wr-guide-anim' });
    guideBody.style.setProperty('--slide', `${slidePx}px`);

    if (step.analogy) {
      guideBody.append(
        el(
          'div',
          { className: 'wr-analogy' },
          el('div', { className: 'wr-analogy-head' }, lang === 'vi' ? '💡 HÌNH DUNG ĐỜI THƯỜNG' : '💡 REAL-WORLD ANALOGY'),
          richEl('div', {}, t(step.analogy, lang))
        )
      );
    }

    for (const p of step.paragraphs) {
      guideBody.append(richEl('p', {}, t(p, lang)));
    }

    if (step.codeCompare) {
      const cc = step.codeCompare;
      let showing: 'bad' | 'good' = step.badge.tone === 'problem' ? 'bad' : 'good';
      const pre = el('pre', { className: 'wr-codebox-pre' }, showing === 'bad' ? cc.bad : cc.good);
      const badBtn = el(
        'button',
        { type: 'button', className: `wr-codebox-tab is-bad${showing === 'bad' ? ' is-active' : ''}` },
        cc.badLabel ? t(cc.badLabel, lang) : lang === 'vi' ? '✕ Hay mắc (Sai)' : '✕ Common Pitfall'
      );
      const goodBtn = el(
        'button',
        { type: 'button', className: `wr-codebox-tab is-good${showing === 'good' ? ' is-active' : ''}` },
        cc.goodLabel ? t(cc.goodLabel, lang) : lang === 'vi' ? '✓ Chuẩn Production' : '✓ Production Fix'
      );
      const syncCode = (mode: 'bad' | 'good') => {
        showing = mode;
        badBtn.classList.toggle('is-active', mode === 'bad');
        goodBtn.classList.toggle('is-active', mode === 'good');
        pre.textContent = mode === 'bad' ? cc.bad : cc.good;
      };
      badBtn.addEventListener('click', () => syncCode('bad'));
      goodBtn.addEventListener('click', () => syncCode('good'));
      guideBody.append(
        el('div', { className: 'wr-codebox' }, el('div', { className: 'wr-codebox-tabs' }, badBtn, goodBtn), pre)
      );
    }

    if (step.think) {
      const det = el(
        'details',
        { className: 'wr-think' },
        richEl('summary', {}, `🤔 ${t(step.think.question, lang)}`),
        richEl('div', { className: 'wr-think-ans' }, t(step.think.answer, lang))
      );
      guideBody.append(det);
    }

    if (step.changes && step.changes.length > 0) {
      const symMap = { add: '+', mod: '~', warn: '!' } as const;
      guideBody.append(
        el(
          'div',
          { className: 'wr-changes' },
          el('div', { className: 'wr-changes-head' }, lang === 'vi' ? 'Vừa thay đổi gì?' : 'What changed'),
          ...step.changes.map((c) =>
            el(
              'div',
              { className: 'wr-change-row' },
              el('span', { className: `wr-change-sym wr-change-sym--${c.kind}` }, symMap[c.kind]),
              richEl('span', {}, t(c.text, lang))
            )
          )
        )
      );
    }

    if (step.callout) {
      guideBody.append(
        el(
          'div',
          { className: `wr-callout wr-callout--${step.callout.kind}` },
          el('div', { className: 'wr-callout-head' }, t(step.callout.title, lang)),
          richEl('div', { className: 'wr-callout-body' }, t(step.callout.body, lang))
        )
      );
    }

    const lessonGlobalIdx = allLessons.findIndex((x) => x.lesson.id === lesson.id);
    const nextLesson = allLessons[(lessonGlobalIdx + 1) % allLessons.length].lesson;

    const backBtn = el(
      'button',
      { type: 'button', className: 'wr-btn-ghost', disabled: stepIdx === 0 },
      lang === 'vi' ? '← Trước' : '← Back'
    );
    backBtn.addEventListener('click', () => navigate(`#/war-rooms/learn/${lesson.id}/${stepIdx}`));

    const rawNextTitle = t(nextLesson.title, lang);
    const shortNextTitle = rawNextTitle.length > 18 ? `${rawNextTitle.slice(0, 17)}…` : rawNextTitle;
    const nextStepLabel =
      stepIdx < lesson.steps.length - 1
        ? `${lang === 'vi' ? 'Tiếp' : 'Next'}: ${t(lesson.steps[stepIdx + 1].shortLabel, lang)} →`
        : `${lang === 'vi' ? 'Bài tiếp' : 'Next'}: ${shortNextTitle} →`;

    const nextBtn = el('button', { type: 'button', className: 'wr-btn-pop', title: rawNextTitle }, nextStepLabel);
    nextBtn.addEventListener('click', () => {
      if (stepIdx < lesson.steps.length - 1) {
        navigate(`#/war-rooms/learn/${lesson.id}/${stepIdx + 2}`);
      } else {
        navigate(`#/war-rooms/learn/${nextLesson.id}/1`);
      }
    });

    const titleEl = richEl('h2', { className: 'wr-guide-title' }, t(step.title, lang));
    titleEl.style.animation = 'wr-guide-in 0.3s cubic-bezier(0.2, 0.7, 0.2, 1)';
    titleEl.style.setProperty('--slide', `${slidePx}px`);

    clear(refs.guideEl);
    refs.guideEl.append(
      el(
        'div',
        { className: 'wr-guide-top' },
        el('span', { className: 'wr-step-counter' }, `${lang === 'vi' ? 'BƯỚC' : 'STEP'} ${stepIdx + 1} / ${lesson.steps.length}`),
        el('span', { className: `wr-badge-pill wr-badge-pill--${step.badge.tone}` }, t(step.badge.text, lang))
      ),
      titleEl,
      el('div', { className: 'wr-guide-scroll' }, guideBody),
      el('div', { className: 'wr-guide-nav' }, backBtn, nextBtn),
      el(
        'div',
        { className: 'wr-keys-hint' },
        lang === 'vi' ? '← → chuyển bước · R chạy lại · Space tạm dừng' : '← → step · R replay · Space pause'
      )
    );

    // Update Goals
    const completedGoals = step.checksCompleted ?? Math.ceil(((stepIdx + 1) / lesson.steps.length) * lesson.goals.length);
    clear(refs.goalsEl);
    refs.goalsEl.append(
      el('div', { className: 'wr-goals-title' }, lang === 'vi' ? 'BẠN SẼ NẮM ĐƯỢC' : "YOU'LL LEARN"),
      el(
        'div',
        { className: 'wr-goal-list' },
        ...lesson.goals.map((g, gi) => {
          const isChecked = gi < completedGoals;
          return el(
            'div',
            { className: `wr-goal-item${isChecked ? ' is-done' : ''}` },
            el('span', { className: 'wr-goal-box' }, isChecked ? '✓' : ''),
            richEl('span', {}, t(g, lang))
          );
        })
      )
    );

    refs.lessonId = lesson.id;
    refs.stepIdx = stepIdx;
  };

  const render = (forceFull = false) => {
    const lang = getLang();
    const theme = getTheme('war-rooms');
    const seg = currentRoute.segments;
    const section = seg[0] === 'practice' || seg[0] === 'blueprints' || seg[0] === 'cheatsheets' ? seg[0] : 'learn';

    document.title =
      lang === 'vi'
        ? 'Production War Rooms — Học Kỹ Thuật Thực Chiến Từ Gốc'
        : 'Production War Rooms — Visual Systems & Production Engineering';

    // Fast persistent path: stay inside Learn mode without recreating SVG / DOM shell!
    if (!forceFull && section === 'learn' && renderedSection === 'learn' && renderedLang === lang && learnRefs) {
      const allLessons = getAllLessons();
      const lessonId = seg[0] === 'learn' ? seg[1] : seg[0];
      const stepNumRaw = seg[0] === 'learn' ? Number(seg[2]) : Number(seg[1]);
      const found = allLessons.find((l) => l.lesson.id === lessonId) ?? allLessons[0];
      const stepIdx = Math.max(
        0,
        Math.min(found.lesson.steps.length - 1, (Number.isFinite(stepNumRaw) && stepNumRaw > 0 ? stepNumRaw : 1) - 1)
      );
      patchLearnView(learnRefs, found.chapter, found.lesson, found.indexInChapter, stepIdx, lang);
      return;
    }

    cleanupView();
    renderedSection = section;
    renderedLang = lang;

    // Topbar
    const brand = el(
      'a',
      { className: 'wr-brand', href: '#/war-rooms' },
      el('span', { className: 'wr-brand-mark' }, '⊞'),
      el('span', { className: 'wr-brand-name' }, 'War ', el('span', { className: 'wr-brand-accent' }, 'Rooms'))
    );

    const navTabs: Array<{ id: string; label: string; route: string }> = [
      { id: 'learn', label: lang === 'vi' ? '📖 Học' : '📖 Learn', route: '#/war-rooms' },
      { id: 'practice', label: lang === 'vi' ? '⚙ Thực hành' : '⚙ Practice', route: '#/war-rooms/practice' },
      { id: 'blueprints', label: '◫ Blueprints', route: '#/war-rooms/blueprints' },
      { id: 'cheatsheets', label: '▦ Cheatsheets', route: '#/war-rooms/cheatsheets' },
    ];

    const nav = el(
      'nav',
      { className: 'wr-nav' },
      ...navTabs.map((tab) => {
        const b = el(
          'button',
          { type: 'button', className: `wr-nav-btn${section === tab.id ? ' is-active' : ''}` },
          tab.label
        );
        b.addEventListener('click', () => navigate(tab.route));
        return b;
      })
    );

    const searchBtn = el(
      'button',
      { type: 'button', className: 'wr-search-btn' },
      el('span', {}, lang === 'vi' ? '⌕ Tìm bài học & sự cố...' : '⌕ Search lessons & incidents...'),
      el('span', { className: 'wr-kbd' }, 'Ctrl K')
    );
    searchBtn.addEventListener('click', openSearch);

    const hubBtn = el('button', { type: 'button', className: 'wr-tool-btn' }, '← Primers');
    hubBtn.addEventListener('click', () => navigate('#/'));

    const langBtn = el('button', { type: 'button', className: 'wr-tool-btn' }, `🌐 ${lang.toUpperCase()}`);
    langBtn.addEventListener('click', () => toggleLang());

    const themeBtn = el(
      'button',
      { type: 'button', className: 'wr-tool-btn wr-icon-btn', title: 'Toggle theme' },
      theme === 'dark' ? '☀' : '☾'
    );
    themeBtn.addEventListener('click', () => toggleAppTheme('war-rooms'));

    const topbar = el(
      'header',
      { className: 'wr-topbar' },
      brand,
      nav,
      el('div', { className: 'wr-top-right' }, searchBtn, langBtn, themeBtn, hubBtn)
    );

    const body = el('div', { className: section === 'learn' ? 'wr-body' : 'wr-body is-page' });

    if (section === 'learn') {
      const allLessons = getAllLessons();
      const lessonId = seg[0] === 'learn' ? seg[1] : seg[0];
      const stepNumRaw = seg[0] === 'learn' ? Number(seg[2]) : Number(seg[1]);
      const found = allLessons.find((l) => l.lesson.id === lessonId) ?? allLessons[0];
      const stepIdx = Math.max(
        0,
        Math.min(found.lesson.steps.length - 1, (Number.isFinite(stepNumRaw) && stepNumRaw > 0 ? stepNumRaw : 1) - 1)
      );

      const chaptersEl = el('div', { className: 'wr-chapters' });
      const progressValueEl = el('span', {}, `0 / ${allLessons.length}`);
      const sidebar = el(
        'aside',
        { className: 'wr-sidebar' },
        el(
          'div',
          { className: 'wr-sidebar-head' },
          el('span', {}, lang === 'vi' ? '▦ Khóa học' : '▦ Course'),
          el('span', { className: 'wr-sidebar-count' }, `${allLessons.length} ${lang === 'vi' ? 'bài' : 'lessons'}`)
        ),
        chaptersEl,
        el('div', { className: 'wr-progress-card' }, el('span', {}, lang === 'vi' ? 'TIẾN ĐỘ' : 'PROGRESS'), progressValueEl)
      );

      const lessonHeadEl = el('div', { className: 'wr-lesson-head' });
      const stage = createIsoStage(scheduler);
      const timelineEl = el('div', { className: 'wr-timeline' });
      const sheet = el('section', { className: 'wr-sheet' }, lessonHeadEl, stage.root, timelineEl);

      const guideEl = el('div', { className: 'wr-guide' });
      const goalsEl = el('div', { className: 'wr-goals' });
      const rail = el('aside', { className: 'wr-rail' }, guideEl, goalsEl);

      body.append(sidebar, sheet, rail);

      learnRefs = {
        sidebar,
        chaptersEl,
        progressValueEl,
        lessonHeadEl,
        stage,
        timelineEl,
        guideEl,
        goalsEl,
        lessonId: '',
        stepIdx: 0,
      };

      const shell = el('div', { className: 'wr-shell' }, topbar, body);
      clear(root);
      root.append(shell);

      patchLearnView(learnRefs, found.chapter, found.lesson, found.indexInChapter, stepIdx, lang);
      return;
    } else if (section === 'practice') {
      const exId = seg[1];
      const ex = exId ? PRACTICE_EXERCISES.find((e) => e.id === exId) : null;
      if (ex) {
        activePageCleanup = renderPracticeDetail(body, ex, PRACTICE_EXERCISES, scheduler, lang);
      } else {
        renderPracticeHub(body, PRACTICE_EXERCISES, lang);
      }
    } else if (section === 'blueprints') {
      const bpId = seg[1];
      const stageNum = Number(seg[2]) || 1;
      const bp = bpId ? BLUEPRINTS.find((b) => b.id === bpId) : null;
      if (bp) {
        activePageCleanup = renderBlueprintDetail(body, bp, stageNum - 1, scheduler, lang);
      } else {
        renderBlueprintsHub(body, BLUEPRINTS, lang);
      }
    } else if (section === 'cheatsheets') {
      const csId = seg[1];
      const page = csId ? CHEATSHEETS.find((c) => c.id === csId) : null;
      if (page) {
        renderCheatsheetDetail(body, page, lang);
      } else {
        renderCheatsheetsHub(body, CHEATSHEETS, lang);
      }
    }

    const shell = el('div', { className: 'wr-shell' }, topbar, body);
    clear(root);
    root.append(shell);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
      return;
    }
    if (searchModal) return;
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

    const seg = currentRoute.segments;
    const isLearn = seg[0] !== 'practice' && seg[0] !== 'blueprints' && seg[0] !== 'cheatsheets';
    if (!isLearn) return;

    const allLessons = getAllLessons();
    const lessonId = seg[0] === 'learn' ? seg[1] : seg[0];
    const stepNum = (seg[0] === 'learn' ? Number(seg[2]) : Number(seg[1])) || 1;
    const found = allLessons.find((l) => l.lesson.id === lessonId) ?? allLessons[0];

    if (e.key === 'ArrowRight' && stepNum < found.lesson.steps.length) {
      e.preventDefault();
      navigate(`#/war-rooms/learn/${found.lesson.id}/${stepNum + 1}`);
    } else if (e.key === 'ArrowLeft' && stepNum > 1) {
      e.preventDefault();
      navigate(`#/war-rooms/learn/${found.lesson.id}/${stepNum - 1}`);
    } else if (e.key === ' ') {
      e.preventDefault();
      scheduler.setPaused(!scheduler.isPaused());
    } else if (e.key.toLowerCase() === 'r') {
      scheduler.resetElapsed();
    }
  };

  window.addEventListener('keydown', onKeyDown);
  const unsubLang = onLangChange((lang) => {
    searchIndex = buildSearchIndex(lang);
    render(true);
  });
  const unsubTheme = onThemeChange((theme, app) => {
    if (app !== 'war-rooms') return;
    const btn = root.querySelector('.wr-icon-btn');
    if (btn) btn.textContent = theme === 'dark' ? '☀' : '☾';
  });

  render(true);

  return {
    update(nextRoute: RouteState) {
      currentRoute = nextRoute;
      render(false);
    },
    unmount() {
      cleanupView();
      closeSearch();
      scheduler.destroy();
      window.removeEventListener('keydown', onKeyDown);
      unsubLang();
      unsubTheme();
    },
  };
}
