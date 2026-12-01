"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, type Viewer } from "@/lib/api";
import { errorMessage } from "./hooks";

interface ViewerContextValue {
  /** undefined while checking, null when signed out. */
  viewer: Viewer | null | undefined;
  error: string | null;
  signIn(email: string, password: string): Promise<Viewer>;
  signOut(): Promise<void>;
  retry(): void;
}

const ViewerContext = createContext<ViewerContextValue | null>(null);

export function ViewerProvider({ children }: { children: React.ReactNode }) {
  const [viewer, setViewer] = useState<Viewer | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const retry = useCallback(() => {
    setError(null);
    api
      .getViewer()
      .then(setViewer)
      .catch((caught) => setError(errorMessage(caught)));
  }, []);

  useEffect(retry, [retry]);

  const signIn = useCallback(async (email: string, password: string) => {
    const next = await api.signIn(email, password);
    setViewer(next);
    setError(null);
    return next;
  }, []);

  const signOut = useCallback(async () => {
    await api.signOut();
    setViewer(null);
  }, []);

  const value = useMemo(
    () => ({ viewer, error, signIn, signOut, retry }),
    [viewer, error, signIn, signOut, retry],
  );

  return <ViewerContext.Provider value={value}>{children}</ViewerContext.Provider>;
}

export function useViewer() {
  const value = useContext(ViewerContext);
  if (!value) throw new Error("useViewer must be used inside ViewerProvider.");
  return value;
}
