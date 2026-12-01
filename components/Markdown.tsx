import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Renders organiser-written Markdown. Raw HTML in the text is not executed. */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-brief">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}
