import { CloudOff } from "lucide-react";

/** Calm message for when the API cannot be reached. Never a stack trace. */
export function Unavailable({ what = "This page" }: { what?: string }) {
  return (
    <div role="status" className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
      <CloudOff aria-hidden className="size-6 text-olive" />
      <p className="mt-4 font-serif text-2xl">{what} is temporarily unavailable</p>
      <p className="mt-2 text-sm text-muted">We could not load it just now. Please try again in a minute.</p>
    </div>
  );
}
