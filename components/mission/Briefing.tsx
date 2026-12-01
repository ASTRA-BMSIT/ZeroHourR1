"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { formatBytes } from "@/lib/format";
import { startDownload } from "../download";
import { errorMessage, usePolled } from "../hooks";
import { Markdown } from "../Markdown";
import { Loading, Notice } from "../ui";

export function Briefing() {
  // Polls often so the brief appears promptly at opening time and picks up corrections.
  const brief = usePolled(() => api.getMissionBrief(), 15_000);
  const files = usePolled(() => api.listCaseFiles(), 30_000);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  async function download(name: string) {
    setDownloadError(null);
    try {
      await startDownload(() => api.getCaseFileUrl(name), name);
    } catch (caught) {
      setDownloadError(errorMessage(caught));
    }
  }

  return (
    <>
      <section className="panel">
        <p className="eyebrow mb-3">Case brief</p>
        {brief.data ? (
          <Markdown>{brief.data}</Markdown>
        ) : brief.error ? (
          <Notice tone="error">Could not load the brief: {brief.error}</Notice>
        ) : brief.data === undefined ? (
          <Loading label="Decrypting case file" />
        ) : (
          <p className="text-ink-2">The brief is not available yet. It will appear here.</p>
        )}
      </section>

      <section className="panel">
        <p className="eyebrow">Mission records</p>
        {files.error && <Notice tone="error">Could not load the files: {files.error}</Notice>}
        {downloadError && <Notice tone="error">Download failed: {downloadError}</Notice>}
        {!files.data ? (
          !files.error && <Loading label="Loading records" />
        ) : files.data.length === 0 ? (
          <p className="mt-2 text-ink-2">No files have been added.</p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {files.data.map((file) => (
              <li key={file.name} className="flex items-center justify-between gap-3 py-3">
                <span className="min-w-0 font-mono text-sm wrap-anywhere">
                  {file.name}
                  <span className="ml-2 text-ink-muted">{formatBytes(file.size)}</span>
                </span>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm shrink-0"
                  aria-label={`Download ${file.name}`}
                  onClick={() => void download(file.name)}
                >
                  Download
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
