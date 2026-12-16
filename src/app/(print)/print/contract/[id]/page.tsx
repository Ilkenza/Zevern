import { notFound } from "next/navigation";
import { getContract } from "@/lib/data/contracts";
import { PrintButton } from "@/components/invoices/PrintButton";
import { ContractDocument } from "@/components/contracts/ContractDocument";

export default async function PrintContractPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const contract = await getContract(id);
  if (!contract) notFound();

  return (
    <div className="mx-auto max-w-200 print:max-w-none">
      <div className="mb-4 flex justify-end print:hidden">
        <PrintButton />
      </div>
      <ContractDocument body={contract.body} className="shadow-sm print:shadow-none" />
    </div>
  );
}
