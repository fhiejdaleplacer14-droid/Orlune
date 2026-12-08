"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, type ComponentType, type ReactNode } from "react";
import {
  BarChart3,
  Building2,
  ExternalLink,
  FileText,
  FolderTree,
  Handshake,
  Images,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  Package,
  Settings,
  Store,
  Tags,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import type { Paginated, ContactMessage } from "@/lib/admin/types";
import { useAdminQuery } from "@/lib/admin/use-admin-query";
import { useAdminSession } from "./admin-session";
import { MESSAGES_CHANGED } from "./messages";

type NavItem = { href: string; label: string; icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>; count?: number };

const overview: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
];

const content: NavItem[] = [
  { href: "/admin/articles", label: "Articles", icon: FileText },
  { href: "/admin/collections", label: "Collections", icon: Layers },
  { href: "/admin/tags", label: "Tags", icon: Tags },
  { href: "/admin/media", label: "Media library", icon: Images },
];

const catalog: NavItem[] = [
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/brands", label: "Brands", icon: Building2 },
];

const affiliates: NavItem[] = [
  { href: "/admin/merchants", label: "Merchants", icon: Store },
  { href: "/admin/affiliate-programs", label: "Programs", icon: Handshake },
];

function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <ul className="flex flex-col gap-0.5">
      {items.map(({ href, label, icon: Icon, count }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-olive ${
                active ? "bg-beige font-medium text-charcoal" : "text-muted hover:bg-beige/60 hover:text-charcoal"
              }`}
            >
              <Icon className="size-4" aria-hidden />
              <span className="flex-1">{label}</span>
              {count ? (
                <span className="rounded-full bg-olive px-2 py-0.5 text-xs font-medium text-ivory">
                  {count}
                  <span className="sr-only"> unread</span>
                </span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function NavGroup({ title, items }: { title?: string; items: NavItem[] }) {
  return (
    <div>
      {title && <p className="mb-1 px-3 text-xs tracking-wide text-muted uppercase">{title}</p>}
      <Suspense>
        <NavLinks items={items} />
      </Suspense>
    </div>
  );
}

/** Settings and the inbox are admin-only; the inbox shows how many messages are unread. */
function SiteGroup() {
  const unread = useAdminQuery<Paginated<ContactMessage> & { unread_count: number }>("/contact-messages?unread=1&per_page=1");
  const count = unread.status === "success" ? unread.data.unread_count : 0;
  const { reload } = unread;

  useEffect(() => {
    window.addEventListener(MESSAGES_CHANGED, reload);
    return () => window.removeEventListener(MESSAGES_CHANGED, reload);
  }, [reload]);

  return (
    <NavGroup
      title="Site"
      items={[
        { href: "/admin/messages", label: "Messages", icon: Mail, count },
        { href: "/admin/settings", label: "Settings", icon: Settings },
      ]}
    />
  );
}

/** Admin layout with its own navigation (brief §5). */
export function AdminShell({ children }: { children: ReactNode }) {
  const { user, isAdmin, signOut } = useAdminSession();

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="flex shrink-0 flex-col gap-6 border-b border-line bg-white p-4 md:sticky md:top-0 md:h-screen md:w-60 md:overflow-y-auto md:border-r md:border-b-0">
        <Link href="/admin" className="flex items-center gap-2 px-3 pt-2">
          <span className="font-serif text-lg font-medium tracking-[0.3em]">{siteConfig.name}</span>
          <span className="text-xs text-muted">Admin</span>
        </Link>

        <nav aria-label="Admin" className="flex flex-col gap-5">
          <NavGroup items={overview} />
          <NavGroup title="Content" items={content} />
          <NavGroup title="Catalog" items={catalog} />
          {isAdmin && <NavGroup title="Affiliates" items={affiliates} />}
          {isAdmin && <SiteGroup />}
        </nav>

        <div className="mt-auto border-t border-line px-3 pt-4 text-sm">
          <a
            href="/"
            target="_blank"
            rel="noopener"
            className="mb-3 flex items-center gap-2 text-muted transition-colors duration-150 hover:text-charcoal"
          >
            <ExternalLink className="size-4" aria-hidden />
            View site
          </a>
          <p className="font-medium">{user.name}</p>
          <p className="text-xs text-muted capitalize">{user.role}</p>
          <button
            type="button"
            onClick={signOut}
            className="mt-3 flex items-center gap-2 text-muted transition-colors duration-150 hover:text-charcoal"
          >
            <LogOut className="size-4" aria-hidden />
            Sign out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-6 py-8 md:px-10">{children}</main>
    </div>
  );
}
