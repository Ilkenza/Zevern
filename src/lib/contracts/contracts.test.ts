import { describe, expect, it } from "vitest";
import { fillBlanks, findBlanks, knownValues, contractDate, blankLabel } from "./fill";
import { suggestTemplate, fitScore } from "./suggest";
import { nextContractNumber } from "./number";
import { parseBlocks, parseInline } from "./blocks";

describe("findBlanks", () => {
  it("lists each blank once, in the order it first appears", () => {
    expect(findBlanks("{{a}} and {{ b }} then {{a}} and {{Place of signing}}")).toEqual([
      "a",
      "b",
      "Place of signing",
    ]);
  });

  it("ignores braces that are not a blank", () => {
    expect(findBlanks("{single} {{}} {{\nbroken}} text")).toEqual([]);
  });
});

describe("fillBlanks", () => {
  it("puts answers in and reports what is still empty", () => {
    const { text, missing } = fillBlanks("Client {{client.name}}, PIB {{client.tax_id}}.", {
      "client.name": "Acme",
    });
    expect(text).toBe("Client Acme, PIB {{client.tax_id}}.");
    expect(missing).toEqual(["client.tax_id"]);
  });

  it("treats a blank answer as no answer", () => {
    const { text, missing } = fillBlanks("{{x}}", { x: "   " });
    expect(text).toBe("{{x}}");
    expect(missing).toEqual(["x"]);
  });

  it("trims what it puts in", () => {
    expect(fillBlanks("[{{x}}]", { x: "  Beograd " }).text).toBe("[Beograd]");
  });

  it("names a missing blank once however often it appears", () => {
    expect(fillBlanks("{{x}} {{x}}", {}).missing).toEqual(["x"]);
  });
});

describe("knownValues", () => {
  it("fills what the account has and leaves the rest out", () => {
    const v = knownValues({
      client: { name: "Acme", tax_id: "", legal_address: "Main 1" },
      profile: { full_name: "Ilija", business_email: null, bank_account: "160-1" },
      accountEmail: "me@example.com",
      number: "2026-004",
      date: "2026-12-15",
    });
    expect(v["client.name"]).toBe("Acme");
    expect(v["client.address"]).toBe("Main 1");
    expect(v["client.tax_id"]).toBeUndefined();
    expect(v["me.name"]).toBe("Ilija");
    expect(v["me.business_name"]).toBe("Ilija");
    expect(v["me.email"]).toBe("me@example.com");
    expect(v["me.bank_account"]).toBe("160-1");
    expect(v["contract.number"]).toBe("2026-004");
    expect(v["contract.date"]).toBe("15.12.2026");
  });

  it("prefers the business email to the sign-in one", () => {
    expect(
      knownValues({ profile: { business_email: "hello@x.com" }, accountEmail: "me@x.com" })["me.email"],
    ).toBe("hello@x.com");
  });

  it("takes the total and the items from the quote", () => {
    const v = knownValues({
      quote: {
        title: "Website",
        currency: "EUR",
        items: [
          { label: "Design", price: 400, qty: 1 },
          { label: "Page", price: 100, qty: 3 },
        ],
      },
    });
    expect(v["quote.title"]).toBe("Website");
    expect(v["quote.total"]).toContain("700");
    expect(v["quote.items"]?.split("\n")).toHaveLength(2);
    expect(v["quote.items"]).toContain("Page (3 ×");
  });

  it("says nothing about an empty quote rather than a total of zero", () => {
    const v = knownValues({ quote: { title: "Draft", currency: "EUR", items: [] } });
    expect(v["quote.total"]).toBeUndefined();
    expect(v["quote.items"]).toBeUndefined();
  });
});

describe("contractDate and blankLabel", () => {
  it("writes the date the European way", () => {
    expect(contractDate("2026-01-05")).toBe("05.01.2026");
    expect(contractDate("not a date")).toBe("not a date");
  });

  it("labels a known blank and keeps a person's own words", () => {
    expect(blankLabel("client.tax_id")).toBe("Client tax ID (PIB)");
    expect(blankLabel("Mesto")).toBe("Mesto");
  });
});

describe("suggestTemplate", () => {
  const t = (name: string, region: string | null, entity: string | null) => ({ name, region, entity });
  const domCo = t("domestic company", "domestic", "company");
  const domPerson = t("domestic person", "domestic", "person");
  const foreign = t("foreign", "foreign", null);
  const all = [domCo, domPerson, foreign];

  it("picks the template written for exactly this client", () => {
    expect(suggestTemplate(all, { region: "domestic", entity: "person" })).toBe(domPerson);
    expect(suggestTemplate(all, { region: "domestic", entity: "company" })).toBe(domCo);
  });

  it("never offers a template that contradicts the client", () => {
    expect(fitScore(domCo, { region: "foreign", entity: null })).toBe(-1);
    expect(suggestTemplate([domCo], { region: "foreign", entity: "company" })).toBeNull();
  });

  it("matches a foreign company to the foreign template that does not care about entity", () => {
    expect(suggestTemplate(all, { region: "foreign", entity: "company" })).toBe(foreign);
  });

  it("refuses to toss a coin between two equal fits", () => {
    expect(suggestTemplate(all, { region: "domestic", entity: null })).toBeNull();
  });

  it("prefers the template that assumes nothing where the client said nothing", () => {
    const anyDomestic = t("any domestic", "domestic", null);
    expect(suggestTemplate([domCo, anyDomestic], { region: "domestic", entity: null })).toBe(anyDomestic);
  });

  it("falls back to a catch-all for a client it knows nothing about", () => {
    const anything = t("anything", null, null);
    expect(suggestTemplate([domCo, anything], null)).toBe(anything);
    expect(suggestTemplate([], null)).toBeNull();
  });
});

describe("nextContractNumber", () => {
  it("counts on from the highest this year", () => {
    expect(nextContractNumber(["2026-001", "2026-007", "2026-003"], 2026)).toBe("2026-008");
  });

  it("starts each year at one and ignores other years", () => {
    expect(nextContractNumber(["2025-040"], 2026)).toBe("2026-001");
    expect(nextContractNumber([], 2026)).toBe("2026-001");
  });

  it("keeps counting past a hand-written suffix", () => {
    expect(nextContractNumber(["2026-014-A", null, "draft"], 2026)).toBe("2026-015");
  });
});

describe("parseBlocks", () => {
  it("reads headings, paragraphs, lists and tables", () => {
    const blocks = parseBlocks(
      [
        "# Contract",
        "",
        "First line",
        "continues here.",
        "",
        "- one",
        "- two",
        "",
        "1. first",
        "2. second",
        "",
        "| A | B |",
        "|---|---|",
        "| 1 | 2 |",
      ].join("\n"),
    );
    expect(blocks.map((b) => b.kind)).toEqual(["heading", "paragraph", "list", "list", "table"]);
    expect(blocks[1]).toEqual({ kind: "paragraph", content: [{ kind: "text", text: "First line continues here." }] });
    expect(blocks[2]).toMatchObject({ kind: "list", ordered: false });
    expect(blocks[3]).toMatchObject({ kind: "list", ordered: true });
    const table = blocks[4];
    expect(table.kind === "table" && table.header.length).toBe(2);
    expect(table.kind === "table" && table.rows.length).toBe(1);
  });

  it("keeps a table without a header row as rows", () => {
    const [table] = parseBlocks("| a | b |\n| c | d |");
    expect(table.kind === "table" && table.header).toEqual([]);
    expect(table.kind === "table" && table.rows.length).toBe(2);
  });
});

describe("parseInline", () => {
  it("splits out bold text and unfilled blanks", () => {
    expect(parseInline("**Član 1** for {{client.name}} now")).toEqual([
      { kind: "bold", text: "Član 1" },
      { kind: "text", text: " for " },
      { kind: "blank", key: "client.name" },
      { kind: "text", text: " now" },
    ]);
  });

  it("leaves markup-looking text as text", () => {
    expect(parseInline("<script>x</script>")).toEqual([{ kind: "text", text: "<script>x</script>" }]);
  });
});
