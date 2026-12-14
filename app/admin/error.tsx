"use client";

import { useEffect } from "react";
import { Button, Card, EmptyState } from "@/components/ui";

export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <Card padding="none">
      <EmptyState title="This page couldn't load" action={<Button size="sm" onClick={retry}>Try again</Button>}>
        The database may be busy or out of reach. Nothing has been lost.
      </EmptyState>
    </Card>
  );
}
