"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Brand } from "@/lib/types";

interface BrandContextValue {
  brands: Brand[];
  selectedBrandId: number | undefined;
  selectedBrand: Brand | undefined;
  setSelectedBrandId: (id: number) => void;
  refreshBrands: () => Promise<void>;
  modeStatus: {
    connected: boolean;
    gemini: boolean;
    tavily: boolean;
  };
}

const BrandContext = createContext<BrandContextValue>({
  brands: [],
  selectedBrandId: undefined,
  selectedBrand: undefined,
  setSelectedBrandId: () => {},
  refreshBrands: async () => {},
  modeStatus: { connected: false, gemini: false, tavily: false },
});

export function BrandProvider({ children }: { children: React.ReactNode }) {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selectedBrandId, setSelectedBrandIdState] = useState<number | undefined>(
    undefined
  );
  const [modeStatus, setModeStatus] = useState({
    connected: false,
    gemini: false,
    tavily: false,
  });

  const refreshBrands = async () => {
    try {
      const [list, health] = await Promise.all([api.getBrands(), api.health()]);
      setBrands(list);
      setModeStatus({
        connected: health.status === "ok",
        gemini: health.gemini_configured,
        tavily: health.tavily_configured,
      });
      if (list.length > 0) {
        setSelectedBrandIdState((prev) =>
          prev && list.some((b) => b.id === prev) ? prev : list[0].id
        );
      }
    } catch {
      setModeStatus((m) => ({ ...m, connected: false }));
    }
  };

  useEffect(() => {
    refreshBrands();
  }, []);

  const setSelectedBrandId = (id: number) => {
    setSelectedBrandIdState(id);
  };

  const selectedBrand = brands.find((b) => b.id === selectedBrandId) || brands[0];

  return (
    <BrandContext.Provider
      value={{
        brands,
        selectedBrandId: selectedBrand?.id,
        selectedBrand,
        setSelectedBrandId,
        refreshBrands,
        modeStatus,
      }}
    >
      {children}
    </BrandContext.Provider>
  );
}

export function useBrand() {
  return useContext(BrandContext);
}
