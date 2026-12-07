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

import Link from "next/link";
import { ME, SOURCE_URL } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="w-full px-4 py-6 text-center text-sm text-muted">
      provided by{" "}
      <a
        href={ME}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-4 hover:text-foreground"
      >
        mwyeow.dev
      </a>{" "}
      •{" "}
      <Link
        href={SOURCE_URL}
        className="underline underline-offset-4 hover:text-foreground"
      >
        source code
      </Link>
    </footer>
  );
}