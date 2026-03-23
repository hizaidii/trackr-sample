import type { Asset } from '@/types';

export function aggregateByField(
  assets: Asset[],
  field: 'sector' | 'region' | 'type'
): { name: string; value: number; pct: number }[] {
  const total = assets.reduce((s, a) => s + a.marketValue, 0);
  if (total <= 0) return [];
  const map = new Map<string, number>();
  for (const a of assets) {
    const key =
      field === 'type' ? a.type : field === 'sector' ? a.sector : a.region;
    map.set(key, (map.get(key) ?? 0) + a.marketValue);
  }
  return Array.from(map.entries())
    .map(([name, value]) => ({
      name,
      value,
      pct: (value / total) * 100,
    }))
    .sort((a, b) => b.value - a.value);
}

/** Herfindahl-style concentration on sector weights (0–1, higher = more overlap / concentration) */
export function sectorConcentration(assets: Asset[]): number {
  const sectors = aggregateByField(assets, 'sector');
  if (sectors.length === 0) return 0;
  const total = sectors.reduce((s, x) => s + x.value, 0);
  if (total <= 0) return 0;
  let h = 0;
  for (const x of sectors) {
    const w = x.value / total;
    h += w * w;
  }
  return h;
}

export function formatCurrency(n: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatPct(n: number, digits = 2) {
  const sign = n > 0 ? '+' : '';
  return `${sign}${n.toFixed(digits)}%`;
}
