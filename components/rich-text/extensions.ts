import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import { TableKit } from "@tiptap/extension-table";
import TextAlign from "@tiptap/extension-text-align";
import { BackgroundColor, Color, FontSize, TextStyle } from "@tiptap/extension-text-style";
import { CharacterCount } from "@tiptap/extensions";
import StarterKit from "@tiptap/starter-kit";

/** What the editor can write. Anything added here must also be allowed in lib/rich-text.ts and drawn by <RichText>. */
export const extensions = [
  StarterKit.configure({
    code: false,
    codeBlock: false,
    // The page's own title is the first-level heading.
    heading: { levels: [2, 3, 4] },
    link: { openOnClick: false, defaultProtocol: "https", protocols: ["http", "https", "mailto", "tel"] },
  }),
  TextAlign.configure({ types: ["heading", "paragraph"] }),
  TextStyle,
  Color,
  BackgroundColor,
  FontSize,
  Subscript,
  Superscript,
  TableKit.configure({ table: { resizable: true } }),
  CharacterCount,
];
