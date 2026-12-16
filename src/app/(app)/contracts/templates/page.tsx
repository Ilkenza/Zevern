import { getContractTemplates, getContractTemplate } from "@/lib/data/contracts";
import {
  ContractTemplatesView,
  type ContractTemplatesPanel,
} from "@/components/contracts/ContractTemplatesView";

export default async function ContractTemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string; edit?: string }>;
}) {
  const params = await searchParams;
  const templates = await getContractTemplates();

  let panel: ContractTemplatesPanel = null;
  if (params.new) {
    panel = { mode: "new" };
  } else if (params.edit) {
    const template = await getContractTemplate(params.edit);
    if (template) panel = { mode: "edit", template };
  }

  return <ContractTemplatesView templates={templates} panel={panel} />;
}
