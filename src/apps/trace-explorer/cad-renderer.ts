import { SVG_NS, clear, svgEl } from '../../core/dom';
import type { CadNode, FrameColor, TraceFrame, TraceScenario } from './types';

const COLOR_VAR: Record<FrameColor, string> = {
  blue: 'var(--c-blue)',
  green: 'var(--c-green)',
  amber: 'var(--c-amber)',
  violet: 'var(--c-violet)',
  teal: 'var(--c-teal)',
  red: 'var(--c-red)',
};

function renderCadIcon(node: CadNode): string {
  switch (node.kind) {
    case 'client':
      // Isometric wireframe laptop matching protocol-explorer
      return `
        <g transform="translate(0, -4)">
          <polygon points="-24,6 6,-10 34,6 4,22" fill="var(--wire-fill-2)" stroke="var(--wire-stroke)" stroke-width="1.4" stroke-linejoin="round"/>
          <polygon points="-22,4 -22,-24 6,-38 6,-10" fill="var(--wire-fill-1)" stroke="var(--wire-stroke)" stroke-width="1.4" stroke-linejoin="round"/>
          <polygon points="-18,1 -18,-20 3,-31 3,-10" fill="var(--wire-fill-3)" stroke="var(--wire-stroke)" stroke-width="0.9"/>
          <line x1="-10" y1="6" x2="12" y2="-5" stroke="var(--wire-stroke)" stroke-width="0.9" opacity="0.7"/>
          <line x1="-4" y1="10" x2="18" y2="-1" stroke="var(--wire-stroke)" stroke-width="0.9" opacity="0.7"/>
        </g>`;
    case 'router':
      // Isometric wireframe router with antenna
      return `
        <g transform="translate(0, -2)">
          <polygon points="0,-18 32,-2 0,14 -32,-2" fill="var(--wire-fill-1)" stroke="var(--wire-stroke)" stroke-width="1.45" stroke-linejoin="round"/>
          <polygon points="-32,-2 0,14 0,28 -32,12" fill="var(--wire-fill-2)" stroke="var(--wire-stroke)" stroke-width="1.45" stroke-linejoin="round"/>
          <polygon points="32,-2 0,14 0,28 32,12" fill="var(--wire-fill-3)" stroke="var(--wire-stroke)" stroke-width="1.45" stroke-linejoin="round"/>
          <line x1="10" y1="-10" x2="10" y2="-32" stroke="var(--wire-stroke)" stroke-width="1.6"/>
          <circle cx="10" cy="-34" r="2.5" fill="var(--wire-stroke)"/>
          <circle cx="-18" cy="11" r="1.5" fill="var(--wire-stroke)"/>
          <circle cx="-12" cy="14" r="1.5" fill="var(--wire-stroke)"/>
        </g>`;
    case 'db':
      // Isometric stacked database / server rack
      return `
        <g transform="translate(0, -6)">
          <polygon points="0,-24 28,-10 0,4 -28,-10" fill="var(--wire-fill-1)" stroke="var(--wire-stroke)" stroke-width="1.45" stroke-linejoin="round"/>
          <polygon points="-28,-10 0,4 0,30 -28,16" fill="var(--wire-fill-2)" stroke="var(--wire-stroke)" stroke-width="1.45" stroke-linejoin="round"/>
          <polygon points="28,-10 0,4 0,30 28,16" fill="var(--wire-fill-3)" stroke="var(--wire-stroke)" stroke-width="1.45" stroke-linejoin="round"/>
          <line x1="-22" y1="0" x2="-4" y2="9" stroke="var(--wire-stroke)" stroke-width="1.1"/>
          <line x1="-22" y1="8" x2="-4" y2="17" stroke="var(--wire-stroke)" stroke-width="1.1"/>
          <line x1="6" y1="9" x2="22" y2="1" stroke="var(--wire-stroke)" stroke-width="1.1"/>
          <line x1="6" y1="17" x2="22" y2="9" stroke="var(--wire-stroke)" stroke-width="1.1"/>
        </g>`;
    case 'queue':
      return `
        <g transform="translate(0, -4)">
          <polygon points="0,-20 30,-5 0,10 -30,-5" fill="var(--wire-fill-1)" stroke="var(--wire-stroke)" stroke-width="1.45"/>
          <polygon points="-30,-5 0,10 0,24 -30,9" fill="var(--wire-fill-2)" stroke="var(--wire-stroke)" stroke-width="1.45"/>
          <polygon points="30,-5 0,10 0,24 30,9" fill="var(--wire-fill-3)" stroke="var(--wire-stroke)" stroke-width="1.45"/>
          <path d="M-12 -5 Q-6 -9 0 -5 T12 -5" fill="none" stroke="var(--wire-stroke)" stroke-width="1.4"/>
        </g>`;
    case 'shield':
      return `
        <g transform="translate(0, -4)">
          <polygon points="0,-22 26,-9 26,14 0,27 -26,14 -26,-9" fill="var(--wire-fill-1)" stroke="var(--wire-stroke)" stroke-width="1.5"/>
          <path d="M0 -12 L12 -7 V2 C12 9 6 13 0 16 C-6 13 -12 9 -12 2 V-7 Z" fill="var(--wire-fill-3)" stroke="var(--wire-stroke)" stroke-width="1.35"/>
        </g>`;
    default:
      // Server cube
      return `
        <g transform="translate(0, -6)">
          <polygon points="0,-22 28,-8 0,6 -28,-8" fill="var(--wire-fill-1)" stroke="var(--wire-stroke)" stroke-width="1.45" stroke-linejoin="round"/>
          <polygon points="-28,-8 0,6 0,28 -28,14" fill="var(--wire-fill-2)" stroke="var(--wire-stroke)" stroke-width="1.45" stroke-linejoin="round"/>
          <polygon points="28,-8 0,6 0,28 28,14" fill="var(--wire-fill-3)" stroke="var(--wire-stroke)" stroke-width="1.45" stroke-linejoin="round"/>
          <line x1="-22" y1="2" x2="-4" y2="11" stroke="var(--wire-stroke)" stroke-width="1.2"/>
          <line x1="-22" y1="9" x2="-4" y2="18" stroke="var(--wire-stroke)" stroke-width="1.2"/>
        </g>`;
  }
}

export function updatePacketFlightTransform(
  svg: SVGSVGElement,
  scenario: TraceScenario,
  activeFrame: TraceFrame | null,
  progress01: number
): boolean {
  const card = svg.querySelector<SVGGElement>('.te-flight-card');
  if (!card || !activeFrame) return false;
  const src = scenario.nodes.find((n) => n.id === activeFrame.srcId);
  const dst = scenario.nodes.find((n) => n.id === activeFrame.dstId);
  if (!src || !dst) return false;
  const clamped = Math.min(1, Math.max(0, progress01));
  // Smooth easeInOutCubic flight curve
  const eased = clamped < 0.5 ? 4 * clamped * clamped * clamped : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
  const t = 0.14 + eased * 0.72;
  const px = src.x + (dst.x - src.x) * t;
  const py = src.y + (dst.y - src.y) * t - Math.sin(eased * Math.PI) * 14;
  card.setAttribute('transform', `translate(${(px - 66).toFixed(1)}, ${(py - 32).toFixed(1)})`);
  return true;
}

export function renderNetworkCad(
  svg: SVGSVGElement,
  scenario: TraceScenario,
  activeFrame: TraceFrame | null,
  progress01: number
): void {
  svg.setAttribute('viewBox', '0 0 640 390');
  clear(svg);

  const defs = document.createElementNS(SVG_NS, 'defs');
  defs.innerHTML = `
    <pattern id="te-iso-grid" width="36" height="20" patternUnits="userSpaceOnUse">
      <path d="M18 0 L36 10 L18 20 L0 10 Z" fill="none" stroke="var(--grid-stroke)" stroke-width="0.9"/>
    </pattern>
  `;
  svg.append(defs);

  svg.append(svgEl('rect', { x: '0', y: '0', width: '640', height: '390', fill: 'url(#te-iso-grid)' }));

  const nodeMap = new Map(scenario.nodes.map((n) => [n.id, n]));

  // Draw links
  for (const link of scenario.links) {
    const a = nodeMap.get(link.from);
    const b = nodeMap.get(link.to);
    if (!a || !b) continue;
    const isActive =
      activeFrame &&
      ((activeFrame.srcId === a.id && activeFrame.dstId === b.id) ||
        (activeFrame.srcId === b.id && activeFrame.dstId === a.id));

    svg.append(
      svgEl('line', {
        x1: a.x,
        y1: a.y,
        x2: b.x,
        y2: b.y,
        stroke: isActive ? COLOR_VAR[activeFrame.color] : 'var(--line)',
        'stroke-width': isActive ? '2.2' : '1.2',
        'stroke-dasharray': '5 4',
        opacity: isActive ? '1' : '0.48',
        class: isActive ? 'te-lane is-active' : 'te-lane',
      })
    );
  }

  // Draw isometric wireframe nodes
  for (const node of scenario.nodes) {
    const g = svgEl('g', { transform: `translate(${node.x}, ${node.y})` });
    g.innerHTML = `
      ${renderCadIcon(node)}
      <text x="0" y="44" text-anchor="middle" font-size="11" font-weight="800" fill="var(--ink-strong)">${node.label}</text>
      <text x="0" y="57" text-anchor="middle" font-size="10" fill="var(--ink-muted)">${node.ip}</text>
    `;
    svg.append(g);
  }

  // Draw active mid-flight packet card
  if (activeFrame) {
    const src = nodeMap.get(activeFrame.srcId);
    const dst = nodeMap.get(activeFrame.dstId);
    if (src && dst) {
      const clamped = Math.min(1, Math.max(0, progress01));
      const eased = clamped < 0.5 ? 4 * clamped * clamped * clamped : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
      const t = 0.14 + eased * 0.72;
      const px = src.x + (dst.x - src.x) * t;
      const py = src.y + (dst.y - src.y) * t - Math.sin(eased * Math.PI) * 14;
      const col = COLOR_VAR[activeFrame.color];

      // Active highlight beam if direct link not in static list
      svg.append(
        svgEl('line', {
          x1: src.x,
          y1: src.y,
          x2: dst.x,
          y2: dst.y,
          stroke: col,
          'stroke-width': '2',
          'stroke-dasharray': '6 4',
          class: 'te-lane is-active',
        })
      );

      const card = svgEl('g', {
        class: 'te-flight-card',
        transform: `translate(${(px - 66).toFixed(1)}, ${(py - 32).toFixed(1)})`,
      });
      card.innerHTML = `
        <rect x="0" y="0" width="132" height="44" rx="2" fill="var(--panel)" stroke="${col}" stroke-width="1.5"/>
        <rect x="0" y="0" width="132" height="17" fill="${col}"/>
        <text x="7" y="12" font-size="9.5" font-weight="800" fill="#0b1020">${activeFrame.badgeTitle}</text>
        <text x="7" y="33" font-size="9" fill="var(--ink-strong)">${activeFrame.badgeSub}</text>
      `;
      svg.append(card);
    }
  }
}

export function renderSequenceCad(
  svg: SVGSVGElement,
  scenario: TraceScenario,
  visibleCount: number,
  selectedNo: number | null,
  onSelectFrame: (frame: TraceFrame) => void
): void {
  const cols = scenario.nodes;
  const colW = 540 / Math.max(1, cols.length);
  const startX = 76;
  const rowH = 54;
  const totalH = Math.max(360, 92 + scenario.frames.length * rowH);
  svg.setAttribute('viewBox', `0 0 640 ${totalH}`);
  clear(svg);

  const colX = new Map<string, number>();

  // Swimlane headers + vertical lifelines
  cols.forEach((n, i) => {
    const cx = startX + colW * (i + 0.5);
    colX.set(n.id, cx);

    svg.append(
      svgEl('line', {
        x1: cx,
        y1: 54,
        x2: cx,
        y2: totalH - 18,
        stroke: 'var(--line-mid)',
        'stroke-width': '1.2',
        'stroke-dasharray': '4 4',
      })
    );

    const box = svgEl('g', { transform: `translate(${cx}, 28)` });
    box.innerHTML = `
      <rect x="-54" y="-16" width="108" height="32" rx="2" fill="var(--panel-alt)" stroke="var(--line)" stroke-width="1.2"/>
      <text x="0" y="-1" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--ink-strong)">${n.label}</text>
      <text x="0" y="11" text-anchor="middle" font-size="8.5" fill="var(--ink-muted)">${n.ip}</text>
    `;
    svg.append(box);
  });

  // Render all frames; highlight active & completed, dim upcoming for full swimlane overview
  scenario.frames.forEach((frame, idx) => {
    const y = 84 + idx * rowH;
    const x1 = colX.get(frame.srcId) ?? 120;
    const x2 = colX.get(frame.dstId) ?? 480;
    const col = COLOR_VAR[frame.color];
    const isSel = selectedNo === frame.no;
    const isUpcoming = idx >= Math.max(1, visibleCount);

    const rowG = svgEl('g', { style: `cursor: pointer; opacity: ${isUpcoming ? '0.38' : '1'};` });
    rowG.addEventListener('click', () => onSelectFrame(frame));

    if (isSel) {
      rowG.append(
        svgEl('rect', {
          x: 10,
          y: y - 22,
          width: 620,
          height: 44,
          rx: 2,
          fill: 'var(--panel-alt)',
          stroke: col,
          'stroke-width': '1',
          opacity: '0.7',
        })
      );
    }

    // Timestamp
    rowG.append(
      svgEl('text', { x: 16, y: y + 4, 'font-size': '9.5', fill: 'var(--ink-muted)' }, frame.time)
    );

    // Arrow
    const dir = x2 >= x1 ? 1 : -1;
    rowG.append(
      svgEl('line', {
        x1,
        y1: y,
        x2: x2 - dir * 8,
        y2: y,
        stroke: col,
        'stroke-width': '2',
      })
    );
    rowG.append(
      svgEl('polygon', {
        points: `${x2},${y} ${x2 - dir * 9},${y - 4.5} ${x2 - dir * 9},${y + 4.5}`,
        fill: col,
      })
    );

    const midX = (x1 + x2) / 2;
    rowG.append(
      svgEl(
        'text',
        { x: midX, y: y - 7, 'text-anchor': 'middle', 'font-size': '10', 'font-weight': '800', fill: 'var(--ink-strong)' },
        `#${frame.no} ${frame.badgeTitle} · ${frame.size}`
      )
    );
    svg.append(rowG);
  });
}
