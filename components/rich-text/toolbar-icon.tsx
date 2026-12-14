const paths = {
  undo: <><path d="M9 7 4 12l5 5" /><path d="M4 12h10a6 6 0 0 1 6 6" /></>,
  redo: <><path d="m15 7 5 5-5 5" /><path d="M20 12H10a6 6 0 0 0-6 6" /></>,
  bold: <path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" strokeWidth="2.6" />,
  italic: <><path d="M10 5h8" /><path d="M6 19h8" /><path d="m14 5-4 14" /></>,
  underline: <><path d="M7 4v7a5 5 0 0 0 10 0V4" /><path d="M5 20h14" /></>,
  strike: <><path d="M4 12h16" /><path d="M17 7c-1-2-3-3-5-3-3 0-5 1.6-5 4 0 1.5.7 2.6 2 4" /><path d="M7 16.5C7.8 19 9.6 20 12 20c3 0 5-1.6 5-4 0-.7-.1-1.4-.4-2" /></>,
  subscript: <><path d="m4 6 9 11" /><path d="M13 6 4 17" /><path d="M17 15.5c.5-1.6 3.5-1.6 3.5.3 0 1.5-3.5 2.7-3.5 4.7h4" /></>,
  superscript: <><path d="m4 8 9 11" /><path d="M13 8 4 19" /><path d="M17 4.5c.5-1.6 3.5-1.6 3.5.3 0 1.5-3.5 2.7-3.5 4.7h4" /></>,
  bullets: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" strokeWidth="3" /></>,
  numbers: <><path d="M10 6h10M10 12h10M10 18h10" /><path d="m3.5 5 1.5-1v5" /><path d="M3.5 15.5c.3-1 2.5-1 2.5.3 0 1-2.5 1.7-2.5 3.2H6" /></>,
  outdent: <><path d="M4 5h16M11 10h9M11 14h9M4 19h16" /><path d="m7 9-3 3 3 3" /></>,
  indent: <><path d="M4 5h16M11 10h9M11 14h9M4 19h16" /><path d="m4 9 3 3-3 3" /></>,
  left: <path d="M4 6h16M4 12h10M4 18h13" />,
  center: <path d="M4 6h16M7 12h10M5.5 18h13" />,
  right: <path d="M4 6h16M10 12h10M7 18h13" />,
  justify: <path d="M4 6h16M4 12h16M4 18h16" />,
  quote: <><path d="M5 5v14" strokeWidth="3" /><path d="M10 7h10M10 12h10M10 17h6" /></>,
  rule: <><path d="M3 12h18" /><path d="M6 6h12M6 18h12" opacity="0.35" /></>,
  link: <><path d="M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.7-5.7L12 7" /><path d="M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.7 5.7L12 17" /></>,
  table: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M9 10v9M15 10v9" /></>,
  color: <path d="m6 16 6-12 6 12M8.2 12h7.6" />,
  highlight: <><path d="m14 4 6 6-8 7H8l-2-2v-3z" /><path d="m11 7 6 6" /></>,
  clear: <><path d="M5 5h12M11 5 9 15" /><path d="m14 14 6 6M20 14l-6 6" /></>,
  expand: <><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></>,
  shrink: <><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /></>,
} as const;

export type ToolbarIconName = keyof typeof paths;

/** Icons only the text editor uses. */
export function ToolbarIcon({ name }: { name: ToolbarIconName }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
