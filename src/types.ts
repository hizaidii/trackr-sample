export type AssetType = 'ETF' | 'Stock';

export type Asset = {
  id: string;
  symbol: string;
  name: string;
  type: AssetType;
  sector: string;
  region: string;
  marketValue: number;
  dayChangePct: number;
  totalReturnPct: number;
};

export type BrandId = 'commas' | 'ample';
