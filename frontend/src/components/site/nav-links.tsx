"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import type { NavItem } from "@/config/site";

interface Props {
  items: NavItem[];
  className?: string;
  linkClassName?: string;
  onNavigate?: () => void;
}

/**
 * Marks the current section with aria-current, so it is announced and styled.
 * The path is request data, so the links first render unmarked (static shell)
 * and are marked once the path is known.
 */
export function NavLinks(props: Props) {
  return (
    <Suspense fallback={<LinkList {...props} pathname={null} />}>
      <CurrentNavLinks {...props} />
    </Suspense>
  );
}

function CurrentNavLinks(props: Props) {
  return <LinkList {...props} pathname={usePathname()} />;
}

function LinkList({ items, className, linkClassName, onNavigate, pathname }: Props & { pathname: string | null }) {
  return (
    <ul className={className}>
      {items.map((item) => {
        const current = pathname !== null && (pathname === item.href || pathname.startsWith(`${item.href}/`));
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={current ? "page" : undefined}
              onClick={onNavigate}
              className={`transition-colors duration-150 hover:text-charcoal aria-[current=page]:text-charcoal ${linkClassName ?? ""}`}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
