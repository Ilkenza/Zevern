"use client";

import Link from "next/link";
import { useActionState, useRef, useState, useTransition } from "react";
import { ArrowUpRight, Check, Eye, Pencil, Printer, RotateCcw, X } from "lucide-react";
import {
  saveContractText,
  setContractStatus,
  type ContractFormState,
} from "@/app/(app)/contracts/actions";
import { Field } from "@/components/ui/Field";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { contractStatusBadge } from "@/lib/status";
import { blankLabel, findBlanks, contractDate } from "@/lib/contracts/fill";
import { cn } from "@/lib/utils";
import { ContractDocument } from "./ContractDocument";

export type ContractFacts = {
  number: string;
  createdOn: string;
  signedOn: string | null;
  client: { name: string; href: string; email: string | null } | null;
  quote: { title: string; total: string; href: string } | null;
};

/**
 * One contract, laid out like a document on a desk.
 *
 * A head that says what it is and holds every action, the paper in the middle, and a
 * rail beside it with what is true about it: where it stands, who it is between, what it
 * was priced from, and what is still blank. Each blank in the rail is a way to the line
 * on the paper, so a contract with three gaps left is three presses from being checked.
 *
 * Reading is the default, because a contract is read far more often than it is changed.
 * Editing swaps the paper for its text with the paper live beside it, so a stray `|`
 * that breaks a table is seen before it is saved, not after it is printed.
 */
export function ContractWorkspace({
  id,
  title,
  body,
  status,
  facts,
  danger,
}: {
  id: string;
  title: string;
  body: string;
  status: string;
  facts: ContractFacts;
  /** The delete control, built on the server where its action lives. */
  danger: React.ReactNode;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(body);
  const [current, setCurrent] = useState(status);
  const [active, setActive] = useState<string | null>(null);
  const paper = useRef<HTMLDivElement>(null);

  const [state, formAction, pending] = useActionState<ContractFormState, FormData>(
    async (prev, fd) => {
      const result = await saveContractText(prev, fd);
      if (result?.ok) setEditing(false);
      return result;
    },
    undefined,
  );

  const blanks = findBlanks(editing ? draft : body);
  const badge = contractStatusBadge(current);

  function jumpTo(key: string) {
    setActive(key);
    paper.current
      ?.querySelector<HTMLElement>(`[data-blank="${CSS.escape(key)}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return (
    <div className="space-y-5">
      {/* The head: what this is, and everything that can be done to it. */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div className="min-w-0">
          <span className="zv-pagehead-kicker">Contract {facts.number}</span>
          <h1 className="zv-pagehead-title">{title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-muted">
            <Badge status={badge.variant}>{badge.label}</Badge>
            {facts.client && <span className="truncate">{facts.client.name}</span>}
            <span className="mono">{contractDate(facts.createdOn)}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={editing ? "secondary" : "ghost"}
            onClick={() => {
              if (editing) setDraft(body);
              setEditing((e) => !e);
            }}
          >
            {editing ? <Eye className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
            {editing ? "Stop editing" : "Edit text"}
          </Button>
          <Link href={`/print/contract/${id}`} className={buttonClasses("primary")}>
            <Printer className="h-4 w-4" />
            Print / PDF
          </Link>
          {danger}
        </div>
      </header>

      {editing ? (
        <form action={formAction} className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <input type="hidden" name="id" value={id} />
          <div className="min-w-0 self-start rounded-card border border-line bg-surface p-4 xl:sticky xl:top-20">
            <Field label="Title" name="title" defaultValue={title} required maxLength={300} />
            <label
              htmlFor="contract-body"
              className="mb-1.5 block text-xs font-semibold text-[#C6CAD6]"
            >
              Text
            </label>
            <textarea
              id="contract-body"
              name="body"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={26}
              maxLength={100000}
              className="zv-field mono mb-2 w-full rounded-ctrl border border-line bg-white/[0.035] px-3 py-2.5 text-[12.5px] leading-relaxed text-ink focus:border-gold focus:shadow-ring focus:outline-none"
            />
            <p className="mb-3 text-[11.5px] text-muted">
              Replace a <code className="mono">{"{{blank}}"}</code> with its answer. Changes this
              contract only; the template stays as it is.
            </p>
            {state?.error && (
              <p className="mb-3 rounded-ctrl border border-danger/40 bg-danger-bg px-3 py-2 text-[12px] text-danger">
                {state.error}
              </p>
            )}
            <Button type="submit" variant="primary" className="w-full" disabled={pending}>
              {pending ? "Saving…" : "Save text"}
            </Button>
          </div>
          <ContractDocument body={draft} className="min-w-0" />
        </form>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
          <div ref={paper} className="min-w-0">
            {/* Phone: where it stands, in one line above the paper instead of a card. */}
            <div className="mb-4 lg:hidden">
              <StatusRail id={id} current={current} onChange={setCurrent} signedOn={facts.signedOn} compact />
            </div>
            <ContractDocument
              body={body}
              activeKey={active}
              onBlankClick={jumpTo}
              className="shadow-[0_20px_60px_rgba(0,0,0,0.35)]"
            />
          </div>

          <aside className="min-w-0 space-y-4 self-start lg:sticky lg:top-20">
            <div className="max-lg:hidden">
              <StatusRail id={id} current={current} onChange={setCurrent} signedOn={facts.signedOn} />
            </div>

            <section className="rounded-card border border-line bg-surface p-4">
              <h2 className="mb-3 text-[13px] font-bold text-ink">Between</h2>
              <div className="space-y-3 text-[12.5px]">
                <div>
                  <div className="text-[10.5px] font-bold uppercase tracking-[0.07em] text-faint">Client</div>
                  {facts.client ? (
                    <>
                      <Link href={facts.client.href} className="block truncate font-semibold text-ink hover:text-gold-hi">
                        {facts.client.name}
                      </Link>
                      {facts.client.email && <div className="truncate text-muted">{facts.client.email}</div>}
                    </>
                  ) : (
                    <div className="text-muted">No client linked</div>
                  )}
                </div>
                {facts.quote && (
                  <div>
                    <div className="text-[10.5px] font-bold uppercase tracking-[0.07em] text-faint">Priced from</div>
                    <Link href={facts.quote.href} className="flex items-center justify-between gap-2 text-ink hover:text-gold-hi">
                      <span className="min-w-0 truncate">{facts.quote.title}</span>
                      <span className="mono inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-semibold">
                        {facts.quote.total}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-card border border-line bg-surface p-4">
              <h2 className="mb-1 text-[13px] font-bold text-ink">
                {blanks.length === 0
                  ? "Nothing left to fill"
                  : `${blanks.length} blank${blanks.length === 1 ? "" : "s"} left`}
              </h2>
              {blanks.length === 0 ? (
                <p className="text-[12.5px] text-muted">Every blank in the text has an answer.</p>
              ) : (
                <>
                  <p className="mb-2 text-[11.5px] text-muted">
                    Press one to find it on the page. Fill them with Edit text, or write them in by hand.
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {blanks.map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => jumpTo(b)}
                        className={cn(
                          "max-w-full truncate rounded-pill border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                          active === b
                            ? "border-gold text-gold-hi"
                            : "border-line text-muted hover:border-gold hover:text-gold-hi",
                        )}
                      >
                        {blankLabel(b)}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}

const STEPS = [
  { value: "draft", label: "Draft", hint: "Being written" },
  { value: "sent", label: "Sent", hint: "With the client to sign" },
  { value: "signed", label: "Signed", hint: "In force" },
] as const;

/**
 * Where the contract stands, as the road it travels: draft, sent, signed.
 *
 * Every step is a button, so a contract marked sent by mistake goes back with one press.
 * Cancelled is not a step on that road — it is leaving it — so it sits under the road as
 * its own action, and a cancelled contract shows the road greyed out with a way back.
 */
function StatusRail({
  id,
  current,
  onChange,
  signedOn,
  compact = false,
}: {
  id: string;
  current: string;
  onChange: (s: string) => void;
  signedOn: string | null;
  /** One row of three buttons, for a phone, instead of the road drawn down a card. */
  compact?: boolean;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const reached = STEPS.findIndex((s) => s.value === current);
  const cancelled = current === "cancelled";

  function move(next: string) {
    start(async () => {
      const before = current;
      onChange(next);
      setError(null);
      const result = await setContractStatus(id, next);
      if (result?.error) {
        onChange(before);
        setError(result.error);
      }
    });
  }

  if (compact) {
    return (
      <section aria-label="Status" aria-busy={pending}>
        <div className={cn("zv-seg mb-1.5", cancelled && "opacity-45")}>
          {STEPS.map((s, i) => {
            const on = !cancelled && i === reached;
            return (
              <button
                key={s.value}
                type="button"
                disabled={pending || on}
                aria-pressed={on}
                className={cn(on && "is-on")}
                onClick={() => move(s.value)}
              >
                {!cancelled && i < reached && <Check className="h-3.5 w-3.5 text-gold" />}
                {s.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center justify-between gap-3 text-[11.5px]">
          <span className="text-faint">
            {cancelled
              ? "Cancelled"
              : current === "signed" && signedOn
                ? `Signed on ${contractDate(signedOn)}`
                : STEPS[Math.max(reached, 0)].hint}
          </span>
          <button
            type="button"
            disabled={pending}
            onClick={() => move(cancelled ? "draft" : "cancelled")}
            className="font-semibold text-faint hover:text-ink"
          >
            {cancelled ? "Reopen as draft" : "Mark as cancelled"}
          </button>
        </div>
        {error && <p className="mt-1 text-[12px] text-danger">{error}</p>}
      </section>
    );
  }

  return (
    <section className="rounded-card border border-line bg-surface p-4" aria-busy={pending}>
      <h2 className="mb-3 text-[13px] font-bold text-ink">Status</h2>
      <ol className={cn("relative", cancelled && "opacity-45")}>
        {STEPS.map((s, i) => {
          const done = !cancelled && i < reached;
          const on = !cancelled && i === reached;
          return (
            <li key={s.value} className="relative pb-3 last:pb-0">
              {i < STEPS.length - 1 && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute left-[11px] top-6 h-[calc(100%-18px)] w-px",
                    done ? "bg-gold" : "bg-line",
                  )}
                />
              )}
              <button
                type="button"
                disabled={pending || on}
                aria-pressed={on}
                onClick={() => move(s.value)}
                className="group flex w-full items-start gap-3 text-left disabled:cursor-default"
              >
                <span
                  className={cn(
                    "relative z-10 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[10px] font-bold transition-colors",
                    on && "border-gold bg-gold text-[#14161c]",
                    done && "border-gold bg-surface text-gold",
                    !on && !done && "border-line bg-surface text-faint group-hover:border-gold/60",
                  )}
                >
                  {done || (on && s.value === "signed") ? <Check className="h-3.5 w-3.5" /> : i + 1}
                </span>
                <span className="min-w-0 pt-0.5">
                  <span className={cn("block text-[13px] font-semibold", on ? "text-ink" : "text-muted group-hover:text-ink")}>
                    {s.label}
                  </span>
                  <span className="block text-[11.5px] text-faint">
                    {s.value === "signed" && on && signedOn ? `On ${contractDate(signedOn)}` : s.hint}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-3 border-t border-line-soft pt-3">
        {cancelled ? (
          <button
            type="button"
            disabled={pending}
            onClick={() => move("draft")}
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Cancelled — reopen as draft
          </button>
        ) : (
          <button
            type="button"
            disabled={pending}
            onClick={() => move("cancelled")}
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-faint hover:text-danger"
          >
            <X className="h-3.5 w-3.5" />
            Mark as cancelled
          </button>
        )}
      </div>
      {error && <p className="mt-2 text-[12px] text-danger">{error}</p>}
    </section>
  );
}
