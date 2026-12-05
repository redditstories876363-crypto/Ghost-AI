import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface SpecMarkdownProps {
  content: string;
}

/**
 * Renders a generated spec as Markdown. Styling is scoped through arbitrary
 * variants so no typography plugin or global element overrides are needed.
 */
export function SpecMarkdown({ content }: SpecMarkdownProps) {
  return (
    <div
      className="
        text-sm leading-relaxed text-copy-secondary break-words
        [&>*:first-child]:mt-0
        [&_h1]:mt-6 [&_h1]:mb-3 [&_h1]:font-heading [&_h1]:text-xl [&_h1]:font-semibold [&_h1]:text-copy-primary
        [&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:font-heading [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-copy-primary
        [&_h3]:mt-4 [&_h3]:mb-2 [&_h3]:text-base [&_h3]:font-medium [&_h3]:text-copy-primary
        [&_h4]:mt-3 [&_h4]:mb-1.5 [&_h4]:text-sm [&_h4]:font-medium [&_h4]:text-copy-primary
        [&_p]:my-2.5
        [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-2
        [&_strong]:font-semibold [&_strong]:text-copy-primary
        [&_em]:italic
        [&_ul]:my-2.5 [&_ul]:list-disc [&_ul]:pl-5
        [&_ol]:my-2.5 [&_ol]:list-decimal [&_ol]:pl-5
        [&_li]:my-1
        [&_li]:pl-0.5
        [&_code]:rounded [&_code]:bg-subtle [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.8125rem] [&_code]:text-copy-primary
        [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:border [&_pre]:border-surface-border [&_pre]:bg-base [&_pre]:p-3
        [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-xs
        [&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-surface-border [&_blockquote]:pl-3 [&_blockquote]:text-copy-muted
        [&_hr]:my-5 [&_hr]:border-surface-border
        [&_table]:my-3 [&_table]:block [&_table]:w-full [&_table]:max-w-full [&_table]:overflow-x-auto [&_table]:border-collapse [&_table]:text-xs
        [&_th]:border [&_th]:border-surface-border [&_th]:bg-elevated [&_th]:px-2 [&_th]:py-1 [&_th]:text-left [&_th]:font-medium [&_th]:text-copy-primary
        [&_td]:border [&_td]:border-surface-border [&_td]:px-2 [&_td]:py-1
      "
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
