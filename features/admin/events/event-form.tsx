"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { RichTextEditor } from "@/components/rich-text/rich-text-editor";
import { Alert, Button, Card, Switch, TextArea, TextInput, useToast } from "@/components/ui";
import { routes } from "@/config/routes";
import { EventImage } from "@/features/events/event-image";
import type { RichNode } from "@/lib/rich-text";
import { LogoInput } from "../partners/logo-input";
import { eventPictureFit } from "../shared/fit-picture";
import { saveEventAction } from "./actions";
import { toDayInput, type EventField, type EventValues } from "./event-schema";
import type { EditableEvent } from "./server/events";

const emptyDoc: RichNode = { type: "doc", content: [{ type: "paragraph" }] };

const toValues = (e?: EditableEvent): EventValues => ({
  title: e?.title ?? "",
  summary: e?.summary ?? "",
  startsOn: toDayInput(e?.startsOn ?? null),
  endsOn: toDayInput(e?.endsOn ?? null),
  location: e?.location ?? "",
  url: e?.url ?? "",
  urlLabel: e?.urlLabel ?? "",
  imageAlt: e?.imageAlt ?? "",
});

type Problem = { message?: string; errors?: Partial<Record<string, string>> };

/** Adds an event, or edits the one given. */
export function EventForm({ event }: { event?: EditableEvent }) {
  const router = useRouter();
  const toast = useToast();
  const [values, setValues] = useState(() => toValues(event));
  const [details, setDetails] = useState<RichNode | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [active, setActive] = useState(event?.active ?? true);
  const [dirty, setDirty] = useState(false);
  const [problem, setProblem] = useState<Problem>({});
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const touch = () => setDirty(true);
  const field = (name: EventField) => ({
    value: values[name],
    error: problem.errors?.[name],
    onChange: (e: { target: { value: string } }) => {
      setValues((v) => ({ ...v, [name]: e.target.value }));
      touch();
    },
  });

  const showsImage = (event?.hasImage && !removeImage) || image;

  function save() {
    const form = new FormData();
    for (const [name, value] of Object.entries(values)) form.set(name, value);
    // Untouched, the story stays as it was.
    form.set("details", JSON.stringify(details ?? event?.details ?? emptyDoc));
    form.set("active", String(active));
    if (image) form.set("image", image);
    form.set("removeImage", String(removeImage && !image));
    startTransition(async () => {
      const result = await saveEventAction(event?.id ?? null, form);
      if (!result.ok) {
        setProblem(result);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      setDirty(false);
      if (event) toast("Event saved");
      else {
        toast("Event added");
        router.replace(routes.admin.event(result.data));
      }
    });
  }

  return (
    <div className="flex max-w-4xl flex-col gap-5">
      {problem.message && <Alert tone="error">{problem.message}</Alert>}

      <Card className="flex flex-col gap-5">
        <h2 className="text-base font-semibold">About the event</h2>
        <TextInput label="Title" required autoComplete="off" maxLength={160} {...field("title")} />
        <TextArea
          label="Short description"
          required
          rows={3}
          maxLength={300}
          hint="One or two sentences, shown on the event's card."
          {...field("summary")}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput type="date" label="Date" hint="For an event over several days, the first day." required {...field("startsOn")} />
          <TextInput type="date" label="Last day (optional)" hint="Leave empty for a one-day event." {...field("endsOn")} />
        </div>
        <TextInput label="Place (optional)" autoComplete="off" placeholder="e.g. Freetown" maxLength={160} {...field("location")} />
      </Card>

      <Card className="flex flex-col gap-5">
        <h2 className="text-base font-semibold">Picture</h2>
        <LogoInput
          label="Picture"
          required={false}
          hint="Optional. A wide photo, at least 1000 px across, works best. Big photos are resized for you."
          previewClassName="aspect-[16/10] h-40 max-w-full rounded-md object-cover object-[50%_35%]"
          fit={eventPictureFit}
          file={image}
          current={event && showsImage && <EventImage event={event} className="aspect-[16/10] h-40 max-w-full rounded-md" />}
          error={problem.errors?.image}
          onChange={(file, imageProblem) => {
            setImage(file);
            if (file) setRemoveImage(false);
            setProblem((p) => ({ ...p, errors: { ...p.errors, image: imageProblem } }));
            touch();
          }}
        />
        {showsImage && (
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => {
              setImage(null);
              setRemoveImage(true);
              touch();
            }}
          >
            Remove picture
          </Button>
        )}
        <TextInput
          label="What the picture shows (optional)"
          hint="Read out to people who can't see it, e.g. “Students at the climate workshop in Bo”."
          autoComplete="off"
          maxLength={200}
          {...field("imageAlt")}
        />
      </Card>

      <Card className="flex flex-col gap-5">
        <div>
          <h2 className="text-base font-semibold">Full story (optional)</h2>
          <p className="text-sm text-muted">What happened, who took part, and what came of it. Shown on the event&apos;s own page.</p>
        </div>
        <RichTextEditor
          label="Full story"
          content={event?.details ?? emptyDoc}
          stickyClassName="sm:top-16"
          onChange={(doc) => {
            setDetails(doc);
            touch();
          }}
        />
      </Card>

      <Card className="flex flex-col gap-5">
        <h2 className="text-base font-semibold">Link (optional)</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput label="Web address" type="url" autoComplete="off" placeholder="e.g. www.example.org/report" {...field("url")} />
          <TextInput label="Button text" autoComplete="off" placeholder="Find out more" maxLength={40} {...field("urlLabel")} />
        </div>
        <p className="-mt-2 text-sm text-muted">For example the report, photo album or news story.</p>
      </Card>

      <div className="sticky bottom-0 z-[5] -mx-1 flex flex-wrap items-center justify-end gap-x-4 gap-y-3 border-t border-line bg-white/95 px-1 py-3 backdrop-blur">
        <div className="mr-auto">
          <Switch
            label="Show on the website"
            checked={active}
            onChange={(on) => {
              setActive(on);
              touch();
            }}
          />
        </div>
        <Button variant="outline" size="sm" onClick={() => router.push(routes.admin.events)}>
          {dirty ? "Cancel" : "Back"}
        </Button>
        <Button size="sm" disabled={pending || (!!event && !dirty)} onClick={save}>
          {pending ? "Saving…" : event ? "Save" : "Add event"}
        </Button>
      </div>
    </div>
  );
}
