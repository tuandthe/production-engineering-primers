import { clear, el } from '../../core/dom';
import { t, type Lang } from '../../core/i18n';
import { navigate } from '../../core/router';
import type { FrameScheduler } from '../../core/scheduler';
import { createIsoStage } from './stage-renderer';
import type { BlueprintSpec } from './types';

export function renderBlueprintsHub(
  container: HTMLElement,
  blueprints: BlueprintSpec[],
  lang: Lang
): void {
  const wrap = el(
    'div',
    { className: 'wr-page-wrap' },
    el(
      'div',
      { className: 'wr-page-header' },
      el('h1', { className: 'wr-page-title' }, lang === 'vi' ? 'Production Scale Blueprints' : 'Production Scale Blueprints'),
      el(
        'p',
        { className: 'wr-page-sub' },
        lang === 'vi'
          ? 'Kéo thanh tải từ 100 lên 100.000 RPS để nhìn thấy kiến trúc thực tế tiến hóa từng mốc — cái gì cần thêm ngay, cái gì TUYỆT ĐỐI chưa cần vội.'
          : 'Slide load from 100 to 100K RPS to watch real architectures evolve — what to add now and what NOT to over-engineer yet.'
      )
    ),
    el(
      'div',
      { className: 'wr-card-grid' },
      ...blueprints.map((bp) => {
        const card = el(
          'button',
          { type: 'button', className: 'wr-select-card' },
          el(
            'div',
            { className: 'wr-select-card-meta' },
            ...bp.tags.map((tg) => el('span', { className: 'wr-tag wr-tag--time' }, t(tg, lang)))
          ),
          el('div', { className: 'wr-select-card-title', style: 'font-size: 16px; margin-top: 4px;' }, t(bp.title, lang)),
          el('p', { style: 'font-size: 12px; color: var(--muted);' }, t(bp.subtitle, lang)),
          el(
            'div',
            { style: 'margin-top: 6px; font-size: 11px; font-weight: 800; color: var(--good-stroke);' },
            `${bp.stages[0].scaleLabel} → ${bp.stages[bp.stages.length - 1].scaleLabel} (${bp.stages.length} ${lang === 'vi' ? 'giai đoạn' : 'stages'})`
          )
        );
        card.addEventListener('click', () => navigate(`#/war-rooms/blueprints/${bp.id}/1`));
        return card;
      })
    )
  );
  clear(container);
  container.append(wrap);
}

export function renderBlueprintDetail(
  container: HTMLElement,
  bp: BlueprintSpec,
  stageIndex: number,
  scheduler: FrameScheduler,
  lang: Lang
): () => void {
  const safeIdx = Math.max(0, Math.min(bp.stages.length - 1, stageIndex));
  const stageData = bp.stages[safeIdx];

  const backBtn = el(
    'button',
    { type: 'button', className: 'wr-breadcrumb' },
    lang === 'vi' ? '← Tất cả Blueprints' : '← All Blueprints'
  );
  backBtn.addEventListener('click', () => navigate('#/war-rooms/blueprints'));

  const head = el(
    'div',
    { className: 'wr-lesson-head', style: 'padding: 0 0 12px 0;' },
    el(
      'div',
      {},
      backBtn,
      el('h1', { className: 'wr-title' }, t(bp.title, lang)),
      el('p', { className: 'wr-subtitle' }, t(bp.subtitle, lang))
    ),
    el(
      'div',
      { className: 'wr-tags' },
      ...bp.tags.map((tg) => el('span', { className: 'wr-tag wr-tag--time' }, t(tg, lang)))
    )
  );

  const stage = createIsoStage(scheduler);
  stage.root.style.margin = '0';
  stage.root.style.border = 'none';
  stage.root.style.flex = '1';
  stage.render(stageData.scene, stageData.metrics, lang);

  // Scale slider bar
  const track = el(
    'div',
    { className: 'wr-scale-track' },
    ...bp.stages.map((st, idx) => {
      const btn = el(
        'button',
        { type: 'button', className: `wr-scale-stop${idx === safeIdx ? ' is-active' : ''}` },
        el('span', { className: 'wr-scale-dot' }),
        el('span', { className: 'wr-scale-label' }, st.scaleLabel)
      );
      btn.addEventListener('click', () => navigate(`#/war-rooms/blueprints/${bp.id}/${idx + 1}`));
      return btn;
    })
  );

  const prevStop = el('button', { type: 'button', className: 'wr-btn-ghost', disabled: safeIdx === 0 }, '←');
  prevStop.addEventListener('click', () => navigate(`#/war-rooms/blueprints/${bp.id}/${safeIdx}`));
  const nextStop = el('button', { type: 'button', className: 'wr-btn-ghost', disabled: safeIdx === bp.stages.length - 1 }, '→');
  nextStop.addEventListener('click', () => navigate(`#/war-rooms/blueprints/${bp.id}/${safeIdx + 2}`));

  const scaleBar = el(
    'div',
    { className: 'wr-scale-bar' },
    el('span', { className: 'wr-step-counter' }, lang === 'vi' ? 'TẢI' : 'SCALE'),
    track,
    el('div', { style: 'display: flex; gap: 6px;' }, prevStop, nextStop)
  );

  const leftStage = el('div', { className: 'wr-drill-stage' }, stage.root, scaleBar);

  // Right commentary rail
  const rightRail = el(
    'div',
    { className: 'wr-drill-panel' },
    el(
      'div',
      { className: 'wr-step-counter' },
      `${lang === 'vi' ? 'GIAI ĐOẠN' : 'STAGE'} ${safeIdx + 1} / ${bp.stages.length} · ${t(stageData.usersLabel, lang).toUpperCase()}`
    ),
    el('h2', { className: 'wr-guide-title' }, t(stageData.title, lang)),
    el('p', { style: 'font-size: 12.2px; line-height: 1.6; color: var(--ink-2);' }, t(stageData.summary, lang)),
    el('div', { className: 'wr-step-counter', style: 'margin-top: 6px;' }, lang === 'vi' ? '✦ MỚI Ở QUY MÔ NÀY' : '✦ NEW AT THIS SIZE'),
    ...stageData.newAtThisSize.map((feat) => {
      const linkBtn = feat.lessonRef
        ? el('button', { type: 'button', className: 'wr-deeplink' }, `▶ ${feat.lessonBadge ?? 'Lesson'}`)
        : null;
      if (linkBtn && feat.lessonRef) {
        linkBtn.addEventListener('click', () => navigate(feat.lessonRef!));
      }
      return el(
        'div',
        { className: 'wr-bp-feature' },
        el('div', { className: 'wr-bp-feature-head' }, el('span', {}, t(feat.title, lang)), linkBtn),
        el('p', { style: 'font-size: 11.5px; color: var(--ink-2); line-height: 1.5;' }, t(feat.desc, lang))
      );
    }),
    el('div', { className: 'wr-step-counter', style: 'margin-top: 4px;' }, lang === 'vi' ? '✕ CHƯA CẦN VỘI (NOT YET)' : '✕ NOT YET'),
    ...stageData.notYet.map((ny) =>
      el(
        'div',
        { style: 'font-size: 11.5px; line-height: 1.5; color: var(--muted);' },
        el('strong', { style: 'color: var(--ink);' }, `✕ ${t(ny.title, lang)}. `),
        t(ny.desc, lang)
      )
    )
  );

  const navFoot = el('div', { className: 'wr-guide-nav', style: 'margin-top: auto;' });
  const smallerBtn = el(
    'button',
    { type: 'button', className: 'wr-btn-ghost', disabled: safeIdx === 0 },
    safeIdx > 0 ? `← ${bp.stages[safeIdx - 1].scaleLabel}` : '←'
  );
  smallerBtn.addEventListener('click', () => navigate(`#/war-rooms/blueprints/${bp.id}/${safeIdx}`));

  const growBtn = el(
    'button',
    { type: 'button', className: 'wr-btn-pop' },
    safeIdx < bp.stages.length - 1
      ? `${lang === 'vi' ? 'Tăng lên' : 'Grow to'} ${bp.stages[safeIdx + 1].scaleLabel} →`
      : lang === 'vi'
        ? 'Tất cả Blueprints →'
        : 'All blueprints →'
  );
  growBtn.addEventListener('click', () => {
    if (safeIdx < bp.stages.length - 1) {
      navigate(`#/war-rooms/blueprints/${bp.id}/${safeIdx + 2}`);
    } else {
      navigate('#/war-rooms/blueprints');
    }
  });
  navFoot.append(smallerBtn, growBtn);
  rightRail.append(navFoot);

  const wrap = el('div', { className: 'wr-page-wrap' }, head, el('div', { className: 'wr-drill-shell' }, leftStage, rightRail));
  clear(container);
  container.append(wrap);

  return () => stage.destroy();
}
