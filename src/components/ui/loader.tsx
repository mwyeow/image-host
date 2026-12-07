/*
 * Myweow's Image Host
 * Copyright (C) 2026 mwyeow.dev
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
 */

"use client";

import { useId } from "react";

type Variant = "squiggly" | "spinner";

interface Props {
  variant?: Variant;
  value?: number;
  size?: number;
  className?: string;
}

const WAVE =
  "M 0 16 Q 12 5, 24 16 T 48 16 T 72 16 T 96 16 T 120 16 T 144 16 T 168 16 T 192 16 T 216 16 T 240 16 T 264 16 T 288 16 T 312 16 T 336 16 T 360 16 T 384 16 T 408 16 T 432 16 T 456 16 T 480 16 T 504 16 T 528 16 T 552 16 T 576 16";

export function Loader({
  variant = "squiggly",
  value,
  size = 36,
  className = "",
}: Props) {
  const id = useId();
  const clipId = `clip-${id}`;

  if (variant === "spinner") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        role="status"
        aria-label="Loading"
        className={`animate-spin text-accent ${className}`}
      >
        <circle
          cx="18"
          cy="18"
          r="14"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeOpacity="0.2"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx="18"
          cy="18"
          r="14"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="62 88"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  const pct =
    typeof value === "number" ? Math.max(0, Math.min(100, value)) : null;
  const activeWidth = pct !== null ? (pct / 100) * 500 : 500;

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct ?? undefined}
      className={`w-full overflow-hidden text-accent ${className}`}
    >
      <style>{`
        @keyframes m3-wave-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-48px); }
        }
      `}</style>
      <svg
        viewBox="0 0 500 32"
        preserveAspectRatio="none"
        className="h-6 w-full"
      >
        <defs>
          <clipPath id={clipId}>
            <rect
              x="0"
              y="0"
              width={activeWidth}
              height="32"
            />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          <path
            d={WAVE}
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            style={{
              animation:
                pct === null ? "m3-wave-scroll 0.9s linear infinite" : undefined,
              willChange: "transform",
            }}
          />
        </g>
      </svg>
    </div>
  );
}