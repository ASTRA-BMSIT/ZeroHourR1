"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { dataMode, type Viewer } from "@/lib/api";
import { DEMO_ADMIN, DEMO_TEAM_LOGIN } from "@/lib/mock/seed";
import { normalizeUsn } from "@/lib/usn";
import { errorMessage } from "./hooks";
import { Loading, Notice } from "./ui";
import { useViewer } from "./ViewerProvider";

const homeFor = (viewer: Viewer) => (viewer.role === "admin" ? "/admin" : "/mission");

export function LoginForm() {
  const { viewer, signIn } = useViewer();
  const router = useRouter();
  const [organiser, setOrganiser] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (viewer) router.replace(homeFor(viewer));
  }, [viewer, router]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      // Only team passwords are USNs. Organiser passwords are sent exactly as typed.
      await signIn(email.trim().toLowerCase(), organiser ? password : normalizeUsn(password));
    } catch (caught) {
      setError(errorMessage(caught));
      setBusy(false);
    }
  }

  if (viewer) return <Loading label="Signed in, redirecting" />;

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="panel space-y-4">
        <label className="block">
          <span className="eyebrow">{organiser ? "Organiser email" : "Team leader email"}</span>
          <input
            className="field mt-1"
            type="email"
            name="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>

        <div>
          <label htmlFor="password" className="eyebrow">
            {organiser ? "Password" : "Team leader USN"}
          </label>
          <div className="mt-1 flex gap-2">
            <input
              id="password"
              className="field"
              type={show ? "text" : "password"}
              name="password"
              autoComplete="current-password"
              autoCapitalize={organiser ? "none" : "characters"}
              spellCheck={false}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              type="button"
              className="btn btn-ghost btn-sm min-h-11!"
              aria-pressed={show}
              onClick={() => setShow(!show)}
            >
              {show ? "Hide" : "Show"}
            </button>
          </div>
          {!organiser && (
            <p className="mt-1 text-xs text-ink-muted">Spaces and letter case do not matter.</p>
          )}
        </div>

        {error && <Notice tone="error">{error}</Notice>}

        <button type="submit" className="btn w-full" disabled={busy}>
          {busy ? "Signing in…" : organiser ? "Sign in as organiser" : "Sign in as team"}
        </button>
      </form>

      <button
        type="button"
        className="eyebrow cursor-pointer underline hover:text-accent-hi"
        onClick={() => {
          setOrganiser(!organiser);
          setPassword("");
          setError(null);
        }}
      >
        {organiser ? "Back to team sign in" : "Organiser sign in"}
      </button>

      {dataMode === "mock" && (
        <Notice tone="warning">
          Demo {organiser ? "organiser" : "team"} account.{" "}
          <button
            type="button"
            className="cursor-pointer underline"
            onClick={() => {
              const account = organiser ? DEMO_ADMIN : DEMO_TEAM_LOGIN;
              setEmail(account.email);
              setPassword(account.password);
            }}
          >
            Fill it in
          </button>
        </Notice>
      )}
    </div>
  );
}
