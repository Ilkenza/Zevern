import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getContract } from "@/lib/data/contracts";
import { getQuote } from "@/lib/data/quotes";
import { getClient } from "@/lib/data/clients";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { ContractWorkspace } from "@/components/contracts/ContractWorkspace";
import { deleteContract } from "../actions";
import { quoteTotal } from "@/lib/quotes/total";
import { formatMoney } from "@/lib/format";

export default async function ContractPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const contract = await getContract(id);
  if (!contract) notFound();
  const [quote, client] = await Promise.all([
    contract.quote_id ? getQuote(contract.quote_id) : null,
    contract.client_id ? getClient(contract.client_id) : null,
  ]);

  return (
    <div className="mx-auto max-w-300 space-y-4">
      <Link
        href="/contracts"
        transitionTypes={["zv-back"]}
        className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        Contracts
      </Link>

      <ContractWorkspace
        key={contract.updated_at}
        id={contract.id}
        title={contract.title}
        body={contract.body}
        status={contract.status}
        facts={{
          number: contract.number,
          createdOn: contract.created_at.slice(0, 10),
          signedOn: contract.signed_at,
          client: client
            ? { name: client.name, href: `/clients/${client.id}`, email: client.email }
            : null,
          quote: quote
            ? {
                title: quote.title,
                total: formatMoney(quoteTotal(quote.items), quote.currency),
                href: `/quotes/${quote.id}`,
              }
            : null,
        }}
        danger={
          <DeleteButton
            key="delete"
            action={deleteContract.bind(null, contract.id)}
            confirmText={`Delete contract ${contract.number}? This cannot be undone.`}
          />
        }
      />
    </div>
  );
}
