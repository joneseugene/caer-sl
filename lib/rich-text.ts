/**
 * Formatted text as the editor writes it (Tiptap's JSON). It is stored as data,
 * never as HTML: `cleanRichText` keeps only what is listed here, and <RichText>
 * draws only what it knows, so saved text can't carry scripts.
 */
export type RichMark = { type: string; attrs?: Record<string, unknown> };
export type RichNode = { type: string; attrs?: Record<string, unknown>; content?: RichNode[]; marks?: RichMark[]; text?: string };

type Check = (value: unknown) => boolean;

const oneOf =
  (...allowed: unknown[]): Check =>
  (value) =>
    allowed.includes(value);
const wholeNumber =
  (min: number, max: number): Check =>
  (value) =>
    Number.isInteger(value) && Number(value) >= min && Number(value) <= max;
const matches =
  (pattern: RegExp): Check =>
  (value) =>
    typeof value === "string" && pattern.test(value);

/** Web, email, phone and same-site links only, so never "javascript:". */
export const isSafeLink = (href: unknown): href is string =>
  typeof href === "string" && href.length <= 2000 && /^(https?:\/\/|mailto:|tel:|#|\/(?!\/))/i.test(href);

const color = matches(/^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%/]+\))$/i);
const textAlign = oneOf("left", "center", "right", "justify");
const cell = {
  colspan: wholeNumber(1, 50),
  rowspan: wholeNumber(1, 200),
  colwidth: (value: unknown) => Array.isArray(value) && value.length <= 50 && value.every(wholeNumber(1, 5000)),
};

/** Every part a text can have, with the settings each may keep. */
const nodes: Record<string, Record<string, Check>> = {
  paragraph: { textAlign },
  heading: { level: oneOf(2, 3, 4), textAlign },
  bulletList: {},
  orderedList: { start: wholeNumber(1, 10_000) },
  listItem: {},
  blockquote: {},
  horizontalRule: {},
  hardBreak: {},
  table: {},
  tableRow: {},
  tableHeader: cell,
  tableCell: cell,
};

const marks: Record<string, Record<string, Check>> = {
  bold: {},
  italic: {},
  underline: {},
  strike: {},
  subscript: {},
  superscript: {},
  link: { href: isSafeLink },
  textStyle: { color, backgroundColor: color, fontSize: matches(/^\d{1,3}(\.\d+)?(px|pt|em|rem)$/) },
};

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

function keepAttrs(allowed: Record<string, Check>, attrs: unknown) {
  const kept = isObject(attrs) ? Object.entries(attrs).filter(([key, value]) => Object.hasOwn(allowed, key) && allowed[key](value)) : [];
  return kept.length ? { attrs: Object.fromEntries(kept) } : {};
}

const MAX_DEPTH = 40;

function cleanNode(input: unknown, depth: number): RichNode[] {
  if (!isObject(input) || typeof input.type !== "string" || depth > MAX_DEPTH) return [];
  const { type } = input;
  if (type === "text") {
    if (typeof input.text !== "string" || !input.text) return [];
    const kept = (Array.isArray(input.marks) ? input.marks : []).flatMap((mark): RichMark[] => {
      if (!isObject(mark) || typeof mark.type !== "string" || !Object.hasOwn(marks, mark.type)) return [];
      const clean = { type: mark.type, ...keepAttrs(marks[mark.type], mark.attrs) };
      // A link to nowhere, or a style without any, is just text.
      return "attrs" in clean || !Object.keys(marks[mark.type]).length ? [clean] : [];
    });
    return [{ type, text: input.text, ...(kept.length && { marks: kept }) }];
  }
  if (!Object.hasOwn(nodes, type)) return [];
  const content = cleanContent(input.content, depth);
  return [{ type, ...keepAttrs(nodes[type], input.attrs), ...(content.length && { content }) }];
}

const cleanContent = (content: unknown, depth: number) => (Array.isArray(content) ? content : []).flatMap((node) => cleanNode(node, depth + 1));

/** The text with everything that isn't allowed left out, or null when it isn't a text at all. */
export function cleanRichText(input: unknown): RichNode | null {
  return isObject(input) && input.type === "doc" ? { type: "doc", content: cleanContent(input.content, 0) } : null;
}

/** The words alone, with a line break between blocks. */
export function richTextWords(node: RichNode): string {
  if (node.type === "text") return node.text ?? "";
  const inline = node.type === "paragraph" || node.type === "heading";
  return (node.content ?? []).map(richTextWords).join(inline ? "" : "\n");
}
