"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface StarterTemplatesController {
  isStarterTemplatesOpen: boolean;
  openStarterTemplates: () => void;
  closeStarterTemplates: () => void;
}

const StarterTemplatesContext =
  createContext<StarterTemplatesController | null>(null);

export function StarterTemplatesProvider({
  children,
}: {
  children: ReactNode;
}) {
  const controller = useStarterTemplatesController();

  return (
    <StarterTemplatesContext.Provider value={controller}>
      {children}
    </StarterTemplatesContext.Provider>
  );
}

function useStarterTemplatesController(): StarterTemplatesController {
  const [isStarterTemplatesOpen, setIsStarterTemplatesOpen] = useState(false);

  const openStarterTemplates = useCallback(
    () => setIsStarterTemplatesOpen(true),
    []
  );
  const closeStarterTemplates = useCallback(
    () => setIsStarterTemplatesOpen(false),
    []
  );

  return useMemo(
    () => ({
      isStarterTemplatesOpen,
      openStarterTemplates,
      closeStarterTemplates,
    }),
    [isStarterTemplatesOpen, openStarterTemplates, closeStarterTemplates]
  );
}

export function useStarterTemplates(): StarterTemplatesController {
  const context = useContext(StarterTemplatesContext);

  if (!context) {
    throw new Error(
      "useStarterTemplates must be used within a StarterTemplatesProvider"
    );
  }

  return context;
}
