import "github-markdown-css/github-markdown-dark.css";
import "highlight.js/styles/github-dark.css";
import Image from "next/image";
import Markdown from "react-markdown";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeHighlight from "rehype-highlight";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";

import { CodeBlock } from "@/components/code-block";

const schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    div: [...(defaultSchema.attributes?.div ?? []), ["style"], ["align"]],
    p: [...(defaultSchema.attributes?.p ?? []), ["style"], ["align"]],
    span: [...(defaultSchema.attributes?.span ?? []), ["style"]],
  },
};

function isOptimizableImage(src: string) {
  try {
    const url = new URL(src);
    return url.hostname === "res.cloudinary.com" && url.pathname.startsWith("/damompp1b/");
  } catch {
    return false;
  }
}

export function PostContent({ markdown }: { markdown: string }) {
  return (
    <div className="markdown-body max-w-full overflow-x-auto bg-transparent! select-text">
      <Markdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[
          rehypeRaw,
          [rehypeSanitize, schema],
          // After sanitize, which would otherwise prefix the ids with "user-content-".
          rehypeSlug,
          [
            rehypeAutolinkHeadings,
            {
              behavior: "append",
              properties: { className: ["heading-anchor"], ariaLabel: "Link to this section" },
              content: { type: "text", value: "#" },
            },
          ],
          rehypeHighlight,
        ]}
        components={{
          img: ({ src, alt = "" }) => {
            if (!src || typeof src !== "string") return null;
            if (isOptimizableImage(src)) {
              return (
                <Image
                  src={src}
                  alt={alt}
                  width={800}
                  height={600}
                  sizes="(max-width: 768px) 100vw, 800px"
                  style={{ height: "auto" }}
                  className="my-4"
                />
              );
            }
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={src} alt={alt} loading="lazy" className="my-4 h-auto max-w-full" />
            );
          },
          // Keep the other props (heading anchors rely on their class and aria-label),
          // but not react-markdown's `node`, which isn't a DOM attribute.
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          a: ({ node, href = "", ...props }) => {
            const isExternal = /^https?:\/\//.test(href);
            return (
              <a
                {...props}
                href={href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
              />
            );
          },
          pre: CodeBlock,
        }}
      >
        {markdown}
      </Markdown>
    </div>
  );
}
