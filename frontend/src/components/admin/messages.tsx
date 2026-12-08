"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Mail } from "lucide-react";
import { adminApi, errorMessage } from "@/lib/admin/client";
import type { ContactMessage } from "@/lib/admin/types";
import { Cell, LoadRecord, ResourceTable, useDelete } from "./resource";
import { Badge, Button, ConfirmButton, EmptyState, LinkButton, Notice, PageHeader } from "./ui";

export const TOPIC_LABELS: Record<ContactMessage["topic"], string> = {
  general: "General",
  product_suggestion: "Product suggestion",
  correction: "Correction",
  partnership: "Partnership",
};

/** Tells the sidebar's unread badge to refresh after a message is read, unread or deleted. */
export const MESSAGES_CHANGED = "orlune:messages-changed";
function announceChange(): void {
  window.dispatchEvent(new Event(MESSAGES_CHANGED));
}

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" });

export function MessageList() {
  const [unreadOnly, setUnreadOnly] = useState(false);
  const { notice, remove } = useDelete("/contact-messages");

  return (
    <>
      <PageHeader title="Messages" description="Sent through the contact form. Reply from your own email; messages stay here until you delete them." />
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter messages">
        <Button type="button" variant={unreadOnly ? "secondary" : "primary"} aria-pressed={!unreadOnly} onClick={() => setUnreadOnly(false)}>
          All
        </Button>
        <Button type="button" variant={unreadOnly ? "primary" : "secondary"} aria-pressed={unreadOnly} onClick={() => setUnreadOnly(true)}>
          Unread
        </Button>
      </div>
      {notice && (
        <div className="mb-4">
          <Notice>{notice}</Notice>
        </div>
      )}
      <ResourceTable<ContactMessage>
        endpoint="/contact-messages"
        filters={unreadOnly ? "&unread=1" : ""}
        searchPlaceholder="Search name, email or message"
        head={["From", "Topic", "Message", "Received", ""]}
        empty={<EmptyState title={unreadOnly ? "All caught up" : "No messages yet"}>{unreadOnly ? "Every message has been read." : undefined}</EmptyState>}
        row={(message, reload) => (
          <tr key={message.id} className={message.read_at ? "" : "bg-ivory"}>
            <Cell>
              <Link href={`/admin/messages/${message.id}`} className={`hover:text-olive ${message.read_at ? "" : "font-semibold"}`}>
                {message.name}
                {!message.read_at && <span className="sr-only"> (unread)</span>}
              </Link>
              <p className="text-xs text-muted">{message.email}</p>
            </Cell>
            <Cell>{TOPIC_LABELS[message.topic]}</Cell>
            <Cell className="max-w-md">
              <p className="line-clamp-2 text-muted">{message.message}</p>
            </Cell>
            <Cell className="whitespace-nowrap text-muted">{dateFormat.format(new Date(message.created_at))}</Cell>
            <Cell className="text-right">
              <ConfirmButton
                label="Delete"
                confirmLabel="Delete message"
                onConfirm={async () => {
                  await remove(message.id, reload);
                  announceChange();
                }}
              />
            </Cell>
          </tr>
        )}
      />
    </>
  );
}

export function MessageDetail({ id }: { id: string }) {
  return <LoadRecord<ContactMessage> path={`/contact-messages/${id}`}>{(message) => <MessageView message={message} />}</LoadRecord>;
}

function MessageView({ message: initial }: { message: ContactMessage }) {
  const router = useRouter();
  const [message, setMessage] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Opening the message marked it read on the server.
  useEffect(() => {
    announceChange();
  }, []);

  async function toggleRead() {
    setBusy(true);
    setError(null);
    try {
      const { data } = await adminApi.put<{ data: ContactMessage }>(`/contact-messages/${message.id}`, { read: !message.read_at });
      setMessage(data);
      announceChange();
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  const subject = `Re: your message to ORLUNE (${TOPIC_LABELS[message.topic].toLowerCase()})`;

  return (
    <>
      <PageHeader
        title={message.name}
        description={`${message.email} · ${dateFormat.format(new Date(message.created_at))}`}
        actions={
          <LinkButton href="/admin/messages" variant="secondary">
            <ArrowLeft className="size-4" aria-hidden />
            All messages
          </LinkButton>
        }
      />
      <div className="flex max-w-3xl flex-col gap-6">
        <div className="flex items-center gap-2">
          <Badge value={TOPIC_LABELS[message.topic]} />
          {!message.read_at && <Badge value="unread" />}
        </div>
        <div className="rounded-lg border border-line bg-white p-6 text-[15px] leading-relaxed whitespace-pre-wrap">{message.message}</div>
        {error && <Notice>{error}</Notice>}
        <div className="flex flex-wrap gap-2">
          <a
            href={`mailto:${message.email}?subject=${encodeURIComponent(subject)}`}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-charcoal px-4 py-2 text-sm font-medium text-ivory transition-colors duration-150 hover:bg-charcoal/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive"
          >
            <Mail className="size-4" aria-hidden />
            Reply by email
          </a>
          <Button type="button" variant="secondary" busy={busy} onClick={toggleRead}>
            Mark as {message.read_at ? "unread" : "read"}
          </Button>
          <ConfirmButton
            label="Delete"
            confirmLabel="Delete message"
            onConfirm={async () => {
              try {
                await adminApi.delete(`/contact-messages/${message.id}`);
                announceChange();
                router.push("/admin/messages");
              } catch (failure) {
                setError(errorMessage(failure));
              }
            }}
          />
        </div>
      </div>
    </>
  );
}
