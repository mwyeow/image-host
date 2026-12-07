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

import type { Metadata } from "next";
import { URL } from "@/lib/constants"
import { Suspense } from "react";
import { ImageView } from "./client";
import { Card } from "@/components/ui/card";
import { Loader } from "@/components/ui/loader";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const encodedSlug = encodeURIComponent(slug);
  const imageUrl = `${URL}/${encodedSlug}`;

  return {
    title: slug,
    openGraph: {
      title: slug,
      type: "website",
      url: `${URL}/i/${encodedSlug}`,
      images: [
        {
          url: imageUrl,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: slug,
      images: [imageUrl],
    },
  };
}

async function SlugImageView({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ImageView slug={slug} />;
}

export default function ImagePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 flex-col items-center justify-center bg-background px-4 py-10 text-foreground">
          <main className="grid w-full max-w-5xl grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="flex min-h-80 items-center justify-center lg:col-span-8 lg:min-h-112">
              <div className="w-48">
                <Loader />
              </div>
            </Card>
            <Card className="min-h-80 lg:col-span-4 lg:min-h-112" />
          </main>
        </div>
      }
    >
      <SlugImageView params={params} />
    </Suspense>
  );
}