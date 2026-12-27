import { useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Plus } from "lucide-react";
import { resolveMediaSrc, STORAGE_PREFIX, VIDEO_BUCKET } from "@/app/components/useSiteMedia";
import { useToast } from "@/app/components/ui/Toast";
import { supabase } from "@/lib/supabase-client";
import { insert, remove, update, useSave, useSiteMediaList, type SiteMedia } from "../data";
import {
  Button,
  buttonClass,
  Card,
  ConfirmButton,
  Empty,
  Field,
  FormDialog,
  inputClass,
  Loaded,
  PageHeader,
  Pill,
} from "../ui";

const KINDS = {
  reel: {
    tab: "Reels",
    one: "reel",
    accept: "video/mp4,video/webm,video/quicktime",
    empty: "No reels added, so the site shows its built-in ones.",
  },
  creative: {
    tab: "Ad images",
    one: "ad image",
    accept: "image/*",
    empty: "No ad images added, so the site shows its built-in ones.",
  },
  brand: {
    tab: "Client logos",
    one: "client",
    accept: "image/*",
    empty: "No clients added, so the site leaves out its “Trusted by” strip.",
  },
};
type Kind = keyof typeof KINDS;

export default function WebsiteView() {
  const media = useSiteMediaList();
  const save = useSave();
  const [kind, setKind] = useState<Kind>("reel");
  const [editing, setEditing] = useState<SiteMedia | "new" | null>(null);

  return (
    <>
      <PageHeader title="Website">
        <a className={buttonClass()} href="/" target="_blank" rel="noreferrer">
          <ExternalLink className="h-4 w-4" aria-hidden /> Open the site
        </a>
        <Button look="primary" onClick={() => setEditing("new")}>
          <Plus className="h-4 w-4" aria-hidden /> Add {KINDS[kind].one}
        </Button>
      </PageHeader>
      <p className="mb-4 text-sm text-neutral-600">
        The videos, images and client names on the public home page.
      </p>
      <div role="group" aria-label="Show" className="mb-4 flex gap-1">
        {(Object.keys(KINDS) as Kind[]).map((k) => (
          <Button
            key={k}
            look="quiet"
            aria-pressed={kind === k}
            className={kind === k ? "bg-neutral-200" : ""}
            onClick={() => setKind(k)}
          >
            {KINDS[k].tab}
          </Button>
        ))}
      </div>

      <Loaded query={media}>
        {(all) => {
          const shown = all.filter((m) => m.kind === kind);
          const nextOrder = Math.max(0, ...shown.map((m) => m.sort_order)) + 10;
          const move = (index: number, by: 1 | -1) => {
            const order = [...shown];
            [order[index], order[index + by]] = [order[index + by], order[index]];
            save.mutate({
              run: () =>
                Promise.all(
                  order
                    .map((m, i) => ({ m, sort_order: (i + 1) * 10 }))
                    .filter(({ m, sort_order }) => m.sort_order !== sort_order)
                    .map(({ m, sort_order }) => update("site_media", m.id, { sort_order })),
                ),
            });
          };
          return (
            <>
              <Card>
                {shown.length === 0 ? (
                  <Empty>{KINDS[kind].empty}</Empty>
                ) : (
                  <ul className="divide-y divide-neutral-200 text-sm">
                    {shown.map((m, index) => (
                      <li key={m.id} className="flex flex-wrap items-center gap-3 p-3">
                        <Preview kind={kind} src={resolveMediaSrc(m.src)} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{m.title || "No title"}</p>
                          <p className="truncate text-neutral-600">{m.subtitle}</p>
                        </div>
                        {!m.is_published && <Pill>Hidden</Pill>}
                        <Button
                          look="quiet"
                          aria-label={`Move ${m.title} up`}
                          disabled={index === 0 || save.isPending}
                          onClick={() => move(index, -1)}
                        >
                          <ArrowUp className="h-4 w-4" aria-hidden />
                        </Button>
                        <Button
                          look="quiet"
                          aria-label={`Move ${m.title} down`}
                          disabled={index === shown.length - 1 || save.isPending}
                          onClick={() => move(index, 1)}
                        >
                          <ArrowDown className="h-4 w-4" aria-hidden />
                        </Button>
                        <Button
                          onClick={() =>
                            save.mutate({
                              run: () =>
                                update("site_media", m.id, { is_published: !m.is_published }),
                            })
                          }
                        >
                          {m.is_published ? "Hide" : "Show"}
                        </Button>
                        <Button onClick={() => setEditing(m)}>Edit</Button>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
              {editing && (
                <MediaForm
                  kind={kind}
                  item={editing === "new" ? null : editing}
                  nextOrder={nextOrder}
                  onClose={() => setEditing(null)}
                />
              )}
            </>
          );
        }}
      </Loaded>
    </>
  );
}

function Preview({ kind, src }: { kind: Kind; src: string }) {
  const box = "h-16 w-12 shrink-0 rounded-md bg-neutral-100 object-cover";
  if (!src) return <div className={box} />;
  if (kind === "reel") return <video className={box} src={src} muted preload="metadata" />;
  return <img className={`${box} ${kind === "brand" ? "object-contain" : ""}`} src={src} alt="" />;
}

const deleteFile = async (src: string) => {
  if (!src.startsWith(STORAGE_PREFIX)) return;
  const { error } = await supabase.storage
    .from(VIDEO_BUCKET)
    .remove([src.slice(STORAGE_PREFIX.length)]);
  // The item is already gone from the site; a leftover file is only clutter.
  if (error) console.warn("The old file couldn't be deleted:", error.message);
};

function MediaForm({
  kind,
  item,
  nextOrder,
  onClose,
}: {
  kind: Kind;
  item: SiteMedia | null;
  nextOrder: number;
  onClose: () => void;
}) {
  const save = useSave();
  const toast = useToast();
  const isUpload = item?.src.startsWith(STORAGE_PREFIX) ?? false;
  const [title, setTitle] = useState(item?.title ?? "");
  const [subtitle, setSubtitle] = useState(item?.subtitle ?? "");
  const [link, setLink] = useState(isUpload ? "" : (item?.src ?? ""));
  const [file, setFile] = useState<File | null>(null);

  const submit = () => {
    if (kind !== "brand" && !file && !link.trim() && !isUpload) {
      toast.error("Choose a file or paste a link.");
      return;
    }
    save.mutate({
      run: async () => {
        let src = link.trim() || (isUpload ? item!.src : "");
        if (file) {
          const name = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-60);
          const path = `${Date.now()}-${name}`;
          const { error } = await supabase.storage.from(VIDEO_BUCKET).upload(path, file);
          if (error) throw new Error(`The file couldn't be uploaded: ${error.message}`);
          src = STORAGE_PREFIX + path;
        }
        const row = { title: title.trim(), subtitle: subtitle.trim(), src };
        if (item) {
          await update("site_media", item.id, row);
          if (item.src !== src) await deleteFile(item.src);
        } else {
          await insert("site_media", { ...row, kind, sort_order: nextOrder });
        }
        onClose();
      },
      done: "The website is updated",
    });
  };

  return (
    <FormDialog
      title={`${item ? "Edit" : "Add"} ${KINDS[kind].one}`}
      submit="Save"
      busy={save.isPending}
      onSubmit={submit}
      onClose={onClose}
    >
      <Field label={kind === "brand" ? "Client name" : "Title"}>
        {(id) => (
          <input
            id={id}
            required
            className={inputClass}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        )}
      </Field>
      {kind === "reel" && (
        <Field label="Caption" hint="Only quote numbers you can back up.">
          {(id) => (
            <input
              id={id}
              className={inputClass}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
            />
          )}
        </Field>
      )}
      <Field
        label={kind === "brand" ? "Logo file (optional)" : "File"}
        hint={isUpload ? "Leave empty to keep the current file." : undefined}
      >
        {(id) => (
          <input
            id={id}
            type="file"
            accept={KINDS[kind].accept}
            className={inputClass}
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        )}
      </Field>
      <Field label="Or a link to it">
        {(id) => (
          <input
            id={id}
            type="url"
            placeholder="https://"
            className={inputClass}
            value={link}
            onChange={(e) => setLink(e.target.value)}
          />
        )}
      </Field>
      {item && (
        <ConfirmButton
          question="Remove it from the website for good?"
          onConfirm={() =>
            save.mutate({
              run: async () => {
                await remove("site_media", item.id);
                await deleteFile(item.src);
                onClose();
              },
            })
          }
        >
          Delete
        </ConfirmButton>
      )}
    </FormDialog>
  );
}
