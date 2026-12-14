import { clear, el } from '../../core/dom';
import { t, type Lang } from '../../core/i18n';
import { navigate } from '../../core/router';
import type { CheatsheetPage } from './types';

export function renderCheatsheetsHub(
  container: HTMLElement,
  pages: CheatsheetPage[],
  lang: Lang
): void {
  const cross = pages.filter((p) => p.group === 'cross');
  const mods = pages.filter((p) => p.group === 'module');

  const buildGrid = (items: CheatsheetPage[]) =>
    el(
      'div',
      { className: 'wr-card-grid' },
      ...items.map((p) => {
        const card = el(
          'button',
          { type: 'button', className: 'wr-select-card' },
          el('div', { className: 'wr-select-card-title' }, t(p.title, lang)),
          el('p', { style: 'font-size: 12px; color: var(--muted);' }, t(p.subtitle, lang)),
          el(
            'div',
            { style: 'font-size: 11px; font-weight: 800; color: var(--good-stroke);' },
            `${p.rows.length} ${lang === 'vi' ? 'mục tra cứu' : 'entries'} →`
          )
        );
        card.addEventListener('click', () => navigate(`#/war-rooms/cheatsheets/${p.id}`));
        return card;
      })
    );

  const wrap = el(
    'div',
    { className: 'wr-page-wrap' },
    el(
      'div',
      { className: 'wr-page-header' },
      el('h1', { className: 'wr-page-title' }, lang === 'vi' ? 'Sổ Tay Tra Cứu Nhanh (Cheatsheets)' : 'Production Cheatsheets'),
      el(
        'p',
        { className: 'wr-page-sub' },
        lang === 'vi'
          ? 'Mỗi dòng tra cứu đều gắn liên kết nhảy thẳng về đúng bước mô phỏng tương ứng.'
          : 'Every reference row links straight back to the exact interactive lesson step.'
      )
    ),
    el(
      'section',
      { className: 'wr-section-group' },
      el('h2', { className: 'wr-section-heading' }, lang === 'vi' ? 'Tổng hợp xuyên suốt' : 'Across the course'),
      buildGrid(cross)
    ),
    el(
      'section',
      { className: 'wr-section-group' },
      el('h2', { className: 'wr-section-heading' }, lang === 'vi' ? 'Theo từng chương' : 'By module'),
      buildGrid(mods)
    )
  );

  clear(container);
  container.append(wrap);
}

export function renderCheatsheetDetail(
  container: HTMLElement,
  page: CheatsheetPage,
  lang: Lang
): void {
  const backBtn = el(
    'button',
    { type: 'button', className: 'wr-breadcrumb' },
    lang === 'vi' ? '← Tất cả Cheatsheets' : '← All Cheatsheets'
  );
  backBtn.addEventListener('click', () => navigate('#/war-rooms/cheatsheets'));

  const table = el(
    'table',
    { className: 'wr-cs-table' },
    el(
      'thead',
      {},
      el(
        'tr',
        {},
        el('th', {}, lang === 'vi' ? 'Khái niệm / Lỗi' : 'Pattern / Failure'),
        el('th', {}, lang === 'vi' ? 'Triệu chứng thực tế' : 'Real Symptom'),
        el('th', {}, lang === 'vi' ? 'Cách xử lý chuẩn' : 'Production Fix'),
        el('th', {}, lang === 'vi' ? 'Mô phỏng' : 'See it')
      )
    ),
    el(
      'tbody',
      {},
      ...page.rows.map((row) => {
        const link = el('button', { type: 'button', className: 'wr-deeplink' }, `▶ ${t(row.lessonLabel, lang)}`);
        link.addEventListener('click', () => navigate(row.lessonRef));
        return el(
          'tr',
          {},
          el('td', { style: 'font-weight: 800; width: 22%;' }, t(row.name, lang)),
          el('td', { style: 'width: 30%; color: var(--ink-2);' }, t(row.symptom, lang)),
          el('td', { style: 'width: 34%; color: var(--ink-2);' }, t(row.fix, lang)),
          el('td', { style: 'width: 14%;' }, link)
        );
      })
    )
  );

  const wrap = el(
    'div',
    { className: 'wr-page-wrap' },
    el(
      'div',
      { className: 'wr-page-header' },
      backBtn,
      el('h1', { className: 'wr-page-title' }, t(page.title, lang)),
      el('p', { className: 'wr-page-sub' }, t(page.subtitle, lang))
    ),
    table
  );

  clear(container);
  container.append(wrap);
}
