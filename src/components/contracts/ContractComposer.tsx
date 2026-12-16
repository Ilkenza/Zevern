"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { Wand2 } from "lucide-react";
import { createContract, type ContractFormState } from "@/app/(app)/contracts/actions";
import { Select } from "@/components/ui/Select";
import { Field } from "@/components/ui/Field";
import { Textarea } from "@/components/ui/Textarea";
import { Button, buttonClasses } from "@/components/ui/Button";
import { ContractDocument } from "./ContractDocument";
import { blankLabel, fillBlanks, findBlanks, isKnownField, knownValues, type FillSources } from "@/lib/contracts/fill";
import { suggestTemplate } from "@/lib/contracts/suggest";
import { templateAudience } from "@/lib/status";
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

/**
 * Making a contract: the choices on the left, the paper on the right.
 *
 * The paper updates as the choices change, so the person sees exactly what will be saved
 * before saving it — which blanks the account filled, which ones it could not, and what
 * each answer does to the text. Nothing here is the contract yet; the server rebuilds the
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

  const quote = quotes.find((q) => q.id === quoteId) ?? null;
  const quoteOptions = quotes.filter((q) => !clientId || !q.client_id || q.client_id === clientId);

  const known = useMemo(
    () =>
      knownValues({
        client,
        profile,
        accountEmail,
        quote,
        number,
        date: today,
      }) as Record<string, string>,
    [client, profile, accountEmail, quote, number, today],
  );

  const blanks = template ? findBlanks(template.body) : [];
  const toAnswer = blanks.filter((k) => !known[k]);
  const fromAccount = blanks.length - toAnswer.length;
  const preview = template ? fillBlanks(template.body, { ...answers, ...known }) : null;
  const left = preview ? preview.missing.length : 0;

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

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      <form action={formAction} className="self-start rounded-card border border-line bg-surface p-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
        <input type="hidden" name="template_id" value={templateId} />
        <input type="hidden" name="client_id" value={clientId} />
        <input type="hidden" name="quote_id" value={quoteId} />
        <input type="hidden" name="answers" value={JSON.stringify(answers)} />

        <Select
          id="contract-client"
          label="Client"
          value={clientId}
          onChange={(e) => chooseClient(e.target.value)}
          placeholder="No client"
          options={clients.map((c) => ({ value: c.id, label: c.name }))}
          help={
            client && (!client.region || !client.entity)
              ? "Set this client's region and whether it is a company, and the right template is picked for you."
              : undefined
          }
        />
        <Select
          id="contract-template"
          label="Template"
          value={templateId}
          onChange={(e) => setPicked(e.target.value || null)}
          placeholder="Choose…"
          options={templates.map((t) => ({
            value: t.id,
            label: `${t.name} — ${templateAudience(t.region, t.entity)}`,
          }))}
          help={
            suggested && suggested.id === templateId && !picked
              ? "Suggested for this client."
              : undefined
          }
        />
        <Select
          id="contract-quote"
          label="Quote"
          value={quoteId}
          onChange={(e) => chooseQuote(e.target.value)}
          placeholder="No quote"
          options={quoteOptions.map((q) => ({ value: q.id, label: q.title }))}
          help="Fills in the price and the scope."
        />

        {template && (
          <div className="mt-1 border-t border-line-soft pt-3">
            <div className="mb-2 flex items-center gap-2 text-[12px] text-muted">
              <Wand2 className="h-3.5 w-3.5 text-gold" />
              <span>
                {fromAccount} filled from your data · {toAnswer.length} to answer
              </span>
            </div>
            {/*
              Two kinds of question, asked apart. A known blank the account could not
              answer is a gap in a client or in Settings — answering it here fills this
              contract only, so it says where to fix it for good. Everything else is a
              question only this contract has.
            */}
            {[
              {
                title: "Missing from your records",
                hint: client
                  ? "Add these to the client or to Settings and every next contract fills them in."
                  : "Add these to Settings and every next contract fills them in.",
                keys: toAnswer.filter(isKnownField),
              },
              { title: "For this contract", hint: null, keys: toAnswer.filter((k) => !isKnownField(k)) },
            ]
              .filter((g) => g.keys.length > 0)
              .map((g) => (
                <div key={g.title} className="mb-2">
                  <div className="mb-1 text-[10.5px] font-bold uppercase tracking-[0.07em] text-faint">
                    {g.title}
                  </div>
                  {g.hint && <p className="mb-2 text-[11.5px] text-muted">{g.hint}</p>}
                  {g.keys.map((key) => {
                    const i = toAnswer.indexOf(key);
                    return key === "quote.items" ? (
                      <Textarea
                        key={key}
                        id={`contract-blank-${i}`}
                        label={blankLabel(key)}
                        value={answers[key] ?? ""}
                        onChange={(e) => setAnswers((a) => ({ ...a, [key]: e.target.value }))}
                        rows={3}
                        placeholder={"- Design\n- Build"}
                      />
                    ) : (
                      <Field
                        key={key}
                        id={`contract-blank-${i}`}
                        label={blankLabel(key)}
                        value={answers[key] ?? ""}
                        onChange={(e) => setAnswers((a) => ({ ...a, [key]: e.target.value }))}
                        maxLength={2000}
                      />
                    );
                  })}
                </div>
              ))}
            {toAnswer.length > 0 && (
              <p className="mb-3 text-[11.5px] text-faint">
                Anything left empty stays a line to fill in by hand — you can also edit the text after.
              </p>
            )}
          </div>
        )}

        {state?.error && (
          <p className="mb-3 rounded-ctrl border border-danger/40 bg-danger-bg px-3 py-2 text-[12px] text-danger">
            {state.error}
          </p>
        )}

        <Button type="submit" variant="primary" className="w-full" disabled={pending || !template}>
          {pending ? "Creating…" : left > 0 ? `Create with ${left} blank${left === 1 ? "" : "s"}` : "Create contract"}
        </Button>
      </form>

      <div className="min-w-0">
        {preview ? (
          <ContractDocument body={preview.text} className="shadow-[0_20px_60px_rgba(0,0,0,0.35)]" />
        ) : (
          <div className="rounded-card border border-dashed border-line p-10 text-center text-[13px] text-muted">
            Choose a template to see the contract.
          </div>
        )}
      </div>
    </div>
  );
}
