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

import type { ButtonHTMLAttributes } from "react";

type Variant = "filled" | "tonal" | "text";
type Size = "sm" | "md" | "lg";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variants: Record<Variant, string> = {
  filled: "bg-accent text-accent-foreground hover:brightness-110 active:scale-[0.98]",
  tonal: "bg-surface text-foreground hover:bg-surface-hover active:scale-[0.98]",
  text: "text-accent hover:bg-surface active:scale-[0.98]",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3.5 text-sm gap-1.5",
  md: "h-10 px-5 text-base gap-2",
  lg: "h-12 px-6 text-lg gap-2.5",
};

export function Button({
  variant = "filled",
  size = "md",
  className = "",
  ...props
}: Props) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-full font-medium transition-all cursor-pointer select-none disabled:opacity-45 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  );
}