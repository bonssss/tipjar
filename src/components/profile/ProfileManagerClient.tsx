"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import { addSocialLinkAction, deleteSocialLinkAction, updateProfileAction } from "@/actions/profile";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";

interface Profile {
  displayName: string;
  username: string;
  avatarUrl: string;
  bio: string;
  location: string;
  website: string;
  github: string;
  linkedin: string;
  twitter: string;
}

export function ProfileManagerClient({
  profile,
  links,
}: {
  profile: Profile;
  links: { id: string; url: string; label: string }[];
}) {
  const toast = useToast();
  const [form, setForm] = React.useState(profile);
  const [busy, start] = React.useTransition();

  const bind = (key: keyof Profile) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  const run = (action: () => Promise<{ success: boolean; error?: string }>, done: string, after?: () => void) =>
    start(async () => {
      try {
        const res = await action();
        toast(res.success ? done : (res.error ?? "That didn't save. Try again."), res.success ? "success" : "error");
        if (res.success) after?.();
      } catch {
        toast("We couldn't reach the server. Try again.", "error");
      }
    });

  return (
    <div className="grid items-start gap-5 px-4 pt-7 sm:px-8 lg:grid-cols-[1fr_20rem]">
      <form
        className="panel space-y-5 p-6"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => updateProfileAction(form), "Profile saved.");
        }}
      >
        <div className="flex items-end gap-4">
          <Avatar src={form.avatarUrl || null} name={form.displayName} className="size-20 text-2xl" />
          <div className="flex-1">
            <Field label="Picture address" hint="Paste a link to an image.">
              <Input type="url" maxLength={500} placeholder="https://" {...bind("avatarUrl")} />
            </Field>
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Name">
            <Input required minLength={2} maxLength={60} {...bind("displayName")} />
          </Field>
          <Field label="Username" hint="Changing it breaks links and QR codes you've shared.">
            <Input required minLength={3} maxLength={30} pattern="[a-zA-Z0-9_\-]+" autoCapitalize="none" {...bind("username")} />
          </Field>
        </div>
        <Field label="About you" hint={`${form.bio.length} of 500 characters`}>
          <Textarea maxLength={500} rows={4} {...bind("bio")} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Location">
            <Input maxLength={100} {...bind("location")} />
          </Field>
          <Field label="Website">
            <Input type="url" placeholder="https://" {...bind("website")} />
          </Field>
          <Field label="GitHub username">
            <Input {...bind("github")} />
          </Field>
          <Field label="X username">
            <Input {...bind("twitter")} />
          </Field>
          <Field label="LinkedIn username">
            <Input {...bind("linkedin")} />
          </Field>
        </div>
        <Button type="submit" disabled={busy}>Save profile</Button>
      </form>

      <section className="panel p-6">
        <h2 className="text-2xl font-bold">More links</h2>
        {links.length > 0 && (
          <ul className="mt-3 divide-y divide-border">
            {links.map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="font-semibold capitalize">{l.label}</p>
                  <p className="truncate text-sm text-muted-foreground">{l.url}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={busy}
                  aria-label={`Remove ${l.label}`}
                  onClick={() => run(() => deleteSocialLinkAction(l.id), "Link removed.")}
                >
                  <Trash2 className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const el = e.currentTarget;
            const { label, url } = Object.fromEntries(new FormData(el));
            run(() => addSocialLinkAction({ platform: "link", label, url }), "Link added.", () => el.reset());
          }}
        >
          <Field label="Label">
            <Input name="label" required maxLength={50} placeholder="YouTube" />
          </Field>
          <Field label="Address">
            <Input name="url" type="url" required placeholder="https://" />
          </Field>
          <Button type="submit" variant="outline" disabled={busy}>Add link</Button>
        </form>
      </section>
    </div>
  );
}
