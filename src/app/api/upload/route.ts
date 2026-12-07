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
import { verifyCaptcha } from "@/lib/captcha";
import {
  IMAGE_QUALITY,
  MAX_IMAGE_DIMENSION,
  MAX_UPLOAD_BYTES,
  RATE_LIMIT_MAX,
  RATE_LIMIT_WINDOW_MS,
  type Expiry,
} from "@/lib/constants";
import { db } from "@/lib/db";

const hits = new Map<string, { count: number; resetAt: number }>();

function getIp(req: Request) {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local"
  );
}

function isRateLimited(ip: string) {
  const now = Date.now();
  const entry = hits.get(ip);

  if (!entry || entry.resetAt <= now) {
    hits.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (entry.count >= RATE_LIMIT_MAX) return true;
  entry.count += 1;
  return false;
}

function getExpiresAt(expiry: Expiry): Date | null {
  if (expiry === "1h") return new Date(Date.now() + 60 * 60 * 1000);
  if (expiry === "24h") return new Date(Date.now() + 24 * 60 * 60 * 1000);
  return null;
}

async function compress(input: Buffer, mimeType: string) {
  if (mimeType === "image/gif") {
    return { data: input, mimeType: "image/gif" };
  }

  const base = sharp(input, { animated: false })
    .rotate()
    .resize(MAX_IMAGE_DIMENSION, MAX_IMAGE_DIMENSION, {
      fit: "inside",
      withoutEnlargement: true,
    });

  if (mimeType === "image/png" || mimeType === "image/webp") {
    const out = await base.webp({ quality: IMAGE_QUALITY }).toBuffer();
    return { data: out, mimeType: "image/webp" };
  }

  const out = await base
    .jpeg({ quality: IMAGE_QUALITY, mozjpeg: true })
    .toBuffer();
  return { data: out, mimeType: "image/jpeg" };
}

export async function POST(req: Request) {
  const ip = getIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Too many uploads" }, { status: 429 });
  }

  const form = await req.formData();
  const token = String(form.get("turnstileToken") ?? "");

  if (!(await verifyCaptcha(token, ip))) {
    return NextResponse.json({ error: "Captcha failed" }, { status: 400 });
  }

  const file = form.get("file");
  const rawExpiry = form.get("expiry");

  if (!(file instanceof File) || !file.type.startsWith("image/")) {
    return NextResponse.json(
      { error: "Selected file type is not allowed" },
      { status: 400 }
    );
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "File is larger than 20 MB" },
      { status: 413 }
    );
  }

  const rawBytes = Buffer.from(await file.arrayBuffer());
  if (rawBytes.byteLength > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "File is larger than 20 MB" },
      { status: 413 }
    );
  }

  const expiry: Expiry =
    rawExpiry === "1h" || rawExpiry === "24h" || rawExpiry === "never"
      ? rawExpiry
      : "24h";

  const slug = Math.random().toString(36).slice(2, 8);
  const compressed = await compress(rawBytes, file.type);
  const expiresAt = getExpiresAt(expiry);

  await db.query(
    `insert into images (slug, name, mime_type, size_bytes, expiry, expires_at, data)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [
      slug,
      file.name,
      compressed.mimeType,
      compressed.data.byteLength,
      expiry,
      expiresAt,
      compressed.data,
    ]
  );

  return NextResponse.json({ slug });
}