import { create } from "zustand";

export type FinderItem = {
  id: string;
  label: string;
  /** Dimmed text after the label (a date, a year, a shortcut). Not searched. */
  hint?: string;
  href?: string;
  /** Runs instead of opening `href`. */
  onSelect?: () => void;
};

export type FinderSource = {
  title: string;
  items: FinderItem[];
};

type FinderStore = {
  isOpen: boolean;
  /** What the current page offers to search; null falls back to the main-page links. */
  source: FinderSource | null;

  setOpen: (open: boolean) => void;
  setSource: (source: FinderSource | null) => void;
};

export const useFinderStore = create<FinderStore>((set) => ({
  isOpen: false,
  source: null,

  setOpen: (open) => set({ isOpen: open }),
  setSource: (source) => set({ source }),
}));
