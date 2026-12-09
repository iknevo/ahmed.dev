"use client";

import { backShortcut, links } from "@/config/links";
import { useModeStore } from "@/state/mode-store";

const motions = [
  { keys: "j / k", action: "move selection down / up (scroll on pages without a list)" },
  { keys: "enter", action: "open the selected item" },
  { keys: "esc", action: "clear selection / cancel a shortcut" },
  { keys: backShortcut, action: "go back up one level" },
  { keys: "space space", action: "fuzzy find this page's items (posts, projects or links)" },
  { keys: "ctrl-j / ctrl-k", action: "move down / up in the finder (arrows work too)" },
  { keys: "?", action: "toggle this help" },
];

/** Vim :help-style list of every keybinding, toggled with "?" (see key-handler). */
export function HelpOverlay() {
  const isOpen = useModeStore((state) => state.isHelpOpen);
  const setHelpOpen = useModeStore((state) => state.setHelpOpen);

  if (!isOpen) return null;

  return (
    <div
      className="bg-background/80 fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      onClick={() => setHelpOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-title"
        onClick={(event) => event.stopPropagation()}
        className="bg-background flex max-h-full w-full max-w-2xl flex-col border border-[#4a4d66]"
      >
        <p
          id="help-title"
          className="bg-mode-color text-background flex justify-between px-3 py-1 text-sm lg:text-base"
        >
          <span className="font-bold">help.txt</span>
          <span>esc / q to close</span>
        </p>

        <div className="flex flex-col gap-6 overflow-y-auto p-4 text-sm lg:text-base">
          <HelpSection title="motions" rows={motions} />
          <HelpSection
            title="go to"
            rows={links.map(({ shortcut, label }) => ({ keys: shortcut, action: label }))}
          />
        </div>
      </div>
    </div>
  );
}

function HelpSection({ title, rows }: { title: string; rows: { keys: string; action: string }[] }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-normal"># {title}</h2>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5">
        {rows.map(({ keys, action }) => (
          <div key={keys} className="contents">
            <dt className="text-normal whitespace-nowrap">{keys}</dt>
            <dd className="text-foreground/80">{action}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
