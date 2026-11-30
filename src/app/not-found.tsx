import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "Ahmed · Not found",
};

export default function NotFound() {
  return (
    <main className="mt-5 mb-8 flex h-full w-full flex-col gap-8 px-4 lg:w-3/4 lg:max-w-5xl">
      <PageHeader title="404" hint="gb to go back" />

      <div className="flex h-1/3 flex-col items-center justify-center gap-3 px-2 text-center text-base lg:text-[22px]">
        <p>
          <span className="text-background bg-red-500 px-1">E484: Can&apos;t open file</span>
        </p>
        <p className="text-foreground/60 text-sm lg:text-base">
          This page doesn&apos;t exist. Check the path in the status line, or head{" "}
          <Link
            href="/"
            className="text-normal underline decoration-[#4a4d66] underline-offset-4 hover:decoration-current"
          >
            home
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
