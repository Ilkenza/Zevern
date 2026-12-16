"use client";

import Link from "next/link";
import { useActionState, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ArrowDown, Check, CircleAlert, Sparkles } from "lucide-react";
import { createContract, type ContractFormState } from "@/app/(app)/contracts/actions";
import { Select } from "@/components/ui/Select";
import { Field } from "@/components/ui/Field";
import { Textarea } from "@/components/ui/Textarea";
import { Button, buttonClasses } from "@/components/ui/Button";
import { ContractDocument } from "./ContractDocument";
import {
  blankLabel,
  fillBlanks,
  findBlanks,
  isKnownField,
  knownValues,
  type FillSources,
} from "@/lib/contracts/fill";
import { suggestTemplate } from "@/lib/contracts/suggest";
import { templateAudience } from "@/lib/status";
import { cn } from "@/lib/utils";
import type { QuoteItem } from "@/lib/types";

export type ComposerClient = NonNullable<FillSources["client"]> & {
  id: string;
  name: string;
  region: string | null;
  entity: string | null;
};
export type ComposerQuote = {
  id: string;
  title: string;
  client_id: string | null;
  currency: string;
  items: QuoteItem[];
};
export type ComposerTemplate = {
  id: string;
  name: string;
  body: string;
  region: string | null;
  entity: string | null;
};

/** A numbered step heading in the left column; the number turns into a tick once done. */
function Step({
  n,
  title,
  done,
  children,
}: {
  n: number;
  title: string;
  done?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex items-center gap-2.5">
      <span
        className={cn(
          "grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[11px] font-bold",
          done ? "border-gold bg-gold text-[#14161c]" : "border-line text-muted",
        )}
      >
        {done ? <Check className="h-3.5 w-3.5" /> : n}
      </span>
      <h2 className="min-w-0 flex-1 text-[13.5px] font-bold text-ink">{title}</h2>
      {children}
    </div>
  );
}

/**
 * Making a contract, in three steps on the left and the paper on the right.
 *
 * Who it is for, which template, what only you can answer. The paper follows every
 * choice as it is made, and the two sides point at each other: press a line on the paper
 * and the field that fills it is focused; focus a field and its line on the paper lights
 * up and scrolls into view. Nothing here is the contract yet — the server rebuilds the
 * text from the same rows when the button is pressed.
 */
export function ContractComposer({
  clients,
  quotes,
  templates,
  profile,
  accountEmail,
  number,
  today,
  initialClientId,
  initialQuoteId,
}: {
  clients: ComposerClient[];
  quotes: ComposerQuote[];
  templates: ComposerTemplate[];
  profile: FillSources["profile"];
  accountEmail: string | null;
  number: string;
  today: string;
  initialClientId?: string;
  initialQuoteId?: string;
}) {
  const [state, formAction, pending] = useActionState<ContractFormState, FormData>(
    createContract,
    undefined,
  );

  const startQuote = quotes.find((q) => q.id === initialQuoteId);
  const [clientId, setClientId] = useState(initialClientId ?? startQuote?.client_id ?? "");
  const [quoteId, setQuoteId] = useState(startQuote?.id ?? "");
  const client = clients.find((c) => c.id === clientId) ?? null;

  const suggested = suggestTemplate(templates, client);
  // A template the person picked stays picked; until then the suggestion follows the client.
  const [picked, setPicked] = useState<string | null>(null);
  const templateId = picked ?? suggested?.id ?? (templates.length === 1 ? templates[0].id : "");
  const template = templates.find((t) => t.id === templateId) ?? null;

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [active, setActive] = useState<string | null>(null);
  const paper = useRef<HTMLDivElement>(null);
  const side = useRef<HTMLFormElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  // Set while a press on the paper hands focus to a field, so that focus does not then
  // scroll the paper back to the line the person is already looking at.
  const fromPaper = useRef(false);
  // On a phone the steps and the paper do not fit side by side, so they take turns:
  // one switch at the top, and the button to make the contract always at the bottom.
  const [pane, setPane] = useState<"fill" | "preview">("fill");

  const quote = quotes.find((q) => q.id === quoteId) ?? null;
  const quoteOptions = quotes.filter((q) => !clientId || !q.client_id || q.client_id === clientId);

  const known = useMemo(
    () =>
      knownValues({ client, profile, accountEmail, quote, number, date: today }) as Record<
        string,
        string
      >,
    [client, profile, accountEmail, quote, number, today],
  );

  const blanks = template ? findBlanks(template.body) : [];
  const toAnswer = blanks.filter((k) => !known[k]);
  const preview = template ? fillBlanks(template.body, { ...answers, ...known }) : null;
  const left = preview ? preview.missing : [];
  const filled = blanks.length - left.length;
  const pct = blanks.length ? Math.round((filled / blanks.length) * 100) : 100;

  const groups = [
    {
      title: "Missing from your records",
      hint: client
        ? "Add these to the client or to Settings and every next contract fills them in."
        : "Add these to Settings and every next contract fills them in.",
      keys: toAnswer.filter(isKnownField),
    },
    {
      title: "Only for this contract",
      hint: null,
      keys: toAnswer.filter((k) => !isKnownField(k)),
    },
  ].filter((g) => g.keys.length > 0);

  function chooseClient(id: string) {
    setClientId(id);
    // A quote for somebody else no longer belongs on this contract.
    if (quote?.client_id && quote.client_id !== id) setQuoteId("");
  }

  function chooseQuote(id: string) {
    setQuoteId(id);
    const q = quotes.find((x) => x.id === id);
    if (q?.client_id && !clientId) setClientId(q.client_id);
  }

  function showOnPaper(key: string) {
    setActive(key);
    if (fromPaper.current) {
      fromPaper.current = false;
      return;
    }
    const line = paper.current?.querySelector<HTMLElement>(`[data-blank="${CSS.escape(key)}"]`);
    line?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function goToField(key: string) {
    if (pane !== "fill" && window.matchMedia("(max-width: 1023px)").matches) {
      // The steps have to be on screen before the field in them can be found.
      flushSync(() => setPane("fill"));
    }
    const el = side.current?.querySelector<HTMLElement>(`[data-answers="${CSS.escape(key)}"]`);
    if (!el) return;
    // Scroll only the step column, never the page: the paper stays where the person
    // pressed it, and the field slides into view beside it. On a phone the column is not
    // a scroller of its own, so the page moves instead.
    const box = scroller.current;
    if (box && box.scrollHeight > box.clientHeight) {
      const offset = el.getBoundingClientRect().top - box.getBoundingClientRect().top;
      box.scrollTo({ top: box.scrollTop + offset - box.clientHeight / 3, behavior: "smooth" });
    } else {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    el.focus({ preventScroll: true });
    setActive(key);
  }

  const nextBlank = left.find((k) => toAnswer.includes(k));

  if (templates.length === 0) {
    return (
      <div className="rounded-card border border-line bg-surface p-6 text-[13.5px] text-muted">
        <span>
          A contract is made from a template, and there are none yet. Write one once — with
          blanks like <code className="mono text-ink">{"{{client.name}}"}</code> — and every
          contract after it fills itself in.
        </span>
        <div className="mt-4">
          <Link href="/contracts/templates?new=1" className={buttonClasses("primary")}>
            New template
          </Link>
        </div>
      </div>
    );
  }

  const clientIncomplete = client && (!client.region || !client.entity);

  return (
    <form
      ref={side}
      action={formAction}
      className="grid grid-cols-1 gap-5 pb-36 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:pb-0"
    >
      <input type="hidden" name="template_id" value={templateId} />
      <input type="hidden" name="client_id" value={clientId} />
      <input type="hidden" name="quote_id" value={quoteId} />
      <input type="hidden" name="answers" value={JSON.stringify(answers)} />

      {/* Phone only: the steps or the paper, one at a time. */}
      <div className="sticky top-[68px] z-20 -mx-5 bg-base/90 px-5 py-2 backdrop-blur lg:hidden">
        <div className="zv-seg mb-0" role="tablist" aria-label="Show">
          <button
            type="button"
            role="tab"
            aria-selected={pane === "fill"}
            className={cn(pane === "fill" && "is-on")}
            onClick={() => setPane("fill")}
          >
            Fill in
            <span className="mono text-[11px] opacity-70">
              {filled}/{blanks.length}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={pane === "preview"}
            className={cn(pane === "preview" && "is-on")}
            onClick={() => {
              setPane("preview");
              window.scrollTo({ top: 0 });
            }}
          >
            Preview
          </button>
        </div>
      </div>

      <div
        className={cn(
          "flex flex-col self-start overflow-hidden rounded-card border border-line bg-surface lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)]",
          // `contents` rather than hidden: the steps go, the pinned button stays.
          pane !== "fill" && "max-lg:contents",
        )}
      >

        <div
          ref={scroller}
          className={cn("min-h-0 flex-1 overflow-y-auto", pane !== "fill" && "max-lg:hidden")}
        >
          {/* 1 — who it is for */}
          <section className="border-b border-line-soft p-4">
            <Step n={1} title="Who it's for" done={!!clientId} />
            <Select
              id="contract-client"
              label="Client"
              value={clientId}
              onChange={(e) => chooseClient(e.target.value)}
              placeholder="No client"
              options={clients.map((c) => ({ value: c.id, label: c.name }))}
            />
            {clientIncomplete && (
              <div className="-mt-1 mb-3 flex gap-2 rounded-ctrl border border-gold/30 bg-gold/10 px-3 py-2 text-[12px] text-gold-hi">
                <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Say whether this client is domestic or foreign, and a company or a person, and
                  the template is picked for you.{" "}
                  <Link
                    href={`/clients?edit=${client.id}`}
                    className="font-semibold underline underline-offset-2"
                  >
                    Edit client
                  </Link>
                </span>
              </div>
            )}
            <Select
              id="contract-quote"
              label="Quote"
              value={quoteId}
              onChange={(e) => chooseQuote(e.target.value)}
              placeholder="No quote"
              options={quoteOptions.map((q) => ({ value: q.id, label: q.title }))}
              help="Brings in the price and the scope."
            />
          </section>

          {/* 2 — which template */}
          <section className="border-b border-line-soft p-4">
            <Step n={2} title="Template" done={!!template}>
              <Link
                href="/contracts/templates"
                className="text-[11.5px] font-semibold text-muted hover:text-ink"
              >
                Manage
              </Link>
            </Step>
            <div role="radiogroup" aria-label="Template" className="space-y-2">
              {templates.map((t) => {
                const on = t.id === templateId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setPicked(t.id)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-ctrl border px-3 py-2.5 text-left transition-colors",
                      on
                        ? "border-gold bg-active-bg"
                        : "border-line hover:border-white/20 hover:bg-white/[0.03]",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border",
                        on ? "border-gold" : "border-line",
                      )}
                    >
                      {on && <span className="h-2 w-2 rounded-full bg-gold" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold text-ink">
                        {t.name}
                      </span>
                      <span className="mt-0.5 block text-[11.5px] text-muted">
                        {templateAudience(t.region, t.entity)}
                      </span>
                    </span>
                    {suggested?.id === t.id && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-pill bg-gold/15 px-2 py-0.5 text-[10.5px] font-bold text-gold">
                        <Sparkles className="h-3 w-3" />
                        Suggested
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3 — what only the person can answer */}
          {template && (
            <section className="p-4">
              <Step n={3} title="Fill in" done={left.length === 0}>
                <span className="mono text-[11.5px] text-muted">
                  {filled}/{blanks.length}
                </span>
              </Step>
              <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className="h-full rounded-full bg-gold transition-[width] duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
              {groups.length === 0 && (
                <p className="text-[12.5px] text-muted">
                  Everything this template asks for came from your data.
                </p>
              )}
              {groups.map((g) => (
                <div key={g.title} className="mb-3">
                  <div className="mb-1 text-[10.5px] font-bold uppercase tracking-[0.07em] text-faint">
                    {g.title}
                  </div>
                  {g.hint && <p className="mb-2 text-[11.5px] text-muted">{g.hint}</p>}
                  {g.keys.map((key) => {
                    const i = toAnswer.indexOf(key);
                    const common = {
                      id: `contract-blank-${i}`,
                      label: blankLabel(key),
                      value: answers[key] ?? "",
                      "data-answers": key,
                      onFocus: () => showOnPaper(key),
                      onBlur: () => setActive((a) => (a === key ? null : a)),
                    };
                    return key === "quote.items" ? (
                      <Textarea
                        key={key}
                        {...common}
                        onChange={(e) => setAnswers((a) => ({ ...a, [key]: e.target.value }))}
                        rows={3}
                        placeholder={"- Design\n- Build"}
                      />
                    ) : (
                      <Field
                        key={key}
                        {...common}
                        onChange={(e) => setAnswers((a) => ({ ...a, [key]: e.target.value }))}
                        maxLength={2000}
                      />
                    );
                  })}
                </div>
              ))}
            </section>
          )}
        </div>

        <div className="border-t border-line bg-surface p-4 max-lg:fixed max-lg:inset-x-0 max-lg:bottom-[var(--zv-tabbar-h)] max-lg:z-30 max-lg:border-line max-lg:bg-base/95 max-lg:px-5 max-lg:pb-4 max-lg:backdrop-blur">
          {state?.error && (
            <p className="mb-3 rounded-ctrl border border-danger/40 bg-danger-bg px-3 py-2 text-[12px] text-danger">
              {state.error}
            </p>
          )}
          <Button type="submit" variant="primary" className="w-full" disabled={pending || !template}>
            {pending ? "Creating…" : "Create contract"}
          </Button>
          <p className="mt-2 text-center text-[11.5px] text-faint">
            {left.length > 0
              ? `${left.length} blank${left.length === 1 ? "" : "s"} will stay as lines to write in. You can edit the text after.`
              : `Contract ${number} · ready to print`}
          </p>
        </div>
      </div>

      <div className={cn("min-w-0", pane !== "preview" && "max-lg:hidden")}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="text-[12px] text-muted">
            <span className="font-semibold text-ink">Preview</span>
            <span> · press a line to fill it in</span>
          </div>
          {nextBlank && (
            <button
              type="button"
              onClick={() => goToField(nextBlank)}
              className="inline-flex items-center gap-1.5 rounded-pill border border-line px-3 py-1 text-[12px] font-semibold text-muted transition-colors hover:border-gold hover:text-gold-hi"
            >
              <ArrowDown className="h-3.5 w-3.5" />
              Next blank
            </button>
          )}
        </div>
        <div ref={paper}>
          {preview ? (
            <ContractDocument
              body={preview.text}
              activeKey={active}
              onBlankClick={(key) => {
                if (!toAnswer.includes(key)) return showOnPaper(key);
                fromPaper.current = true;
                goToField(key);
              }}
              className="shadow-[0_20px_60px_rgba(0,0,0,0.35)]"
            />
          ) : (
            <div className="rounded-card border border-dashed border-line p-10 text-center text-[13px] text-muted">
              Pick a template to see the contract.
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
