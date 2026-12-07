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
import { db } from "@/lib/db";

export async function GET(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const { rows } = await db.query(
    `select name, mime_type, size_bytes, expiry, expires_at, data from images where slug = $1`,
    [slug]
  );

  const row = rows[0];
  if (!row) {
    return new NextResponse("Not found", { status: 404 });
  }

  if (row.expires_at && new Date(row.expires_at).getTime() <= Date.now()) {
    return new NextResponse("Expired", { status: 410 });
  }

  if (new URL(req.url).searchParams.get("meta") === "1") {
    return NextResponse.json({
      name: row.name,
      mime_type: row.mime_type,
      size_bytes: row.size_bytes,
      expiry: row.expiry,
    });
  }

  return new NextResponse(row.data, {
    headers: {
      "Content-Type": row.mime_type,
      "Cache-Control": "public, max-age=3600",
    },
  });
}