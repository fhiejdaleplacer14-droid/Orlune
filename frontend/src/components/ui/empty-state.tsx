import Link from "next/link";

export function EmptyState({ title, message, action }: {
  title: string;
  message?: string;
  action?: { label: string; href: string };
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
      <p className="font-serif text-2xl">{title}</p>
      {message && <p className="mt-2 text-sm text-muted">{message}</p>}
      {action && (
        <Link
          href={action.href}
          className="mt-6 rounded-full border border-line bg-white px-5 py-2.5 text-sm hover:border-charcoal"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
