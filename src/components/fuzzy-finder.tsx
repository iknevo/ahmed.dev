"use client";

import { usePathname, useRouter } from "next/navigation";
import { Fragment, type KeyboardEvent, useEffect, useRef, useState } from "react";

import { fuzzyFilter } from "@/lib/fuzzy";
import { openLink } from "@/lib/open-link";

import { links } from "@/config/links";
import { type FinderItem, type FinderSource, useFinderStore } from "@/state/finder-store";
import { useModeStore } from "@/state/mode-store";

/** Always searched: alone on home, skills and experience, and after the page's own items elsewhere. */
const linksSource: FinderSource = {
  title: "links",
  items: links.map(({ label, href, shortcut }) => ({ id: shortcut, label, href, hint: shortcut })),
};

/** Telescope-style picker over the current page's items, opened with <space><space> (see key-handler). */
export function FuzzyFinder() {
  const isOpen = useFinderStore((state) => state.isOpen);
  const pathname = usePathname();

  // Navigating away (back/forward, a link) closes it.
  useEffect(() => {
    if (useFinderStore.getState().isOpen) closeFinder();
  }, [pathname]);

  if (!isOpen) return null;
  // Remounts on every open, so the query and selection start fresh.
  return <FinderDialog />;
}

function closeFinder() {
  useFinderStore.getState().setOpen(false);
  useModeStore.getState().setMode("NORMAL");
}

function FinderDialog() {
  const router = useRouter();
  const pageSource = useFinderStore((state) => state.source);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  // The page's own items always come before the links, however well a link matches.
  const sources = pageSource ? [pageSource, linksSource] : [linksSource];
  const title = sources[0].title;
  const total = sources.reduce((sum, source) => sum + source.items.length, 0);
  const results = sources.flatMap((source) =>
    fuzzyFilter(query, source.items, (item) => item.label).map((result) => ({
      ...result,
      group: source.title,
    }))
  );
  const selectedIndex = Math.min(selected, Math.max(results.length - 1, 0));

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${selectedIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  function pick(item: FinderItem) {
    closeFinder();
    if (item.onSelect) item.onSelect();
    else if (item.href) openLink(item.href, router);
  }

  function move(direction: 1 | -1) {
    setSelected(Math.min(Math.max(selectedIndex + direction, 0), Math.max(results.length - 1, 0)));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // Keep the global key-handler out of it: Esc/Enter here shouldn't also clear the page's selection.
    event.stopPropagation();

    const key = event.key.toLowerCase();
    const isDown = event.key === "ArrowDown" || (event.ctrlKey && key === "j");
    const isUp = event.key === "ArrowUp" || (event.ctrlKey && key === "k");

    if (isDown || isUp) {
      // Also stops the browser's own Ctrl+j (downloads) and Ctrl+k (search bar).
      event.preventDefault();
      move(isDown ? 1 : -1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const result = results[selectedIndex];
      if (result) pick(result.item);
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeFinder();
    }
  }

  return (
    <div
      className="bg-background/80 fixed inset-0 z-50 flex items-start justify-center p-4 pt-[15vh] backdrop-blur-sm"
      onClick={closeFinder}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="finder-title"
        onClick={(event) => event.stopPropagation()}
        className="bg-background flex max-h-[70vh] w-full max-w-2xl flex-col border border-[#4a4d66] text-sm lg:text-base"
      >
        <p
          id="finder-title"
          className="bg-mode-color text-background flex justify-between px-3 py-1"
        >
          <span className="font-bold">find: {title}</span>
          <span>esc to close</span>
        </p>

        <label className="flex items-center gap-2 border-b border-[#313346] px-3 py-2">
          <span className="text-mode-color">&gt;</span>
          <input
            autoFocus
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected(0);
            }}
            onKeyDown={handleKeyDown}
            role="combobox"
            aria-expanded="true"
            aria-controls="finder-results"
            aria-activedescendant={
              results.length > 0 ? `finder-result-${selectedIndex}` : undefined
            }
            aria-label={`Search ${title}`}
            spellCheck={false}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent caret-(--mode-color) outline-none"
          />
          <span className="text-foreground/50 shrink-0">
            {results.length}/{total}
          </span>
        </label>

        <ul id="finder-results" ref={listRef} role="listbox" className="overflow-y-auto py-1">
          {results.length === 0 && <li className="text-foreground/50 px-3 py-1">no matches</li>}

          {results.map(({ item, match, group }, index) => (
            <Fragment key={`${group}:${item.id}`}>
              {sources.length > 1 && group !== results[index - 1]?.group && group !== title && (
                <li
                  role="presentation"
                  className="text-foreground/50 flex items-center gap-2 px-3 py-1"
                >
                  <span className="h-px flex-1 bg-[#313346]" />
                  {group}
                  <span className="h-px flex-1 bg-[#313346]" />
                </li>
              )}
              <li
                id={`finder-result-${index}`}
                data-index={index}
                role="option"
                aria-selected={index === selectedIndex}
                onClick={() => pick(item)}
                onMouseMove={() => setSelected(index)}
                className={`flex cursor-pointer items-baseline justify-between gap-4 px-3 py-1 ${index === selectedIndex ? "bg-[#313346]" : ""}`}
              >
                <span className="truncate">
                  <span
                    className={index === selectedIndex ? "text-mode-color" : "text-transparent"}
                  >
                    ▸{" "}
                  </span>
                  <Highlighted text={item.label} indices={match.indices} />
                </span>
                {item.hint && <span className="text-foreground/50 shrink-0">{item.hint}</span>}
              </li>
            </Fragment>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** The label with matched characters styled like a typed shortcut (see links-menu). */
function Highlighted({ text, indices }: { text: string; indices: number[] }) {
  const matched = new Set(indices);

  return text.split("").map((char, i) => (
    <span key={i} className={matched.has(i) ? "bg-foreground text-background" : ""}>
      {char}
    </span>
  ));
}
