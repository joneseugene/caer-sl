"use client";

import { useEffect, useId, useRef, useState } from "react";

export type TrendPoint = {
  /** Short, for the axis. */
  label: string;
  /** Full, for the readout and the table. */
  title: string;
  value: number;
};

const HEIGHT = 240;
const MARGIN = { top: 16, right: 16, bottom: 28, left: 44 };

/** A round top for the axis, with up to four whole-number steps. */
function scaleFor(max: number) {
  const rough = Math.max(1, max / 4);
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((m) => m * power).find((s) => s >= rough) ?? rough;
  const steps = Math.max(1, Math.ceil(max / step));
  return { top: steps * step, ticks: Array.from({ length: steps + 1 }, (_, i) => i * step) };
}

type TrendChartProps = { points: readonly TrendPoint[]; /** e.g. "responses" */ unit: string; label: string };

/** One count over time. Point, tap or use the arrow keys to read a value; every value is also in the table. */
export function TrendChart({ points, unit, label }: TrendChartProps) {
  const fillId = useId();
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (!box.current) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setWidth(Math.max(240, entry.contentRect.width));
    });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const { top, ticks } = scaleFor(Math.max(0, ...points.map((p) => p.value)));
  const plotWidth = width - MARGIN.left - MARGIN.right;
  const base = HEIGHT - MARGIN.bottom;
  const last = points.length - 1;
  const x = (i: number) => MARGIN.left + (last > 0 ? (i / last) * plotWidth : plotWidth / 2);
  const y = (v: number) => base - (v / top) * (base - MARGIN.top);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join("");
  const labelEvery = Math.max(1, Math.ceil(points.length / Math.max(2, Math.floor(plotWidth / 76))));
  const current = active === null ? undefined : points[active];
  const marked = active !== null && current ? active : last;

  return (
    <div>
      <div
        ref={box}
        role="group"
        tabIndex={0}
        aria-label={`${label}. Use the left and right arrow keys to read each value.`}
        className="relative rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
        onPointerMove={(e) => {
          const at = e.clientX - e.currentTarget.getBoundingClientRect().left - MARGIN.left;
          setActive(Math.min(last, Math.max(0, Math.round((at / plotWidth) * last))));
        }}
        onPointerLeave={() => setActive(null)}
        onBlur={() => setActive(null)}
        onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          e.preventDefault();
          const step = e.key === "ArrowLeft" ? -1 : 1;
          setActive((a) => (a === null ? last : Math.min(last, Math.max(0, a + step))));
        }}
      >
        <svg aria-hidden="true" width="100%" height={HEIGHT} viewBox={`0 0 ${width} ${HEIGHT}`} className="block">
          <defs>
            <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className="[stop-color:var(--color-blue)]" stopOpacity={0.22} />
              <stop offset="100%" className="[stop-color:var(--color-blue)]" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={MARGIN.left} x2={width - MARGIN.right} y1={y(t)} y2={y(t)} className="stroke-line" />
              <text x={MARGIN.left - 10} y={y(t) + 4} textAnchor="end" className="fill-muted text-xs tabular-nums">
                {t.toLocaleString("en-GB")}
              </text>
            </g>
          ))}
          {points.map((p, i) =>
            // Counted back from the latest point, which always gets a label.
            (last - i) % labelEvery === 0 ? (
              <text
                key={p.title}
                x={x(i)}
                y={HEIGHT - 8}
                textAnchor={last === 0 ? "middle" : i === last ? "end" : i === 0 ? "start" : "middle"}
                className="fill-muted text-xs"
              >
                {p.label}
              </text>
            ) : null,
          )}
          {last > 0 && <path d={`${line}L${x(last)},${base}L${x(0)},${base}Z`} fill={`url(#${fillId})`} />}
          <path d={line} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className="stroke-blue" />
          {current && <line x1={x(marked)} x2={x(marked)} y1={MARGIN.top} y2={base} className="stroke-line-input" />}
          {last >= 0 && <circle cx={x(marked)} cy={y(points[marked].value)} r={5} strokeWidth={2} className="fill-blue stroke-white" />}
        </svg>
        {current && (
          <div
            role="status"
            className="pointer-events-none absolute top-0 whitespace-nowrap rounded-md bg-navy px-3 py-2 text-xs text-white/80"
            style={x(marked) > width / 2 ? { right: width - x(marked) + 12 } : { left: x(marked) + 12 }}
          >
            <strong className="block text-sm text-white">
              {current.value.toLocaleString("en-GB")} {unit}
            </strong>
            {current.title}
          </div>
        )}
      </div>
      <details className="mt-3 text-sm">
        <summary className="w-fit cursor-pointer font-medium text-muted hover:text-navy">View as table</summary>
        <div className="mt-2 max-h-64 overflow-y-auto rounded-lg border border-line">
          <table className="w-full text-left">
            <caption className="sr-only">{label}</caption>
            <thead className="sticky top-0 bg-surface text-muted">
              <tr>
                <th scope="col" className="px-4 py-2 font-semibold">Period</th>
                <th scope="col" className="px-4 py-2 text-right font-semibold capitalize">{unit}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {points.map((p) => (
                <tr key={p.title}>
                  <td className="px-4 py-2">{p.title}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{p.value.toLocaleString("en-GB")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
