"use client";

import { useActionState, useState, useTransition } from "react";
import { Pencil, Eye } from "lucide-react";
import { saveContractText, setContractStatus, type ContractFormState } from "@/app/(app)/contracts/actions";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { CONTRACT_STATUS_OPTIONS } from "@/lib/status";
import { blankLabel, findBlanks } from "@/lib/contracts/fill";
import { cn } from "@/lib/utils";
import { ContractDocument } from "./ContractDocument";

/**
 * One contract: the paper in the middle, and what is true about it beside it.
 *
 * Reading is the default, because a contract is read far more often than it is changed.
 * Editing swaps the paper for its text and shows the paper again as it is being typed, so
 * a stray `|` that breaks a table is seen before it is saved, not after it is printed.
 */
export function ContractWorkspace({
  id,
  title,
  body,
  status,
  rail,
}: {
  id: string;
  title: string;
  body: string;
  status: string;
  rail: React.ReactNode;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(body);
  const [state, formAction, pending] = useActionState<ContractFormState, FormData>(
    async (prev, fd) => {
      const result = await saveContractText(prev, fd);
      if (result?.ok) setEditing(false);
      return result;
    },
    undefined,
  );

  const blanks = findBlanks(editing ? draft : body);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
      <div className="min-w-0 space-y-3">
        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              if (editing) setDraft(body);
              setEditing((e) => !e);
            }}
          >
            {editing ? <Eye className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
            {editing ? "Cancel editing" : "Edit text"}
          </Button>
        </div>

        {editing ? (
          <form action={formAction} className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <input type="hidden" name="id" value={id} />
            <div className="min-w-0 rounded-card border border-line bg-surface p-4">
              <Field label="Title" name="title" defaultValue={title} required maxLength={300} />
              <label htmlFor="contract-body" className="mb-1.5 block text-xs font-semibold text-[#C6CAD6]">
                Text
              </label>
              <textarea
                id="contract-body"
                name="body"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={28}
                maxLength={100000}
                className="zv-field mono mb-3 w-full rounded-ctrl border border-line bg-white/[0.035] px-3 py-2.5 text-[12.5px] leading-relaxed text-ink focus:border-gold focus:shadow-ring focus:outline-none"
              />
              {state?.error && (
                <p className="mb-3 rounded-ctrl border border-danger/40 bg-danger-bg px-3 py-2 text-[12px] text-danger">
                  {state.error}
                </p>
              )}
              <Button type="submit" variant="primary" className="w-full" disabled={pending}>
                {pending ? "Saving…" : "Save text"}
              </Button>
              <p className="mt-2 text-[11.5px] text-faint">Changes this contract only. The template stays as it is.</p>
            </div>
            <ContractDocument body={draft} className="min-w-0" />
          </form>
        ) : (
          <ContractDocument body={body} className="shadow-[0_20px_60px_rgba(0,0,0,0.35)]" />
        )}
      </div>

      <aside className="min-w-0 space-y-4 self-start lg:sticky lg:top-20">
        <StatusControl id={id} status={status} />
        <section className="rounded-card border border-line bg-surface p-4">
          <h2 className="mb-2 text-[13px] font-bold text-ink">
            {blanks.length === 0 ? "Nothing left to fill" : `${blanks.length} blank${blanks.length === 1 ? "" : "s"} left`}
          </h2>
          {blanks.length === 0 ? (
            <p className="text-[12.5px] text-muted">Every blank in the text has an answer.</p>
          ) : (
            <>
              <ul className="space-y-1 text-[12.5px] text-muted">
                {blanks.map((b) => (
                  <li key={b} className="truncate">
                    · {blankLabel(b)}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[11.5px] text-faint">
                Fill them with Edit text, or print and write them in by hand.
              </p>
            </>
          )}
        </section>
        {rail}
      </aside>
    </div>
  );
}

/** Draft → sent → signed, or cancelled — four buttons, the current one lit. */
function StatusControl({ id, status }: { id: string; status: string }) {
  const [pending, start] = useTransition();
  const [current, setCurrent] = useState(status);
  const [error, setError] = useState<string | null>(null);

  return (
    <section className="rounded-card border border-line bg-surface p-4">
      <h2 className="mb-2 text-[13px] font-bold text-ink">Status</h2>
      <div className="zv-seg" aria-busy={pending}>
        {CONTRACT_STATUS_OPTIONS.map((o) => (
          <button
            key={o.value}
            type="button"
            disabled={pending}
            aria-pressed={current === o.value}
            className={cn(current === o.value && "is-on")}
            onClick={() =>
              start(async () => {
                const before = current;
                setCurrent(o.value);
                setError(null);
                const result = await setContractStatus(id, o.value);
                if (result?.error) {
                  setCurrent(before);
                  setError(result.error);
                }
              })
            }
          >
            {o.label}
          </button>
        ))}
      </div>
      {error && <p className="mt-2 text-[12px] text-danger">{error}</p>}
    </section>
  );
}
