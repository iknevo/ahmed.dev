# Fuzzy finder

## Intent (confirmed 2026-12-09)

- **Outcome:** A fuzzy finder opened with `<space><space>`: a prompt plus a filtered results list; it opens the picked item.
- **What it searches (by page):**
  - `/`, `/skills` and `/experience` → the main-page links (everything in `src/config/links.ts`, external links included)
  - `/blog` and `/blog/[slug]` → blog posts first, then the main-page links under a `links` divider
  - `/projects` → projects first, then the main-page links under a `links` divider
  - The page's own items always rank above the links, however well a link matches. (Changed 2026-12-09: this was strictly scoped at first.)
- **Look:** Matches the current styles: a floating box like the `help.txt` overlay, a mode-coloured title bar, INSERT mode while typing, and matched characters highlighted.
- **Keys:** Typing filters; ↑/↓ move the selection; `Enter` opens; `Esc` closes. Listed in the `?` help.
- **Success:** On any page, `<space><space>`, a few letters and `Enter` gets to the wanted item, and it feels native to the site.
- **Out of scope:** Preview pane; searching another section's items (no posts from `/projects`, for example); searching post headings or content; a mouse or mobile trigger button; `Ctrl+K`/`Cmd+K` as the key that opens the finder.

## Implementation steps

### 1. Fuzzy matcher: `src/lib/fuzzy.ts`

- `fuzzyMatch(query, text)` returns `{ score, indices }`, or `null` when there's no match.
- Matching is a case-insensitive subsequence (fzf-style). Bonuses go to consecutive characters and to matches at the start of a word.
- `fuzzyFilter(query, items, getText)` ranks matches by score and keeps the original order on ties.
- An empty query returns every item in its original order.
- No dependency. The lists are tiny.

### 2. Finder state: `src/state/finder-store.ts` (zustand, like `mode-store`)

- `FinderItem = { id: string; label: string; hint?: string; href?: string; onSelect?: () => void }`.
- The store holds:
  - `isOpen` and `setOpen`
  - `source: { title: string; items: FinderItem[] } | null`
  - `setSource` and `clearSource`
- A `null` source means "fall back to the main-page links".

### 3. Page sources: `useFinderSource(title, items)` hook plus a `<FinderSource>` client component

- The hook registers the source on mount and clears it on unmount, so a route change cleans up on its own.
- Each page registers a source as follows:
  - **`PostList` (`/blog`):** registers posts with `href: /blog/<slug>` and the date or tags as `hint`.
  - **`/blog/[slug]`:** this is a server page that already fetches `posts` for prev/next. It renders `<FinderSource title="blog" items={…} />`, which takes only serializable props (label and href).
  - **`ProjectList` (`/projects`):** registers projects with an `onSelect` that sets `openId` to that project and moves focus to its row. ⚠ See open question A.
  - **Home, `/skills`, `/experience`:** register nothing, so they get the fallback.

### 4. Shared link opener: `src/lib/open-link.ts`

- Move `openLink` (internal link → `router.push`, `mailto:`, and the popup-blocked fallback for Zen and other Firefox-based browsers) out of `key-handler.tsx`.
- Both the shortcuts and the finder can then open external links the same way.

### 5. Keybinding in `src/components/key-handler.tsx`

- **Leader:** in NORMAL mode, the first `Space` calls `preventDefault()` and starts a pending leader that lasts about 1000 ms, like vim's `timeoutlen`. A second `Space` before the timeout opens the finder. Any other key, or the timeout, cancels the leader.
- **While the finder is open:** `handleKeyDown` returns early, the same way it already does for help. The finder's input handles its own keys.
- **Help overlay:** while it's open, `Space` does nothing, as now.

### 6. Overlay: `src/components/fuzzy-finder.tsx`, mounted in `layout.tsx` next to `<HelpOverlay />`

- **Shell:** the same as `HelpOverlay`: `bg-background/80` backdrop with blur, a bordered box (`border-[#4a4d66]`), and a title bar with `bg-mode-color text-background`.
  - The title bar reads `find: <source title>` on the left and `esc to close` on the right.
- **Prompt:** `> ` followed by an auto-focused input, with a match count like `3/9` on the right (Telescope-style).
- **Results:**
  - Each matched character gets the same highlight the link shortcut letters use (`bg-foreground text-background`).
  - The selected row uses `bg-[#313346]`, the focus style of the links menu.
  - When nothing matches, the list shows `no matches`.
- **Mode:** opening sets INSERT mode, so the status line turns green. Closing sets NORMAL mode.
- **Keys:**
  - `↓`/`↑` move the selection, clamped to the list. Call `preventDefault()` so the caret doesn't jump to the start or end of the input.
  - `Enter` runs `onSelect`, or else `openLink(href)`, then closes the finder.
  - `Esc` closes it. Clicking the backdrop also closes it.
- Clicking a result row also selects it. This costs almost nothing, and the trigger itself still has no mouse version.
- The finder closes on a route change (watching `usePathname`). Typing resets the selection to the first match.

### 7. Help and hints

- Add `space space` → "fuzzy find this page's items" to the motions in `help-overlay.tsx`.

### 8. Verify

- Run `bun run typecheck` and `bun run lint`.
- Run `bun run dev` and test each route in a browser:
  - `/`, `/blog`, `/blog/<slug>`, `/projects`, `/skills`, `/experience`
  - On each one: open the finder, filter, move with the keys, open an item with `Enter`, and close it with `Esc`. Check that `↓`/`↑` move the selection.
- Check that the leader times out, and that a single `Space` followed by a letter still starts `g…` shortcuts normally.
- Before writing code, read the relevant guides in `node_modules/next/dist/docs/` (as `AGENTS.md` requires).

## Decisions

- **A. Picking a project:** it expands that row, focuses it and scrolls to it. There are no `/projects/<slug>` pages.
- **B. A single `Space`:** it is now only the first half of the leader, so it no longer scrolls the page or presses a focused button. `Enter` and `j`/`k` cover those.
- **C. Hints:** the binding is listed only in the `?` help, not in each page's hint line.
- **D. Links on every page (2026-12-09):** list pages show their own items first, then the main links under a divider. Searching from a list page can therefore reach GitHub, Contact and the rest without leaving the page.
- **E. Arrows only (2026-12-09):** `Ctrl+j`/`Ctrl+k` didn't work in Zen. Both are its search-bar shortcuts on Linux; it shows "Ctrl+J again to Focus the Search Bar" and lets a second press through. `Ctrl+n` is normally reserved by browsers for a new window. So `↓`/`↑` are the only movement keys.
