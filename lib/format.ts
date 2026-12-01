const IST = "Asia/Kolkata";

const dateTime = new Intl.DateTimeFormat("en-IN", {
  timeZone: IST,
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});

export function formatDateTime(iso: string | null): string {
  return iso ? `${dateTime.format(new Date(iso))} IST` : "Not set";
}

/** ISO timestamp -> value for <input type="datetime-local">, shown in IST. */
export function toIstInput(iso: string | null): string {
  if (!iso) return "";
  const shifted = new Date(Date.parse(iso) + 5.5 * 60 * 60 * 1000);
  return shifted.toISOString().slice(0, 16);
}

/** <input type="datetime-local"> value, read as IST -> ISO timestamp. */
export function fromIstInput(value: string): string | null {
  return value ? new Date(`${value}:00+05:30`).toISOString() : null;
}

export function splitDuration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

export function formatBytes(bytes: number | null): string {
  if (bytes === null) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
