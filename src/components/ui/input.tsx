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

import type { InputHTMLAttributes } from "react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Input({ label, id, className = "", ...props }: Props) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-muted">
      {label && <span>{label}</span>}
      <input
        id={id}
        className={`h-11 rounded-2xl bg-background px-4 text-base text-foreground placeholder:text-muted/70 outline-none transition-colors focus:ring-2 focus:ring-accent/40 ${className}`}
        {...props}
      />
    </label>
  );
}