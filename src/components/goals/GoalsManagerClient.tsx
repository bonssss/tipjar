"use client";

import * as React from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { createGoalAction, deleteGoalAction, updateGoalAction } from "@/actions/goals";
import { Azmari } from "@/components/shared/azmari";
import { NoteStrip } from "@/components/shared/notes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { formatCurrency, formatDate } from "@/lib/utils";

interface Goal {
  id: string;
  title: string;
  description: string | null;
  target: number;
  current: number;
  currency: string;
  deadline: string | null;
  status: string;
}

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Active",
  COMPLETED: "Reached",
  PAUSED: "Paused",
  CANCELLED: "Cancelled",
};

export function GoalsManagerClient({ goals, currency }: { goals: Goal[]; currency: string }) {
  const toast = useToast();
  const [editing, setEditing] = React.useState<Goal | "new" | null>(null);
  const [deleting, setDeleting] = React.useState<Goal | null>(null);
  const [busy, start] = React.useTransition();
  const goal = editing === "new" ? null : editing;

  const run = (action: () => Promise<{ success: boolean; error?: string }>, done: string, close: () => void) =>
    start(async () => {
      try {
        const res = await action();
        toast(res.success ? done : (res.error ?? "That didn't save. Try again."), res.success ? "success" : "error");
        if (res.success) close();
      } catch {
        toast("We couldn't reach the server. Try again.", "error");
      }
    });

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const values = { status: "ACTIVE", ...Object.fromEntries(new FormData(e.currentTarget)) };
    if (goal) run(() => updateGoalAction(goal.id, values), "Goal updated.", () => setEditing(null));
    else run(() => createGoalAction(values), "Goal added to your page.", () => setEditing(null));
  };

  return (
    <div className="px-4 pt-3 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-[56ch] text-lg text-muted-foreground">
          Your newest active goal shows on your page, and new tips count toward it.
        </p>
        <Button onClick={() => setEditing("new")}>
          <Plus className="size-5" /> New goal
        </Button>
      </div>

      {goals.length === 0 ? (
        <div className="panel mt-7 px-6 py-12 text-center">
          <Azmari className="mx-auto max-w-56" />
          <h2 className="mt-6 text-2xl font-bold">What are you saving for?</h2>
          <p className="mt-1 text-muted-foreground">A microphone, a course, a new grinder. People like to see where it goes.</p>
        </div>
      ) : (
        <ul className="mt-7 grid gap-5 lg:grid-cols-2">
          {goals.map((g) => (
            <li key={g.id} className="panel flex p-6">
              <div className="flex min-w-0 flex-1 flex-col">
                <h2 className="text-xl font-bold break-words">{g.title}</h2>
                <NoteStrip value={g.current} max={g.target} label={`Progress toward ${g.title}`} className="my-4" />
                <p>
                  <strong>{formatCurrency(g.current, g.currency)}</strong> of {formatCurrency(g.target, g.currency)}
                </p>
                {g.deadline && <p className="text-muted-foreground">By {formatDate(g.deadline)}</p>}
                {g.description && <p className="mt-2 line-clamp-2 text-muted-foreground">{g.description}</p>}
                <div className="mt-auto flex items-center justify-between pt-3">
                  <Badge tone={g.status === "ACTIVE" || g.status === "COMPLETED" ? "success" : "neutral"}>
                    {STATUS_LABEL[g.status] ?? g.status}
                  </Badge>
                  <div className="flex">
                    <Button variant="ghost" size="icon" aria-label={`Edit ${g.title}`} onClick={() => setEditing(g)}>
                      <Pencil className="size-4" />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label={`Delete ${g.title}`} onClick={() => setDeleting(g)}>
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)} title={goal ? "Edit goal" : "New goal"}>
        <form onSubmit={submit} className="space-y-5">
          <Field label="What is it for?">
            <Input name="title" required minLength={2} maxLength={100} defaultValue={goal?.title} />
          </Field>
          <Field label="Why it matters (optional)">
            <Textarea name="description" maxLength={500} rows={3} defaultValue={goal?.description ?? ""} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label={`Target in ${goal?.currency ?? currency}`}>
              <Input name="targetAmount" type="number" min={1} step="0.01" required defaultValue={goal?.target} />
            </Field>
            <Field label="By (optional)">
              <Input name="deadline" type="date" defaultValue={goal?.deadline?.slice(0, 10)} />
            </Field>
          </div>
          {goal && (
            <Field label="Status">
              <Select name="status" defaultValue={goal.status}>
                {Object.entries(STATUS_LABEL).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <Button type="submit" size="lg" disabled={busy} className="w-full">
            {busy ? "Saving…" : goal ? "Save goal" : "Add goal"}
          </Button>
        </form>
      </Dialog>

      <Dialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this goal?"
        description="The tips it received stay in your balance."
      >
        <Button
          variant="destructive"
          disabled={busy}
          className="w-full"
          onClick={() => deleting && run(() => deleteGoalAction(deleting.id), "Goal deleted.", () => setDeleting(null))}
        >
          Delete goal
        </Button>
      </Dialog>
    </div>
  );
}
