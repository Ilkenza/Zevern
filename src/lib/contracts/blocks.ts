import { BLANK } from "./fill";

/**
 * Contract text, read into the few shapes a contract actually has.
 *
 * A contract is headings, paragraphs, lists and the odd table (the phases, the payment
 * plan, the signatures). It is written in the same plain notation people already type in
 * chat — `#` for a heading, `-` for a bullet, `|` for a table row, `**bold**` — so the
 * template editor can stay a plain text box and nobody has to learn a toolbar.
 *
 * This is deliberately not a Markdown library. It recognises those shapes and nothing
 * else, and it produces data, not HTML: the screen turns the blocks into elements, so a
 * value typed into a blank can only ever be shown as words. There is no path from a
 * contract's text to markup in the page.
 */

export type Inline =
  | { kind: "text"; text: string }
  | { kind: "bold"; text: string }
  /** A `{{blank}}` nobody filled. Drawn as a line to write on. */
  | { kind: "blank"; key: string };

export type Block =
  | { kind: "heading"; level: 1 | 2 | 3; content: Inline[] }
  | { kind: "paragraph"; content: Inline[] }
  | { kind: "list"; ordered: boolean; items: Inline[][] }
  | { kind: "table"; header: Inline[][]; rows: Inline[][][] };


/** `**bold**` and `{{blank}}` inside one line; everything else is text. */
export function parseInline(line: string): Inline[] {
  const out: Inline[] = [];
  const push = (part: Inline) => {
    if ((part.kind === "text" || part.kind === "bold") && part.text === "") return;
    const last = out[out.length - 1];
    if (part.kind === "text" && last?.kind === "text") last.text += part.text;
    else out.push(part);
  };

  const pieces = line.split(/(\*\*[^*]+\*\*)/g);
  for (const piece of pieces) {
    const bold = /^\*\*([^*]+)\*\*$/.exec(piece);
    const text = bold ? bold[1] : piece;
    let at = 0;
    for (const m of text.matchAll(BLANK)) {
      const before = text.slice(at, m.index);
      push(bold ? { kind: "bold", text: before } : { kind: "text", text: before });
      push({ kind: "blank", key: m[1].trim() });
      at = (m.index ?? 0) + m[0].length;
    }
    const rest = text.slice(at);
    push(bold ? { kind: "bold", text: rest } : { kind: "text", text: rest });
  }
  return out;
}

const cells = (row: string) =>
  row
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => parseInline(c.trim()));

const isDivider = (row: string) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(row);

export function parseBlocks(body: string): Block[] {
  const lines = body.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let para: string[] = [];

  const flush = () => {
    if (para.length === 0) return;
    blocks.push({ kind: "paragraph", content: parseInline(para.join(" ")) });
    para = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed === "") {
      flush();
      continue;
    }

    const heading = /^(#{1,3})\s+(.*)$/.exec(trimmed);
    if (heading) {
      flush();
      blocks.push({
        kind: "heading",
        level: heading[1].length as 1 | 2 | 3,
        content: parseInline(heading[2]),
      });
      continue;
    }

    const bullet = /^[-*]\s+(.*)$/.exec(trimmed);
    const numbered = /^\d+[.)]\s+(.*)$/.exec(trimmed);
    if (bullet || numbered) {
      flush();
      const ordered = !!numbered;
      const items: Inline[][] = [];
      let j = i;
      while (j < lines.length) {
        const t = lines[j].trim();
        const m = ordered ? /^\d+[.)]\s+(.*)$/.exec(t) : /^[-*]\s+(.*)$/.exec(t);
        if (!m) break;
        items.push(parseInline(m[1]));
        j++;
      }
      blocks.push({ kind: "list", ordered, items });
      i = j - 1;
      continue;
    }

    if (trimmed.startsWith("|")) {
      flush();
      const rows: string[] = [];
      let j = i;
      while (j < lines.length && lines[j].trim().startsWith("|")) {
        rows.push(lines[j]);
        j++;
      }
      i = j - 1;
      const hasHeader = rows.length > 1 && isDivider(rows[1]);
      const header = hasHeader ? cells(rows[0]) : [];
      const body = (hasHeader ? rows.slice(2) : rows).filter((r) => !isDivider(r)).map(cells);
      blocks.push({ kind: "table", header, rows: body });
      continue;
    }

    para.push(trimmed);
  }
  flush();
  return blocks;
}
