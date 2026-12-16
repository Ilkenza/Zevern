import Link from "next/link";
import { Plus, FilePenLine, Files } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { contractStatusBadge, CONTRACT_STATUS_OPTIONS } from "@/lib/status";
import { cn } from "@/lib/utils";
import { findBlanks } from "@/lib/contracts/fill";
import { formatDate } from "@/lib/format";
import type { ContractWithClient } from "@/lib/types";

export function ContractsView({
  contracts: all,
  status,
}: {
  contracts: ContractWithClient[];
  status: string;
}) {
  const tabs = [{ value: "all", label: "All" }, ...CONTRACT_STATUS_OPTIONS].map((t) => ({
    ...t,
    count: t.value === "all" ? all.length : all.filter((c) => c.status === t.value).length,
  }));
  const shown = tabs.some((t) => t.value === status) ? status : "all";
  const contracts = shown === "all" ? all : all.filter((c) => c.status === shown);
  const signed = all.filter((c) => c.status === "signed").length;
  const waiting = all.filter((c) => c.status === "sent").length;

  return (
    <div className="mx-auto max-w-300">
      <PageHeader
        kicker="Before the deposit"
        title="Contracts"
        lede="Made from your templates, filled from your clients and quotes."
        stats={[
          { label: "Contracts", value: String(all.length) },
          { label: "Awaiting signature", value: String(waiting) },
          { label: "Signed", value: String(signed) },
        ]}
        actions={
          <>
            <Link href="/contracts/templates" className={buttonClasses("secondary")}>
              <Files className="h-4 w-4" />
              Templates
            </Link>
            <Link href="/contracts/new" className={buttonClasses("primary", "zv-turn")}>
              <Plus className="h-4 w-4" />
              New contract
            </Link>
          </>
        }
      />

      {all.length > 0 && (
        <nav
          className="zv-seg mb-4 max-sm:-mx-5 max-sm:rounded-none max-sm:border-x-0 max-sm:px-5 max-sm:[grid-auto-columns:max-content] overflow-x-auto sm:w-fit"
          aria-label="Filter by status"
        >
          {tabs.map((t) => (
            <Link
              key={t.value}
              href={t.value === "all" ? "/contracts" : `/contracts?status=${t.value}`}
              className={cn("whitespace-nowrap", shown === t.value && "is-on")}
              aria-current={shown === t.value ? "page" : undefined}
            >
              {t.label}
              <span className="mono text-[11px] opacity-70">{t.count}</span>
            </Link>
          ))}
        </nav>
      )}

      <Panel>
        {all.length > 0 && contracts.length === 0 ? (
          <p className="p-8 text-center text-[13px] text-muted">No contracts with this status.</p>
        ) : contracts.length === 0 ? (
          <EmptyState
            icon={FilePenLine}
            title="No contracts yet"
            description="Pick a client and a template; the names, numbers and price fill themselves in."
            action={
              <Link href="/contracts/new" className={buttonClasses("primary")}>
                New contract
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr>
                  {["Contract", "Client", "Number", "Status", "Date"].map((h) => (
                    <th
                      key={h}
                      className={`border-b border-line-soft px-4 py-2.75 text-[10.5px] font-bold uppercase tracking-[0.07em] text-muted ${
                        h === "Date" || h === "Status" ? "text-right" : "text-left"
                      } ${h === "Client" || h === "Number" || h === "Date" ? "hidden sm:table-cell" : ""}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {contracts.map((c) => {
                  const badge = contractStatusBadge(c.status);
                  const blanks = findBlanks(c.body).length;
                  return (
                    <tr key={c.id} className="zv-row">
                      <td className="border-b border-line-soft px-4 py-3 font-semibold text-ink max-sm:w-full max-sm:max-w-0">
                        <Link
                          href={`/contracts/${c.id}`}
                          transitionTypes={["zv-forward"]}
                          className="block hover:text-gold-hi max-sm:line-clamp-2 sm:truncate"
                        >
                          {c.title}
                        </Link>
                        <div className="mt-0.5 truncate text-[11.5px] font-normal text-muted sm:hidden">
                          {[c.number, c.client?.name, formatDate(c.created_at)].filter(Boolean).join(" · ")}
                        </div>
                        {blanks > 0 && c.status !== "cancelled" && (
                          <div className="mt-0.5 text-[11.5px] font-normal text-pending">
                            {blanks} blank{blanks === 1 ? "" : "s"} to fill
                          </div>
                        )}
                      </td>
                      <td className="hidden border-b border-line-soft px-4 py-3 text-muted sm:table-cell">
                        {c.client?.name ?? "—"}
                      </td>
                      <td className="mono hidden border-b border-line-soft px-4 py-3 whitespace-nowrap text-muted sm:table-cell">
                        {c.number}
                      </td>
                      <td className="border-b border-line-soft px-4 py-3 text-right">
                        <Badge status={badge.variant}>{badge.label}</Badge>
                      </td>
                      <td className="mono hidden border-b border-line-soft px-4 py-3 text-right whitespace-nowrap text-muted sm:table-cell">
                        {formatDate(c.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
