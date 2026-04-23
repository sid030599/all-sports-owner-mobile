import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

interface SelectedCenterState {
  centerId: string | null;
  centerName: string | null;
  centerType: string;
  setCenter: (id: string, name: string, type?: string) => void;
  clearCenter: () => void;
}

const SelectedCenterContext = createContext<SelectedCenterState | null>(null);

export function SelectedCenterProvider({ children }: { children: React.ReactNode }) {
  const [centerId, setCenterId] = useState<string | null>(null);
  const [centerName, setCenterName] = useState<string | null>(null);
  const [centerType, setCenterType] = useState("Gym");

  const setCenter = useCallback((id: string, name: string, type = "Gym") => {
    setCenterId(id);
    setCenterName(name);
    setCenterType(type);
  }, []);

  const clearCenter = useCallback(() => {
    setCenterId(null);
    setCenterName(null);
  }, []);

  const value = useMemo(
    () => ({ centerId, centerName, centerType, setCenter, clearCenter }),
    [centerId, centerName, centerType, setCenter, clearCenter],
  );

  return (
    <SelectedCenterContext.Provider value={value}>{children}</SelectedCenterContext.Provider>
  );
}

export function useSelectedCenter(): SelectedCenterState {
  const ctx = useContext(SelectedCenterContext);
  if (!ctx) {
    throw new Error("useSelectedCenter must be used within SelectedCenterProvider");
  }
  return ctx;
}
