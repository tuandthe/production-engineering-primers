import { SVG_NS, svgEl } from '../core/dom';
import { isoProject } from './iso-math';

export type NodeKind =
  | 'users'
  | 'client'
  | 'laptop'
  | 'lb'
  | 'gateway'
  | 'app'
  | 'cluster'
  | 'cloud'
  | 'cache'
  | 'db'
  | 'queue'
  | 'worker'
  | 'storage'
  | 'search'
  | 'k8s'
  | 'cdn'
  | 'shield'
  | 'ledger'
  | 'monitor';

export type NodeColor = 'blue' | 'green' | 'orange' | 'violet' | 'yellow' | 'slab' | 'red';
export type NodeState = 'normal' | 'active' | 'ok' | 'warn' | 'hot' | 'down' | 'dim' | 'new';

export interface IsoNodeSpec {
  id: string;
  kind: NodeKind;
  label: string;
  sublabel?: string;
  gx: number;
  gy: number;
  color?: NodeColor;
  state?: NodeState;
  badge?: string;
  pill?: { text: string; tone?: 'good' | 'warn' | 'bad' | 'info' };
  loadPct?: number;
  clickable?: boolean;
}

export interface IsoEdgeSpec {
  id: string;
  from: string;
  to: string;
  dashed?: boolean;
  bidirectional?: boolean;
  tone?: 'normal' | 'neutral' | 'good' | 'warn' | 'bad' | 'dim';
  curve?: number;
  label?: string;
}

export interface IsoPacketFlowSpec {
  edgeId: string;
  kind: 'request' | 'response' | 'heavy' | 'slow' | 'write' | 'fail' | 'event' | 'cache';
  count?: number;
  speed?: number; // loops per second
  reverse?: boolean;
}

export interface IsoAnnotationSpec {
  gx: number;
  gy: number;
  title: string;
  tone?: 'normal' | 'bad' | 'good' | 'warn';
  lines: Array<string | { text: string; tone?: 'normal' | 'bad' | 'good' | 'warn' }>;
}

const DEFAULT_COLOR: Record<NodeKind, NodeColor> = {
  users: 'slab',
  client: 'slab',
  laptop: 'slab',
  lb: 'orange',
  gateway: 'orange',
  app: 'blue',
  cluster: 'blue',
  cloud: 'orange',
  cache: 'green',
  db: 'violet',
  queue: 'yellow',
  worker: 'blue',
  storage: 'orange',
  search: 'violet',
  k8s: 'blue',
  cdn: 'orange',
  shield: 'green',
  ledger: 'violet',
  monitor: 'yellow',
};

export function createThemeDefs(): SVGDefsElement {
  const defs = document.createElementNS(SVG_NS, 'defs');
  defs.setAttribute('class', 'iso-defs');
  defs.innerHTML = `
    <pattern id="iso-grid-pat" width="38" height="22" patternUnits="userSpaceOnUse">
      <path d="M19 0 L38 11 L19 22 L0 11 Z" fill="none" stroke="var(--iso-grid)" stroke-width="0.75"/>
    </pattern>
    <radialGradient id="iso-grid-fade" cx="50%" cy="50%" r="55%">
      <stop offset="45%" stop-color="white" stop-opacity="1"/>
      <stop offset="100%" stop-color="white" stop-opacity="0"/>
    </radialGradient>
    <mask id="iso-grid-mask">
      <rect x="-1200" y="-900" width="2400" height="1800" fill="url(#iso-grid-fade)"/>
    </mask>
    <linearGradient id="g-orange-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="var(--g-orange-1)"/><stop offset="100%" stop-color="var(--g-orange-2)"/></linearGradient>
    <linearGradient id="g-orange-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--g-orange-2)"/><stop offset="100%" stop-color="var(--g-orange-3)"/></linearGradient>
    <linearGradient id="g-green-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="var(--g-green-1)"/><stop offset="100%" stop-color="var(--g-green-2)"/></linearGradient>
    <linearGradient id="g-green-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--g-green-2)"/><stop offset="100%" stop-color="var(--g-green-3)"/></linearGradient>
    <linearGradient id="g-blue-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="var(--g-blue-1)"/><stop offset="100%" stop-color="var(--g-blue-2)"/></linearGradient>
    <linearGradient id="g-blue-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--g-blue-2)"/><stop offset="100%" stop-color="var(--g-blue-3)"/></linearGradient>
    <linearGradient id="g-violet-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="var(--g-violet-1)"/><stop offset="100%" stop-color="var(--g-violet-2)"/></linearGradient>
    <linearGradient id="g-violet-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--g-violet-2)"/><stop offset="100%" stop-color="var(--g-violet-3)"/></linearGradient>
    <linearGradient id="g-yellow-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="var(--g-yellow-1)"/><stop offset="100%" stop-color="var(--g-yellow-2)"/></linearGradient>
    <linearGradient id="g-yellow-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--g-yellow-2)"/><stop offset="100%" stop-color="var(--g-yellow-3)"/></linearGradient>
    <linearGradient id="g-slab-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="var(--g-slab-1)"/><stop offset="100%" stop-color="var(--g-slab-2)"/></linearGradient>
    <linearGradient id="g-slab-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--g-slab-2)"/><stop offset="100%" stop-color="var(--g-slab-3)"/></linearGradient>
    <linearGradient id="g-red-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="var(--g-red-1)"/><stop offset="100%" stop-color="var(--g-red-2)"/></linearGradient>
    <linearGradient id="g-red-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--g-red-2)"/><stop offset="100%" stop-color="var(--g-red-3)"/></linearGradient>
    <marker id="iso-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M1 1.5 L7 4 L1 6.5 Z" fill="var(--stroke)"/>
    </marker>
    <marker id="iso-arr-bad" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M1 1.5 L7 4 L1 6.5 Z" fill="var(--bad-stroke)"/>
    </marker>
    <marker id="iso-arr-good" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M1 1.5 L7 4 L1 6.5 Z" fill="var(--good-stroke)"/>
    </marker>
  `;
  return defs;
}

function renderNodeIcon(kind: NodeKind, isDown: boolean): string {
  if (isDown) {
    return `<path d="M-8 -8 L8 8 M8 -8 L-8 8" stroke="var(--bad-stroke)" stroke-width="2.6" stroke-linecap="round"/>`;
  }
  switch (kind) {
    case 'cache':
      return `<path d="M1 -10 L-7 1 H0 L-1 10 L7 -1 H0 Z" fill="none" stroke="var(--stroke)" stroke-width="1.7" stroke-linejoin="round"/>`;
    case 'lb':
    case 'gateway':
      return `<path d="M-9 0 H-2 M-2 0 L6 -6 M-2 0 L6 6 M-2 0 H7" fill="none" stroke="var(--stroke)" stroke-width="1.6" stroke-linecap="round"/><circle cx="7" cy="-6" r="1.8" fill="var(--stroke)"/><circle cx="7" cy="6" r="1.8" fill="var(--stroke)"/><circle cx="8" cy="0" r="1.8" fill="var(--stroke)"/>`;
    case 'app':
    case 'worker':
    case 'k8s':
    case 'cluster':
      return `<rect x="-9" y="-8" width="18" height="7" rx="1.5" fill="none" stroke="var(--stroke)" stroke-width="1.5"/><rect x="-9" y="1" width="18" height="7" rx="1.5" fill="none" stroke="var(--stroke)" stroke-width="1.5"/><circle cx="-5.5" cy="-4.5" r="1" fill="var(--stroke)"/><circle cx="-5.5" cy="4.5" r="1" fill="var(--stroke)"/><line x1="-1" y1="-4.5" x2="6" y2="-4.5" stroke="var(--stroke)" stroke-width="1.4"/><line x1="-1" y1="4.5" x2="6" y2="4.5" stroke="var(--stroke)" stroke-width="1.4"/>`;
    case 'db':
    case 'ledger':
      return `<ellipse cx="0" cy="-6" rx="8.5" ry="3.5" fill="none" stroke="var(--stroke)" stroke-width="1.5"/><path d="M-8.5 -6 V5 A8.5 3.5 0 0 0 8.5 5 V-6 M-8.5 -0.5 A8.5 3.5 0 0 0 8.5 -0.5" fill="none" stroke="var(--stroke)" stroke-width="1.5"/>`;
    case 'queue':
      return `<path d="M-9 -5 Q-4 -8 0 -5 T9 -5 M-9 0 Q-4 -3 0 0 T9 0 M-9 5 Q-4 2 0 5 T9 5" fill="none" stroke="var(--stroke)" stroke-width="1.6" stroke-linecap="round"/>`;
    case 'storage':
      return `<path d="M0 -9 L8 -4.5 V4.5 L0 9 L-8 4.5 V-4.5 Z M0 -9 V0 M0 0 L8 -4.5 M0 0 L-8 -4.5" fill="none" stroke="var(--stroke)" stroke-width="1.5" stroke-linejoin="round"/>`;
    case 'search':
      return `<circle cx="-2" cy="-2" r="6" fill="none" stroke="var(--stroke)" stroke-width="1.6"/><line x1="2.5" y1="2.5" x2="8" y2="8" stroke="var(--stroke)" stroke-width="1.8" stroke-linecap="round"/>`;
    case 'shield':
      return `<path d="M0 -9 L8 -5.5 V1 C8 5.5 4.5 8 0 9.5 C-4.5 8 -8 5.5 -8 1 V-5.5 Z" fill="none" stroke="var(--stroke)" stroke-width="1.6" stroke-linejoin="round"/><path d="M-3 0.5 L-0.5 3 L4 -2.5" fill="none" stroke="var(--stroke)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'cdn':
    case 'cloud':
      return `<circle cx="0" cy="0" r="8.5" fill="none" stroke="var(--stroke)" stroke-width="1.5"/><path d="M-8.5 0 H8.5 M0 -8.5 C3 -4 3 4 0 8.5 C-3 4 -3 -4 0 -8.5" fill="none" stroke="var(--stroke)" stroke-width="1.3"/>`;
    case 'monitor':
      return `<polyline points="-9,2 -4,2 -1,-6 3,6 6,0 9,0" fill="none" stroke="var(--stroke)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`;
    default:
      return '';
  }
}

function splitLabelLines(text: string): [string, string | null] {
  if (text.length <= 11) return [text, null];
  const mid = Math.floor(text.length / 2);
  let best = -1;
  let bestDist = Infinity;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === ' ') {
      const d = Math.abs(i - mid);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
  }
  if (best > 0) {
    return [text.slice(0, best), text.slice(best + 1)];
  }
  return [text, null];
}

function renderCenteredLabel(text: string, ySingle: number, yLine1: number, yLine2: number): string {
  const [l1, l2] = splitLabelLines(text);
  if (!l2) {
    return `<text x="0" y="${ySingle}" text-anchor="middle" class="iso-node-title">${escapeXml(l1)}</text>`;
  }
  return `<text x="0" y="${yLine1}" text-anchor="middle" class="iso-node-title">${escapeXml(l1)}</text><text x="0" y="${yLine2}" text-anchor="middle" class="iso-node-title">${escapeXml(l2)}</text>`;
}

export function renderIsoNode(spec: IsoNodeSpec, onClick?: (id: string) => void): SVGGElement {
  const pos = isoProject(spec.gx, spec.gy);
  const color: NodeColor =
    spec.state === 'down' || spec.state === 'hot'
      ? 'red'
      : spec.color ?? DEFAULT_COLOR[spec.kind];
  const state = spec.state ?? 'normal';

  const g = svgEl('g', {
    class: `iso-node iso-node--${spec.kind} is-${state}${spec.clickable ? ' is-clickable' : ''}`,
    'data-node-id': spec.id,
    transform: `translate(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)})`,
  });

  if (spec.clickable && onClick) {
    g.setAttribute('role', 'button');
    g.setAttribute('tabindex', '0');
    g.setAttribute('aria-label', spec.label);
    g.addEventListener('click', () => onClick(spec.id));
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onClick(spec.id);
      }
    });
  }

  let bodyMarkup = '';

  if (spec.kind === 'users') {
    const peopleColors = ['#b79ce6', '#9bc3eb', '#9fd28f', '#f3b47f', '#efb041', '#e8834d', '#9fd28f', '#b79ce6', '#9bc3eb'];
    const coords = [
      [-28, -6], [-12, -14], [4, -22],
      [-12, 4], [4, -4], [20, -12],
      [4, 14], [20, 6], [36, -2],
    ];
    const figures = coords
      .map(
        ([px, py], i) => `
      <g transform="translate(${px}, ${py})">
        <path d="M-4.5 10 V3 C-4.5 0 -2.5 -1 0 -1 C2.5 -1 4.5 0 4.5 3 V10 Z" fill="${peopleColors[i % peopleColors.length]}" stroke="var(--stroke)" stroke-width="1.35"/>
        <circle cx="0" cy="-5" r="3.6" fill="#faf5ec" stroke="var(--stroke)" stroke-width="1.35"/>
      </g>`
      )
      .join('');
    bodyMarkup = `
      <ellipse cx="4" cy="24" rx="56" ry="26" fill="var(--iso-shadow)" opacity="0.28"/>
      <path d="M-48 4 L4 -26 C8 -28 14 -28 18 -26 L56 -4 C60 -2 60 3 56 5 L4 35 C0 37 -6 37 -10 35 L-48 13 C-52 11 -52 6 -48 4 Z"
            fill="url(#g-slab-side)" stroke="var(--stroke)" stroke-width="1.6"/>
      <path d="M-48 -2 L4 -32 C8 -34 14 -34 18 -32 L56 -10 C60 -8 60 -3 56 -1 L4 29 C0 31 -6 31 -10 29 L-48 7 C-52 5 -52 0 -48 -2 Z"
            fill="url(#g-slab-top)" stroke="var(--stroke)" stroke-width="1.6"/>
      ${figures}
      <g transform="translate(4, 52)">
        <rect x="-56" y="-12" width="112" height="22" rx="11" fill="var(--card)" stroke="var(--stroke)" stroke-width="1.4"/>
        <text x="0" y="3" text-anchor="middle" class="iso-pill-text">${spec.label}</text>
      </g>
    `;
  } else if (spec.kind === 'laptop' || spec.kind === 'client') {
    bodyMarkup = `
      <ellipse cx="0" cy="22" rx="48" ry="22" fill="var(--iso-shadow)" opacity="0.28"/>
      <path d="M-44 6 L0 -18 L44 6 L44 14 L0 38 L-44 14 Z" fill="url(#g-slab-side)" stroke="var(--stroke)" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M-44 6 L0 -18 L44 6 L0 30 Z" fill="url(#g-slab-top)" stroke="var(--stroke)" stroke-width="1.6" stroke-linejoin="round"/>
      <!-- Laptop screen -->
      <path d="M-24 2 L-24 -32 L14 -52 L14 -18 Z" fill="var(--card)" stroke="var(--stroke)" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M-20 -2 L-20 -28 L10 -44 L10 -18 Z" fill="#e7ddf5" opacity="0.8"/>
      <!-- Keyboard deck -->
      <path d="M-24 2 L14 -18 L34 -6 L-4 14 Z" fill="#e6ddd0" stroke="var(--stroke)" stroke-width="1.6" stroke-linejoin="round"/>
      <g transform="translate(0, 50)">
        <rect x="-46" y="-11" width="92" height="22" rx="11" fill="var(--card)" stroke="var(--stroke)" stroke-width="1.4"/>
        <text x="0" y="3" text-anchor="middle" class="iso-pill-text">${spec.label}</text>
      </g>
    `;
  } else if (spec.kind === 'db' || spec.kind === 'search' || spec.kind === 'ledger') {
    bodyMarkup = `
      <ellipse cx="0" cy="36" rx="46" ry="19" fill="var(--iso-shadow)" opacity="0.3"/>
      ${state === 'active' || state === 'ok' || state === 'new' ? `<ellipse cx="0" cy="32" rx="50" ry="21" fill="none" stroke="var(--green-3)" stroke-width="2.4" class="iso-ring"/>` : ''}
      ${state === 'hot' || state === 'down' ? `<ellipse cx="0" cy="32" rx="50" ry="21" fill="none" stroke="var(--bad-stroke)" stroke-width="2.4" class="iso-ring is-alert"/>` : ''}
      <path d="M-44 -9 V26 A44 19 0 0 0 44 26 V-9 Z" fill="url(#g-${color}-side)" stroke="var(--stroke)" stroke-width="1.7"/>
      <ellipse cx="0" cy="-9" rx="44" ry="19" fill="url(#g-${color}-top)" stroke="var(--stroke)" stroke-width="1.7"/>
      <g transform="translate(0, -11) scale(0.88)">${renderNodeIcon(spec.kind, state === 'down')}</g>
      ${renderCenteredLabel(spec.label, 20, 17, 29)}
      ${spec.sublabel ? `<text x="0" y="38" text-anchor="middle" class="iso-node-sub">${escapeXml(spec.sublabel)}</text>` : ''}
    `;
  } else {
    // Isometric rounded hexagonal prism matching Designed to Scale blocks
    bodyMarkup = `
      <ellipse cx="0" cy="38" rx="50" ry="22" fill="var(--iso-shadow)" opacity="0.3"/>
      ${state === 'active' || state === 'ok' || state === 'new' ? `<path d="M0 -34 L50 -8 L50 28 L0 54 L-50 28 L-50 -8 Z" fill="none" stroke="var(--green-3)" stroke-width="2.6" opacity="0.7" class="iso-ring"/>` : ''}
      ${state === 'hot' || state === 'down' ? `<path d="M0 -34 L50 -8 L50 28 L0 54 L-50 28 L-50 -8 Z" fill="none" stroke="var(--bad-stroke)" stroke-width="2.6" opacity="0.8" class="iso-ring is-alert"/>` : ''}
      <path d="M-46 -11 L-46 18 C-46 22 -44 24 -39 27 L-5 44 C0 46 0 46 5 44 L39 27 C44 24 46 22 46 18 L46 -11 Z"
            fill="url(#g-${color}-side)" stroke="var(--stroke)" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M-5 -36 C0 -38 0 -38 5 -36 L41 -16 C47 -13 47 -8 41 -5 L5 15 C0 17 0 17 -5 15 L-41 -5 C-47 -8 -47 -13 -41 -16 Z"
            fill="url(#g-${color}-top)" stroke="var(--stroke)" stroke-width="1.7" stroke-linejoin="round"/>
      <g transform="translate(0, -18) scale(0.84)">${renderNodeIcon(spec.kind, state === 'down')}</g>
      ${renderCenteredLabel(spec.label, 3, -1, 11)}
      ${spec.sublabel ? `<text x="0" y="29" text-anchor="middle" class="iso-node-sub">${escapeXml(spec.sublabel)}</text>` : ''}
    `;
  }

  // Optional load bar pill on top
  if (typeof spec.loadPct === 'number') {
    const pct = Math.max(0, Math.min(100, spec.loadPct));
    const barColor = pct >= 80 ? 'var(--bad-stroke)' : pct >= 55 ? 'var(--warn-stroke)' : 'var(--good-stroke)';
    const barW = Math.round((pct / 100) * 34);
    bodyMarkup += `
      <g transform="translate(0, -54)" class="iso-load-pill">
        <rect x="-42" y="-11" width="84" height="20" rx="10" fill="var(--card)" stroke="var(--stroke)" stroke-width="1.35"/>
        <circle cx="-31" cy="-1" r="4" fill="${barColor}"/>
        <rect x="-22" y="-3.5" width="34" height="5" rx="2.5" fill="var(--line-soft)"/>
        <rect x="-22" y="-3.5" width="${barW}" height="5" rx="2.5" fill="${barColor}"/>
        <text x="36" y="2.5" text-anchor="end" class="iso-load-text">${pct}%</text>
      </g>
    `;
  }

  // Optional floating status pill (or shorthand badge)
  const resolvedPill =
    spec.pill ??
    (spec.badge
      ? {
          text: spec.badge,
          tone:
            state === 'hot' || state === 'down'
              ? ('bad' as const)
              : state === 'warn'
                ? ('warn' as const)
                : ('good' as const),
        }
      : undefined);

  if (resolvedPill) {
    const tone = resolvedPill.tone ?? 'info';
    const w = Math.max(66, resolvedPill.text.length * 6.5 + 22);
    const yOff = typeof spec.loadPct === 'number' ? 58 : -54;
    bodyMarkup += `
      <g transform="translate(0, ${yOff})" class="iso-badge iso-badge--${tone}">
        <rect x="${(-w / 2).toFixed(1)}" y="-11" width="${w.toFixed(1)}" height="21" rx="10.5"/>
        <text x="0" y="3" text-anchor="middle" class="iso-badge-text">${escapeXml(resolvedPill.text)}</text>
      </g>
    `;
  }

  g.innerHTML = bodyMarkup;
  return g;
}

export function renderAnnotationBox(ann: IsoAnnotationSpec): SVGGElement {
  const pos = isoProject(ann.gx, ann.gy);
  const normLines = ann.lines.map((l) => (typeof l === 'string' ? { text: l, tone: ann.tone } : l));
  const maxLen = Math.max(ann.title.length, ...normLines.map((l) => l.text.length));
  const w = Math.max(196, Math.min(310, maxLen * 6.8 + 28));
  const h = 32 + normLines.length * 18 + 8;

  const g = svgEl('g', {
    class: 'iso-ann',
    transform: `translate(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)})`,
  });

  const rows = normLines
    .map((line, i) => {
      const y = 38 + i * 18;
      const toneClass = line.tone ? ` is-${line.tone}` : '';
      const bg =
        line.tone === 'bad'
          ? `<rect x="8" y="${y - 11}" width="${w - 16}" height="15" rx="3" fill="var(--bad-bg)"/>`
          : line.tone === 'good'
            ? `<rect x="8" y="${y - 11}" width="${w - 16}" height="15" rx="3" fill="var(--green-tile)"/>`
            : line.tone === 'warn'
              ? `<rect x="8" y="${y - 11}" width="${w - 16}" height="15" rx="3" fill="var(--orange)"/>`
              : '';
      return `${bg}<text x="14" y="${y}" class="iso-ann-line${toneClass}">${escapeXml(line.text)}</text>`;
    })
    .join('');

  g.innerHTML = `
    <rect x="0" y="0" width="${w}" height="${h}" rx="8" fill="var(--card)" stroke="var(--stroke)" stroke-width="1.5"/>
    <text x="14" y="18" class="iso-ann-title">${escapeXml(ann.title)}</text>
    <line x1="8" y1="24" x2="${w - 8}" y2="24" stroke="var(--line)" stroke-width="1"/>
    ${rows}
  `;
  return g;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
