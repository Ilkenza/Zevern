"use client";

import { useActionState, useRef, useState } from "react";
import {
  saveContractTemplate,
  deleteContractTemplate,
  type ContractFormState,
} from "@/app/(app)/contracts/actions";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { CLIENT_ENTITY_OPTIONS, CLIENT_REGION_OPTIONS } from "@/lib/status";
import { KNOWN_FIELDS } from "@/lib/contracts/fill";
import type { ContractTemplate } from "@/lib/types";

/** The known blanks, in the three groups they come from. */
const GROUPS: { title: string; prefix: string }[] = [
  { title: "You", prefix: "me." },
  { title: "Client", prefix: "client." },
  { title: "Contract & quote", prefix: "" },
];

function groupOf(key: string) {
  if (key.startsWith("me.")) return "me.";
  if (key.startsWith("client.")) return "client.";
  return "";
}

/**
 * Writing a template.
 *
 * The text is a plain box — `#` for a heading, `-` for a list, `|` for a table — and the
 * blanks are put in by pressing them rather than typed, so a misspelt `{{clinet.name}}`
 * cannot quietly become a question the person has to answer on every contract.
 */
export function ContractTemplateForm({ template }: { template?: ContractTemplate }) {
  const [state, formAction, pending] = useActionState<ContractFormState, FormData>(
    saveContractTemplate,
    undefined,
  );
  const [body, setBody] = useState(template?.body ?? "");
  const box = useRef<HTMLTextAreaElement>(null);

  function insert(key: string) {
    const token = `{{${key}}}`;
    const el = box.current;
    const start = el?.selectionStart ?? body.length;
    const end = el?.selectionEnd ?? body.length;
    const next = body.slice(0, start) + token + body.slice(end);
    setBody(next);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const at = start + token.length;
      el.setSelectionRange(at, at);
    });
  }

  return (
    <div className="flex h-full flex-col">
      <form action={formAction} className="flex-1">
        {template && <input type="hidden" name="id" value={template.id} />}

        <Field
          label="Name"
          name="name"
          defaultValue={template?.name ?? ""}
          placeholder="Website contract — domestic company"
          autoFocus
          required
          maxLength={200}
        />
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <Select
            label="Region"
            name="region"
            defaultValue={template?.region ?? ""}
            placeholder="Any"
            options={CLIENT_REGION_OPTIONS}
          />
          <Select
            label="Client is a"
            name="entity"
            defaultValue={template?.entity ?? ""}
            placeholder="Any"
            options={CLIENT_ENTITY_OPTIONS}
          />
        </div>

        <div className="mb-3">
          <div className="mb-1.5 text-xs font-semibold text-[#C6CAD6]">Insert a blank</div>
          {GROUPS.map((g) => (
            <div key={g.title} className="mb-1.5 flex flex-wrap items-center gap-1.5">
              <span className="w-full text-[10.5px] font-bold uppercase tracking-[0.07em] text-faint">
                {g.title}
              </span>
              {KNOWN_FIELDS.filter((f) => groupOf(f.key) === g.prefix).map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => insert(f.key)}
                  className="rounded-pill border border-line px-2.5 py-1 text-[11.5px] font-medium text-muted transition-colors hover:border-gold hover:text-gold-hi"
                >
                  {f.label}
                </button>
              ))}
            </div>
          ))}
          <p className="mt-1 text-[11.5px] text-muted">
            Anything else in double braces, like <code className="mono">{"{{Place of signing}}"}</code>,
            is asked when a contract is made.
          </p>
        </div>

        <Textarea
          ref={box}
          label="Text"
          name="body"
          rows={18}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="[&_textarea]:mono [&_textarea]:text-[12.5px]"
          placeholder={"# Website contract\n\nBetween {{me.name}} and {{client.name}}…"}
          maxLength={100000}
        />
        <p className="mb-3 -mt-1 text-[11.5px] text-muted">
          <code className="mono"># </code> heading · <code className="mono">- </code> list ·{" "}
          <code className="mono">| a | b |</code> table · <code className="mono">**bold**</code>
        </p>

        {state?.error && (
          <p className="mb-3 rounded-ctrl border border-danger/40 bg-danger-bg px-3 py-2 text-[12px] text-danger">
            {state.error}
          </p>
        )}

        <Button type="submit" variant="primary" className="w-full" disabled={pending}>
          {pending ? "Saving…" : template ? "Save changes" : "Create template"}
        </Button>
      </form>

      {template && (
        <div className="mt-4 border-t border-line pt-4">
          <DeleteButton
            action={deleteContractTemplate.bind(null, template.id)}
            label="Delete template"
            confirmText={`Delete "${template.name}"? Contracts made from it keep their text.`}
          />
        </div>
      )}
    </div>
  );
}
