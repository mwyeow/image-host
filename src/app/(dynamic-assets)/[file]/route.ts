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

import { NextResponse } from "next/server";
import sharp from "sharp";
import {
  FORMATS,
  IMAGE_CACHE_MAX_AGE,
  IMAGE_QUALITY,
  MAX_IMAGE_DIMENSION,
} from "@/lib/constants";

type SharpFormat = "png" | "jpeg" | "webp" | "gif";

function parseFileParam(raw: string) {
  const dot = raw.lastIndexOf(".");
  if (dot <= 0) return { slug: raw, ext: null as string | null };
  return {
    slug: raw.slice(0, dot),
    ext: raw.slice(dot + 1).toLowerCase(),
  };
}

export async function GET(
  req: Request,
  context: { params: Promise<{ file: string }> }
) {
  const { file } = await context.params;
  const { slug, ext } = parseFileParam(file);

  if (!slug) {
    return new NextResponse("Not found", { status: 404 });
  }

  const internalOrigin =
    process.env.INTERNAL_API_URL || `http://127.0.0.1:${process.env.PORT || 4690}`;
  const target = new URL(`/api/image/${encodeURIComponent(slug)}`, internalOrigin);
  const res = await fetch(target, { cache: "no-store" });

  if (!res.ok) {
    return new NextResponse(await res.text(), { status: res.status });
  }

  const sourceMime = res.headers.get("content-type") || "application/octet-stream";
  const input = Buffer.from(await res.arrayBuffer());

  const url = new URL(req.url);
  const animatedParam = url.searchParams.get("animated");
  const widthParam = Number(url.searchParams.get("w"));
  const width =
    Number.isFinite(widthParam) && widthParam > 0
      ? Math.min(widthParam, MAX_IMAGE_DIMENSION)
      : null;

  const requestedFmt = ext && FORMATS[ext] ? FORMATS[ext] : null;
  const isGifSource = sourceMime === "image/gif";
  const wantAnimated =
    animatedParam === "false"
      ? false
      : animatedParam === "true"
        ? true
        : isGifSource &&
          requestedFmt?.sharpFmt !== "png" &&
          requestedFmt?.sharpFmt !== "jpeg";

  const needsTransform =
    Boolean(width) ||
    (requestedFmt && requestedFmt.mime !== sourceMime) ||
    (isGifSource && !wantAnimated);

  if (!needsTransform) {
    return new NextResponse(new Uint8Array(input), {
      status: 200,
      headers: {
        "Content-Type": sourceMime,
        "Cache-Control": `public, max-age=${IMAGE_CACHE_MAX_AGE}`,
      },
    });
  }

  const targetMime =
    requestedFmt?.mime ??
    (!wantAnimated && isGifSource ? "image/png" : sourceMime);

  const sharpTarget: SharpFormat =
    requestedFmt?.sharpFmt ??
    (!wantAnimated && isGifSource ? "png" : "webp");

  const instance = sharp(input, {
    animated: isGifSource && wantAnimated,
  }).rotate();

  if (width) {
    instance.resize(width, width, {
      fit: "inside",
      withoutEnlargement: true,
    });
  }

  const output =
    sharpTarget === "jpeg"
      ? await instance
          .jpeg({ quality: IMAGE_QUALITY, mozjpeg: true })
          .toBuffer()
      : sharpTarget === "webp"
        ? await instance.webp({ quality: IMAGE_QUALITY }).toBuffer()
        : sharpTarget === "png"
          ? await instance.png().toBuffer()
          : await instance.gif().toBuffer();

  return new NextResponse(new Uint8Array(output), {
    status: 200,
    headers: {
      "Content-Type": targetMime,
      "Cache-Control": `public, max-age=${IMAGE_CACHE_MAX_AGE}`,
    },
  });
}