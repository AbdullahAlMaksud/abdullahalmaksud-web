import type { ContentBlock, ContentPayload } from "@/types/block";

const extractBlocksText = (blocks: ContentBlock[]): string =>
  blocks
    .map((block) => {
      if (!block || typeof block !== "object") return "";
      const data = block.data ?? block;
      if (!data) return "";
      if (data.markdown) return data.markdown;
      if (data.text) return data.text;
      if (data.items?.length) return data.items.map((i) => `- ${i}`).join("\n");
      if (data.code) return data.code;
      return "";
    })
    .filter(Boolean)
    .join("\n\n");

const extractLexicalText = (node: unknown): string => {
  if (!node || typeof node !== "object") return "";
  const record = node as { text?: unknown; children?: unknown[] };
  const parts: string[] = [];
  if (typeof record.text === "string") parts.push(record.text);
  if (Array.isArray(record.children)) {
    for (const child of record.children) {
      const childText = extractLexicalText(child);
      if (childText) parts.push(childText);
    }
  }
  return parts.join(" ").trim();
};

export const extractPlainText = (content: ContentPayload): string => {
  if (!content) return "";
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) return extractBlocksText(content);
  if (typeof content === "object" && "blocks" in content && Array.isArray(content.blocks)) {
    return extractBlocksText(content.blocks);
  }
  if (typeof content === "object" && "root" in content && content.root) {
    return extractLexicalText(content.root);
  }
  return "";
};
