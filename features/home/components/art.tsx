import type { ReactNode } from "react";

/** Flat scenes in the site's colours. Decorative: the text beside them says the same. */

export const navy = "var(--color-navy)";
export const yellow = "var(--color-yellow)";
export const blue = "var(--color-blue)";
export const line = "var(--color-line-strong)";
export const skin = "#8d5a3b";
export const hair = "#1b1512";

export type Placed = { x: number; y: number; scale?: number };

export function Person({ x, y, scale = 1, body, cap = false }: Placed & { body: string; cap?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-30 78V40a30 30 0 0 1 60 0v38z" fill={body} />
      <circle r="19" cy="-10" fill={skin} />
      <path d="M-19-12a19 19 0 0 1 38 0c-9-7-29-7-38 0z" fill={hair} />
      {cap && (
        <>
          <path d="M-32-27 0-40l32 13L0-14z" fill={navy} />
          <path d="M24-24v18" stroke={yellow} strokeWidth="3" strokeLinecap="round" />
          <circle cx="24" cy="-4" r="4" fill={yellow} />
        </>
      )}
    </g>
  );
}

/** Stands on (x, y). */
export function Campus({ x, y, scale = 1, wall = "#fff", roof = navy }: Placed & { wall?: string; roof?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-48-46h96V0h-96z" fill={wall} />
      <path d="M-56-46 0-78l56 32z" fill={roof} />
      <circle cy="-58" r="6" fill={yellow} />
      {[-36, -15, 6, 27].map((at) => (
        <path key={at} d={`M${at}-38h9V0h-9z`} fill={roof} opacity="0.85" />
      ))}
      <path d="M-56 0H56v6H-56z" fill={roof} />
    </g>
  );
}

export function Sheet({ x, y, w = 96, h = 120, children }: { x: number; y: number; w?: number; h?: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="5" y="6" width={w} height={h} rx="10" fill={navy} opacity="0.08" />
      <rect width={w} height={h} rx="10" fill="#fff" stroke={line} />
      {children}
    </g>
  );
}

export function Tick({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="11" fill={yellow} />
      <path d="m-5 0 4 4 7-8" fill="none" stroke={navy} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

export function Bar({ x, y, w, fill = line }: { x: number; y: number; w: number; fill?: string }) {
  return <rect x={x} y={y} width={w} height="7" rx="3.5" fill={fill} />;
}
