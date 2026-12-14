import type { ReactNode } from "react";
import type { AudienceId } from "../data/content";

/** Flat scenes in the site's colours. Decorative: the text beside them says the same. */

const navy = "var(--color-navy)";
const yellow = "var(--color-yellow)";
const blue = "var(--color-blue)";
const line = "var(--color-line-strong)";
const skin = "#8d5a3b";
const hair = "#1b1512";

type Placed = { x: number; y: number; scale?: number };

function Person({ x, y, scale = 1, body, cap = false }: Placed & { body: string; cap?: boolean }) {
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
function Campus({ x, y, scale = 1, wall = "#fff", roof = navy }: Placed & { wall?: string; roof?: string }) {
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

function Sheet({ x, y, w = 96, h = 120, children }: { x: number; y: number; w?: number; h?: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="5" y="6" width={w} height={h} rx="10" fill={navy} opacity="0.08" />
      <rect width={w} height={h} rx="10" fill="#fff" stroke={line} />
      {children}
    </g>
  );
}

function Tick({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="11" fill={yellow} />
      <path d="m-5 0 4 4 7-8" fill="none" stroke={navy} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function Bar({ x, y, w, fill = line }: { x: number; y: number; w: number; fill?: string }) {
  return <rect x={x} y={y} width={w} height="7" rx="3.5" fill={fill} />;
}

const scenes: Record<AudienceId, ReactNode> = {
  // Three universities side by side, one picked out.
  student: (
    <>
      {[{ x: 28, w: 40 }, { x: 132, w: 64 }, { x: 236, w: 30 }].map(({ x, w }, i) => {
        const best = i === 1;
        return (
          <Sheet key={x} x={x} y={best ? 34 : 54} h={best ? 148 : 124}>
            <Campus x={48} y={62} scale={0.62} wall="var(--color-blue-soft)" roof={best ? blue : navy} />
            {[82, 99].map((y, row) => (
              <g key={y}>
                <Bar x={14} y={y} w={68} />
                <Bar x={14} y={y} w={w - row * 10} fill={best ? yellow : navy} />
              </g>
            ))}
            {best && <Tick x={48} y={127} />}
          </Sheet>
        );
      })}
      <g transform="translate(290 170)">
        <circle r="24" fill="#fff" fillOpacity="0.6" stroke={navy} strokeWidth="6" />
        <path d="m18 18 20 20" stroke={navy} strokeWidth="9" strokeLinecap="round" />
      </g>
    </>
  ),
  // A parent and child with the results.
  parent: (
    <>
      <Sheet x={200} y={34} w={130} h={142}>
        <Bar x={18} y={20} w={58} fill={navy} />
        {[46, 74, 102].map((y, i) => (
          <g key={y}>
            <Tick x={28} y={y + 4} />
            <Bar x={48} y={y} w={[64, 48, 56][i]} />
          </g>
        ))}
      </Sheet>
      <Person x={88} y={101} scale={1.35} body={blue} />
      <Person x={158} y={142} scale={0.82} body={yellow} />
      <path d="M24 206h312" stroke={navy} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  // Steps from graduation to work.
  graduate: (
    <>
      <path d="M36 212v-34h76v-30h76v-30h76V88h66v124z" fill={blue} opacity="0.14" />
      <path d="M36 178h76v-30h76v-30h76V88h66" fill="none" stroke={blue} strokeWidth="4" strokeLinejoin="round" />
      <Person x={150} y={84} scale={0.8} body={yellow} cap />
      <g transform="translate(297 60)">
        <path d="M-11-20v-9h22v9" fill="none" stroke={navy} strokeWidth="5" strokeLinejoin="round" />
        <rect x="-31" y="-20" width="62" height="44" rx="7" fill={navy} />
        <path d="M-31-1h62" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" />
        <rect x="-6" y="-7" width="12" height="11" rx="2" fill={yellow} />
      </g>
    </>
  ),
  // Applications, with one that stands out.
  employer: (
    <>
      {[54, 214].map((x, i) => (
        <Sheet key={x} x={x} y={62} h={126}>
          {[24, 44, 64, 84].map((y, row) => (
            <Bar key={y} x={i ? 46 : 14} y={y} w={[36, 28, 34, 22][row]} />
          ))}
        </Sheet>
      ))}
      <Sheet x={118} y={30} w={128} h={166}>
        <circle cx="64" cy="40" r="24" fill="var(--color-blue-soft)" />
        <path d="M47 58a17 15 0 0 1 34 0 24 24 0 0 1-34 0z" fill={blue} />
        <circle cx="64" cy="34" r="9" fill={skin} />
        <path d="M55 33a9 9 0 0 1 18 0c-4-3-14-3-18 0z" fill={hair} />
        <Bar x={34} y={76} w={60} fill={navy} />
        {[98, 116, 134].map((y, i) => (
          <g key={y}>
            <Bar x={20} y={y} w={88} />
            <Bar x={20} y={y} w={[78, 62, 70][i]} fill={yellow} />
          </g>
        ))}
      </Sheet>
      <Tick x={242} y={36} />
    </>
  ),
  // A campus with its scorecard.
  university: (
    <>
      <path d="M22 206h316" stroke={navy} strokeWidth="4" strokeLinecap="round" />
      <Campus x={112} y={195} scale={1.5} roof={blue} />
      <Sheet x={216} y={40} w={118} h={142}>
        <path d="M27 68a32 32 0 0 1 64 0" fill="none" stroke={line} strokeWidth="10" strokeLinecap="round" />
        <path d="M27 68a32 32 0 0 1 48-27.7" fill="none" stroke={yellow} strokeWidth="10" strokeLinecap="round" />
        <path d="m59 68 11-19" stroke={navy} strokeWidth="4" strokeLinecap="round" />
        <circle cx="59" cy="68" r="5" fill={navy} />
        {[60, 42].map((w, i) => (
          <g key={w}>
            <Bar x={20} y={94 + i * 19} w={78} />
            <Bar x={20} y={94 + i * 19} w={w} fill={navy} />
          </g>
        ))}
      </Sheet>
    </>
  ),
  // The sector's progress.
  government: (
    <>
      <path d="M40 206h280" stroke={navy} strokeWidth="4" strokeLinecap="round" />
      {[36, 54, 76, 104].map((h, i) => (
        <rect key={h} x={62 + i * 64} y={204 - h} width="40" height={h} rx="5" fill={i === 3 ? yellow : navy} />
      ))}
      <path d="m82 142 64-20 64-24 60-40" fill="none" stroke={blue} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m250 54 22 3-7 20" fill="none" stroke={blue} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      {[[82, 142], [146, 122], [210, 98]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="7" fill="#fff" stroke={blue} strokeWidth="4" />
      ))}
    </>
  ),
};

export function AudienceArt({ id, className }: { id: AudienceId; className?: string }) {
  return (
    <svg viewBox="0 0 360 230" aria-hidden="true" className={className}>
      {scenes[id]}
    </svg>
  );
}

/** Graduates, a parent and a child outside a campus under the hills. */
export function HeroArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 270" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={className}>
      <path d="M0 0h480v270H0z" fill="var(--color-blue-soft)" />
      <circle cx="368" cy="62" r="28" fill={yellow} />
      <path d="M0 176C60 100 116 96 176 158c44-60 100-78 156-18 48-38 100-30 148 14v116H0z" fill={blue} opacity="0.16" />
      <path d="M0 208c84-40 156-36 240-14 88 22 166 16 240-12v88H0z" fill={blue} opacity="0.28" />
      <Campus x={240} y={240} scale={1.9} />
      {[24, 456].map((x) => (
        <g key={x} transform={`translate(${x} 250)`}>
          <path d="M0 0v-44" stroke={navy} strokeWidth="5" strokeLinecap="round" />
          <circle cy="-62" r="27" fill="var(--color-success)" />
        </g>
      ))}
      <Person x={88} y={164} scale={1.1} body={yellow} cap />
      <Person x={152} y={177} scale={0.94} body={blue} cap />
      <Person x={392} y={164} scale={1.1} body={blue} />
      <Person x={338} y={196} scale={0.7} body={yellow} />
      <path d="M0 250h480v20H0z" fill="var(--color-success)" />
    </svg>
  );
}
