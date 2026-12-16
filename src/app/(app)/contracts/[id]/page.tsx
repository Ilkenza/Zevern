import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Printer, ArrowUpRight } from "lucide-react";
import { getContract } from "@/lib/data/contracts";
import { getQuote } from "@/lib/data/quotes";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { ContractWorkspace } from "@/components/contracts/ContractWorkspace";
import { deleteContract } from "../actions";
import { contractStatusBadge } from "@/lib/status";
import { quoteTotal } from "@/lib/quotes/total";
import { formatDate, formatMoney } from "@/lib/format";

export default async function ContractPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const contract = await getContract(id);
  if (!contract) notFound();
  const quote = contract.quote_id ? await getQuote(contract.quote_id) : null;
  const badge = contractStatusBadge(contract.status);

  const rail = (
    <section key="details" className="rounded-card border border-line bg-surface p-4 text-[12.5px]">
      <h2 className="mb-2 text-[13px] font-bold text-ink">Details</h2>
      <dl className="space-y-2">
        <div className="flex justify-between gap-3">
          <dt className="text-muted">Number</dt>
          <dd className="mono text-ink">{contract.number}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted">Client</dt>
          <dd className="min-w-0 truncate text-ink">
            {contract.client_id && contract.client ? (
              <Link href={`/clients/${contract.client_id}`} className="hover:text-gold-hi">
                {contract.client.name}
              </Link>
            ) : (
              "—"
            )}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted">Quote</dt>
          <dd className="min-w-0 truncate text-ink">
            {quote ? (
              <Link href={`/quotes/${quote.id}`} className="inline-flex items-center gap-1 hover:text-gold-hi">
                <span className="truncate">{formatMoney(quoteTotal(quote.items), quote.currency)}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            ) : (
              "—"
            )}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted">Created</dt>
          <dd className="mono text-ink">{formatDate(contract.created_at)}</dd>
        </div>
        {contract.signed_at && (
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Signed</dt>
            <dd className="mono text-ok">{formatDate(contract.signed_at)}</dd>
          </div>
        )}
      </dl>
    </section>
  );

  return (
    <div className="mx-auto max-w-300 space-y-5">
      <Link
        href="/contracts"
        transitionTypes={["zv-back"]}
        className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        Contracts
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-[24px] font-extrabold tracking-[-0.5px] text-ink">
            {contract.title}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge status={badge.variant}>{badge.label}</Badge>
            <span className="mono text-[12px] text-faint">{contract.number}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/print/contract/${contract.id}`} className={buttonClasses("secondary")}>
            <Printer className="h-4 w-4" />
            Print / PDF
          </Link>
          <DeleteButton
            action={deleteContract.bind(null, contract.id)}
            confirmText={`Delete contract ${contract.number}?`}
          />
        </div>
      </div>

      <ContractWorkspace
        key={contract.updated_at}
        id={contract.id}
        title={contract.title}
        body={contract.body}
        status={contract.status}
        rail={rail}
      />
    </div>
  );
}
