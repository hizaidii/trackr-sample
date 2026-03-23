import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { BrandId } from '@/types';

type BrandContextValue = {
  brand: BrandId;
  setBrand: (b: BrandId) => void;
  toggleBrand: () => void;
  displayName: string;
  logoSrc: string;
};

const BrandContext = createContext<BrandContextValue | null>(null);

const base = import.meta.env.BASE_URL;

const brandMeta: Record<BrandId, { displayName: string; logoSrc: string }> = {
  commas: {
    displayName: 'commas',
    logoSrc: `${base}branding/commas.png`,
  },
  ample: {
    displayName: 'ample',
    logoSrc: `${base}branding/ample.png`,
  },
};

export function BrandProvider({ children }: { children: ReactNode }) {
  const [brand, setBrand] = useState<BrandId>('commas');

  const toggleBrand = useCallback(() => {
    setBrand((b) => (b === 'commas' ? 'ample' : 'commas'));
  }, []);

  const value = useMemo<BrandContextValue>(
    () => ({
      brand,
      setBrand,
      toggleBrand,
      displayName: brandMeta[brand].displayName,
      logoSrc: brandMeta[brand].logoSrc,
    }),
    [brand, toggleBrand]
  );

  return <BrandContext.Provider value={value}>{children}</BrandContext.Provider>;
}

export function useBrand() {
  const ctx = useContext(BrandContext);
  if (!ctx) throw new Error('useBrand must be used within BrandProvider');
  return ctx;
}
