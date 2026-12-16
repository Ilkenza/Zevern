import { getContracts } from "@/lib/data/contracts";
import { ContractsView } from "@/components/contracts/ContractsView";

export default async function ContractsPage() {
  const contracts = await getContracts();
  return <ContractsView contracts={contracts} />;
}
