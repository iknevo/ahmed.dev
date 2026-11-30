"use client";

import { Check, Copy } from "lucide-react";
import { type HTMLAttributes, useRef, useState } from "react";

export function CodeBlock({ className = "", ...props }: HTMLAttributes<HTMLPreElement>) {
  const [copied, setCopied] = useState(false);
  const preRef = useRef<HTMLPreElement>(null);

  async function handleCopy() {
    const text = preRef.current?.textContent ?? "";
    if (!text.trim()) return;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy code", err);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={copied ? "Copied" : "Copy code"}
        onClick={handleCopy}
        className="text-foreground/60 hover:text-foreground absolute top-2 right-2 flex size-8 items-center justify-center border border-[#313346] hover:bg-[#313346] focus:bg-[#313346] focus:outline-none"
      >
        {copied ? <Check size={16} className="text-insert" /> : <Copy size={16} />}
      </button>

      <pre
        {...props}
        ref={preRef}
        className={`overflow-x-auto border border-[#313346] bg-[#0d0e12]! px-4! py-8! font-mono text-sm! leading-relaxed whitespace-pre sm:px-6! sm:py-5! md:text-[0.95rem]! ${className}`}
      />
    </div>
  );
}
