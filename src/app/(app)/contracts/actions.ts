"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";
import { userId } from "@/lib/supabase/current-user";
import { saveErrorMessage, deleteErrorMessage } from "@/lib/supabase/errors";
import { fillBlanks, knownValues } from "@/lib/contracts/fill";
import { nextContractNumber } from "@/lib/contracts/number";
import { CONTRACT_STATUSES } from "@/lib/status";
import { todayISO } from "@/lib/format";
import type { QuoteItem } from "@/lib/types";

export type ContractFormState = { error?: string; ok?: boolean } | undefined;

const REGIONS = ["domestic", "foreign"];
const ENTITIES = ["company", "person"];

/** The person's answers to the blanks, as sent by the form. Anything malformed is none. */
function parseAnswers(raw: string): Record<string, string> {
  try {
    const obj = JSON.parse(raw);
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return {};
    const out: Record<string, string> = {};
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === "string" && key.length <= 80 && value.length <= 2000) out[key] = value;
    }
    return out;
  } catch {
    return {};
  }
}

const text = (fd: FormData, name: string) => String(fd.get(name) ?? "").trim();

/**
 * Make a contract from a template.
 *
 * Everything that goes into the text is read here, on the server, from rows the account
 * owns — the template, the client, the quote, the profile. The form sends only which ones
 * and the answers to the blanks the account could not answer. A body sent from the
 * browser is never trusted as the starting text: the preview is a convenience, and the
 * contract is what the database says it is.
 */
export async function createContract(
  _prev: ContractFormState,
  formData: FormData,
): Promise<ContractFormState> {
  const templateId = text(formData, "template_id");
  const clientId = text(formData, "client_id") || null;
  const quoteId = text(formData, "quote_id") || null;
  const answers = parseAnswers(String(formData.get("answers") ?? "{}"));

  if (!templateId) return { error: "Choose a template." };

  const supabase = await createSupabaseServerClient();
  const uid = await userId(supabase);
  if (!uid) return { error: "Not signed in." };

  const [{ data: template, error: tErr }, clientRes, quoteRes, profileRes, userRes, numbers] =
    await Promise.all([
      supabase.from("contract_templates").select("*").eq("id", templateId).eq("user_id", uid).maybeSingle(),
      clientId
        ? supabase.from("clients").select("*").eq("id", clientId).eq("user_id", uid).maybeSingle()
        : Promise.resolve({ data: null, error: null }),
      quoteId
        ? supabase.from("quotes").select("*").eq("id", quoteId).eq("user_id", uid).maybeSingle()
        : Promise.resolve({ data: null, error: null }),
      supabase.from("profiles").select("*").eq("id", uid).maybeSingle(),
      supabase.auth.getUser(),
      supabase
        .from("contracts")
        .select("number")
        .eq("user_id", uid)
        .like("number", `${new Date().getFullYear()}-%`),
    ]);

  if (tErr || clientRes.error || quoteRes.error || profileRes.error || numbers.error) {
    return { error: "Could not read what the contract is made from. Try again." };
  }
  if (!template) return { error: "That template is not on your account." };
  if (clientId && !clientRes.data) return { error: "That client is not on your account." };
  if (quoteId && !quoteRes.data) return { error: "That quote is not on your account." };
  if (quoteRes.data?.client_id && clientId && quoteRes.data.client_id !== clientId) {
    return { error: "That quote belongs to a different client." };
  }

  const number = nextContractNumber(
    (numbers.data ?? []).map((r) => r.number),
    new Date().getFullYear(),
  );
  const quote = quoteRes.data;
  const known = knownValues({
    client: clientRes.data,
    profile: profileRes.data,
    accountEmail: userRes.data.user?.email ?? null,
    quote: quote
      ? {
          title: quote.title,
          currency: quote.currency,
          items: (Array.isArray(quote.items) ? quote.items : []) as unknown as QuoteItem[],
        }
      : null,
    number,
    date: todayISO(),
  });
  // What the account knows comes first; the person's answers fill only what it did not.
  const { text: body } = fillBlanks(template.body, { ...answers, ...known });

  const title = clientRes.data ? `${template.name} — ${clientRes.data.name}` : template.name;

  const { data, error } = await supabase
    .from("contracts")
    .insert({
      number,
      title: title.slice(0, 300),
      client_id: clientId,
      quote_id: quoteId,
      template_id: template.id,
      body,
    })
    .select("id")
    .single();
  if (error || !data) return { error: error ? saveErrorMessage(error) : "Could not save that. Try again." };

  revalidatePath("/contracts");
  revalidatePath("/", "layout");
  redirect(`/contracts/${data.id}`);
}

/** The contract's own text and title, edited after it was made. The template is not touched. */
export async function saveContractText(
  _prev: ContractFormState,
  formData: FormData,
): Promise<ContractFormState> {
  const id = text(formData, "id");
  const title = text(formData, "title");
  const body = String(formData.get("body") ?? "").replace(/\r\n?/g, "\n");
  if (!id) return { error: "Nothing to save." };
  if (!title) return { error: "Title is required." };
  if (!body.trim()) return { error: "The contract has no text." };

  const supabase = await createSupabaseServerClient();
  const uid = await userId(supabase);
  if (!uid) return { error: "Not signed in." };

  const { error } = await supabase
    .from("contracts")
    .update({ title, body, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", uid);
  if (error) return { error: saveErrorMessage(error) };

  revalidatePath(`/contracts/${id}`);
  revalidatePath("/contracts");
  return { ok: true };
}

/**
 * Move a contract along: draft, sent, signed, cancelled.
 *
 * Signing stamps the day it happened, and leaving `signed` clears it, so the date on the
 * screen is always the date of the signature that is actually in force.
 */
export async function setContractStatus(id: string, status: string) {
  if (!(CONTRACT_STATUSES as readonly string[]).includes(status)) return { error: "Unknown status." };

  const supabase = await createSupabaseServerClient();
  const uid = await userId(supabase);
  if (!uid) return { error: "Not signed in." };

  const { error } = await supabase
    .from("contracts")
    .update({
      status,
      signed_at: status === "signed" ? todayISO() : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", uid);
  if (error) return { error: saveErrorMessage(error) };

  revalidatePath(`/contracts/${id}`);
  revalidatePath("/contracts");
  return { ok: true };
}

export async function deleteContract(id: string) {
  const supabase = await createSupabaseServerClient();
  const uid = await userId(supabase);
  if (!uid) return { error: "Not signed in." };

  const { error } = await supabase.from("contracts").delete().eq("id", id).eq("user_id", uid);
  if (error) return { error: deleteErrorMessage(error, "this contract") };
  revalidatePath("/contracts");
  revalidatePath("/", "layout");
  redirect("/contracts");
}

/* ---------------------------------------------------------------- templates */

export async function saveContractTemplate(
  _prev: ContractFormState,
  formData: FormData,
): Promise<ContractFormState> {
  const id = text(formData, "id");
  const name = text(formData, "name");
  const body = String(formData.get("body") ?? "").replace(/\r\n?/g, "\n").trim();
  const regionRaw = text(formData, "region");
  const entityRaw = text(formData, "entity");
  const region = REGIONS.includes(regionRaw) ? regionRaw : null;
  const entity = ENTITIES.includes(entityRaw) ? entityRaw : null;

  if (!name) return { error: "Name is required." };
  if (!body) return { error: "The template has no text." };

  const supabase = await createSupabaseServerClient();
  const uid = await userId(supabase);
  if (!uid) return { error: "Not signed in." };

  const payload = { name, body, region, entity, updated_at: new Date().toISOString() };
  if (id) {
    const { error } = await supabase
      .from("contract_templates")
      .update(payload)
      .eq("id", id)
      .eq("user_id", uid);
    if (error) return { error: saveErrorMessage(error) };
  } else {
    const { error } = await supabase.from("contract_templates").insert(payload);
    if (error) return { error: saveErrorMessage(error) };
  }

  revalidatePath("/contracts/templates");
  redirect("/contracts/templates");
}

export async function deleteContractTemplate(id: string) {
  const supabase = await createSupabaseServerClient();
  const uid = await userId(supabase);
  if (!uid) return { error: "Not signed in." };

  const { error } = await supabase
    .from("contract_templates")
    .delete()
    .eq("id", id)
    .eq("user_id", uid);
  if (error) return { error: deleteErrorMessage(error, "this template") };
  revalidatePath("/contracts/templates");
  redirect("/contracts/templates");
}
