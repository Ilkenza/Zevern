import { getContracts } from "@/lib/data/contracts";
import { ContractsView } from "@/components/contracts/ContractsView";

export default async function ContractsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const contracts = await getContracts();
  return <ContractsView contracts={contracts} status={status ?? "all"} />;
}
