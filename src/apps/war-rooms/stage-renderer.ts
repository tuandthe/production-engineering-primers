import { clear, el, svgEl } from '../../core/dom';
import { t, type Lang } from '../../core/i18n';
import type { FrameScheduler } from '../../core/scheduler';
import {
  createThemeDefs,
  renderIsoNode,
  type IsoPacketFlowSpec,
} from '../../engine/iso-blocks';
import { computeViewBox, edgePathD, isoProject, type Point2D } from '../../engine/iso-math';
import { PacketPoolAnimator } from '../../engine/packet-pool';
import type { MetricChip, SceneSpec } from './types';

const LEGEND_COLORS: Record<IsoPacketFlowSpec['kind'], string> = {
  request: '#f3b47f',
  heavy: '#e8834d',
  response: '#8bd17c',
  cache: '#38bdf8',
  slow: '#efb041',
  write: '#8e82a8',
  fail: '#e5534b',
  event: '#b79ce6',
};

interface ViewBoxNums {
  x: number;
  y: number;
  w: number;
  h: number;
}

function parseVB(vb: string): ViewBoxNums {
  const [x, y, w, h] = vb.split(/\s+/).map(Number);
  return { x, y, w, h };
}

function formatVB(v: ViewBoxNums): string {
  return `${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.w.toFixed(1)} ${v.h.toFixed(1)}`;
}

function extractNumeric(val: string): { prefix: string; num: number; suffix: string; decimals: number } | null {
  const m = val.match(/^([^0-9-]*)(-?\d+(?:[.,]\d+)?)(.*)$/);
  if (!m) return null;
  const rawNum = m[2].replace(/,/g, '');
  if (!/^-?\d+(\.\d+)?$/.test(rawNum)) return null;
  // Don't interpolate ratios like "100 / 100" or times like "12:00"
  if (m[3].includes('/') || m[3].includes(':')) return null;
  const dotIdx = rawNum.indexOf('.');
  return {
    prefix: m[1],
    num: Number(rawNum),
    suffix: m[3],
    decimals: dotIdx >= 0 ? rawNum.length - dotIdx - 1 : 0,
  };
}

function animateChipNumber(elVal: HTMLElement, fromStr: string, toStr: string): void {
  const a = extractNumeric(fromStr);
  const b = extractNumeric(toStr);
  if (!a || !b || a.suffix !== b.suffix || a.prefix !== b.prefix || a.num === b.num) {
    elVal.textContent = toStr;
    return;
  }
  const start = performance.now();
  const dur = 420;
  const useComma = toStr.includes(',');
  const step = (now: number) => {
    const p = Math.min(1, (now - start) / dur);
    const ease = 1 - Math.pow(1 - p, 3);
    const cur = a.num + (b.num - a.num) * ease;
    let formatted = b.decimals > 0 ? cur.toFixed(b.decimals) : String(Math.round(cur));
    if (useComma && b.decimals === 0) {
      formatted = Number(formatted).toLocaleString('en-US');
    }
    elVal.textContent = `${b.prefix}${formatted}${b.suffix}`;
    if (p < 1) requestAnimationFrame(step);
    else elVal.textContent = toStr;
  };
  requestAnimationFrame(step);
}

export interface StageController {
  root: HTMLElement;
  render(
    scene: SceneSpec,
    metrics: MetricChip[],
    lang: Lang,
    onNodeClick?: (nodeId: string) => void
  ): void;
  resetCamera(): void;
  destroy(): void;
}

export function createIsoStage(scheduler: FrameScheduler): StageController {
  const chipsEl = el('div', { className: 'wr-chips' });
  const replayBtn = el('button', { type: 'button', className: 'wr-btn-ghost' }, '↻ Replay');
  const pauseBtn = el('button', { type: 'button', className: 'wr-btn-ghost' }, '❚❚ Pause');

  const controlsEl = el('div', { className: 'wr-stage-controls' }, replayBtn, pauseBtn);
  const hudEl = el('div', { className: 'wr-stage-hud' }, chipsEl, controlsEl);
  const annHudEl = el('div', { className: 'wr-ann-hud' });

  const svg = svgEl('svg', {
    class: 'wr-stage-svg',
    preserveAspectRatio: 'xMidYMid meet',
  });

  const defs = createThemeDefs();
  const gridRect = svgEl('rect', {
    x: '-1600',
    y: '-1200',
    width: '3200',
    height: '2400',
    fill: 'url(#iso-grid-pat)',
    mask: 'url(#iso-grid-mask)',
  });
  const edgesLayer = svgEl('g', { class: 'iso-edges' });
  const fxLayer = svgEl('g', { class: 'iso-fx' });
  const packetsLayer = svgEl('g', { class: 'iso-packets' });
  const nodesLayer = svgEl('g', { class: 'iso-nodes' });

  svg.append(defs, gridRect, edgesLayer, fxLayer, packetsLayer, nodesLayer);

  const legendEl = el('div', { className: 'wr-legend' });
  const root = el('div', { className: 'wr-stage' }, hudEl, annHudEl, svg, legendEl);

  const pool = new PacketPoolAnimator(packetsLayer, fxLayer);

  // Camera smooth interpolation state
  let currentVB: ViewBoxNums | null = null;
  let fromVB: ViewBoxNums | null = null;
  let targetVB: ViewBoxNums | null = null;
  let camT = 1;
  const CAM_DUR = 0.54;

  // Persistent DOM reconciliation state
  const prevNodes = new Map<string, SVGGElement>();
  const prevEdges = new Map<string, { path: SVGPathElement; label?: SVGTextElement }>();
  const prevMetrics = new Map<string, { el: HTMLElement; valEl: HTMLElement; value: string }>();

  const unsub = scheduler.subscribe((dt, elapsed) => {
    pool.tick(elapsed);

    if (camT < 1 && fromVB && targetVB) {
      camT = Math.min(1, camT + dt / CAM_DUR);
      const ease = 1 - Math.pow(1 - camT, 3);
      currentVB = {
        x: fromVB.x + (targetVB.x - fromVB.x) * ease,
        y: fromVB.y + (targetVB.y - fromVB.y) * ease,
        w: fromVB.w + (targetVB.w - fromVB.w) * ease,
        h: fromVB.h + (targetVB.h - fromVB.h) * ease,
      };
      svg.setAttribute('viewBox', formatVB(currentVB));
    }
  });

  const syncPauseLabel = (lang: Lang) => {
    pauseBtn.textContent = scheduler.isPaused()
      ? lang === 'vi'
        ? '▶ Chạy'
        : '▶ Play'
      : lang === 'vi'
        ? '❚❚ Dừng'
        : '❚❚ Pause';
    replayBtn.textContent = lang === 'vi' ? '↻ Chạy lại' : '↻ Replay';
  };

  let currentLang: Lang = 'vi';

  replayBtn.addEventListener('click', () => {
    scheduler.resetElapsed();
    if (scheduler.isPaused()) {
      scheduler.setPaused(false);
      syncPauseLabel(currentLang);
    }
  });

  pauseBtn.addEventListener('click', () => {
    scheduler.setPaused(!scheduler.isPaused());
    syncPauseLabel(currentLang);
  });

  return {
    root,
    resetCamera() {
      currentVB = null;
      fromVB = null;
      targetVB = null;
      camT = 1;
      prevNodes.clear();
      prevEdges.clear();
      prevMetrics.clear();
      clear(nodesLayer);
      clear(edgesLayer);
      clear(annHudEl);
      clear(chipsEl);
    },
    render(scene, metrics, lang, onNodeClick) {
      currentLang = lang;
      syncPauseLabel(lang);

      // 1. Reconcile Metric Chips with smooth count-up & flash highlight
      const nextMetricKeys = new Set<string>();
      const orderedChips: HTMLElement[] = [];

      for (const m of metrics) {
        const key = `${m.label.en}`;
        nextMetricKeys.add(key);
        const existing = prevMetrics.get(key);
        if (existing) {
          existing.el.setAttribute('data-level', m.level ?? 'neutral');
          const lbl = existing.el.querySelector('.wr-chip-label');
          if (lbl) lbl.textContent = t(m.label, lang);

          if (existing.value !== m.value) {
            existing.el.classList.remove('is-changed');
            existing.valEl.classList.remove('is-swap');
            void existing.el.offsetWidth;
            existing.el.classList.add('is-changed');
            existing.valEl.classList.add('is-swap');
            animateChipNumber(existing.valEl, existing.value, m.value);
            existing.value = m.value;
          }
          orderedChips.push(existing.el);
        } else {
          const valEl = el('div', { className: 'wr-chip-value is-swap' }, m.value);
          const chipEl = el(
            'div',
            { className: 'wr-chip is-enter', 'data-level': m.level ?? 'neutral' },
            el('div', { className: 'wr-chip-label' }, t(m.label, lang)),
            valEl
          );
          prevMetrics.set(key, { el: chipEl, valEl, value: m.value });
          orderedChips.push(chipEl);
        }
      }

      for (const [k, rec] of prevMetrics.entries()) {
        if (!nextMetricKeys.has(k)) {
          rec.el.remove();
          prevMetrics.delete(k);
        }
      }
      // Ensure DOM order matches current metrics array
      orderedChips.forEach((chip, idx) => {
        if (chipsEl.children[idx] !== chip) {
          chipsEl.append(chip);
        }
      });

      // 2. Project nodes & compute target camera viewBox
      const posMap = new Map<string, Point2D>();
      const allPts: Point2D[] = [];
      for (const n of scene.nodes) {
        const pt = isoProject(n.gx, n.gy);
        posMap.set(n.id, pt);
        allPts.push(pt);
      }

      const hasAnn = Boolean(scene.annotations && scene.annotations.length > 0);
      const nextVBStr = computeViewBox(allPts, 132, 100, hasAnn ? 92 : 24);
      const nextVB = parseVB(nextVBStr);
      if (!currentVB) {
        currentVB = nextVB;
        targetVB = nextVB;
        camT = 1;
        svg.setAttribute('viewBox', formatVB(currentVB));
      } else {
        const changed =
          Math.abs(currentVB.x - nextVB.x) > 1 ||
          Math.abs(currentVB.y - nextVB.y) > 1 ||
          Math.abs(currentVB.w - nextVB.w) > 1 ||
          Math.abs(currentVB.h - nextVB.h) > 1;
        if (changed) {
          fromVB = { ...currentVB };
          targetVB = nextVB;
          camT = 0;
        }
      }

      // 3. Reconcile Edges (draw-in animation for newly added edges, smooth transitions for existing)
      const edgeGeom = new Map<string, { from: Point2D; to: Point2D; curve: number }>();
      const seenEdges = new Set<string>();

      for (const edge of scene.edges) {
        const a = posMap.get(edge.from);
        const b = posMap.get(edge.to);
        if (!a || !b) continue;
        seenEdges.add(edge.id);
        const curve = edge.curve ?? 0;
        edgeGeom.set(edge.id, { from: a, to: b, curve });

        const stroke =
          edge.tone === 'bad'
            ? 'var(--bad-stroke)'
            : edge.tone === 'good'
              ? 'var(--good-stroke)'
              : edge.tone === 'warn'
                ? 'var(--warn-stroke)'
                : edge.tone === 'dim'
                  ? 'var(--line-strong)'
                  : 'var(--stroke)';

        const marker =
          edge.tone === 'bad'
            ? 'url(#iso-arr-bad)'
            : edge.tone === 'good'
              ? 'url(#iso-arr-good)'
              : 'url(#iso-arr)';

        const d = edgePathD(a, b, curve);
        const existing = prevEdges.get(edge.id);

        if (existing) {
          existing.path.setAttribute('d', d);
          existing.path.setAttribute('stroke', stroke);
          existing.path.setAttribute('stroke-width', edge.tone === 'dim' ? '1.35' : '1.85');
          if (edge.dashed) existing.path.setAttribute('stroke-dasharray', '5 4.5');
          else existing.path.removeAttribute('stroke-dasharray');
          existing.path.style.strokeDashoffset = '';
          existing.path.setAttribute('marker-end', marker);
          if (edge.bidirectional) existing.path.setAttribute('marker-start', marker);
          else existing.path.removeAttribute('marker-start');
          existing.path.setAttribute('opacity', edge.tone === 'dim' ? '0.52' : '0.92');

          if (edge.label) {
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2 - 9;
            if (!existing.label) {
              existing.label = svgEl(
                'text',
                { x: mx.toFixed(1), y: my.toFixed(1), 'text-anchor': 'middle', class: 'iso-edge-label is-enter' },
                edge.label
              );
              edgesLayer.append(existing.label);
            } else {
              existing.label.setAttribute('x', mx.toFixed(1));
              existing.label.setAttribute('y', my.toFixed(1));
              existing.label.textContent = edge.label;
            }
          } else if (existing.label) {
            existing.label.remove();
            existing.label = undefined;
          }
        } else {
          const path = svgEl('path', {
            d,
            fill: 'none',
            stroke,
            'stroke-width': edge.tone === 'dim' ? '1.35' : '1.85',
            'marker-end': marker,
            'marker-start': edge.bidirectional ? marker : undefined,
            opacity: edge.tone === 'dim' ? '0.52' : '0.92',
            class: 'iso-edge-path',
          });
          edgesLayer.append(path);

          // Smooth stroke-dashoffset draw-in animation for new links
          if (!edge.dashed && typeof path.getTotalLength === 'function') {
            const len = path.getTotalLength();
            if (len > 4) {
              path.style.strokeDasharray = `${len} ${len}`;
              path.style.strokeDashoffset = `${len}`;
              path.getBoundingClientRect();
              path.style.transition = 'stroke-dashoffset 0.46s cubic-bezier(0.22, 1, 0.36, 1), stroke 0.4s ease, opacity 0.35s ease';
              path.style.strokeDashoffset = '0';
              window.setTimeout(() => {
                if (path.isConnected) {
                  path.style.strokeDasharray = '';
                  path.style.strokeDashoffset = '';
                }
              }, 500);
            }
          } else if (edge.dashed) {
            path.setAttribute('stroke-dasharray', '5 4.5');
            path.classList.add('is-enter');
          }

          let lbl: SVGTextElement | undefined;
          if (edge.label) {
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2 - 9;
            lbl = svgEl(
              'text',
              { x: mx.toFixed(1), y: my.toFixed(1), 'text-anchor': 'middle', class: 'iso-edge-label is-enter' },
              edge.label
            );
            edgesLayer.append(lbl);
          }
          prevEdges.set(edge.id, { path, label: lbl });
        }
      }

      for (const [eid, rec] of prevEdges.entries()) {
        if (!seenEdges.has(eid)) {
          rec.path.remove();
          rec.label?.remove();
          prevEdges.delete(eid);
        }
      }

      // 4. Reconcile Nodes (keep existing nodes smoothly gliding; spring-pop newly added nodes!)
      const seenNodes = new Set<string>();
      const sorted = [...scene.nodes].sort((n1, n2) => {
        const p1 = posMap.get(n1.id)!;
        const p2 = posMap.get(n2.id)!;
        return p1.y - p2.y;
      });

      for (const n of sorted) {
        seenNodes.add(n.id);
        const existed = prevNodes.has(n.id);
        const fresh = renderIsoNode(n, onNodeClick);

        if (existed) {
          const oldEl = prevNodes.get(n.id)!;
          // Update inner content & class while keeping transform transition smooth
          oldEl.setAttribute('class', fresh.getAttribute('class') ?? 'iso-node');
          oldEl.setAttribute('transform', fresh.getAttribute('transform') ?? '');
          oldEl.innerHTML = fresh.innerHTML;
          if (n.clickable && onNodeClick) {
            oldEl.onclick = () => onNodeClick(n.id);
          } else {
            oldEl.onclick = null;
          }
          nodesLayer.append(oldEl); // maintains back-to-front painter's order
        } else {
          // Newly introduced node: spring pop-in wrapper!
          const inner = svgEl('g', { class: 'iso-node-enter' });
          inner.innerHTML = fresh.innerHTML;
          fresh.replaceChildren(inner);
          prevNodes.set(n.id, fresh);
          nodesLayer.append(fresh);

          // Spawn soft spotlight ring on new node arrival
          const pt = posMap.get(n.id)!;
          const spot = svgEl('ellipse', {
            cx: pt.x.toFixed(1),
            cy: (pt.y + 18).toFixed(1),
            rx: '34',
            ry: '16',
            fill: 'none',
            stroke: 'var(--green-3)',
            'stroke-width': '2.2',
            class: 'iso-spot-fx',
          });
          fxLayer.append(spot);
          window.setTimeout(() => spot.remove(), 950);
        }
      }

      for (const [nid, nodeEl] of prevNodes.entries()) {
        if (!seenNodes.has(nid)) {
          nodeEl.remove();
          prevNodes.delete(nid);
        }
      }

      // 5. Render Annotation Cards cleanly in HTML HUD below metric chips (never overlaps SVG nodes!)
      clear(annHudEl);
      if (scene.annotations && scene.annotations.length > 0) {
        scene.annotations.forEach((a, idx) => {
          const card = el(
            'div',
            { className: 'wr-ann-card' },
            el('div', { className: 'wr-ann-title' }, a.title),
            ...a.lines.map((line) => {
              const obj = typeof line === 'string' ? { text: line, tone: a.tone } : line;
              return el('div', { className: `wr-ann-line${obj.tone ? ` is-${obj.tone}` : ''}` }, obj.text);
            })
          );
          card.style.animationDelay = `${idx * 80}ms`;
          annHudEl.append(card);
        });
      }

      // 6. Configure pooled packets (preserves continuity when paused/running)
      pool.configure(scene.flows ?? [], edgeGeom);
      pool.tick(0);

      // 7. Legend
      clear(legendEl);
      const legendItems = scene.legend ?? [
        { kind: 'request' as const, label: { vi: 'request', en: 'request' } },
        { kind: 'response' as const, label: { vi: 'response', en: 'response' } },
      ];
      for (const item of legendItems) {
        const dot = el('span', { className: 'wr-legend-dot' });
        dot.style.background = LEGEND_COLORS[item.kind];
        legendEl.append(el('span', { className: 'wr-legend-item' }, dot, t(item.label, lang)));
      }
    },
    destroy() {
      unsub();
      pool.clear();
    },
  };
}
