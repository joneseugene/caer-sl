"use client";

import { useState, useTransition } from "react";
import { Badge, Button, buttonClasses, ConfirmDialog, Dialog, Icon } from "@/components/ui";
import { topicLabel } from "@/features/contact/contact-schema";
import { formatDateTime } from "@/lib/dates";
import { useChange } from "../shared/use-change";
import { deleteMessageAction, setMessageReadAction } from "./actions";
import type { MessageRow } from "./server/messages";

/** Open a message (which marks it read), reply by email, mark it new again, or delete it. */
export function MessageActions({ message }: { message: MessageRow }) {
  const { id, name, email, readAt } = message;
  const [reading, setReading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [, startTransition] = useTransition();
  const { run, pending, error, clearError } = useChange();
  const status = useChange({ toastErrors: true });
  const subject = `Re: ${topicLabel(message.topic)}`;

  function open() {
    setReading(true);
    if (!readAt) startTransition(async () => void (await setMessageReadAction(id, true)));
  }

  return (
    <div className="inline-flex items-center justify-end">
      <Button variant="ghost" size="sm" onClick={open} aria-label={`Read the message from ${name}`}>
        Read
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Delete the message from ${name}`}
        onClick={() => {
          clearError();
          setDeleting(true);
        }}
      >
        <Icon name="trash" size={18} />
      </Button>
      <Dialog
        open={reading}
        onClose={() => setReading(false)}
        placement="right"
        className="text-left"
        title={topicLabel(message.topic)}
        description={`Received ${formatDateTime(message.createdAt)}`}
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={status.pending}
              onClick={() => status.run(() => setMessageReadAction(id, false), "Marked as new", () => setReading(false))}
            >
              Mark as new
            </Button>
            <a
              href={`mailto:${email}?subject=${encodeURIComponent(subject)}`}
              className={buttonClasses({ size: "sm" })}
            >
              <Icon name="mail" size={18} /> Reply by email
            </a>
          </>
        }
      >
        <dl className="mb-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
          <dt className="text-muted">From</dt>
          <dd className="font-semibold">{name}</dd>
          <dt className="text-muted">Email</dt>
          <dd className="break-all">
            <a href={`mailto:${email}`} className="text-blue hover:underline">
              {email}
            </a>
          </dd>
          {message.organisation && (
            <>
              <dt className="text-muted">Organisation</dt>
              <dd>{message.organisation}</dd>
            </>
          )}
        </dl>
        <p className="whitespace-pre-wrap break-words rounded-lg bg-surface p-4 text-[15px] leading-relaxed">{message.message}</p>
      </Dialog>
      <ConfirmDialog
        open={deleting}
        danger
        title={`Delete the message from ${name}?`}
        confirmLabel="Delete message"
        pending={pending}
        error={error}
        onClose={() => setDeleting(false)}
        onConfirm={() => run(() => deleteMessageAction(id), "Message deleted", () => setDeleting(false))}
      >
        <p className="text-left">It can&apos;t be brought back.</p>
      </ConfirmDialog>
    </div>
  );
}

export function MessageStatus({ readAt }: { readAt: Date | null }) {
  return readAt ? <Badge>Read</Badge> : <Badge tone="yellow">New</Badge>;
}
