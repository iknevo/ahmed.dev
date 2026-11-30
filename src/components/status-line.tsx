"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SiHtml5 } from "react-icons/si";

import { useModeStore } from "@/state/mode-store";

export function StatusLine() {
  const mode = useModeStore((state) => state.mode);
  const focusedIndex = useModeStore((state) => state.focusedIndex);
  const pathname = usePathname();
  const fileName = pathname === "/" ? "index" : pathname.slice(1);
  const position = useScrollPosition(pathname);

  return (
    <div
      id="status-line"
      className="flex w-full flex-row items-center bg-mist-950 text-base whitespace-nowrap lg:text-[22px]"
    >
      <span className="bg-mode-color text-background h-full shrink-0 px-0.5 font-bold sm:px-2">
        {mode}
      </span>

      {/* Long paths (blog post slugs) get an ellipsis instead of wrapping the bar. */}
      <span className="min-w-0 truncate pl-2" title={`~/${fileName}.html`}>
        ~/{fileName}.html
      </span>

      <span className="grow"></span>

      <span className="flex shrink-0 flex-row items-center justify-end gap-2 px-1 sm:pr-4">
        <span className="relative inline-flex">
          <span className="absolute inset-0 bg-white [clip-path:polygon(15%_10%,85%_10%,78%_85%,50%_93%,22%_85%)]" />
          <SiHtml5 size={20} className="fill-html relative" />
        </span>
        HTML
      </span>

      <span className="text-mode-color box-content w-[4ch] shrink-0 bg-[#313346] px-1 text-right sm:pr-3 sm:pl-7">
        {position}
      </span>

      <span className="bg-mode-color text-background shrink-0 px-1 sm:pr-3 sm:pl-10">
        {(focusedIndex ?? 0) + 1}:1
      </span>
    </div>
  );
}

/** Vim's ruler position: "All" when everything fits, otherwise "Top", "Bot" or "NN%". */
function useScrollPosition(pathname: string) {
  const [position, setPosition] = useState("All");

  useEffect(() => {
    const container = document.getElementById("scroll-container");
    if (!container) return;

    function update() {
      if (!container) return;
      const max = container.scrollHeight - container.clientHeight;
      const top = container.scrollTop;
      if (max <= 1) setPosition("All");
      else if (top <= 0) setPosition("Top");
      else if (top >= max - 1) setPosition("Bot");
      else setPosition(`${Math.round((top / max) * 100)}%`);
    }

    // Fires once on observe (initial value), then whenever the page content resizes
    // (route change, an expanded project, images loading).
    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(container);
    for (const child of container.children) resizeObserver.observe(child);

    container.addEventListener("scroll", update, { passive: true });
    return () => {
      resizeObserver.disconnect();
      container.removeEventListener("scroll", update);
    };
  }, [pathname]);

  return position;
}
