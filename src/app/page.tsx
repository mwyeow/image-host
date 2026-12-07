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
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { Loader } from "@/components/ui/loader";
import { Notice } from "@/components/ui/notice";
import { EXPIRIES, MAX_UPLOAD_BYTES, type Expiry } from "@/lib/constants";

type Turnstile = {
  render: (
    el: HTMLElement,
    opts: {
      sitekey: string;
      callback: (token: string) => void;
      "expired-callback"?: () => void;
    }
  ) => string;
  remove?: (id?: string) => void;
};

export default function Home() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const widgetRef = useRef<HTMLDivElement>(null);
  const uploadRef = useRef<((token: string) => Promise<void>) | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  const [expiry, setExpiry] = useState<Expiry>("24h");
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const busy = verifying || uploading;
  const locked = busy || Boolean(selectedFile);

  function clearFile() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setDragging(false);
    setVerifying(false);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function pickFile(file: File | undefined) {
    setError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      clearFile();
      setError("Selected file type is not allowed");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      clearFile();
      setError("File is larger than 20 MB");
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function onFileChange(e: ChangeEvent<HTMLInputElement>) {
    pickFile(e.target.files?.[0]);
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    if (!locked) pickFile(e.dataTransfer.files?.[0]);
  }

  async function upload(token: string) {
    if (!selectedFile) return;
    setVerifying(false);
    setUploading(true);
    setError(null);

    try {
      const form = new FormData();
      form.append("file", selectedFile);
      form.append("expiry", expiry);
      form.append("turnstileToken", token);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: form,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(typeof data?.error === "string" ? data.error : "Upload failed");
        setUploading(false);
        return;
      }

      const data: { slug: string } = await res.json();
      const target = `/i/${data.slug}`;
      router.prefetch(target);
      router.push(target);
    } catch {
      setError("Upload failed");
      setUploading(false);
    }
  }

  useEffect(() => {
    uploadRef.current = upload;
  });

  useEffect(() => {
    if (!verifying || !siteKey || !widgetRef.current) return;
    const el = widgetRef.current;
    const turnstile = (window as unknown as { turnstile?: Turnstile }).turnstile;
    if (!turnstile) return;

    el.innerHTML = "";
    const id = turnstile.render(el, {
      sitekey: siteKey,
      callback: (token) => {
        void uploadRef.current?.(token);
      },
      "expired-callback": () => {
        setVerifying(false);
        setError("Verification expired, try again");
      },
    });

    return () => {
      turnstile.remove?.(id);
      el.innerHTML = "";
    };
  }, [verifying, siteKey]);

  function onGetLink() {
    if (!selectedFile || busy) return;
    setError(null);
    if (!siteKey) {
      void upload("");
      return;
    }
    setVerifying(true);
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-background px-4 py-12 text-foreground">
      <main className="flex w-full max-w-xl flex-col items-center gap-6">
        <Card className="flex w-full flex-col gap-5">
          <div
            onDragOver={(e) => {
              if (locked) return;
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => !locked && inputRef.current?.click()}
            role={locked ? undefined : "button"}
            tabIndex={locked ? -1 : 0}
            onKeyDown={(e) => {
              if (!locked && (e.key === "Enter" || e.key === " ")) {
                inputRef.current?.click();
              }
            }}
            className={`relative flex min-h-48 flex-col items-center justify-center gap-1.5 overflow-hidden rounded-2xl p-6 text-center ${
              locked
                ? "cursor-default bg-background"
                : dragging
                  ? "cursor-pointer bg-surface-hover transition-colors"
                  : "cursor-pointer bg-background transition-colors hover:bg-surface-hover/60"
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={onFileChange}
              className="hidden"
            />

            {previewUrl ? (
              <div className="relative h-52 w-full">
                <Image
                  src={previewUrl}
                  alt={selectedFile?.name ?? "Selected preview"}
                  fill
                  unoptimized
                  className="rounded-xl object-contain"
                />
              </div>
            ) : (
              <>
                <p className="text-base font-medium">
                  Drop an image here, or click to browse
                </p>
                <p className="text-sm text-muted">
                  PNG, JPG, WebP, GIF · Up to 20 MB
                </p>
              </>
            )}
          </div>

          {error && <Notice tone="error">{error}</Notice>}

          {uploading && (
            <div className="w-full px-1">
              <Loader />
            </div>
          )}

          {selectedFile && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {EXPIRIES.map((opt) => (
                  <Chip
                    key={opt.value}
                    selected={expiry === opt.value}
                    disabled={busy}
                    onClick={() => setExpiry(opt.value)}
                  >
                    {opt.label}
                  </Chip>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="text"
                  size="sm"
                  disabled={busy}
                  onClick={clearFile}
                >
                  Clear
                </Button>
                <Button
                  type="button"
                  variant="filled"
                  disabled={busy}
                  onClick={onGetLink}
                >
                  {uploading ? "Uploading..." : "Get link"}
                </Button>
              </div>
            </div>
          )}
        </Card>

        {verifying && <div ref={widgetRef} />}
      </main>
    </div>
  );
}