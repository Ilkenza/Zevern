"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, ArrowLeft, Pencil, Files } from "lucide-react";
import { SlideOver } from "@/components/ui/SlideOver";
import { Panel } from "@/components/ui/Panel";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonClasses } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { templateAudience } from "@/lib/status";
import { findBlanks } from "@/lib/contracts/fill";
import type { ContractTemplate } from "@/lib/types";
import { ContractDocument } from "./ContractDocument";
import { ContractTemplateForm } from "./ContractTemplateForm";

export type ContractTemplatesPanel =
  | { mode: "new" }
  | { mode: "edit"; template: ContractTemplate }
  | null;

/**
 * The templates, as a shelf of documents.
 *
 * Each card shows the top of its own page, shrunk, so they are told apart by what they
 * look like as well as by name — and says who it is for, which is what decides whether
 * it is suggested for a client.
 */
export function ContractTemplatesView({
  templates,
  panel,
}: {
  templates: ContractTemplate[];
  panel: ContractTemplatesPanel;
}) {
  const router = useRouter();
  const close = () => router.push("/contracts/templates");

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
        className="mt-3"
        kicker="Written once"
        title="Contract templates"
        lede="Who each one is for decides which client it is suggested to."
        stats={[{ label: "Templates", value: String(templates.length) }]}
        actions={
          <Link href="/contracts/templates?new=1" className={buttonClasses("primary", "zv-turn")}>
            <Plus className="h-4 w-4" />
            New template
          </Link>
        }
      />

      {templates.length === 0 ? (
        <Panel>
          <EmptyState
            icon={Files}
            title="No templates yet"
            description="Write your contract once, with blanks for the client, the price and the dates."
            action={
              <Link href="/contracts/templates?new=1" className={buttonClasses("primary")}>
                New template
              </Link>
            }
          />
        </Panel>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((t) => {
            const blanks = findBlanks(t.body).length;
            return (
              <Link
                key={t.id}
                href={`/contracts/templates?edit=${t.id}`}
                className="contract-template-card group block overflow-hidden rounded-card border border-line bg-surface transition-colors hover:border-gold/50"
              >
                <div className="contract-template-thumb" aria-hidden>
                  <ContractDocument body={t.body.split("\n").slice(0, 40).join("\n")} />
                </div>
                <div className="flex items-start justify-between gap-3 border-t border-line-soft p-4">
                  <div className="min-w-0">
                    <h3 className="truncate text-[14px] font-bold text-ink">{t.name}</h3>
                    <div className="mt-1 text-[12px] text-muted">
                      {templateAudience(t.region, t.entity)} · {blanks} blank{blanks === 1 ? "" : "s"}
                    </div>
                  </div>
                  <Pencil className="mt-0.5 h-4 w-4 shrink-0 text-faint transition-colors group-hover:text-ink" />
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <SlideOver
        open={panel !== null}
        onClose={close}
        title={panel?.mode === "edit" ? "Edit template" : "New template"}
      >
        <ContractTemplateForm template={panel?.mode === "edit" ? panel.template : undefined} />
      </SlideOver>
    </div>
  );
}
