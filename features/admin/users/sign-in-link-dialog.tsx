"use client";

import { useState } from "react";
import { Button, Dialog, Icon, TextInput } from "@/components/ui";

export type SignInLink = { name: string; url: string };

/** Shows a one-time link, once: only its hash is stored, so it can't be looked up again. */
export function SignInLinkDialog({ link, onClose }: { link: SignInLink | null; onClose: () => void }) {
  const [copied, setCopied] = useState<string | null>(null);
  const done = copied !== null && copied === link?.url;
  return (
    <Dialog
      open={link !== null}
      onClose={onClose}
      className="text-left"
      title={`Send this link to ${link?.name ?? ""}`}
      footer={
        <Button variant="outline" size="sm" onClick={onClose}>
          Done
        </Button>
      }
    >
      {link && (
        <div className="flex flex-col gap-4 text-[15px]">
          <p>They open it to choose a password, then sign in with their email. It works once, within 7 days.</p>
          <TextInput label="Link" readOnly value={link.url} onFocus={(e) => e.target.select()} />
          <Button
            size="sm"
            className="self-start"
            onClick={() =>
              navigator.clipboard.writeText(link.url).then(
                () => setCopied(link.url),
                // The link is on screen to copy by hand.
                () => setCopied(null),
              )
            }
          >
            <Icon name={done ? "check" : "copy"} size={18} /> {done ? "Copied" : "Copy link"}
          </Button>
          <p className="rounded-lg bg-yellow-soft px-4 py-3 text-sm">
            The link isn&apos;t emailed for you, and you can&apos;t see it again after closing this. Whoever has it can sign in as
            this person, so send it only to them.
          </p>
        </div>
      )}
    </Dialog>
  );
}
