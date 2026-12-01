/** Starts a download from a link that is fetched only when the user asks for it. */
export async function startDownload(getUrl: () => Promise<string>, fileName: string) {
  const url = await getUrl();
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  if (url.startsWith("blob:")) setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
