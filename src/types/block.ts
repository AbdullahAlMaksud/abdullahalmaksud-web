export type BlockType =
  "paragraph" | "heading" | "quote" | "code" | "list" | "divider" | "image" | "table";

export interface ContentBlockData {
  text?: string;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  listType?: "bullet" | "number";
  style?: "unordered" | "ordered";
  items?: string[];
  code?: string;
  language?: string;
  filename?: string;
  url?: string;
  src?: string;
  caption?: string;
  author?: string;
  alt?: string;
  headers?: string[];
  rows?: string[][];
  markdown?: string;
}

export interface ContentBlock extends ContentBlockData {
  id?: string;
  type: BlockType | string;
  data?: ContentBlockData;
}

export type ContentPayload =
  | string
  | ContentBlock[]
  | { blocks: ContentBlock[] }
  | { root: Record<string, any> }
  | null
  | undefined;
