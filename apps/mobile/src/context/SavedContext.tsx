import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getSavedProperties, toggleSavedProperty } from "../lib/api";
import { PropertySummary } from "../types";

interface SavedContextType {
  savedProperties: PropertySummary[];
  savedIds: Set<string>;
  isLoading: boolean;
  refreshSaved: () => Promise<void>;
  toggleSaved: (property: PropertySummary) => Promise<boolean>;
}

const SavedContext = createContext<SavedContextType | undefined>(undefined);

export function SavedProvider({ children }: { children: React.ReactNode }) {
  const [savedProperties, setSavedProperties] = useState<PropertySummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSaved = useCallback(async () => {
    setIsLoading(true);
    try {
      const items = await getSavedProperties();
      setSavedProperties(items);
    } catch {
      // Ignore
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSaved();
  }, [refreshSaved]);

  const toggleSaved = async (property: PropertySummary): Promise<boolean> => {
    const res = await toggleSavedProperty(property.id);
    setSavedProperties((prev) => {
      if (res.saved) {
        if (prev.some((p) => p.id === property.id)) return prev;
        return [property, ...prev];
      }
      return prev.filter((p) => p.id !== property.id);
    });
    return res.saved;
  };

  const savedIds = new Set(savedProperties.map((p) => p.id));

  return (
    <SavedContext.Provider
      value={{
        savedProperties,
        savedIds,
        isLoading,
        refreshSaved,
        toggleSaved,
      }}
    >
      {children}
    </SavedContext.Provider>
  );
}

export function useSaved() {
  const ctx = useContext(SavedContext);
  if (!ctx) throw new Error("useSaved must be used within SavedProvider");
  return ctx;
}
