"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { formatBytes } from "@/lib/format";
import { startDownload } from "../download";
import { usePolled } from "../hooks";
import { Markdown } from "../Markdown";
import { ConfirmButton, Loading, Notice } from "../ui";
import { useAction } from "./useAction";

export function CasePanel() {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
      <BriefEditor />
      <EvidenceFiles />
    </div>
  );
}

function BriefEditor() {
  // Loaded once, so refreshing never overwrites what is being typed.
  const { data: saved, error, refresh } = usePolled(() => api.getBriefForEditing(), 0);
  const [draft, setDraft] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const { busy, notice, run } = useAction();
  const text = draft ?? saved ?? "";

  async function save() {
    const ok = await run(() => api.saveBrief(text), "Brief saved.");
    if (ok) await refresh();
  }

  return (
    <section className="panel min-w-0 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow">Case brief (Markdown)</p>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPreview(!preview)}>
          {preview ? "Edit" : "Preview"}
        </button>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      {saved === undefined ? (
        !error && <Loading />
      ) : preview ? (
        <Markdown>{text}</Markdown>
      ) : (
        <textarea
          className="field min-h-96 font-mono text-sm!"
          aria-label="Case brief"
          value={text}
          onChange={(event) => setDraft(event.target.value)}
        />
      )}
      {notice}
      <button
        type="button"
        className="btn"
        disabled={busy || saved === undefined}
        onClick={() => void save()}
      >
        {busy ? "Saving…" : "Save brief"}
      </button>
    </section>
  );
}

function EvidenceFiles() {
  const { data: files, error, refresh } = usePolled(() => api.listCaseFiles(), 30_000);
  const { busy, notice, run } = useAction();

  async function upload(input: HTMLInputElement) {
    const chosen = Array.from(input.files ?? []);
    input.value = "";
    if (!chosen.length) return;
    await run(async () => {
      for (const file of chosen) await api.uploadCaseFile(file);
    }, `Uploaded ${chosen.length} file(s).`);
    await refresh();
  }

  async function remove(name: string) {
    await run(() => api.deleteCaseFile(name), `Deleted ${name}.`);
    await refresh();
  }

  return (
    <section className="panel min-w-0 space-y-3">
      <p className="eyebrow">Mission records</p>
      <p className="text-xs text-ink-muted">
        Teams can download these only while the round is open. A file with the same name is
        replaced.
      </p>
      {error && <Notice tone="error">{error}</Notice>}
      {!files ? (
        !error && <Loading />
      ) : files.length === 0 ? (
        <p className="text-ink-2">No files yet.</p>
      ) : (
        <ul className="divide-y divide-line">
          {files.map((file) => (
            <li key={file.name} className="space-y-2 py-3">
              <p className="font-mono text-sm wrap-anywhere">
                {file.name} <span className="text-ink-muted">{formatBytes(file.size)}</span>
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() =>
                    void run(
                      () => startDownload(() => api.getCaseFileUrl(file.name), file.name),
                      "Download started.",
                    )
                  }
                >
                  Download
                </button>
                <ConfirmButton
                  confirmLabel="Confirm delete"
                  disabled={busy}
                  onConfirm={() => void remove(file.name)}
                >
                  Delete
                </ConfirmButton>
              </div>
            </li>
          ))}
        </ul>
      )}
      {notice}
      <label className="block">
        <span className="eyebrow">Add files</span>
        <input
          type="file"
          multiple
          disabled={busy}
          className="field mt-1 text-sm!"
          onChange={(event) => void upload(event.currentTarget)}
        />
      </label>
    </section>
  );
}
