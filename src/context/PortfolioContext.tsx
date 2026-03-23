import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { seedAssets } from '@/data/seedAssets';
import type { Asset, AssetType } from '@/types';

export type NewAssetInput = {
  symbol: string;
  name: string;
  type: AssetType;
  sector: string;
  region: string;
  marketValue: number;
  dayChangePct: number;
  totalReturnPct: number;
};

type PortfolioContextValue = {
  assets: Asset[];
  addAsset: (input: NewAssetInput) => void;
  updateAsset: (id: string, input: NewAssetInput) => void;
  removeAsset: (id: string) => void;
  totalValue: number;
  dayChangeWeighted: number;
  totalReturnWeighted: number;
};

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function randomId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [assets, setAssets] = useState<Asset[]>(() => [...seedAssets]);

  const addAsset = useCallback((input: NewAssetInput) => {
    const next: Asset = {
      id: randomId(),
      ...input,
      symbol: input.symbol.trim().toUpperCase(),
      name: input.name.trim(),
    };
    setAssets((prev) => [...prev, next]);
  }, []);

  const updateAsset = useCallback((id: string, input: NewAssetInput) => {
    setAssets((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              ...input,
              symbol: input.symbol.trim().toUpperCase(),
              name: input.name.trim(),
            }
          : a
      )
    );
  }, []);

  const removeAsset = useCallback((id: string) => {
    setAssets((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const { totalValue, dayChangeWeighted, totalReturnWeighted } = useMemo(() => {
    const total = assets.reduce((s, a) => s + a.marketValue, 0);
    if (total <= 0) {
      return { totalValue: 0, dayChangeWeighted: 0, totalReturnWeighted: 0 };
    }
    let dayW = 0;
    let retW = 0;
    for (const a of assets) {
      const w = a.marketValue / total;
      dayW += a.dayChangePct * w;
      retW += a.totalReturnPct * w;
    }
    return {
      totalValue: total,
      dayChangeWeighted: dayW,
      totalReturnWeighted: retW,
    };
  }, [assets]);

  const value = useMemo(
    () => ({
      assets,
      addAsset,
      updateAsset,
      removeAsset,
      totalValue,
      dayChangeWeighted,
      totalReturnWeighted,
    }),
    [
      assets,
      addAsset,
      updateAsset,
      removeAsset,
      totalValue,
      dayChangeWeighted,
      totalReturnWeighted,
    ]
  );

  return (
    <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used within PortfolioProvider');
  return ctx;
}
