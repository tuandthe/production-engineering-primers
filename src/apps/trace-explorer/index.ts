import '@fontsource-variable/noto-sans-mono';
import './trace.css';

import { clear, el, richEl, svgEl } from '../../core/dom';
import { getLang, onLangChange, t, toggleLang, type Lang } from '../../core/i18n';
import { navigate, type RouteState } from '../../core/router';
import { FrameScheduler } from '../../core/scheduler';
import { FastSearchIndex, type SearchItem } from '../../core/search';
import { applyAppTheme, getTheme, onThemeChange } from '../../core/theme';
import { renderNetworkCad, renderSequenceCad, updatePacketFlightTransform } from './cad-renderer';
import { TRACE_SCENARIOS } from './data';
import { renderFrameInspector } from './inspector';
import type { FrameColor, TraceCategory, TraceScenario } from './types';

const COLOR_HEX: Record<FrameColor, string> = {
  blue: '#1f6fe8',
  green: '#12a56b',
  amber: '#e19b00',
  violet: '#7656e0',
  teal: '#0e95a3',
  red: '#e04b55',
};

const CUBE_LOGO = `<svg width="30" height="30" viewBox="0 0 32 32" fill="none"><polygon points="16,3 28,10 16,17 4,10" fill="currentColor" opacity="0.9"/><polygon points="4,10 16,17 16,29 4,22" fill="currentColor" opacity="0.55"/><polygon points="28,10 16,17 16,29 28,22" fill="currentColor" opacity="0.72"/></svg>`;

export function mountTraceExplorer(
  root: HTMLElement,
  initialRoute: RouteState
): { update: (r: RouteState) => void; unmount: () => void } {
  const scheduler = new FrameScheduler();
  let activeScenarioId = initialRoute.segments[0] || TRACE_SCENARIOS[0].id;
  let activeCategory: 'all' | TraceCategory = 'all';
  let viewMode: 'network' | 'sequence' = 'network';
  let showList = true;
  let diagramOnly = false;

  // Playback state
  let currentFrameIdx = 0; // 0..frames.length-1
  let isPlaying = false;
  let flightProgress = 0.55;
  let inspectedFrameNo: number | null = null;
  let showOverview = true;
  let speed = 1;
  let searchModal: HTMLElement | null = null;

  const getScenario = (): TraceScenario =>
    TRACE_SCENARIOS.find((s) => s.id === activeScenarioId) ?? TRACE_SCENARIOS[0];

  let stageSvg: SVGSVGElement | null = null;

  const unsubTick = scheduler.subscribe((dt) => {
    if (!isPlaying || !stageSvg || viewMode !== 'network' || inspectedFrameNo !== null) return;
    const sc = getScenario();
    flightProgress += dt * 0.65 * speed;
    if (flightProgress >= 1) {
      if (currentFrameIdx < sc.frames.length - 1) {
        currentFrameIdx++;
        flightProgress = 0;
        showOverview = false;
        render();
        return;
      } else {
        isPlaying = false;
        flightProgress = 0.7;
        render();
        return;
      }
    }
    const updated = updatePacketFlightTransform(stageSvg, sc, sc.frames[currentFrameIdx] ?? null, flightProgress);
    if (!updated) {
      renderNetworkCad(stageSvg, sc, sc.frames[currentFrameIdx] ?? null, flightProgress);
    }
  });

  const buildSearch = (lang: Lang) => {
    const idx = new FastSearchIndex();
    const items: SearchItem[] = TRACE_SCENARIOS.map((sc) => ({
      id: sc.id,
      title: `${sc.name} — ${t(sc.fullName, lang)}`,
      subtitle: t(sc.overview, lang).slice(0, 72) + '...',
      category: sc.category.toUpperCase(),
      keywords: sc.steps.map((s) => t(s.title, lang)).join(' '),
      route: `#/trace-explorer/${sc.id}`,
      badge: sc.category.toUpperCase(),
    }));
    idx.setItems(items);
    return idx;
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
    const index = buildSearch(lang);
    let results = index.query('');
    let sel = 0;

    const input = el('input', {
      type: 'text',
      placeholder: lang === 'vi' ? 'Tìm kịch bản trace (deadlock, k8s, payment, oauth2...)' : 'Search traces...',
      style:
        'width:100%; padding:12px 14px; border:none; border-bottom:1px solid var(--line); background:var(--panel-alt); color:var(--ink-strong); font-family:var(--font-mono); font-weight:700; outline:none;',
    });
    const list = el('div', { style: 'max-height:55vh; overflow-y:auto; padding:6px;' });

    const draw = () => {
      clear(list);
      results.forEach((item, i) => {
        const b = el(
          'button',
          {
            type: 'button',
            style: `width:100%; text-align:left; padding:9px 10px; border-radius:2px; display:flex; justify-content:space-between; align-items:center; background:${i === sel ? 'var(--cta-bg)' : 'transparent'}; color:${i === sel ? '#fff' : 'var(--ink-strong)'};`,
          },
          el('span', { style: 'font-weight:700;' }, item.title),
          el('span', { style: 'font-size:10px; opacity:0.8;' }, item.badge ?? '')
        );
        b.addEventListener('click', () => {
          closeSearch();
          selectScenario(item.id);
        });
        list.append(b);
      });
    };

    input.addEventListener('input', () => {
      results = index.query(input.value);
      sel = 0;
      draw();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeSearch();
      else if (e.key === 'ArrowDown') {
        e.preventDefault();
        sel = Math.min(results.length - 1, sel + 1);
        draw();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        sel = Math.max(0, sel - 1);
        draw();
      } else if (e.key === 'Enter' && results[sel]) {
        e.preventDefault();
        const id = results[sel].id;
        closeSearch();
        selectScenario(id);
      }
    });

    const box = el(
      'div',
      {
        style:
          'width:min(620px,92vw); background:var(--panel); border:1.5px solid var(--line); border-radius:3px; box-shadow:0 24px 60px rgba(0,0,0,0.45); overflow:hidden;',
      },
      input,
      list
    );
    const backdrop = el(
      'div',
      {
        style:
          'position:fixed; inset:0; z-index:120; background:rgba(8,20,56,0.48); backdrop-filter:blur(2px); display:grid; place-items:start center; padding-top:12vh;',
      },
      box
    );
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeSearch();
    });
    searchModal = backdrop;
    document.body.append(backdrop);
    draw();
    input.focus();
  };

  const selectScenario = (id: string) => {
    activeScenarioId = id;
    currentFrameIdx = 0;
    isPlaying = false;
    flightProgress = 0.55;
    inspectedFrameNo = null;
    showOverview = true;
    navigate(`#/trace-explorer/${id}`, true);
    render();
  };

  const render = () => {
    const lang = getLang();
    const theme = getTheme('trace-explorer');
    const sc = getScenario();
    const activeFrame = sc.frames[currentFrameIdx] ?? sc.frames[0];
    const activeStepIdx = activeFrame ? activeFrame.stepIdx : 0;

    document.title =
      lang === 'vi'
        ? `Internals Explorer — ${sc.name}`
        : `Internals Explorer — ${sc.name}`;

    // Topbar
    const logoBox = el('span', { className: 'te-logo-frame' });
    logoBox.innerHTML = CUBE_LOGO;

    const brand = el(
      'a',
      { className: 'te-brand', href: '#/trace-explorer' },
      logoBox,
      el(
        'div',
        { className: 'te-title-group' },
        el('h1', {}, 'INTERNALS ', el('em', {}, 'EXPLORER')),
        el(
          'div',
          { className: 'te-title-sub' },
          lang === 'vi' ? 'PHÂN TÍCH TẦNG SÂU HỆ THỐNG PRODUCTION' : 'LEARN HOW PRODUCTION INTERNALS WORK'
        )
      )
    );

    const searchBtn = el(
      'button',
      { type: 'button', className: 'te-search-btn' },
      el('span', {}, lang === 'vi' ? '⌕ Tìm trace...' : '⌕ Search traces...'),
      el('span', { className: 'te-kbd' }, 'Ctrl K')
    );
    searchBtn.addEventListener('click', openSearch);

    const listBtn = el(
      'button',
      { type: 'button', className: 'te-tool-btn', 'aria-pressed': String(showList && !diagramOnly), title: 'Toggle list (L)' },
      '◧'
    );
    listBtn.addEventListener('click', () => {
      diagramOnly = false;
      showList = !showList;
      render();
    });

    const focusBtn = el(
      'button',
      { type: 'button', className: 'te-tool-btn', 'aria-pressed': String(diagramOnly), title: 'Diagram only (D)' },
      '▣'
    );
    focusBtn.addEventListener('click', () => {
      diagramOnly = !diagramOnly;
      render();
    });

    const hubBtn = el('button', { type: 'button', className: 'te-tool-btn' }, '← PRIMERS');
    hubBtn.addEventListener('click', () => navigate('#/'));

    const langBtn = el('button', { type: 'button', className: 'te-tool-btn' }, `🌐 ${lang.toUpperCase()}`);
    langBtn.addEventListener('click', () => toggleLang());

    const lightBtn = el(
      'button',
      { type: 'button', className: theme === 'light' ? 'is-active' : '', title: 'Light Blueprint' },
      '☀'
    );
    lightBtn.addEventListener('click', () => applyAppTheme('trace-explorer', 'light'));

    const darkBtn = el(
      'button',
      { type: 'button', className: theme === 'dark' ? 'is-active' : '', title: 'Dark Blueprint' },
      '☾'
    );
    darkBtn.addEventListener('click', () => applyAppTheme('trace-explorer', 'dark'));

    const topbar = el(
      'header',
      { className: 'te-topbar' },
      brand,
      el(
        'div',
        { className: 'te-tools' },
        searchBtn,
        el('div', { className: 'te-tool-group' }, listBtn, focusBtn, hubBtn, langBtn),
        el('div', { className: 'te-theme-seg' }, lightBtn, darkBtn)
      )
    );

    // Left Sidebar
    const counts = {
      all: TRACE_SCENARIOS.length,
      core: TRACE_SCENARIOS.filter((s) => s.category === 'core').length,
      distributed: TRACE_SCENARIOS.filter((s) => s.category === 'distributed').length,
      fintech: TRACE_SCENARIOS.filter((s) => s.category === 'fintech').length,
    };

    const tabsData: Array<{ id: 'all' | TraceCategory; label: string; count: number }> = [
      { id: 'all', label: 'ALL', count: counts.all },
      { id: 'core', label: 'CORE', count: counts.core },
      { id: 'distributed', label: 'DIST', count: counts.distributed },
      { id: 'fintech', label: 'FINTECH', count: counts.fintech },
    ];

    const tabs = el(
      'div',
      { className: 'te-tabs' },
      ...tabsData.map((tb) => {
        const b = el(
          'button',
          { type: 'button', className: `te-tab${activeCategory === tb.id ? ' is-active' : ''}` },
          tb.label,
          el('span', { className: 'te-tab-count' }, String(tb.count))
        );
        b.addEventListener('click', () => {
          activeCategory = tb.id;
          render();
        });
        return b;
      })
    );

    const visibleScenarios =
      activeCategory === 'all'
        ? TRACE_SCENARIOS
        : TRACE_SCENARIOS.filter((s) => s.category === activeCategory);

    const protoList = el(
      'div',
      { className: 'te-proto-list' },
      ...visibleScenarios.map((item) => {
        const isActive = item.id === sc.id;
        const row = el(
          'button',
          { type: 'button', className: 'te-proto-row' },
          el('span', { className: 'te-proto-dot' }),
          el(
            'div',
            {},
            el('div', { className: 'te-proto-name' }, item.name),
            el('div', { className: 'te-proto-sub' }, t(item.fullName, lang))
          ),
          el('span', { className: 'te-proto-chev' }, isActive ? '⌄' : '›')
        );
        row.addEventListener('click', () => selectScenario(item.id));

        const wrap = el('div', { className: `te-proto${isActive ? ' is-active' : ''}` }, row);

        if (isActive) {
          const stepsEl = el(
            'div',
            { className: 'te-steps' },
            ...item.steps.map((st, si) => {
              const cls =
                si === activeStepIdx ? ' is-active' : si < activeStepIdx ? ' is-done' : '';
              const sBtn = el(
                'button',
                { type: 'button', className: `te-step-row${cls}` },
                el('span', { className: 'te-step-num' }, si < activeStepIdx ? '✓' : String(si + 1)),
                el(
                  'div',
                  {},
                  el('div', { className: 'te-step-title' }, t(st.title, lang)),
                  el('div', { className: 'te-step-sub' }, t(st.subtitle, lang))
                )
              );
              sBtn.addEventListener('click', () => {
                const firstFrame = item.frames.findIndex((f) => f.stepIdx === si);
                if (firstFrame >= 0) currentFrameIdx = firstFrame;
                inspectedFrameNo = null;
                showOverview = false;
                flightProgress = 0.55;
                render();
              });
              return sBtn;
            })
          );
          wrap.append(stepsEl);
        }

        return wrap;
      })
    );

    const sidebar = el(
      'aside',
      { className: 'te-panel te-sidebar' },
      el('div', { className: 'te-panel-head' }, el('span', { className: 'te-panel-title' }, 'SYSTEM TRACES')),
      tabs,
      protoList
    );

    // Center Stage
    const netBtn = el(
      'button',
      { type: 'button', className: `te-view-btn${viewMode === 'network' ? ' is-active' : ''}` },
      '◈ NETWORK'
    );
    netBtn.addEventListener('click', () => {
      viewMode = 'network';
      inspectedFrameNo = null;
      render();
    });

    const seqBtn = el(
      'button',
      { type: 'button', className: `te-view-btn${viewMode === 'sequence' ? ' is-active' : ''}` },
      '⇅ SEQUENCE'
    );
    seqBtn.addEventListener('click', () => {
      viewMode = 'sequence';
      inspectedFrameNo = null;
      render();
    });

    const viewSwitch = el('div', { className: 'te-view-switch' }, netBtn, seqBtn);
    stageSvg = svgEl('svg', { class: 'te-stage-svg', preserveAspectRatio: 'xMidYMid meet' });

    if (viewMode === 'network') {
      renderNetworkCad(stageSvg, sc, activeFrame ?? null, flightProgress);
    } else {
      renderSequenceCad(stageSvg, sc, currentFrameIdx + 1, activeFrame?.no ?? null, (frame) => {
        inspectedFrameNo = frame.no;
        render();
      });
    }

    const simPanel = el('section', { className: 'te-panel te-simulation' }, viewSwitch, stageSvg);

    if (inspectedFrameNo !== null) {
      const idx = sc.frames.findIndex((f) => f.no === inspectedFrameNo);
      const target = sc.frames[idx >= 0 ? idx : 0];
      if (target) {
        simPanel.append(
          renderFrameInspector(
            target,
            lang,
            () => {
              const prev = Math.max(0, idx - 1);
              inspectedFrameNo = sc.frames[prev].no;
              currentFrameIdx = prev;
              render();
            },
            () => {
              const next = Math.min(sc.frames.length - 1, idx + 1);
              inspectedFrameNo = sc.frames[next].no;
              currentFrameIdx = next;
              render();
            },
            () => {
              inspectedFrameNo = null;
              render();
            }
          )
        );
      }
    }

    // Right Panel (Overview vs Step Details)
    const rightBody = el('div', { className: 'te-overview-body' });
    let rightHeadBtn: HTMLElement | null = null;

    if (showOverview) {
      rightBody.append(
        el(
          'div',
          { className: 'te-ov-title-row' },
          el('h2', { className: 'te-ov-name' }, sc.name),
          el('span', { className: 'te-active-badge' }, 'ACTIVE')
        ),
        el('div', { style: 'font-size:12px; color:var(--ink-muted);' }, t(sc.fullName, lang)),
        el('p', { style: 'color:var(--ink-soft); line-height:1.6;' }, t(sc.overview, lang)),
        el(
          'dl',
          { className: 'te-facts' },
          ...sc.facts.flatMap((f) => [el('dt', {}, f.key), el('dd', {}, f.value)])
        )
      );
    } else {
      const step = sc.steps[activeStepIdx] ?? sc.steps[0];
      rightHeadBtn = el('button', { type: 'button', className: 'te-btn' }, '‹ OVERVIEW');
      rightHeadBtn.addEventListener('click', () => {
        showOverview = true;
        render();
      });

      const livePill = el('span', { className: 'te-live-pill' }, activeFrame.badgeTitle);
      livePill.style.background = COLOR_HEX[activeFrame.color];

      const liveCard = el(
        'div',
        { className: 'te-live-card' },
        el(
          'div',
          { style: 'display:flex; align-items:center; justify-content:space-between; gap:6px;' },
          livePill,
          el('span', { style: 'font-size:10px; color:var(--ink-muted);' }, `${activeFrame.srcLabel} → ${activeFrame.dstLabel}`)
        ),
        el('div', { style: 'font-size:11.5px; color:var(--ink-strong);' }, activeFrame.info),
        el('div', { style: 'font-size:10px; color:var(--ink-muted);' }, `FRAME ${activeFrame.no} / ${sc.frames.length} · ${activeFrame.protocol} · ${activeFrame.size}`)
      );

      rightBody.append(
        el('div', { style: 'font-size:11px; font-weight:800; color:var(--c-blue);' }, `STEP ${activeStepIdx + 1} OF ${sc.steps.length}`),
        el('h2', { style: 'font-size:18px; font-weight:800; color:var(--ink-strong); letter-spacing:0.05em;' }, t(step.title, lang)),
        el('div', { style: 'font-size:11.5px; color:var(--ink-muted);' }, t(step.subtitle, lang)),
        richEl('p', { style: 'color:var(--ink-soft); line-height:1.6;' }, t(step.description, lang)),
        liveCard,
        el(
          'dl',
          { className: 'te-facts' },
          ...step.facts.flatMap((f) => [el('dt', {}, f.key), el('dd', {}, f.value)])
        )
      );
    }

    const overviewPanel = el(
      'aside',
      { className: 'te-panel te-overview' },
      el(
        'div',
        { className: 'te-panel-head' },
        el('span', { className: 'te-panel-title' }, showOverview ? 'TRACE OVERVIEW' : 'STEP DETAILS'),
        rightHeadBtn
      ),
      rightBody
    );

    // Bottom Packet Flow Table
    const legend = el(
      'div',
      { className: 'te-legend' },
      ...sc.legend.map((l) => {
        const dot = el('span', { className: 'te-legend-dot' });
        dot.style.background = COLOR_HEX[l.color];
        return el('span', {}, dot, l.label);
      })
    );

    const speedBtn = el('button', { type: 'button', className: 'te-btn' }, `${speed}× ▾`);
    speedBtn.addEventListener('click', () => {
      const order = [0.5, 1, 1.5, 2];
      speed = order[(order.indexOf(speed) + 1) % order.length];
      render();
    });

    const prevBtn = el('button', { type: 'button', className: 'te-btn', title: 'Previous frame (←)' }, '‹');
    prevBtn.addEventListener('click', () => {
      isPlaying = false;
      currentFrameIdx = Math.max(0, currentFrameIdx - 1);
      showOverview = false;
      flightProgress = 0.55;
      render();
    });

    const playBtn = el(
      'button',
      { type: 'button', className: 'te-btn is-primary' },
      isPlaying ? '❚❚ PAUSE' : currentFrameIdx >= sc.frames.length - 1 ? '↻ REPLAY' : '▶ PLAY'
    );
    playBtn.addEventListener('click', () => {
      inspectedFrameNo = null;
      if (isPlaying) {
        isPlaying = false;
      } else {
        if (currentFrameIdx >= sc.frames.length - 1) currentFrameIdx = 0;
        isPlaying = true;
        flightProgress = 0;
        showOverview = false;
      }
      render();
    });

    const stepBtn = el('button', { type: 'button', className: 'te-btn' }, 'STEP');
    stepBtn.addEventListener('click', () => {
      isPlaying = false;
      inspectedFrameNo = null;
      currentFrameIdx = (currentFrameIdx + 1) % sc.frames.length;
      showOverview = false;
      flightProgress = 0.55;
      render();
    });

    const resetBtn = el('button', { type: 'button', className: 'te-btn', title: 'Reset' }, '↺');
    resetBtn.addEventListener('click', () => {
      isPlaying = false;
      inspectedFrameNo = null;
      currentFrameIdx = 0;
      showOverview = true;
      flightProgress = 0.55;
      render();
    });

    const tableRows = sc.frames.map((frame, i) => {
      const badge = el('span', { className: 'te-no-badge' }, String(frame.no));
      badge.style.background = COLOR_HEX[frame.color];

      const tr = el(
        'tr',
        { className: i === currentFrameIdx ? 'is-current' : '' },
        el('td', {}, badge),
        el('td', {}, frame.time),
        el('td', {}, frame.srcLabel),
        el('td', {}, frame.dstLabel),
        el('td', { style: 'font-weight:700;' }, frame.protocol),
        el('td', { className: 'te-col-info', style: 'color:var(--ink-strong);', title: frame.info }, frame.info),
        el('td', { style: 'text-align:right; color:var(--ink-muted);' }, frame.size)
      );
      tr.addEventListener('click', () => {
        isPlaying = false;
        currentFrameIdx = i;
        inspectedFrameNo = frame.no;
        showOverview = false;
        render();
      });
      return tr;
    });

    const packetsPanel = el(
      'section',
      { className: 'te-panel te-packets' },
      el(
        'div',
        { className: 'te-packets-head' },
        el('span', { className: 'te-panel-title' }, 'PACKET FLOW'),
        legend,
        el('div', { className: 'te-playback' }, speedBtn, prevBtn, playBtn, stepBtn, resetBtn)
      ),
      el(
        'div',
        { className: 'te-table-wrap' },
        el(
          'table',
          { className: 'te-table' },
          el(
            'thead',
            {},
            el(
              'tr',
              {},
              el('th', {}, 'NO.'),
              el('th', {}, 'TIME'),
              el('th', {}, 'SOURCE'),
              el('th', {}, 'DESTINATION'),
              el('th', {}, 'PROTOCOL'),
              el('th', {}, 'INFO'),
              el('th', { style: 'text-align:right;' }, 'SIZE')
            )
          ),
          el('tbody', {}, ...tableRows)
        )
      )
    );

    const wsClasses = [
      'te-workspace',
      !showList ? 'is-hide-list' : '',
      diagramOnly ? 'is-diagram-only' : '',
    ]
      .filter(Boolean)
      .join(' ');

    const shell = el(
      'div',
      { className: 'te-shell' },
      topbar,
      el('main', { className: wsClasses }, sidebar, simPanel, overviewPanel, packetsPanel)
    );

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

    const sc = getScenario();
    if (e.key === ' ') {
      e.preventDefault();
      isPlaying = !isPlaying;
      if (isPlaying) {
        inspectedFrameNo = null;
        showOverview = false;
      }
      render();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      isPlaying = false;
      currentFrameIdx = Math.min(sc.frames.length - 1, currentFrameIdx + 1);
      showOverview = false;
      render();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      isPlaying = false;
      currentFrameIdx = Math.max(0, currentFrameIdx - 1);
      showOverview = false;
      render();
    } else if (e.key.toLowerCase() === 'l') {
      diagramOnly = false;
      showList = !showList;
      render();
    } else if (e.key.toLowerCase() === 'd') {
      diagramOnly = !diagramOnly;
      render();
    } else if (e.key.toLowerCase() === 't') {
      const next = getTheme('trace-explorer') === 'dark' ? 'light' : 'dark';
      applyAppTheme('trace-explorer', next);
    } else if (e.key === 'Escape' && inspectedFrameNo !== null) {
      inspectedFrameNo = null;
      render();
    }
  };

  window.addEventListener('keydown', onKeyDown);
  const unsubLang = onLangChange(render);
  const unsubTheme = onThemeChange((_theme, app) => {
    if (app === 'trace-explorer') render();
  });

  render();

  return {
    update(nextRoute: RouteState) {
      if (nextRoute.segments[0] && nextRoute.segments[0] !== activeScenarioId) {
        activeScenarioId = nextRoute.segments[0];
        currentFrameIdx = 0;
        inspectedFrameNo = null;
        showOverview = true;
      }
      render();
    },
    unmount() {
      unsubTick();
      closeSearch();
      scheduler.destroy();
      window.removeEventListener('keydown', onKeyDown);
      unsubLang();
      unsubTheme();
    },
  };
}
