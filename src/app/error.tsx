"use client";

import { PageHeader } from "@/components/page-header";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  // Server errors arrive with a digest that matches the server logs.
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : undefined;

  return (
    <main className="mt-5 mb-8 flex w-full flex-col gap-8 px-4 lg:w-3/4 lg:max-w-5xl">
      <PageHeader title="error" hint="gb to go back" />

      <div className="flex flex-col items-start gap-4 px-2 text-base lg:text-[22px]">
        <p>
          <span className="text-background bg-red-400 px-1">E: Something went wrong</span>
        </p>
        {digest && <p className="text-foreground/50 text-sm">digest: {digest}</p>}

        <button
          type="button"
          onClick={() => retry()}
          className="border border-[#313346] px-2 py-1 text-sm hover:bg-[#313346] focus:bg-[#313346] focus:outline-none lg:text-base"
        >
          ↻ try again
        </button>
      </div>
    </main>
  );
}
