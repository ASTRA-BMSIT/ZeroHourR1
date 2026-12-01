import { MAX_REPORT_BYTES } from "./contract";

/** Quick checks before uploading. Returns a message to show, or null if the file looks fine. */
export async function checkReportFile(file: File): Promise<string | null> {
  if (!file.name.toLowerCase().endsWith(".docx")) {
    return "Only .docx files are accepted. In Google Docs use File > Download > Microsoft Word (.docx).";
  }
  if (file.size === 0) return "This file is empty.";
  if (file.size > MAX_REPORT_BYTES) return "This file is larger than 10 MB.";

  // A .docx file is a ZIP archive, so it starts with the bytes "PK".
  const head = new Uint8Array(await file.slice(0, 2).arrayBuffer());
  if (head[0] !== 0x50 || head[1] !== 0x4b) {
    return "This is not a real Word document. Renaming a file to .docx does not convert it.";
  }
  return null;
}
