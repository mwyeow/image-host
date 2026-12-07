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

import type { HTMLAttributes } from "react";

export type NoticeTone = "info" | "success" | "error";

export interface NoticeProps extends HTMLAttributes<HTMLDivElement> {
  tone?: NoticeTone;
}

const tones: Record<NoticeTone, string> = {
  info: "bg-accent text-accent-foreground",
  success: "bg-emerald-800 text-emerald-50 dark:bg-emerald-900 dark:text-emerald-100",
  error: "bg-rose-900 text-rose-50 dark:bg-rose-950 dark:text-rose-100",
};

export function Notice({ tone = "info", className = "", ...props }: NoticeProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium tracking-wide transition-colors ${tones[tone]} ${className}`}
      {...props}
    />
  );
}