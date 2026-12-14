"use client";

import { useState, type ReactNode } from "react";
import { Dialog } from "@/components/ui";
import { useQuery } from "./query-provider";

type QueryDialogProps = { param: string; title: ReactNode; description?: ReactNode; children: ReactNode };

/** A dialog that is open while its URL parameter is set. Closing removes it. */
export function QueryDialog({ param, title, description, children }: QueryDialogProps) {
  const { update } = useQuery();
  const [open, setOpen] = useState(true);
  return (
    <Dialog
      open={open}
      title={title}
      description={description}
      onClose={() => {
        setOpen(false); // Close at once; the URL catches up.
        update({ [param]: null }, { keepPage: true, replace: true });
      }}
    >
      {children}
    </Dialog>
  );
}
