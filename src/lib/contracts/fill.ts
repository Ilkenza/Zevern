import type { QuoteItem } from "@/lib/types";
import { quoteTotal } from "@/lib/quotes/total";
import { formatMoney } from "@/lib/format";

/**
 * A template is plain text with blanks in it, written `{{like this}}`.
 *
 * Two kinds of blank, and the difference is only whether the app knows the answer. A
 * known one (`{{client.tax_id}}`, `{{quote.total}}`) is filled from the account — the
 * client, the profile, the quote — whenever the account has it. Anything else
 * (`{{Place of signing}}`, `{{Phase 1 date}}`) is a question only the person can answer,
 * so it is asked when the contract is made, labelled with exactly the words inside the
 * braces.
 *
 * A blank nobody filled stays in the text as it was. That is on purpose: the contract
 * screen counts what is left and the printout draws a line for it, so an unanswered
 * blank is visible everywhere instead of printing as a gap nobody notices.
 */

/**
 * `{{ key }}`, the key on one line and short enough to be a label. Spaces inside the
 * braces only — `\s` would let a blank run across a line break and swallow a heading.
 */
export const BLANK = /\{\{[ \t]*([^{}\n]{1,80}?)[ \t]*\}\}/g;

export type FieldKey =
  | "client.name"
  | "client.contact"
  | "client.address"
  | "client.tax_id"
  | "client.company_no"
  | "client.email"
  | "client.phone"
  | "client.represented_by"
  | "me.name"
  | "me.business_name"
  | "me.address"
  | "me.email"
  | "me.phone"
  | "me.tax_id"
  | "me.bank_account"
  | "contract.number"
  | "contract.date"
  | "quote.title"
  | "quote.total"
  | "quote.items";

/** What each known blank is called on screen, in the order the help lists them. */
export const KNOWN_FIELDS: { key: FieldKey; label: string }[] = [
  { key: "client.name", label: "Client name" },
  { key: "client.contact", label: "Client contact person" },
  { key: "client.address", label: "Client address" },
  { key: "client.tax_id", label: "Client tax ID (PIB)" },
  { key: "client.company_no", label: "Client company number (MB)" },
  { key: "client.email", label: "Client email" },
  { key: "client.phone", label: "Client phone" },
  { key: "client.represented_by", label: "Who signs for the client" },
  { key: "me.name", label: "Your name" },
  { key: "me.business_name", label: "Your business name" },
  { key: "me.address", label: "Your address" },
  { key: "me.email", label: "Your email" },
  { key: "me.phone", label: "Your phone" },
  { key: "me.tax_id", label: "Your tax ID" },
  { key: "me.bank_account", label: "Your bank account" },
  { key: "contract.number", label: "Contract number" },
  { key: "contract.date", label: "Contract date" },
  { key: "quote.title", label: "Quote title" },
  { key: "quote.total", label: "Quote total" },
  { key: "quote.items", label: "Quote items" },
];

const KNOWN = new Map<string, string>(KNOWN_FIELDS.map((f) => [f.key, f.label]));

export function isKnownField(key: string): key is FieldKey {
  return KNOWN.has(key);
}

/** What a blank is called on screen: the known label, or the person's own words. */
export function blankLabel(key: string): string {
  return KNOWN.get(key) ?? key;
}

/** Every distinct blank in the text, in the order it first appears. */
export function findBlanks(body: string): string[] {
  const seen = new Set<string>();
  for (const m of body.matchAll(BLANK)) seen.add(m[1].trim());
  return [...seen];
}

/**
 * The text with every blank that has an answer replaced by it.
 *
 * An answer is a non-empty string after trimming; anything else leaves the blank in
 * place and names it in `missing`. Values are put in as they are — the text is rendered
 * as text, never as markup, so nothing in an answer can become anything but words.
 */
export function fillBlanks(
  body: string,
  values: Record<string, string | null | undefined>,
): { text: string; missing: string[] } {
  const missing = new Set<string>();
  const text = body.replace(BLANK, (whole, raw: string) => {
    const key = raw.trim();
    const value = values[key];
    if (typeof value === "string" && value.trim() !== "") return value.trim();
    missing.add(key);
    return whole;
  });
  return { text, missing: [...missing] };
}

/** The pieces of the account a contract can be filled from. Each is optional. */
export type FillSources = {
  client?: {
    name?: string | null;
    contact?: string | null;
    legal_address?: string | null;
    tax_id?: string | null;
    company_no?: string | null;
    email?: string | null;
    phone?: string | null;
    represented_by?: string | null;
  } | null;
  profile?: {
    full_name?: string | null;
    business_name?: string | null;
    business_address?: string | null;
    business_email?: string | null;
    business_phone?: string | null;
    vat_id?: string | null;
    bank_account?: string | null;
  } | null;
  /** Used when the profile has no business email; the address the account signs in with. */
  accountEmail?: string | null;
  quote?: { title?: string | null; currency?: string | null; items?: QuoteItem[] | null } | null;
  number?: string | null;
  /** `YYYY-MM-DD`. */
  date?: string | null;
};

/** `2026-12-15` → `15.12.2026`; anything else unchanged. */
export function contractDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : iso;
}

/** One line per quote item, as a list the contract text can hold. */
export function itemLines(items: QuoteItem[], currency: string): string {
  return items
    .map((it) => {
      const qty = Number(it.qty) || 1;
      const price = formatMoney(Number(it.price) || 0, currency);
      return qty > 1 ? `- ${it.label} (${qty} × ${price})` : `- ${it.label} (${price})`;
    })
    .join("\n");
}

/** Every known blank the account can answer, and nothing it cannot. */
export function knownValues(src: FillSources): Partial<Record<FieldKey, string>> {
  const out: Partial<Record<FieldKey, string>> = {};
  const put = (key: FieldKey, value: string | null | undefined) => {
    if (typeof value === "string" && value.trim() !== "") out[key] = value.trim();
  };

  const c = src.client;
  if (c) {
    put("client.name", c.name);
    put("client.contact", c.contact);
    put("client.address", c.legal_address);
    put("client.tax_id", c.tax_id);
    put("client.company_no", c.company_no);
    put("client.email", c.email);
    put("client.phone", c.phone);
    put("client.represented_by", c.represented_by);
  }

  const p = src.profile;
  if (p) {
    put("me.name", p.full_name);
    put("me.business_name", p.business_name || p.full_name);
    put("me.address", p.business_address);
    put("me.phone", p.business_phone);
    put("me.tax_id", p.vat_id);
    put("me.bank_account", p.bank_account);
  }
  put("me.email", p?.business_email || src.accountEmail);

  put("contract.number", src.number);
  if (src.date) put("contract.date", contractDate(src.date));

  const q = src.quote;
  if (q) {
    put("quote.title", q.title);
    const items = Array.isArray(q.items) ? q.items : [];
    const currency = q.currency || "EUR";
    if (items.length > 0) {
      put("quote.total", formatMoney(quoteTotal(items), currency));
      put("quote.items", itemLines(items, currency));
    }
  }
  return out;
}
