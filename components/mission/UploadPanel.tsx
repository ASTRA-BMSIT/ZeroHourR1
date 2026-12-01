"use client";

import { useRef, useState } from "react";
import { api } from "@/lib/api";
import { formatBytes } from "@/lib/format";
import { checkReportFile } from "@/lib/report-file";
import { errorMessage } from "../hooks";
import { Notice } from "../ui";

export function UploadPanel({
  teamId,
  hasSubmission,
  onSubmitted,
}: {
  teamId: string;
  hasSubmission: boolean;
  onSubmitted: () => Promise<void>;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  async function choose(next: File | undefined) {
    if (!next || busy) return;
    setSent(null);
    const problem = await checkReportFile(next);
    setError(problem);
    setFile(problem ? null : next);
  }

  async function submit() {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      await api.submitReport(teamId, file);
      setSent(file.name);
      setFile(null);
      if (input.current) input.current.value = "";
      await onSubmitted();
    } catch (caught) {
      setError(`Upload failed: ${errorMessage(caught)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel space-y-3">
      <p className="eyebrow">Submit report</p>

      <label
        className={`block cursor-pointer border border-dashed px-4 py-6 text-center focus-within:border-accent-hi ${dragging ? "border-accent-hi bg-accent/10" : "border-line hover:border-accent"}`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void choose(event.dataTransfer.files[0]);
        }}
      >
        <input
          ref={input}
          type="file"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="sr-only"
          disabled={busy}
          onChange={(event) => void choose(event.target.files?.[0])}
        />
        {file ? (
          <span className="font-mono text-sm wrap-anywhere">
            {file.name} <span className="text-ink-muted">{formatBytes(file.size)}</span>
          </span>
        ) : (
          <>
            <span className="block font-display text-lg font-bold uppercase">
              Choose or drop your report
            </span>
            <span className="text-xs text-ink-muted">.docx only, up to 10 MB</span>
          </>
        )}
      </label>

      {error && <Notice tone="error">{error}</Notice>}
      {sent && (
        <Notice tone="success">Received: {sent}. It is listed in your submissions.</Notice>
      )}
      {file && hasSubmission && (
        <Notice tone="warning">
          This replaces your previous report. Only the latest one is evaluated.
        </Notice>
      )}

      <button
        type="button"
        className="btn w-full"
        disabled={!file || busy}
        onClick={() => void submit()}
      >
        {busy ? "Uploading… keep this page open" : "Submit report"}
      </button>
    </section>
  );
}
