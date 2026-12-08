export function PageHeader({ eyebrow, title, description, children }: {
  eyebrow?: string;
  title: string;
  description?: string | null;
  children?: React.ReactNode;
}) {
  return (
    <header className="max-w-2xl">
      {eyebrow && <p className="text-xs font-medium tracking-[0.2em] text-olive uppercase">{eyebrow}</p>}
      <h1 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">{title}</h1>
      {description && <p className="mt-3 leading-relaxed text-muted">{description}</p>}
      {children}
    </header>
  );
}

/** Standard page width and top spacing for the public site. */
export function PageContainer({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-5 pt-12 sm:px-8 sm:pt-16 ${className}`}>{children}</div>;
}
