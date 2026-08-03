"use client";

import { useMemo, useState } from "react";

interface TrendPoint {
  date: string;
  orders: number;
  revenue: string;
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const W = 720;
const H = 240;
const PAD_X = 12;
const PAD_TOP = 20;
const PAD_BOTTOM = 28;

function niceCeil(n: number): number {
  if (n <= 0) return 4;
  const pow = Math.pow(10, Math.floor(Math.log10(n)));
  const unit = pow;
  return Math.ceil(n / unit) * unit;
}

function fmtMoney(n: number): string {
  if (n >= 1000) return `$${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k`;
  return `$${n}`;
}

export default function TrendChart({ data }: { data: TrendPoint[] }) {
  const [active, setActive] = useState<number | null>(null);

  const visible = useMemo(() => (data.length > 30 ? data.slice(-30) : data), [data]);

  const values = useMemo(
    () => visible.map((d) => Number(d.revenue)),
    [visible]
  );

  const maxRaw = useMemo(() => Math.max(...values, 0), [values]);
  const maxY = useMemo(() => niceCeil(maxRaw || 1), [maxRaw]);

  const innerW = W - PAD_X * 2;
  const innerH = H - PAD_TOP - PAD_BOTTOM;

  const points = useMemo(() => {
    if (values.length === 0) return [];
    const step = values.length > 1 ? innerW / (values.length - 1) : 0;
    return values.map((v, i) => {
      const x = values.length > 1 ? PAD_X + i * step : W / 2;
      const y = PAD_TOP + innerH - (v / maxY) * innerH;
      return { x, y, value: v, raw: visible[i] };
    });
  }, [values, innerW, innerH, maxY, visible]);

  const linePath = useMemo(() => {
    if (points.length === 0) return "";
    return points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  }, [points]);

  const areaPath = useMemo(() => {
    if (points.length === 0) return "";
    const baseY = PAD_TOP + innerH;
    return `${linePath} L${points[points.length - 1].x.toFixed(1)},${baseY} L${points[0].x.toFixed(1)},${baseY} Z`;
  }, [linePath, points, innerH]);

  const ticks = useMemo(() => {
    const n = 4;
    return Array.from({ length: n + 1 }, (_, i) => maxY - (maxY * i) / n);
  }, [maxY]);

  if (visible.length === 0) {
    return (
      <div className="flex h-52 flex-col items-center justify-center rounded-lg border border-dashed border-gray-200 bg-gray-50 text-center">
        <p className="text-sm font-medium text-gray-500">No revenue data available</p>
        <p className="text-xs text-gray-400">Revenue trend will appear once orders are placed.</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-52 w-full"
          preserveAspectRatio="none"
          role="img"
          aria-label="Revenue trend line chart"
        >
          <defs>
            <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#4f46e5" stopOpacity="0" />
            </linearGradient>
          </defs>

          {ticks.map((t) => {
            const y = PAD_TOP + innerH - (t / maxY) * innerH;
            return (
              <g key={t}>
                <line
                  x1={PAD_X}
                  y1={y}
                  x2={W - PAD_X}
                  y2={y}
                  stroke="#e5e7eb"
                  strokeWidth="1"
                />
                <text
                  x={W - PAD_X}
                  y={y - 5}
                  textAnchor="end"
                  fontSize="10"
                  fill="#9ca3af"
                >
                  {fmtMoney(t)}
                </text>
              </g>
            );
          })}

          <path d={areaPath} fill="url(#trendFill)" />
          <path
            d={linePath}
            fill="none"
            stroke="#4f46e5"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {points.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={active === i ? 6 : 3.5}
              fill="#4f46e5"
              stroke="#ffffff"
              strokeWidth="2"
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              className="cursor-pointer transition-all"
            />
          ))}

          {active !== null && points[active] && (
            <line
              x1={points[active].x}
              y1={PAD_TOP}
              x2={points[active].x}
              y2={PAD_TOP + innerH}
              stroke="#4f46e5"
              strokeWidth="1"
              strokeDasharray="4 4"
              opacity="0.4"
            />
          )}
        </svg>

        {active !== null && points[active] && (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 whitespace-nowrap rounded-lg bg-gray-900 px-3 py-1.5 text-xs text-white shadow-lg"
            style={{
              left: `${(points[active].x / W) * 100}%`,
              top: 0,
            }}
          >
            <p className="font-semibold">
              ${points[active].value.toLocaleString()}
            </p>
            <p className="text-gray-300">
              {points[active].raw.orders} order
              {points[active].raw.orders !== 1 ? "s" : ""} ·{" "}
              {new Date(points[active].raw.date + "T00:00:00").toLocaleDateString(
                undefined,
                { month: "short", day: "numeric" }
              )}
            </p>
          </div>
        )}
      </div>

      <div className="mt-2 flex justify-between border-t border-gray-100 pt-2">
        {visible.length > 0 && (
          <>
            <span className="text-xs text-gray-400">
              {new Date(visible[0].date + "T00:00:00").getDate()}{" "}
              {MONTHS[new Date(visible[0].date + "T00:00:00").getMonth()]}
            </span>
            <span className="text-xs text-gray-400">
              {new Date(visible[visible.length - 1].date + "T00:00:00").getDate()}{" "}
              {
                MONTHS[
                  new Date(visible[visible.length - 1].date + "T00:00:00").getMonth()
                ]
              }
            </span>
          </>
        )}
      </div>
    </div>
  );
}
