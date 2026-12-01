"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { MermaidDiagram } from "./MermaidDiagram";
import { Check, Copy } from "lucide-react";
import { resolveAssetUrl } from "@/lib/asset-url";
import type { ContentBlock, ContentBlockData, ContentPayload } from "@/types/block";

interface BlockContentRendererProps {
  content: ContentPayload;
  className?: string;
}

function CodeBlock({
  code,
  language,
  filename,
}: {
  code: string;
  language?: string;
  filename?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="group relative my-6 overflow-hidden rounded-lg border border-black/10 bg-[#0F131A] text-white shadow-sm">
      <div className="flex items-center justify-between border-b border-white/10 bg-black/40 px-4 py-2 font-mono text-xs text-white/60">
        <span>
          {filename ? `${filename}${language ? ` · ${language}` : ""}` : language || "code"}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 transition-colors hover:text-white focus:outline-none"
          title="Copy code"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-sm leading-relaxed text-emerald-300/90">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function BlockImage({ url, alt, caption }: { url: string; alt?: string; caption?: string }) {
  const [failed, setFailed] = useState(false);
  const resolvedUrl = resolveAssetUrl(url);
  if (!resolvedUrl || failed) return null;

  return (
    <figure className="my-8">
      <div className="overflow-hidden rounded-lg border border-black/10 bg-black/[0.02]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resolvedUrl}
          alt={alt || caption || "Content image"}
          className="mx-auto max-h-[640px] w-full object-contain"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-center font-sans text-sm text-black/60 italic">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

function getBlockData(block: ContentBlock): ContentBlockData {
  const base: ContentBlockData = block.data && typeof block.data === "object" ? block.data : {};

  return {
    ...block,
    ...base,
    text: base.text ?? block.text,
    level: base.level ?? block.level,
    listType:
      base.listType ??
      block.listType ??
      ((base.style ?? block.style) === "ordered" ? "number" : "bullet"),
    items: Array.isArray(base.items)
      ? base.items
      : Array.isArray(block.items)
        ? block.items
        : undefined,
    code: base.code ?? block.code,
    language: base.language ?? block.language,
    filename: base.filename ?? block.filename,
    url: base.url ?? block.url ?? base.src ?? block.src,
    alt: base.alt ?? block.alt,
    caption: base.caption ?? block.caption ?? base.author ?? block.author,
    headers: Array.isArray(base.headers)
      ? base.headers
      : Array.isArray(block.headers)
        ? block.headers
        : undefined,
    rows: Array.isArray(base.rows) ? base.rows : Array.isArray(block.rows) ? block.rows : undefined,
    markdown: base.markdown ?? block.markdown,
  };
}

function resolveText(data: ContentBlockData, prefixPattern?: RegExp): string {
  if (typeof data.text === "string" && data.text.trim()) {
    return data.text;
  }
  if (typeof data.markdown === "string") {
    const cleaned = prefixPattern ? data.markdown.replace(prefixPattern, "") : data.markdown;
    if (cleaned.trim()) return cleaned.trim();
  }
  return "";
}

/**
 * Renders an individual structured block (supports both nested `block.data` and flat block shapes)
 */
function InlineContent({ text }: { text: string }) {
  return (
    <ReactMarkdown
      allowedElements={["a", "strong", "em", "code", "del", "br"]}
      unwrapDisallowed
      remarkPlugins={[remarkGfm]}
      components={{
        a: ({ children, ...props }) => (
          <a {...props} className="underline underline-offset-2" rel="noreferrer">
            {children}
          </a>
        ),
        code: ({ children }) => (
          <code className="rounded-sm bg-black/5 px-1 font-mono text-[0.9em]">{children}</code>
        ),
      }}
    >
      {text}
    </ReactMarkdown>
  );
}

function RenderBlock({ block }: { block: ContentBlock }) {
  if (!block || typeof block !== "object") return null;

  const { type } = block;
  const data = getBlockData(block);

  switch (type) {
    case "markdown": {
      const source = data.markdown || data.text || "";
      return /^\s*(flowchart|graph|sequenceDiagram)\b/.test(source) ? (
        <MermaidDiagram source={source} />
      ) : (
        <BlockContentRenderer content={source} />
      );
    }
    case "heading": {
      const level = data.level || 2;
      const text = resolveText(data, /^#{1,6}\s*/);
      if (!text) return null;
      const baseClass = "font-serif tracking-tight text-black font-semibold";
      switch (level) {
        case 1:
          return (
            <h1 className={`mt-10 mb-4 text-3xl md:text-4xl ${baseClass}`}>
              <InlineContent text={text} />
            </h1>
          );
        case 2:
          return (
            <h2 className={`mt-8 mb-4 text-2xl md:text-3xl ${baseClass}`}>
              <InlineContent text={text} />
            </h2>
          );
        case 3:
          return (
            <h3 className={`mt-6 mb-3 text-xl md:text-2xl ${baseClass}`}>
              <InlineContent text={text} />
            </h3>
          );
        case 4:
          return (
            <h4 className={`mt-5 mb-2 text-lg md:text-xl ${baseClass}`}>
              <InlineContent text={text} />
            </h4>
          );
        case 5:
          return (
            <h5 className={`mt-4 mb-2 text-base md:text-lg ${baseClass}`}>
              <InlineContent text={text} />
            </h5>
          );
        case 6:
        default:
          return (
            <h6 className={`mt-3 mb-1 text-sm md:text-base ${baseClass}`}>
              <InlineContent text={text} />
            </h6>
          );
      }
    }

    case "paragraph": {
      const text = resolveText(data);
      if (!text) return null;
      return (
        <p className="my-4 font-sans text-base leading-relaxed whitespace-pre-line text-black/85 md:text-lg">
          <InlineContent text={text} />
        </p>
      );
    }

    case "quote": {
      const text = resolveText(data, /^>\s*/);
      if (!text) return null;
      return (
        <blockquote className="my-6 rounded-r border-l-2 border-black/80 bg-black/[0.02] py-2 pr-4 pl-6 font-serif text-lg leading-relaxed text-black/90 italic md:text-xl">
          <p>
            <InlineContent text={text} />
          </p>
          {data.caption && (
            <footer className="mt-2 font-sans text-sm text-black/50 not-italic">
              — {data.caption}
            </footer>
          )}
        </blockquote>
      );
    }

    case "code": {
      const code = data.code || data.text || "";
      if (!code) return null;
      if (data.language?.toLowerCase() === "mermaid") return <MermaidDiagram source={code} />;
      return <CodeBlock code={code} language={data.language} filename={data.filename} />;
    }

    case "list": {
      const isNumbered = data.listType === "number";
      const items = (data.items || []).filter((it) => typeof it === "string" && it.trim());
      if (items.length === 0) return null;
      if (isNumbered) {
        return (
          <ol className="my-4 list-decimal space-y-2 pl-6 font-sans text-base leading-relaxed text-black/85 md:text-lg">
            {items.map((item, idx) => (
              <li key={idx}>
                <InlineContent text={item} />
              </li>
            ))}
          </ol>
        );
      }
      return (
        <ul className="my-4 list-disc space-y-2 pl-6 font-sans text-base leading-relaxed text-black/85 marker:text-black/50 md:text-lg">
          {items.map((item, idx) => (
            <li key={idx}>
              <InlineContent text={item} />
            </li>
          ))}
        </ul>
      );
    }

    case "divider":
      return <hr className="my-8 border-t border-black/10" />;

    case "image": {
      if (!data.url) return null;
      return <BlockImage url={data.url} alt={data.alt} caption={data.caption} />;
    }

    case "table": {
      const headers = data.headers || [];
      const rows = data.rows || [];
      if (headers.length === 0 && rows.length === 0) return null;
      return (
        <div className="my-6 overflow-x-auto rounded-lg border border-black/15">
          <table className="w-full border-collapse text-left font-sans text-sm">
            {data.caption && (
              <caption className="border-b border-black/10 bg-black/[0.02] px-4 py-2 text-left font-mono text-xs text-black/60">
                {data.caption}
              </caption>
            )}
            {headers.length > 0 && (
              <thead className="border-b border-black/15 bg-black/[0.03]">
                <tr>
                  {headers.map((header, idx) => (
                    <th key={idx} className="px-4 py-2.5 font-semibold text-black">
                      <InlineContent text={header} />
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody className="divide-y divide-black/10">
              {rows.map((row, rowIdx) => (
                <tr key={rowIdx} className="hover:bg-black/[0.015]">
                  {(headers.length > 0 ? headers : row).map((_, colIdx) => (
                    <td key={colIdx} className="px-4 py-2.5 text-black/85">
                      <InlineContent text={row[colIdx] || ""} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    default: {
      const text = resolveText(data);
      if (text) {
        return (
          <p className="my-3 font-sans text-base text-black/80">
            <InlineContent text={text} />
          </p>
        );
      }
      return null;
    }
  }
}

/**
 * Parses raw input and normalizes it into ContentBlock[] if possible
 */
function parseContentToBlocks(
  content: ContentPayload
): { blocks: ContentBlock[] } | { isMarkdown: boolean; rawString: string } {
  if (!content) {
    return { blocks: [] };
  }

  // Case 1: Already an array of ContentBlocks
  if (Array.isArray(content)) {
    return { blocks: content };
  }

  // Case 2: Object with { blocks: [...] }
  if (typeof content === "object" && content !== null && "blocks" in content) {
    const obj = content as { blocks?: ContentBlock[] };
    if (Array.isArray(obj.blocks)) {
      return { blocks: obj.blocks };
    }
  }

  // Case 3: Lexical root format { root: { children: [...] } }
  if (
    typeof content === "object" &&
    content !== null &&
    "root" in content &&
    content.root?.children
  ) {
    const lexicalBlocks: ContentBlock[] = [];
    const children = content.root.children;
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      if (child.type === "heading") {
        const text = (child.children || []).map((c: any) => c.text || "").join("");
        const tagLevel = Number(child.tag?.replace("h", "")) || 2;
        lexicalBlocks.push({
          id: `lexical-h-${i}`,
          type: "heading",
          data: { text, level: tagLevel as 1 | 2 | 3 | 4 | 5 | 6 },
        });
      } else if (child.type === "quote") {
        const text = (child.children || []).map((c: any) => c.text || "").join("");
        lexicalBlocks.push({
          id: `lexical-q-${i}`,
          type: "quote",
          data: { text },
        });
      } else if (child.type === "code") {
        const text = (child.children || []).map((c: any) => c.text || "").join("");
        lexicalBlocks.push({
          id: `lexical-c-${i}`,
          type: "code",
          data: { code: text, language: child.language },
        });
      } else if (child.type === "list") {
        const items: string[] = (child.children || []).map((li: any) =>
          (li.children || []).map((c: any) => c.text || "").join("")
        );
        lexicalBlocks.push({
          id: `lexical-l-${i}`,
          type: "list",
          data: {
            items,
            listType: child.listType === "number" ? "number" : "bullet",
          },
        });
      } else if (child.type === "image" && child.src) {
        lexicalBlocks.push({
          id: `lexical-img-${i}`,
          type: "image",
          data: {
            url: child.src,
            alt: child.altText || child.alt || "",
            caption: child.caption || "",
          },
        });
      } else {
        const text = (child.children || []).map((c: any) => c.text || "").join("");
        if (text) {
          lexicalBlocks.push({
            id: `lexical-p-${i}`,
            type: "paragraph",
            data: { text },
          });
        }
      }
    }
    return { blocks: lexicalBlocks };
  }

  // Case 4: String
  if (typeof content === "string") {
    const trimmed = content.trim();
    // Try to check if it's a JSON string representing blocks
    if (
      (trimmed.startsWith("[") && trimmed.endsWith("]")) ||
      (trimmed.startsWith("{") && trimmed.endsWith("}"))
    ) {
      try {
        const parsed = JSON.parse(trimmed);
        return parseContentToBlocks(parsed);
      } catch {
        // Fall back to markdown string
      }
    }
    return { isMarkdown: true, rawString: content };
  }

  return { blocks: [] };
}

/**
 * Editorial-grade unified Block Content Renderer
 */
export function BlockContentRenderer({ content, className = "" }: BlockContentRendererProps) {
  const parsed = parseContentToBlocks(content);

  if ("isMarkdown" in parsed && parsed.isMarkdown) {
    return (
      <div className={`prose max-w-none text-black ${className}`}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            pre: ({ children }) => <>{children}</>,
            table: ({ children }) => (
              <div className="my-6 overflow-x-auto">
                <table className="w-full border-collapse text-left font-sans text-sm">
                  {children}
                </table>
              </div>
            ),
            th: ({ children }) => (
              <th className="border border-neutral-200 bg-neutral-100 p-3 font-semibold">
                {children}
              </th>
            ),
            td: ({ children }) => (
              <td className="border border-neutral-200 p-3 align-top">{children}</td>
            ),
            a: ({ href, children }) => (
              <a
                href={href}
                className="underline decoration-neutral-400 underline-offset-4 hover:decoration-black"
              >
                {children}
              </a>
            ),
            h1: ({ children }) => (
              <h1 className="mt-10 mb-4 font-serif text-3xl font-bold text-black md:text-4xl">
                {children}
              </h1>
            ),
            h2: ({ children }) => (
              <h2 className="mt-8 mb-4 font-serif text-2xl font-bold text-black md:text-3xl">
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3 className="mt-6 mb-3 font-serif text-xl font-semibold text-black md:text-2xl">
                {children}
              </h3>
            ),
            p: ({ children }) => (
              <p className="my-4 font-sans text-base leading-relaxed text-black/85 md:text-lg">
                {children}
              </p>
            ),
            blockquote: ({ children }) => (
              <blockquote className="my-6 rounded-r border-l-2 border-black bg-black/[0.02] py-2 pr-4 pl-6 font-serif text-lg leading-relaxed text-black/90 italic md:text-xl">
                {children}
              </blockquote>
            ),
            ul: ({ children }) => (
              <ul className="my-4 list-disc space-y-2 pl-6 font-sans text-base leading-relaxed text-black/85 marker:text-black/50 md:text-lg">
                {children}
              </ul>
            ),
            ol: ({ children }) => (
              <ol className="my-4 list-decimal space-y-2 pl-6 font-sans text-base leading-relaxed text-black/85 md:text-lg">
                {children}
              </ol>
            ),
            code: ({ className: codeClass, children }) => {
              const match = /language-(\w+)/.exec(codeClass || "");
              if (match?.[1] === "mermaid")
                return <MermaidDiagram source={String(children).trim()} />;
              const isInline = !match && !String(children).includes("\n");
              if (isInline) {
                return (
                  <code className="rounded bg-black/5 px-1.5 py-0.5 font-mono text-sm text-black">
                    {children}
                  </code>
                );
              }
              return (
                <CodeBlock
                  code={String(children).replace(/\n$/, "")}
                  language={match ? match[1] : undefined}
                />
              );
            },
            hr: () => <hr className="my-8 border-t border-black/10" />,
            img: ({ src, alt }) => {
              const resolvedSrc = typeof src === "string" ? resolveAssetUrl(src) : "";
              if (!resolvedSrc) return null;
              return (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={resolvedSrc}
                  alt={alt || "Content image"}
                  className="my-6 w-full rounded-lg border border-black/10 object-cover"
                  loading="lazy"
                />
              );
            },
          }}
        >
          {parsed.rawString}
        </ReactMarkdown>
      </div>
    );
  }

  const blocks = "blocks" in parsed ? parsed.blocks : [];

  return (
    <div className={`space-y-1 text-black ${className}`}>
      {blocks.map((block, index) => (
        <RenderBlock key={block.id || `block-${index}`} block={block} />
      ))}
    </div>
  );
}
