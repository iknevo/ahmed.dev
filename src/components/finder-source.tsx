"use client";

import { useEffect } from "react";

import { type FinderItem, useFinderStore } from "@/state/finder-store";

/**
 * Makes `items` what the fuzzy finder searches while the calling component is mounted.
 * Unmounting (a route change) hands the finder back to its main-page links fallback.
 */
export function useFinderSource(title: string, items: FinderItem[]) {
  useEffect(() => {
    const source = { title, items };
    useFinderStore.getState().setSource(source);

    // Only clear our own source, in case the next page registered its own first.
    return () => {
      if (useFinderStore.getState().source === source) useFinderStore.getState().setSource(null);
    };
  }, [title, items]);
}

/** useFinderSource for server components: items must be plain data (no onSelect). */
export function FinderSource({ title, items }: { title: string; items: FinderItem[] }) {
  useFinderSource(title, items);
  return null;
}
