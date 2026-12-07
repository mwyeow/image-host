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

export type Expiry = "1h" | "24h" | "never";

export const URL = "https://gmi.mwyeow.dev";
export const ME = "https://github.com/mwyeow";
export const SOURCE_URL = "https://github.com/mwyeow/image-host";
export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
export const MAX_IMAGE_DIMENSION = 1920;
export const IMAGE_QUALITY = 82;
export const RATE_LIMIT_WINDOW_MS = 60_000;
export const RATE_LIMIT_MAX = 10;
export const TURNSTILE_VERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";
export const IMAGE_CACHE_MAX_AGE = 3600;

export const EXPIRIES: { value: Expiry; label: string }[] = [
  { value: "1h", label: "1 hour" },
  { value: "24h", label: "24 hours" },
  { value: "never", label: "Keep" },
];

export const FORMATS: Record<
  string,
  { mime: string; sharpFmt: "png" | "jpeg" | "webp" | "gif" }
> = {
  png: { mime: "image/png", sharpFmt: "png" },
  jpg: { mime: "image/jpeg", sharpFmt: "jpeg" },
  jpeg: { mime: "image/jpeg", sharpFmt: "jpeg" },
  webp: { mime: "image/webp", sharpFmt: "webp" },
  gif: { mime: "image/gif", sharpFmt: "gif" },
};