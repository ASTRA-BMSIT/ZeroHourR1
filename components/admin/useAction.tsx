"use client";

import { useState } from "react";
import { errorMessage } from "../hooks";
import { Notice } from "../ui";

/** Runs a save or delete, tracking whether it is busy and what to tell the organiser. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  async function run(action: () => Promise<void>, success: string) {
    setBusy(true);
    setResult(null);
    try {
      await action();
      setResult({ tone: "success", text: success });
      return true;
    } catch (caught) {
      setResult({ tone: "error", text: errorMessage(caught) });
      return false;
    } finally {
      setBusy(false);
    }
  }

  const notice = result && <Notice tone={result.tone}>{result.text}</Notice>;
  return { busy, notice, run };
}
