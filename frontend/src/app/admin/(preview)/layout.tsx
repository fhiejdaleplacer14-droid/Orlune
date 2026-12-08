import Link from "next/link";
import { AdminSession } from "@/components/admin/admin-session";

/** Full-width previews: the signed-in check without the admin navigation, under a clear banner. */
export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminSession>
      <div className="sticky top-0 z-30 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-charcoal px-5 py-2.5 text-center text-sm text-ivory">
        <p>
          <strong className="font-medium">Preview</strong> · the last saved version. Readers can’t see drafts or scheduled articles yet.
        </p>
        <Link href="/admin/articles" className="underline underline-offset-2 hover:text-beige">
          Back to articles
        </Link>
      </div>
      <div className="pb-24">{children}</div>
    </AdminSession>
  );
}
