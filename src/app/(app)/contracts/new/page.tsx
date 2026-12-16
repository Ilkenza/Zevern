import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getClients } from "@/lib/data/clients";
import { getQuotes } from "@/lib/data/quotes";
import { getProfile } from "@/lib/data/profile";
import { getContractTemplates, peekContractNumber } from "@/lib/data/contracts";
import { createClient } from "@/lib/supabase/server";
import { todayISO } from "@/lib/format";
import { ContractComposer } from "@/components/contracts/ContractComposer";
import { PageHeader } from "@/components/ui/PageHeader";
import { contractDate } from "@/lib/contracts/fill";

export default async function NewContractPage({
  searchParams,
}: {
  searchParams: Promise<{ client?: string; quote?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const [clients, quotes, templates, profile, number, { data: { user } }] = await Promise.all([
    getClients(),
    getQuotes(),
    getContractTemplates(),
    getProfile(),
    peekContractNumber(),
    supabase.auth.getUser(),
  ]);

  return (
    <div className="mx-auto max-w-300">
      <Link
        href="/contracts"
        transitionTypes={["zv-back"]}
        className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        Contracts
      </Link>
      <PageHeader
        kicker={`Contract ${number} · ${contractDate(todayISO())}`}
        title="New contract"
        lede="Pick who it is for. The names, numbers and price fill themselves in."
      />
      <ContractComposer
        clients={clients.map((c) => ({
          id: c.id,
          name: c.name,
          region: c.region,
          entity: c.entity,
          contact: c.contact,
          legal_address: c.legal_address,
          tax_id: c.tax_id,
          company_no: c.company_no,
          email: c.email,
          phone: c.phone,
          represented_by: c.represented_by,
        }))}
        quotes={quotes.map((q) => ({
          id: q.id,
          title: q.title,
          client_id: q.client_id,
          currency: q.currency,
          items: q.items,
        }))}
        templates={templates.map((t) => ({
          id: t.id,
          name: t.name,
          body: t.body,
          region: t.region,
          entity: t.entity,
        }))}
        profile={
          profile && {
            full_name: profile.full_name,
            business_name: profile.business_name,
            business_address: profile.business_address,
            business_email: profile.business_email,
            business_phone: profile.business_phone,
            vat_id: profile.vat_id,
            bank_account: profile.bank_account,
          }
        }
        accountEmail={user?.email ?? null}
        number={number}
        today={todayISO()}
        initialClientId={params.client}
        initialQuoteId={params.quote}
      />
    </div>
  );
}
