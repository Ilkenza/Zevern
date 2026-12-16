"use client";

import { useActionState, useState } from "react";
import { saveClient, deleteClient, type ClientFormState } from "@/app/(app)/clients/actions";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { DeleteButton } from "@/components/ui/DeleteButton";
import {
  CLIENT_REGION_OPTIONS,
  CLIENT_ENTITY_OPTIONS,
  CLIENT_TIER_OPTIONS,
  CHANNEL_OPTIONS,
  tierPriceHint,
} from "@/lib/status";
import type { Client } from "@/lib/types";

export function ClientForm({
  client,
  businessTypes = [],
}: {
  client?: Client;
  businessTypes?: string[];
}) {
  const [state, formAction, pending] = useActionState<ClientFormState, FormData>(
    saveClient,
    undefined,
  );
  const [tier, setTier] = useState(client?.tier ?? "");
  const [region, setRegion] = useState(client?.region ?? "");
  const [businessType, setBusinessType] = useState(client?.business_type ?? "");

  const tierHelp = tier
    ? tierPriceHint(tier, region)
    : "Basic / Standard / Premium — sets your usual price range.";

  return (
    <div className="flex h-full flex-col">
      <form action={formAction} className="flex-1">
        {client && <input type="hidden" name="id" value={client.id} />}
        <Field
          label="Business name"
          name="name"
          defaultValue={client?.name ?? ""}
          placeholder="Prestige Real Estate"
          autoFocus
          required
        />
        <Field
          label="Owner / contact person"
          name="contact"
          defaultValue={client?.contact ?? ""}
          placeholder="e.g. John Miller"
        />
        <Select
          label="Contact channel"
          name="contact_channel"
          defaultValue={client?.contact_channel ?? ""}
          placeholder="Select…"
          options={CHANNEL_OPTIONS}
          help="How you're in touch / where you connected."
        />
        <div className="grid gap-x-4 sm:grid-cols-2">
          <Select
            label="Region"
            name="region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            placeholder="Select…"
            options={CLIENT_REGION_OPTIONS}
            help="Sets the currency for quotes/projects."
          />
          <Select
            label="Tier"
            name="tier"
            value={tier}
            onChange={(e) => setTier(e.target.value)}
            placeholder="Select…"
            options={CLIENT_TIER_OPTIONS}
            help={tierHelp}
          />
        </div>

        <Field
          label="Business type"
          name="business_type"
          value={businessType}
          onChange={(e) => setBusinessType(e.target.value)}
          placeholder="bakery, gym, clinic…"
          help="Type a new one or click an existing type below."
        />
        {businessTypes.length > 0 && (
          <div className="mb-[13px] -mt-1 flex flex-wrap gap-1.5">
            {businessTypes.map((t) => {
              const active = t.toLowerCase() === businessType.trim().toLowerCase();
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setBusinessType(t)}
                  className={`rounded-pill border px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                    active
                      ? "border-gold bg-gold/15 text-gold-hi"
                      : "border-line text-muted hover:border-muted hover:text-ink"
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        )}

        {/*
          What a contract needs and a quote never did. Company or person is the one that
          matters most: with the region beside it, it decides which template a new
          contract starts from.
        */}
        <div className="mb-2 mt-1 border-t border-line-soft pt-3 text-[10.5px] font-bold uppercase tracking-[0.07em] text-faint">
          For contracts
        </div>
        <Select
          label="Client is a"
          name="entity"
          defaultValue={client?.entity ?? ""}
          placeholder="Select…"
          options={CLIENT_ENTITY_OPTIONS}
          help="With the region, picks the contract template."
        />
        <Textarea
          label="Registered address"
          name="legal_address"
          rows={2}
          defaultValue={client?.legal_address ?? ""}
          placeholder="Street, city, country"
          maxLength={1000}
        />
        <div className="grid gap-x-4 sm:grid-cols-2">
          <Field
            label="Tax ID (PIB / VAT)"
            name="tax_id"
            defaultValue={client?.tax_id ?? ""}
            maxLength={60}
          />
          <Field
            label="Company number (MB)"
            name="company_no"
            defaultValue={client?.company_no ?? ""}
            maxLength={60}
          />
          <Field
            label="Email"
            name="email"
            type="email"
            defaultValue={client?.email ?? ""}
            maxLength={320}
          />
          <Field
            label="Phone"
            name="phone"
            defaultValue={client?.phone ?? ""}
            maxLength={60}
          />
        </div>
        <Field
          label="Signs on their behalf"
          name="represented_by"
          defaultValue={client?.represented_by ?? ""}
          placeholder="Name and role, e.g. Ana Jović, director"
          maxLength={200}
        />

        <Textarea
          label="Notes"
          name="notes"
          defaultValue={client?.notes ?? ""}
          placeholder="Anything worth remembering…"
        />

        {state?.error && (
          <p className="mb-3 rounded-ctrl border border-danger/40 bg-danger-bg px-3 py-2 text-[12px] text-danger">
            {state.error}
          </p>
        )}

        <Button type="submit" variant="primary" className="w-full" disabled={pending}>
          {pending ? "Saving…" : client ? "Save changes" : "Create client"}
        </Button>
      </form>

      {client && (
        <div className="mt-4 border-t border-line pt-4">
          <DeleteButton
            action={deleteClient.bind(null, client.id)}
            label="Delete client"
            confirmText={`Delete "${client.name}"? Its projects stay but lose this client.`}
          />
        </div>
      )}
    </div>
  );
}
