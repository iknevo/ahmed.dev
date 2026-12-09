"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { openLink } from "@/lib/open-link";

import { backShortcut, links, parentPath } from "@/config/links";
import { useFinderStore } from "@/state/finder-store";
import { useModeStore } from "@/state/mode-store";

const SCROLL_STEP_PX = 100;
/** How long the first <space> of <space><space> waits for the second, like vim's timeoutlen. */
const LEADER_TIMEOUT_MS = 1000;

type Shortcut = { shortcut: string; run: () => void };

function getLinkElements() {
  return Array.from(document.querySelectorAll<HTMLElement>("[data-nav-item]"));
}

export function KeyHandler() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    useModeStore.getState().setFocusedIndex(undefined);
  }, [pathname]);

  useEffect(() => {
    let leaderTimer: ReturnType<typeof setTimeout> | undefined;

    function cancelLeader() {
      clearTimeout(leaderTimer);
      leaderTimer = undefined;
    }

    const shortcuts: Shortcut[] = [
      ...(pathname !== "/"
        ? [{ shortcut: backShortcut, run: () => router.push(parentPath(pathname)) }]
        : []),
      ...links.map(({ shortcut, href }) => ({ shortcut, run: () => openLink(href, router) })),
    ];

    function exitInsert() {
      const store = useModeStore.getState();
      store.setMode("NORMAL");
      if (store.focusedIndex !== undefined) getLinkElements()[store.focusedIndex]?.focus();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const store = useModeStore.getState();
      const key = event.key.toLowerCase();
      const isLetter = /^[a-z]$/.test(key);

      // While help is open it owns the keyboard: only its close keys do anything.
      if (store.isHelpOpen) {
        event.preventDefault();
        if (event.key === "Escape" || event.key === "?" || key === "q") store.setHelpOpen(false);
        return;
      }

      // The finder's own input handles every key while it's open.
      if (useFinderStore.getState().isOpen) return;

      if (store.mode === "NORMAL") {
        if (event.key === " ") {
          // Space only ever means the leader now, so it no longer scrolls or presses buttons.
          event.preventDefault();
          if (event.repeat) return;

          if (leaderTimer === undefined) {
            leaderTimer = setTimeout(cancelLeader, LEADER_TIMEOUT_MS);
            return;
          }

          cancelLeader();
          (document.activeElement as HTMLElement | null)?.blur();
          store.setMode("INSERT");
          useFinderStore.getState().setOpen(true);
          return;
        }

        cancelLeader();

        if (event.key === "?") {
          event.preventDefault();
          store.setHelpOpen(true);
          return;
        }

        if (event.key === "Escape") {
          (document.activeElement as HTMLElement | null)?.blur();
          store.setFocusedIndex(undefined);
          return;
        }

        if (key === "j" || key === "k") {
          event.preventDefault();
          const direction = key === "j" ? 1 : -1;
          const items = getLinkElements();

          // Pages without selectable items (skills, experience) scroll instead.
          if (items.length === 0) {
            document.getElementById("scroll-container")?.scrollBy({
              top: direction * SCROLL_STEP_PX,
              behavior: event.repeat ? "auto" : "smooth",
            });
            return;
          }

          const current = store.focusedIndex;
          const next =
            current === undefined
              ? 0
              : Math.min(Math.max(current + direction, 0), items.length - 1);

          const item = items[next];
          if (item) {
            item.focus({ preventScroll: true });
            // Keep the whole row in view, not just the focused control inside it.
            (item.closest("li") ?? item).scrollIntoView({ block: "nearest", behavior: "smooth" });
          }
          store.setFocusedIndex(next);
          return;
        }

        if (isLetter && shortcuts.some(({ shortcut }) => shortcut.startsWith(key))) {
          event.preventDefault();
          (document.activeElement as HTMLElement | null)?.blur();
          store.setMode("INSERT");
          store.resetShortcutSequence();
          typeChar(key);
        }
        return;
      }

      event.preventDefault();

      if (event.key === "Escape") {
        exitInsert();
        return;
      }

      if (event.key === "Backspace") {
        store.removeLastShortcutChar();
        if (useModeStore.getState().currentSequence === "") exitInsert();
        return;
      }

      if (isLetter) typeChar(key);
    }

    function typeChar(key: string) {
      const store = useModeStore.getState();
      const sequence = store.currentSequence + key;
      if (!shortcuts.some(({ shortcut }) => shortcut.startsWith(sequence))) return;

      store.updateShortcutSequence(key);

      const match = shortcuts.find(({ shortcut }) => shortcut === sequence);
      if (match) {
        exitInsert();
        match.run();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelLeader();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [router, pathname]);

  return null;
}
