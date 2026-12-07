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

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Infinity as InfinityIcon } from "@/components/icons/infinity";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader } from "@/components/ui/loader";
import { View } from "@/components/ui/view";

interface ImageInfo {
  name?: string;
  mimeType?: string;
  sizeBytes?: number;
  expiry?: string;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function extFromMime(mime?: string) {
  if (!mime) return "webp";
  const sub = mime.split("/")[1]?.toLowerCase() ?? "";
  if (sub === "jpeg") return "jpg";
  return sub || "webp";
}

export function ImageView({ slug }: { slug: string }) {
  const [info, setInfo] = useState<ImageInfo | null>(null);
  const [metaLoaded, setMetaLoaded] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const encoded = encodeURIComponent(slug);

    fetch(`/api/image/${encoded}?meta=1`, { cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 404) {
          setNotFound(true);
          setMetaLoaded(true);
          return;
        }
        const meta = res.ok ? await res.json().catch(() => null) : null;
        if (!active) return;
        setInfo({
          name: typeof meta?.name === "string" ? meta.name : slug,
          mimeType:
            typeof meta?.mime_type === "string" ? meta.mime_type : undefined,
          sizeBytes:
            typeof meta?.size_bytes === "number" ? meta.size_bytes : undefined,
          expiry: typeof meta?.expiry === "string" ? meta.expiry : undefined,
        });
        setMetaLoaded(true);
      })
      .catch(() => {
        if (!active) return;
        setMetaLoaded(true);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const ext = extFromMime(info?.mimeType);
  const path = `/${slug}.${ext}`;
  const imageUrl =
    typeof window !== "undefined" ? `${window.location.origin}${path}` : path;

  async function onCopy() {
    await navigator.clipboard.writeText(imageUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-background px-4 py-10 text-foreground">
      <main className="grid w-full max-w-5xl grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="relative flex min-h-80 items-center justify-center lg:col-span-8 lg:min-h-112">
          {!notFound ? (
            <>
              {!imageLoaded && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="w-48">
                    <Loader />
                  </div>
                </div>
              )}

              {metaLoaded && (
                <div
                  className={`relative h-80 w-full transition-opacity duration-200 lg:h-112 ${
                    imageLoaded ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <View
                    src={path}
                    alt={info?.name ?? slug}
                    className="relative h-80 w-full cursor-zoom-in lg:h-112"
                  >
                    <Image
                      src={path}
                      alt={info?.name ?? slug}
                      fill
                      unoptimized
                      priority
                      onLoad={() => setImageLoaded(true)}
                      onError={() => setNotFound(true)}
                      className="rounded-2xl object-contain"
                    />
                  </View>
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-muted">Image not found or expired</p>
          )}
        </Card>

        <Card className="flex flex-col justify-between gap-6 lg:col-span-4">
          <div className="flex flex-col gap-4">
            <h1 className="truncate text-lg font-medium">{info?.name ?? slug}</h1>

            <dl className="flex flex-col gap-2.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">ID</dt>
                <dd className="font-mono text-xs">{slug}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Type</dt>
                <dd>{info?.mimeType ?? "-"}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Size</dt>
                <dd>
                  {typeof info?.sizeBytes === "number"
                    ? formatBytes(info.sizeBytes)
                    : "-"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Expires</dt>
                <dd className="flex items-center">
                  {info?.expiry === "never" ? (
                    <InfinityIcon />
                  ) : (
                    info?.expiry ?? "-"
                  )}
                </dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-col gap-3">
            <Input readOnly value={imageUrl} label="Image link" />
            <div className="flex items-center justify-between gap-2">
              <Link href="/">
                <Button type="button" variant="text" size="sm">
                  Upload another
                </Button>
              </Link>
              <Button type="button" variant="filled" onClick={onCopy}>
                {copied ? "Copied" : "Copy link"}
              </Button>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}