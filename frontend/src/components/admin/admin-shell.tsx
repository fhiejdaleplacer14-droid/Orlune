"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { Boxes, Building2, FolderTree, Handshake, Images, LayoutDashboard, LogOut, Package, Store } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useAdminSession } from "./admin-session";

const catalog = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/brands", label: "Brands", icon: Building2 },
  { href: "/admin/media", label: "Media library", icon: Images },
];

const affiliates = [
  { href: "/admin/merchants", label: "Merchants", icon: Store },
  { href: "/admin/affiliate-programs", label: "Programs", icon: Handshake },
];

function NavLinks({ items }: { items: typeof catalog }) {
  const pathname = usePathname();
  return (
    <ul className="flex flex-col gap-0.5">
      {items.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors duration-150 ${
                active ? "bg-beige font-medium text-charcoal" : "text-muted hover:bg-beige/60 hover:text-charcoal"
              }`}
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Admin layout with its own navigation (brief §5). */
export function AdminShell({ children }: { children: ReactNode }) {
  const { user, isAdmin, signOut } = useAdminSession();

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="flex shrink-0 flex-col gap-6 border-b border-line bg-white p-4 md:sticky md:top-0 md:h-screen md:w-60 md:border-r md:border-b-0">
        <Link href="/admin" className="flex items-center gap-2 px-3 pt-2">
          <span className="font-serif text-lg font-medium tracking-[0.3em]">{siteConfig.name}</span>
          <span className="text-xs text-muted">Admin</span>
        </Link>

        <nav aria-label="Admin" className="flex flex-col gap-6">
          <Suspense>
            <NavLinks items={catalog} />
          </Suspense>
          {isAdmin && (
            <div>
              <p className="mb-1 flex items-center gap-2 px-3 text-xs tracking-wide text-muted uppercase">
                <Boxes className="size-3.5" aria-hidden />
                Affiliates
              </p>
              <Suspense>
                <NavLinks items={affiliates} />
              </Suspense>
            </div>
          )}
        </nav>

        <div className="mt-auto border-t border-line px-3 pt-4 text-sm">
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
