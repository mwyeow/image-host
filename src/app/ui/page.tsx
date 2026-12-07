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

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { Input } from "@/components/ui/input";
import { Loader } from "@/components/ui/loader";
import { Notice } from "@/components/ui/notice";
import { View } from "@/components/ui/view";

export default function UiPage() {
  const [selectedChip, setSelectedChip] = useState("24h");
  const [inputValue, setInputValue] = useState("Editable value");
  const [progress, setProgress] = useState(50);

  return (
    <div className="flex flex-1 flex-col items-center bg-background px-4 py-12 text-foreground">
      <main className="flex w-full max-w-4xl flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-medium">UI Components</h1>
          <p className="text-sm text-muted">
            These are everything currently available in the Mwyaterial UI!
          </p>
        </div>

        <Card className="flex flex-col gap-4">
          <h2 className="text-base font-medium">Buttons</h2>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" variant="filled">
              Filled
            </Button>
            <Button type="button" variant="text">
              Text
            </Button>
            <Button type="button" variant="filled" size="sm">
              Small Filled
            </Button>
            <Button type="button" variant="text" size="sm">
              Small Text
            </Button>
            <Button type="button" variant="filled" disabled>
              Disabled
            </Button>
          </div>
        </Card>

        <Card className="flex flex-col gap-4">
          <h2 className="text-base font-medium">Chips</h2>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { value: "1h", label: "1 hour" },
              { value: "24h", label: "24 hours" },
              { value: "never", label: "Keep" },
            ].map((chip) => (
              <Chip
                key={chip.value}
                selected={selectedChip === chip.value}
                onClick={() => setSelectedChip(chip.value)}
              >
                {chip.label}
              </Chip>
            ))}
            <Chip selected={false} disabled>
              Disabled
            </Chip>
          </div>
        </Card>

        <Card className="flex flex-col gap-4">
          <h2 className="text-base font-medium">Inputs</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Editable input"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Enter value..."
            />
            <Input
              label="Read-only input"
              readOnly
              value="Read-only value"
            />
          </div>
        </Card>

        <Card className="flex flex-col gap-4">
          <h2 className="text-base font-medium">Notices</h2>
          <div className="flex flex-col gap-3">
            <Notice tone="error">Selected file type is not allowed</Notice>
            <Notice tone="info">Images are re-encoded automatically up to 1920px</Notice>
          </div>
        </Card>

        <Card className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-medium">Loaders</h2>
            <div className="flex items-center gap-2 text-xs text-muted">
              <span>Progress: {progress}%</span>
              <Button
                type="button"
                variant="text"
                size="sm"
                onClick={() => setProgress((p) => (p >= 80 ? 20 : p + 5))}
              >
                Step
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs text-muted">Squiggly</span>
              <div className="w-full px-3">
                <Loader variant="squiggly" />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs text-muted">Squiggly ({progress}%)</span>
              <div className="w-full px-3">
                <Loader variant="squiggly" value={progress} />
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs text-muted">Spinner</span>
              <Loader variant="spinner" size={28} />
              <Loader variant="spinner" size={36} />
            </div>
          </div>
        </Card>

        <Card className="flex flex-col gap-3">
          <h2 className="text-base font-medium">View</h2>
          <View
            src="/favicon.ico"
            alt="Preview"
            className="relative h-48 w-full cursor-zoom-in overflow-hidden rounded-xl"
          >
            <Image
              src="/favicon.ico"
              alt="Preview"
              fill
              unoptimized
              className="object-contain"
            />
          </View>
        </Card>
      </main>
    </div>
  );
}