import { el } from '../../core/dom';
import { t, type Lang } from '../../core/i18n';
import type { FrameColor, TraceFrame } from './types';

const COLOR_HEX: Record<FrameColor, string> = {
  blue: '#1f6fe8',
  green: '#12a56b',
  amber: '#e19b00',
  violet: '#7656e0',
  teal: '#0e95a3',
  red: '#e04b55',
};

function buildHexRows(frame: TraceFrame): HTMLElement {
  const bytes: Array<{ hex: string; ch: string; color: string }> = [];
  const totalBytes = frame.layers.reduce((acc, l) => acc + l.bytes, 0);
  const str = frame.payloadAscii;

  let offset = 0;
  for (const layer of frame.layers) {
    const col = COLOR_HEX[layer.color];
    const count = Math.min(layer.bytes, 48); // keep visual hex crisp & compact
    for (let i = 0; i < count; i++) {
      const code = offset < str.length ? str.charCodeAt(offset) : ((offset * 37 + 19) & 0xff);
      const hex = code.toString(16).padStart(2, '0');
      const ch = code >= 32 && code <= 126 ? String.fromCharCode(code) : '.';
      bytes.push({ hex, ch, color: col });
      offset++;
    }
  }

  const pane = el(
    'div',
    { className: 'te-hex-pane' },
    el(
      'div',
      { style: 'font-weight: 800; margin-bottom: 8px; color: var(--ink-strong);' },
      `BYTES  ${totalBytes} bytes in this frame`
    )
  );

  for (let r = 0; r < bytes.length; r += 8) {
    const slice = bytes.slice(r, r + 8);
    const hexSpans = slice.map((b) => {
      const s = el('span', {}, b.hex);
      s.style.color = b.color;
      return s;
    });
    const ascii = slice.map((b) => b.ch).join('');
    pane.append(
      el(
        'div',
        { className: 'te-hex-row' },
        el('span', { className: 'te-hex-off' }, r.toString(16).padStart(4, '0')),
        el('span', { className: 'te-hex-bytes' }, ...hexSpans),
        el('span', { className: 'te-hex-ascii' }, ascii)
      )
    );
  }

  return pane;
}

export function renderFrameInspector(
  frame: TraceFrame,
  lang: Lang,
  onPrev: () => void,
  onNext: () => void,
  onClose: () => void
): HTMLElement {
  const badge = el('span', { className: 'te-no-badge' }, String(frame.no));
  badge.style.background = COLOR_HEX[frame.color];

  const prevBtn = el('button', { type: 'button', className: 'te-btn' }, '‹');
  prevBtn.addEventListener('click', onPrev);
  const nextBtn = el('button', { type: 'button', className: 'te-btn' }, '›');
  nextBtn.addEventListener('click', onNext);
  const closeBtn = el('button', { type: 'button', className: 'te-btn' }, '✕');
  closeBtn.addEventListener('click', onClose);

  const head = el(
    'div',
    { className: 'te-insp-head' },
    badge,
    el(
      'div',
      {},
      el('div', { style: 'font-weight: 800; font-size: 14px; color: var(--ink-strong);' }, frame.badgeTitle),
      el('div', { style: 'font-size: 11px; color: var(--ink-muted);' }, `${frame.time} · ${frame.srcLabel} → ${frame.dstLabel} · ${frame.protocol} · ${frame.size}`)
    ),
    el('div', { style: 'margin-left: auto; display: flex; gap: 6px;' }, prevBtn, nextBtn, closeBtn)
  );

  // Proportional byte-width layer bar
  const totalBytes = Math.max(1, frame.layers.reduce((a, l) => a + l.bytes, 0));
  const bar = el(
    'div',
    { className: 'te-insp-bar' },
    ...frame.layers.map((l) => {
      const seg = el('div', { className: 'te-insp-seg' });
      seg.style.flex = String(Math.max(0.15, l.bytes / totalBytes));
      const strip = el('div', { className: 'te-insp-seg-bar' });
      strip.style.background = COLOR_HEX[l.color];
      seg.append(
        strip,
        el('div', { className: 'te-insp-seg-lbl' }, l.name),
        el('div', { className: 'te-insp-seg-sub' }, `${l.bytes} B`)
      );
      return seg;
    })
  );

  // Decoded hierarchical fields
  const fieldsPane = el('div', { className: 'te-insp-fields' });
  for (const layer of frame.layers) {
    const lh = el('div', { className: 'te-layer-head' }, `${layer.name} · ${layer.bytes} bytes`);
    lh.style.borderLeftColor = COLOR_HEX[layer.color];
    const block = el('div', {}, lh);
    for (const f of layer.fields) {
      block.append(
        el(
          'div',
          { className: 'te-field-row' },
          el('div', { className: 'te-field-k' }, f.name),
          el(
            'div',
            { className: 'te-field-v' },
            f.value,
            f.example ? el('span', { className: 'te-eg-tag' }, 'E.G.') : null,
            el('div', { className: 'te-field-note' }, t(f.note, lang))
          )
        )
      );
    }
    fieldsPane.append(block);
  }

  const hexPane = buildHexRows(frame);

  return el('div', { className: 'te-inspector' }, head, bar, el('div', { className: 'te-insp-grid' }, fieldsPane, hexPane));
}
