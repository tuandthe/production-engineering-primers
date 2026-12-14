export interface SearchItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  keywords: string;
  route: string;
  badge?: string;
}

function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

export class FastSearchIndex {
  private entries: Array<{ item: SearchItem; normTitle: string; normAll: string }> = [];

  setItems(items: SearchItem[]): void {
    this.entries = items.map((item) => ({
      item,
      normTitle: normalize(item.title),
      normAll: normalize(`${item.title} ${item.subtitle} ${item.category} ${item.keywords}`),
    }));
  }

  query(q: string, limit = 18): SearchItem[] {
    const nq = normalize(q);
    if (!nq) return this.entries.slice(0, limit).map((e) => e.item);
    const tokens = nq.split(/\s+/).filter(Boolean);
    const scored: Array<{ item: SearchItem; score: number }> = [];

    for (const entry of this.entries) {
      let score = 0;
      let matchedAll = true;
      for (const tok of tokens) {
        if (entry.normTitle.startsWith(tok)) {
          score += 100;
        } else if (entry.normTitle.includes(tok)) {
          score += 60;
        } else if (entry.normAll.includes(tok)) {
          score += 25;
        } else {
          matchedAll = false;
          break;
        }
      }
      if (matchedAll) {
        if (entry.normTitle === nq) score += 200;
        scored.push({ item: entry.item, score });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit).map((s) => s.item);
  }
}
