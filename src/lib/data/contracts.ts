import { createClient } from "@/lib/supabase/server";
import { userId } from "@/lib/supabase/current-user";
import type { ContractTemplate, ContractWithClient } from "@/lib/types";
import { nextContractNumber } from "@/lib/contracts/number";
import { ReadFailed } from "./must";

const WITH_CLIENT = "*, client:clients(name)";

export async function getContracts(): Promise<ContractWithClient[]> {
  const supabase = await createClient();
  const uid = await userId(supabase);
  if (!uid) return [];
  const { data, error } = await supabase
    .from("contracts")
    .select(WITH_CLIENT)
    .eq("user_id", uid)
    .order("created_at", { ascending: false });
  if (error) throw new ReadFailed("your contracts", error.message);
  return (data ?? []) as unknown as ContractWithClient[];
}

export async function getContract(id: string): Promise<ContractWithClient | null> {
  const supabase = await createClient();
  const uid = await userId(supabase);
  if (!uid) return null;
  const { data, error } = await supabase
    .from("contracts")
    .select(WITH_CLIENT)
    .eq("id", id)
    .eq("user_id", uid)
    .maybeSingle();
  if (error) throw new ReadFailed("this contract", error.message);
  return (data as unknown as ContractWithClient | null) ?? null;
}

export async function getContractCount(): Promise<number> {
  const supabase = await createClient();
  const uid = await userId(supabase);
  if (!uid) return 0;
  const { count } = await supabase
    .from("contracts")
    .select("*", { count: "exact", head: true })
    .eq("user_id", uid);
  return count ?? 0;
}

export async function getContractTemplates(): Promise<ContractTemplate[]> {
  const supabase = await createClient();
  const uid = await userId(supabase);
  if (!uid) return [];
  const { data, error } = await supabase
    .from("contract_templates")
    .select("*")
    .eq("user_id", uid)
    .order("name", { ascending: true });
  if (error) throw new ReadFailed("your contract templates", error.message);
  return data ?? [];
}

export async function getContractTemplate(id: string): Promise<ContractTemplate | null> {
  const supabase = await createClient();
  const uid = await userId(supabase);
  if (!uid) return null;
  const { data, error } = await supabase
    .from("contract_templates")
    .select("*")
    .eq("id", id)
    .eq("user_id", uid)
    .maybeSingle();
  if (error) throw new ReadFailed("this contract template", error.message);
  return data ?? null;
}

/** The number the next contract will get. Read only, so a preview never spends one. */
export async function peekContractNumber(): Promise<string> {
  const supabase = await createClient();
  const year = new Date().getFullYear();
  const uid = await userId(supabase);
  if (!uid) return nextContractNumber([], year);
  const { data, error } = await supabase
    .from("contracts")
    .select("number")
    .eq("user_id", uid)
    .like("number", `${year}-%`);
  if (error) throw new ReadFailed("the next contract number", error.message);
  return nextContractNumber((data ?? []).map((r) => r.number), year);
}
