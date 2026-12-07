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

import {
  useEffect,
  useState,
  type ReactNode,
  type WheelEvent,
} from "react";
import Image from "next/image";

interface ViewProps {
  src: string;
  alt: string;
  className?: string;
  children: ReactNode;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const STEP = 0.5;

export function View({ src, alt, className, children }: ViewProps) {
  const [open, setOpen] = useState(false);
  const [scale, setScale] = useState(1);

  function close() {
    setOpen(false);
    setScale(1);
  }

  function zoomIn() {
    setScale((s) => Math.min(MAX_SCALE, Number((s + STEP).toFixed(2))));
  }

  function zoomOut() {
    setScale((s) => Math.max(MIN_SCALE, Number((s - STEP).toFixed(2))));
  }

  function onImageClick() {
    if (scale > 1) {
      setScale(1);
    } else {
      zoomIn();
    }
  }

  function onWheel(e: WheelEvent<HTMLDivElement>) {
    e.stopPropagation();
    if (e.deltaY < 0) {
      zoomIn();
    } else {
      zoomOut();
    }
  }

  useEffect(() => {
    if (!open) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        close();
      } else if (e.key === "+" || e.key === "=") {
        zoomIn();
      } else if (e.key === "-") {
        zoomOut();
      } else if (e.key === "0") {
        setScale(1);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setScale(1);
          setOpen(true);
        }}
        className={className}
      >
        {children}
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onClick={close}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-auto bg-black/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onWheel={onWheel}
            className="relative flex max-h-[90vh] max-w-[90vw] items-center justify-center"
          >
            <Image
              src={src}
              alt={alt}
              width={1920}
              height={1920}
              unoptimized
              onClick={onImageClick}
              style={{ transform: `scale(${scale})` }}
              className={`max-h-[90vh] max-w-[90vw] h-auto w-auto rounded-2xl object-contain transition-transform duration-150 ${
                scale > 1 ? "cursor-zoom-out" : "cursor-zoom-in"
              }`}
            />
          </div>
        </div>
      )}
    </>
  );
}