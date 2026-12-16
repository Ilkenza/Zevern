/**
 * The next contract number: `2026-001`, `2026-002`, … per calendar year.
 *
 * The same shape invoices use, counted separately — a contract and the invoice it leads
 * to are different documents, and a gap in one sequence must not appear because the
 * other moved. Only the digits right after the year count, so `2026-014-A` written by
 * hand still keeps the sequence at 14 instead of resetting it.
 */
export function nextContractNumber(existing: (string | null | undefined)[], year: number): string {
  const prefix = `${year}-`;
  let highest = 0;
  for (const raw of existing) {
    const value = String(raw ?? "");
    if (!value.startsWith(prefix)) continue;
    const match = /^\d{4}-(\d+)/.exec(value);
    const n = match ? Number(match[1]) : 0;
    if (n > highest) highest = n;
  }
  return `${prefix}${String(highest + 1).padStart(3, "0")}`;
}
