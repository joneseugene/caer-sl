import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/ui";
import { Bar, Campus, Person, Sheet, Tick, blue, line, navy, yellow } from "./art";

/**
 * A picture for each area in "What we do", chosen by the area's icon, so admins
 * pick the picture when they pick the icon. Other icons get a plain one.
 */

const green = "var(--color-success)";
const soft = "var(--color-blue-soft)";

function Sparkle({ x, y, scale = 1, fill = yellow }: { x: number; y: number; scale?: number; fill?: string }) {
  return <path transform={`translate(${x} ${y}) scale(${scale})`} d="M0-20 5-5 20 0 5 5 0 20-5 5-20 0-5-5z" fill={fill} />;
}

function Ground({ from = 30, to = 370 }: { from?: number; to?: number }) {
  return <path d={`M${from} 262H${to}`} stroke={navy} strokeWidth="4" strokeLinecap="round" />;
}

const scenes: Partial<Record<IconName, ReactNode>> = {
  // Universities on a podium.
  award: (
    <>
      <Ground />
      {[
        { x: 70, w: 80, top: 190, fill: blue, place: 2 },
        { x: 150, w: 100, top: 150, fill: navy, place: 1 },
        { x: 250, w: 80, top: 210, fill: blue, place: 3, faded: true },
      ].map((p) => (
        <g key={p.place}>
          <rect x={p.x} y={p.top} width={p.w} height={262 - p.top} rx="4" fill={p.fill} opacity={p.faded ? 0.55 : 1} />
          <text x={p.x + p.w / 2} y={p.top + 40} textAnchor="middle" fontSize="26" fontWeight="700" fill="#fff">
            {p.place}
          </text>
        </g>
      ))}
      <Campus x={110} y={190} scale={0.55} />
      <Campus x={200} y={150} scale={0.75} roof={blue} />
      <Campus x={290} y={210} scale={0.5} />
      <Sparkle x={200} y={46} scale={1.2} />
      <Sparkle x={140} y={92} scale={0.55} fill={blue} />
      <Sparkle x={262} y={110} scale={0.5} />
    </>
  ),
  // A graduate on the way up.
  trendUp: (
    <>
      <Ground />
      {[50, 80, 115, 155].map((h, i) => (
        <rect key={h} x={206 + i * 40} y={262 - h} width="28" height={h} rx="4" fill={i === 3 ? yellow : navy} opacity={i === 3 ? 1 : 0.85 - i * 0.1} />
      ))}
      <path d="m220 180 40-30 40-35 40-42" fill="none" stroke={blue} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m318 72 24-1-1 24" fill="none" stroke={blue} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <Person x={110} y={160} scale={1.3} body={blue} cap />
      <g transform="translate(150 226)">
        <path d="M10 0V-7h20V0" fill="none" stroke={navy} strokeWidth="4" strokeLinejoin="round" />
        <rect width="40" height="30" rx="5" fill={navy} />
        <rect x="16" y="11" width="8" height="7" rx="1.5" fill={yellow} />
      </g>
    </>
  ),
  // Rights weighed fairly: a home and an education, and the report that checks them.
  scale: (
    <>
      <Ground />
      <path d="M200 96v150" stroke={navy} strokeWidth="7" strokeLinecap="round" />
      <path d="M170 262l8-18h44l8 18z" fill={navy} />
      <path d="M100 100h200" stroke={navy} strokeWidth="6" strokeLinecap="round" />
      <circle cx="200" cy="94" r="9" fill={yellow} />
      {[100, 300].map((x) => (
        <g key={x}>
          <path d={`M${x} 100 ${x - 28} 160M${x} 100l28 60`} stroke={line} strokeWidth="2.5" />
          <path d={`M${x - 34} 160h68a34 15 0 0 1-68 0z`} fill={blue} />
        </g>
      ))}
      {/* A home. */}
      <path d="M86 160v-22h28v22z" fill={yellow} />
      <path d="M80 140l20-16 20 16z" fill={navy} />
      <rect x="96" y="147" width="8" height="13" rx="1" fill={navy} />
      {/* A book. */}
      <path d="M276 158v-24c8-3 16-3 24 2 8-5 16-5 24-2v24c-8-3-16-3-24 2-8-5-16-5-24-2z" fill="#fff" stroke={navy} strokeWidth="3" strokeLinejoin="round" />
      <path d="M300 136v24" stroke={navy} strokeWidth="3" />
      <Sheet x={262} y={196} w={92} h={60}>
        <Bar x={14} y={16} w={46} fill={navy} />
        <Bar x={14} y={34} w={62} />
      </Sheet>
      <Tick x={350} y={198} />
      <Sparkle x={58} y={74} scale={0.6} />
    </>
  ),
  // A world that grows, with the young people looking after it.
  leaf: (
    <>
      <g stroke={yellow} strokeWidth="4" strokeLinecap="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <path key={a} d="M0-38v-10" transform={`translate(312 74) rotate(${a})`} />
        ))}
      </g>
      <circle cx="312" cy="74" r="26" fill={yellow} />
      <circle cx="200" cy="172" r="80" fill={soft} stroke={blue} strokeWidth="4" />
      <path d="M150 128c18-10 40-6 46 8s-10 22-26 20-34-14-20-28zM210 190c16-8 44-4 44 12s-20 28-40 22-18-26-4-34zM142 200c8-4 20 0 20 10s-12 14-20 8-6-14 0-18z" fill={blue} opacity="0.35" />
      <path d="M200 92V54" stroke={green} strokeWidth="5" strokeLinecap="round" />
      <path d="M200 76c-26 0-38-14-38-30 20 0 38 10 38 30z" fill={green} />
      <path d="M200 62c0-22 15-34 38-34 0 22-15 34-38 34z" fill={green} opacity="0.8" />
      <Ground from={30} to={110} />
      <Ground from={290} to={370} />
      <Person x={72} y={196} scale={0.85} body={yellow} />
      <Person x={330} y={196} scale={0.85} body={blue} />
    </>
  ),
  // A family on the way to school.
  family: (
    <>
      <Ground />
      <path d="M40 252c70-14 140 6 200-4" fill="none" stroke={line} strokeWidth="6" strokeLinecap="round" strokeDasharray="2 14" />
      <Campus x={298} y={256} scale={1.35} roof={blue} />
      <Person x={88} y={168} scale={1.15} body={navy} />
      <Person x={150} y={200} scale={0.75} body={yellow} />
      <Person x={196} y={206} scale={0.68} body={blue} />
      <Sparkle x={298} y={92} scale={0.8} />
    </>
  ),
  // A lesson with a bright idea, a laptop and a science lab.
  bulb: (
    <>
      <Ground />
      <path d="M92 180 80 262M228 180l12 82" stroke={navy} strokeWidth="5" strokeLinecap="round" />
      <rect x="50" y="46" width="220" height="136" rx="10" fill={navy} />
      <g stroke={yellow} strokeWidth="4" strokeLinecap="round">
        {[-60, -30, 0, 30, 60].map((a) => (
          <path key={a} d="M0-34v-10" transform={`translate(160 104) rotate(${a})`} />
        ))}
      </g>
      <circle cx="160" cy="104" r="24" fill={yellow} />
      <rect x="150" y="126" width="20" height="14" rx="3" fill="#fff" opacity="0.85" />
      <Bar x={72} y={74} w={40} fill="rgb(255 255 255 / 0.35)" />
      <Bar x={72} y={90} w={28} fill="rgb(255 255 255 / 0.35)" />
      <Bar x={210} y={150} w={40} fill="rgb(255 255 255 / 0.35)" />
      {/* A flask. */}
      <path d="M322 140h36l10 17a5 5 0 0 1-4.5 7.5h-47a5 5 0 0 1-4.5-7.5z" fill={yellow} />
      <path d="M330 92v26l-18 32a6 6 0 0 0 5 9h46a6 6 0 0 0 5-9l-18-32V92M324 92h32" fill="none" stroke={navy} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
      {/* A laptop. */}
      <rect x="276" y="192" width="84" height="54" rx="6" fill={blue} />
      <rect x="284" y="200" width="68" height="38" rx="3" fill="#fff" opacity="0.9" />
      <Bar x={292} y={208} w={34} fill={navy} />
      <Bar x={292} y={222} w={50} />
      <path d="M266 246h104l-8 12h-88z" fill={navy} />
    </>
  ),
};

export function WorkArt({ icon, className }: { icon: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 400 300" aria-hidden="true" className={className}>
      {scenes[icon] ?? (
        <>
          <circle cx="200" cy="150" r="104" fill="#fff" />
          <Sparkle x={300} y={70} scale={0.8} />
          <Sparkle x={96} y={232} scale={0.5} fill={blue} />
          <Icon name={icon} x={130} y={80} size={140} stroke={navy} strokeWidth={1.3} />
        </>
      )}
    </svg>
  );
}
