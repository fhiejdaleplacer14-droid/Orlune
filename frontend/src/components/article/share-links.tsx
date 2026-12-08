"use client";

import { Check, Link2 } from "lucide-react";
import { useState } from "react";

/** Plain share links: no third-party scripts, nothing loads until the reader clicks. */
export function ShareLinks({ url, title, image }: { url: string; title: string; image?: string }) {
  const [copied, setCopied] = useState(false);

  const pinterest = new URL("https://www.pinterest.com/pin/create/button/");
  pinterest.searchParams.set("url", url);
  pinterest.searchParams.set("description", title);
  if (image) pinterest.searchParams.set("media", image);

  const links = [
    { label: "Pinterest", href: pinterest.toString() },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
    { label: "X", href: `https://x.com/intent/post?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}` },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the address bar still has the link.
    }
  };

  const itemClass =
    "inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-xs hover:border-charcoal focus-visible:outline-2 focus-visible:outline-olive";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-xs tracking-[0.15em] text-muted uppercase">Share</span>
      {links.map((link) => (
        <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className={itemClass}>
          {link.label}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ))}
      <button type="button" onClick={copy} className={itemClass}>
        {copied ? <Check aria-hidden className="size-3.5" /> : <Link2 aria-hidden className="size-3.5" />}
        {copied ? "Copied" : "Copy link"}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? "Link copied" : ""}
      </span>
    </div>
  );
}
