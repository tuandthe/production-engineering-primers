import { clear, el, richEl } from '../../core/dom';
import { t, type Lang } from '../../core/i18n';
import { navigate } from '../../core/router';
import type { FrameScheduler } from '../../core/scheduler';
import { getCompletedSet, markCompleted } from '../../core/storage';
import { createIsoStage } from './stage-renderer';
import type {
  IncidentExercise,
  MathExercise,
  PracticeExercise,
  QuizExercise,
  SpofExercise,
} from './types';

export function renderPracticeHub(
  container: HTMLElement,
  exercises: PracticeExercise[],
  lang: Lang
): void {
  const done = getCompletedSet('wr-practice');

  const groups: Array<{ kind: PracticeExercise['kind']; title: { vi: string; en: string }; desc: { vi: string; en: string } }> = [
    {
      kind: 'incident',
      title: { vi: 'Cứu Sự Cố 2 Giờ Sáng (Fix the Incident)', en: 'Fix the Incident' },
      desc: { vi: 'Hệ thống đang cháy đỏ — chọn đúng bản vá nóng và xem sơ đồ hạ nhiệt trực tiếp.', en: 'Live outage on screen — apply the right fix and watch telemetry recover.' },
    },
    {
      kind: 'spof',
      title: { vi: 'Chỉ Điểm Tử Huyệt (Spot the Weak Point)', en: 'Spot the Weak Point' },
      desc: { vi: 'Click trực tiếp vào node trên sơ đồ để kích nổ lỗi và tìm ra Single Points of Failure.', en: 'Click directly on isometric nodes to knock them out and find every SPOF.' },
    },
    {
      kind: 'math',
      title: { vi: 'Tính Toán Năng Lực (Capacity Math)', en: 'Capacity Math' },
      desc: { vi: 'Ước lượng nhanh Connection Pool, RAM Cache, IOPS và Downtime SLA.', en: 'Estimate connection pools, cache memory, IOPS and SLA downtime.' },
    },
    {
      kind: 'quiz',
      title: { vi: 'Kiểm Tra Nhanh Theo Chương (Quick Check)', en: 'Quick Check' },
      desc: { vi: 'Củng cố phản xạ xử lý tình huống production thực tế.', en: 'Reinforce production engineering instincts per module.' },
    },
  ];

  const wrap = el(
    'div',
    { className: 'wr-page-wrap' },
    el(
      'div',
      { className: 'wr-page-header' },
      el('h1', { className: 'wr-page-title' }, lang === 'vi' ? 'Phòng Thực Hành & Cấp Cứu Sự Cố' : 'Practice & Incident Drills'),
      el(
        'p',
        { className: 'wr-page-sub' },
        lang === 'vi'
          ? `Đã hoàn thành ${done.size} / ${exercises.length} bài thực hành (tự động lưu trên trình duyệt).`
          : `Completed ${done.size} / ${exercises.length} drills (saved locally in browser).`
      )
    )
  );

  for (const g of groups) {
    const items = exercises.filter((e) => e.kind === g.kind);
    if (items.length === 0) continue;
    const sec = el(
      'section',
      { className: 'wr-section-group' },
      el('h2', { className: 'wr-section-heading' }, `${t(g.title, lang)} · ${items.length}`),
      el(
        'div',
        { className: 'wr-card-grid' },
        ...items.map((ex) => {
          const isDone = done.has(ex.id);
          const card = el(
            'button',
            { type: 'button', className: 'wr-select-card' },
            el(
              'div',
              { className: 'wr-select-card-meta' },
              el('span', { className: 'wr-tag wr-tag--time' }, t(ex.topic, lang)),
              el('span', { className: 'wr-tag wr-tag--level' }, ex.level),
              el('span', {}, ex.duration),
              isDone ? el('span', { className: 'wr-lesson-done' }, '✓ DONE') : null
            ),
            el('div', { className: 'wr-select-card-title' }, t(ex.title, lang))
          );
          card.addEventListener('click', () => navigate(`#/war-rooms/practice/${ex.id}`));
          return card;
        })
      )
    );
    wrap.append(sec);
  }

  clear(container);
  container.append(wrap);
}

export function renderPracticeDetail(
  container: HTMLElement,
  exercise: PracticeExercise,
  allExercises: PracticeExercise[],
  scheduler: FrameScheduler,
  lang: Lang
): () => void {
  const idx = allExercises.findIndex((e) => e.id === exercise.id);
  const nextEx = allExercises[(idx + 1) % allExercises.length];

  const backLink = el(
    'button',
    { type: 'button', className: 'wr-breadcrumb' },
    lang === 'vi' ? '← Quay lại danh sách Thực hành' : '← Back to Practice'
  );
  backLink.addEventListener('click', () => navigate('#/war-rooms/practice'));

  const topHead = el(
    'div',
    { className: 'wr-lesson-head', style: 'padding: 0 0 12px 0;' },
    el(
      'div',
      {},
      backLink,
      el('h1', { className: 'wr-title' }, t(exercise.title, lang))
    ),
    el(
      'div',
      { className: 'wr-tags' },
      el('span', { className: 'wr-tag wr-tag--time' }, t(exercise.topic, lang)),
      el('span', { className: 'wr-tag wr-tag--level' }, exercise.level),
      el('span', { className: 'wr-tag wr-tag--steps' }, exercise.duration)
    )
  );

  if (exercise.kind === 'incident') {
    return mountIncidentDrill(container, topHead, exercise, nextEx, scheduler, lang);
  }
  if (exercise.kind === 'spof') {
    return mountSpofDrill(container, topHead, exercise, nextEx, scheduler, lang);
  }
  return mountQuestionDrill(container, topHead, exercise, nextEx, lang);
}

function mountIncidentDrill(
  container: HTMLElement,
  topHead: HTMLElement,
  ex: IncidentExercise,
  nextEx: PracticeExercise,
  scheduler: FrameScheduler,
  lang: Lang
): () => void {
  const stage = createIsoStage(scheduler);
  stage.root.style.margin = '0';
  stage.root.style.border = 'none';
  stage.root.style.height = '100%';

  const stageWrap = el('div', { className: 'wr-drill-stage' }, stage.root);
  const panel = el('div', { className: 'wr-drill-panel' });

  let pickedId: string | null = null;

  const draw = () => {
    const picked = ex.options.find((o) => o.id === pickedId) ?? null;
    const activeScene = picked?.afterScene ?? ex.scene;
    const activeMetrics = picked?.afterMetrics ?? ex.metrics;
    stage.render(activeScene, activeMetrics, lang);

    clear(panel);
    panel.append(
      el('div', { className: 'wr-step-counter' }, lang === 'vi' ? 'BỐI CẢNH SỰ CỐ' : 'THE INCIDENT'),
      ...ex.story.map((p) => richEl('p', { style: 'font-size: 12.2px; line-height: 1.6; color: var(--ink-2);' }, t(p, lang))),
      richEl('div', { style: 'font-weight: 800; font-size: 13px; margin-top: 4px;' }, t(ex.question, lang))
    );

    for (const opt of ex.options) {
      const stateClass =
        pickedId === opt.id ? (opt.correct ? ' is-correct' : ' is-wrong') : '';
      const btn = el(
        'button',
        { type: 'button', className: `wr-opt-btn${stateClass}` },
        el('span', { className: 'wr-opt-key' }, opt.key),
        richEl('span', {}, t(opt.text, lang))
      );
      btn.addEventListener('click', () => {
        pickedId = opt.id;
        if (opt.correct) markCompleted('wr-practice', ex.id);
        draw();
      });
      panel.append(btn);
    }

    if (picked) {
      const box = el(
        'div',
        { className: `wr-callout ${picked.correct ? 'wr-callout--takeaway' : 'wr-callout--problem'}` },
        el(
          'div',
          { className: 'wr-callout-head' },
          picked.correct
            ? lang === 'vi'
              ? '✓ Chuẩn xác — Hệ thống đã hồi phục!'
              : "✓ That's the fix!"
            : lang === 'vi'
              ? '✕ Chưa đúng trọng tâm sự cố'
              : '✕ Not the root cause'
        ),
        richEl('div', { className: 'wr-callout-body' }, t(picked.explanation, lang)),
        picked.takeaway
          ? richEl('div', { className: 'wr-callout-body', style: 'margin-top: 6px; font-weight: 700;' }, t(picked.takeaway, lang))
          : null,
        el(
          'button',
          {
            type: 'button',
            className: 'wr-deeplink',
            style: 'margin-top: 8px;',
          },
          lang === 'vi' ? '▶ Xem bài học gốc' : '▶ See the lesson'
        )
      );
      box.querySelector('.wr-deeplink')?.addEventListener('click', () => navigate(ex.lessonRef));
      panel.append(box);
    }

    const undoBtn = el('button', { type: 'button', className: 'wr-btn-ghost', disabled: !pickedId }, lang === 'vi' ? '↺ Thử lại' : '↺ Undo');
    undoBtn.addEventListener('click', () => {
      pickedId = null;
      draw();
    });
    const nextBtn = el('button', { type: 'button', className: 'wr-btn-pop' }, lang === 'vi' ? 'Bài tiếp theo →' : 'Next exercise →');
    nextBtn.addEventListener('click', () => navigate(`#/war-rooms/practice/${nextEx.id}`));

    panel.append(el('div', { className: 'wr-guide-nav', style: 'margin-top: auto;' }, undoBtn, nextBtn));
  };

  draw();

  const wrap = el('div', { className: 'wr-page-wrap' }, topHead, el('div', { className: 'wr-drill-shell' }, stageWrap, panel));
  clear(container);
  container.append(wrap);

  return () => stage.destroy();
}

function mountSpofDrill(
  container: HTMLElement,
  topHead: HTMLElement,
  ex: SpofExercise,
  nextEx: PracticeExercise,
  scheduler: FrameScheduler,
  lang: Lang
): () => void {
  const stage = createIsoStage(scheduler);
  stage.root.style.margin = '0';
  stage.root.style.border = 'none';
  stage.root.style.height = '100%';

  const stageWrap = el('div', { className: 'wr-drill-stage' }, stage.root);
  const panel = el('div', { className: 'wr-drill-panel' });

  let selectedNodeId: string | null = null;
  const foundSpofs = new Set<string>();

  const pickNode = (nodeId: string) => {
    if (!ex.nodeImpact[nodeId]) return;
    selectedNodeId = nodeId;
    if (ex.nodeImpact[nodeId].isSpof) {
      foundSpofs.add(nodeId);
      if (foundSpofs.size >= ex.spofNodeIds.length) {
        markCompleted('wr-practice', ex.id);
      }
    }
    draw();
  };

  const draw = () => {
    const impact = selectedNodeId ? ex.nodeImpact[selectedNodeId] : null;
    const downSet = new Set(impact?.downNodeIds ?? []);

    const mutatedScene = {
      ...ex.baseScene,
      nodes: ex.baseScene.nodes.map((n) => {
        const isTarget = n.id === selectedNodeId;
        const isDown = downSet.has(n.id);
        return {
          ...n,
          clickable: Boolean(ex.nodeImpact[n.id]),
          state: isTarget ? ('down' as const) : isDown ? ('dim' as const) : n.state,
          pill: isTarget ? { text: '⚠ DOWN', tone: 'bad' as const } : n.pill,
          loadPct: isDown || isTarget ? 0 : n.loadPct,
        };
      }),
      edges: ex.baseScene.edges.map((e) =>
        downSet.has(e.from) || downSet.has(e.to) || e.from === selectedNodeId || e.to === selectedNodeId
          ? { ...e, dashed: true, tone: 'bad' as const }
          : e
      ),
      flows: selectedNodeId
        ? ex.baseScene.flows?.filter((f) => {
            const edge = ex.baseScene.edges.find((e) => e.id === f.edgeId);
            return edge && !downSet.has(edge.from) && !downSet.has(edge.to) && edge.from !== selectedNodeId && edge.to !== selectedNodeId;
          })
        : ex.baseScene.flows,
    };

    stage.render(mutatedScene, impact?.metrics ?? ex.baseMetrics, lang, pickNode);

    clear(panel);
    panel.append(
      el('div', { className: 'wr-step-counter' }, lang === 'vi' ? 'NHIỆM VỤ' : 'THE QUESTION'),
      el('p', { style: 'font-size: 12.2px; line-height: 1.6; color: var(--ink-2);' }, t(ex.prompt, lang))
    );

    const pillsWrap = el('div', { style: 'display: flex; flex-wrap: wrap; gap: 6px;' });
    for (const n of ex.baseScene.nodes) {
      if (!ex.nodeImpact[n.id]) continue;
      const isFound = foundSpofs.has(n.id);
      const pill = el(
        'button',
        {
          type: 'button',
          className: `wr-btn-ghost${selectedNodeId === n.id ? ' is-active' : ''}`,
          style: isFound ? 'background: var(--green); border-color: var(--good-stroke);' : '',
        },
        `${isFound ? '✓ ' : ''}${n.label}`
      );
      pill.addEventListener('click', () => pickNode(n.id));
      pillsWrap.append(pill);
    }
    panel.append(
      pillsWrap,
      el(
        'div',
        { className: 'wr-step-counter', style: 'margin-top: 4px;' },
        lang === 'vi'
          ? `ĐÃ TÌM THẤY ${foundSpofs.size} / ${ex.spofNodeIds.length} TỬ HUYỆT`
          : `FOUND ${foundSpofs.size} OF ${ex.spofNodeIds.length} SPOFs`
      )
    );

    if (impact) {
      panel.append(
        el(
          'div',
          { className: `wr-callout ${impact.isSpof ? 'wr-callout--takeaway' : 'wr-callout--warn'}` },
          el('div', { className: 'wr-callout-head' }, t(impact.title, lang)),
          el('div', { className: 'wr-callout-body' }, t(impact.explanation, lang))
        )
      );
    }

    const resetBtn = el('button', { type: 'button', className: 'wr-btn-ghost', disabled: !selectedNodeId }, lang === 'vi' ? '↺ Khôi phục node' : '↺ Bring it back');
    resetBtn.addEventListener('click', () => {
      selectedNodeId = null;
      draw();
    });
    const nextBtn = el('button', { type: 'button', className: 'wr-btn-pop' }, lang === 'vi' ? 'Bài tiếp theo →' : 'Next exercise →');
    nextBtn.addEventListener('click', () => navigate(`#/war-rooms/practice/${nextEx.id}`));
    panel.append(el('div', { className: 'wr-guide-nav', style: 'margin-top: auto;' }, resetBtn, nextBtn));
  };

  draw();
  const wrap = el('div', { className: 'wr-page-wrap' }, topHead, el('div', { className: 'wr-drill-shell' }, stageWrap, panel));
  clear(container);
  container.append(wrap);

  return () => stage.destroy();
}

function mountQuestionDrill(
  container: HTMLElement,
  topHead: HTMLElement,
  ex: MathExercise | QuizExercise,
  nextEx: PracticeExercise,
  lang: Lang
): () => void {
  const answers = new Map<number, number>();

  const draw = () => {
    const wrap = el('div', { className: 'wr-page-wrap', style: 'max-width: 820px;' }, topHead);
    if (ex.kind === 'math') {
      wrap.append(el('p', { style: 'margin-bottom: 16px; color: var(--ink-2);' }, t(ex.intro, lang)));
    }

    let correctCount = 0;
    ex.questions.forEach((q, qi) => {
      const picked = answers.get(qi);
      if (picked === q.answerIdx) correctCount++;

      const card = el(
        'div',
        { className: 'wr-bp-feature', style: 'padding: 16px; margin-bottom: 14px;' },
        el('div', { style: 'font-weight: 800; font-size: 13.5px; margin-bottom: 10px;' }, `${qi + 1}. ${t(q.prompt, lang)}`)
      );

      const grid = el('div', { style: 'display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 8px;' });
      q.choices.forEach((choice, ci) => {
        const cls =
          picked === ci ? (ci === q.answerIdx ? ' is-correct' : ' is-wrong') : '';
        const btn = el(
          'button',
          { type: 'button', className: `wr-opt-btn${cls}` },
          el('span', { className: 'wr-opt-key' }, String.fromCharCode(65 + ci)),
          el('span', {}, choice)
        );
        btn.addEventListener('click', () => {
          answers.set(qi, ci);
          let allRight = true;
          ex.questions.forEach((qq, idx2) => {
            if (answers.get(idx2) !== qq.answerIdx) allRight = false;
          });
          if (allRight) markCompleted('wr-practice', ex.id);
          draw();
        });
        grid.append(btn);
      });
      card.append(grid);

      if (picked !== undefined) {
        card.append(
          el(
            'div',
            { className: `wr-callout ${picked === q.answerIdx ? 'wr-callout--takeaway' : 'wr-callout--problem'}` },
            el('div', { className: 'wr-callout-body' }, t(q.formula, lang))
          )
        );
      }
      wrap.append(card);
    });

    const footerBar = el(
      'div',
      { style: 'display: flex; align-items: center; justify-content: space-between; margin-top: 16px;' },
      el('div', { style: 'font-weight: 800;' }, `${lang === 'vi' ? 'Điểm hiện tại' : 'Score'}: ${correctCount} / ${ex.questions.length}`),
      el('button', { type: 'button', className: 'wr-btn-pop' }, lang === 'vi' ? 'Bài tiếp theo →' : 'Next exercise →')
    );
    footerBar.querySelector('button')?.addEventListener('click', () => navigate(`#/war-rooms/practice/${nextEx.id}`));
    wrap.append(footerBar);

    clear(container);
    container.append(wrap);
  };

  draw();
  return () => {};
}
