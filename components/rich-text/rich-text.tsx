import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { isSafeLink, type RichMark, type RichNode } from "@/lib/rich-text";

/** Shows text written in the editor. The `rich-text` styles in globals.css are shared, so both look the same. */
export function RichText({ doc, className }: { doc: RichNode; className?: string }) {
  return <div className={cn("rich-text", className)}>{children(doc)}</div>;
}

const children = (node: RichNode): ReactNode => node.content?.map((child, i) => <Block key={i} node={child} />);

const align = (node: RichNode): CSSProperties | undefined =>
  node.attrs?.textAlign ? { textAlign: node.attrs.textAlign as CSSProperties["textAlign"] } : undefined;

function Block({ node }: { node: RichNode }): ReactNode {
  const inside = children(node);
  switch (node.type) {
    case "text":
      return (node.marks ?? []).reduce<ReactNode>((text, mark) => <Mark mark={mark}>{text}</Mark>, node.text);
    case "paragraph":
      // An empty line keeps its height, as in the editor.
      return <p style={align(node)}>{inside ?? <br />}</p>;
    case "heading": {
      const Tag = ({ 3: "h3", 4: "h4" } as const)[Number(node.attrs?.level)] ?? "h2";
      return <Tag style={align(node)}>{inside}</Tag>;
    }
    case "bulletList":
      return <ul>{inside}</ul>;
    case "orderedList":
      return <ol start={node.attrs?.start as number | undefined}>{inside}</ol>;
    case "listItem":
      return <li>{inside}</li>;
    case "blockquote":
      return <blockquote>{inside}</blockquote>;
    case "horizontalRule":
      return <hr />;
    case "hardBreak":
      return <br />;
    case "table":
      return (
        <div className="tableWrapper">
          <table>
            <tbody>{inside}</tbody>
          </table>
        </div>
      );
    case "tableRow":
      return <tr>{inside}</tr>;
    case "tableHeader":
    case "tableCell": {
      const Tag = node.type === "tableHeader" ? "th" : "td";
      const { colspan, rowspan, colwidth } = (node.attrs ?? {}) as { colspan?: number; rowspan?: number; colwidth?: number[] };
      return (
        <Tag colSpan={colspan} rowSpan={rowspan} style={colwidth && { minWidth: colwidth.reduce((sum, w) => sum + w, 0) }}>
          {inside}
        </Tag>
      );
    }
    default:
      return null;
  }
}

function Mark({ mark, children }: { mark: RichMark; children: ReactNode }) {
  switch (mark.type) {
    case "bold":
      return <strong>{children}</strong>;
    case "italic":
      return <em>{children}</em>;
    case "underline":
      return <u>{children}</u>;
    case "strike":
      return <s>{children}</s>;
    case "subscript":
      return <sub>{children}</sub>;
    case "superscript":
      return <sup>{children}</sup>;
    case "link": {
      const href = mark.attrs?.href;
      return isSafeLink(href) ? (
        <a href={href} {...(/^https?:/i.test(href) && { target: "_blank", rel: "noopener noreferrer" })}>
          {children}
        </a>
      ) : (
        children
      );
    }
    case "textStyle": {
      const { color, backgroundColor, fontSize } = (mark.attrs ?? {}) as CSSProperties;
      return <span style={{ color, backgroundColor, fontSize }}>{children}</span>;
    }
    default:
      return children;
  }
}
