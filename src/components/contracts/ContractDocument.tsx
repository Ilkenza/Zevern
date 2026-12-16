import { Fragment } from "react";
import { parseBlocks, type Inline } from "@/lib/contracts/blocks";
import { blankLabel } from "@/lib/contracts/fill";
import { cn } from "@/lib/utils";

/**
 * A contract's text, drawn as the paper it will be printed on.
 *
 * The same component in the app and on the print page, so what is checked on screen is
 * what gets signed. It renders blocks into elements and never sets HTML: a value typed
 * into a blank is a string in a text node, whatever characters it holds.
 *
 * A blank nobody answered is drawn as a line to write on, with what belongs there in
 * small type beneath it — printed and signed by hand, that is still a working contract;
 * printed as `{{client.tax_id}}` it is not.
 */
type BlankHooks = {
  /** The blank being answered right now, drawn lit so the eye finds it on the page. */
  activeKey?: string | null;
  /** Pressing a blank on the paper — the screen moves to the field that answers it. */
  onBlankClick?: (key: string) => void;
};

function Inlines({ parts, activeKey, onBlankClick }: { parts: Inline[] } & BlankHooks) {
  return (
    <>
      {parts.map((p, i) => {
        if (p.kind === "bold") return <strong key={i}>{p.text}</strong>;
        if (p.kind === "blank") {
          const inner = (
            <>
              <span className="contract-blank-line" />
              <span className="contract-blank-label">{blankLabel(p.key)}</span>
            </>
          );
          const cls = cn("contract-blank", activeKey === p.key && "is-active");
          return onBlankClick ? (
            <button
              key={i}
              type="button"
              data-blank={p.key}
              className={cn(cls, "is-clickable")}
              title={`Fill in: ${blankLabel(p.key)}`}
              onClick={() => onBlankClick(p.key)}
            >
              {inner}
            </button>
          ) : (
            <span key={i} data-blank={p.key} className={cls} title={blankLabel(p.key)}>
              {inner}
            </span>
          );
        }
        return <Fragment key={i}>{p.text}</Fragment>;
      })}
    </>
  );
}

export function ContractDocument({
  body,
  className,
  activeKey,
  onBlankClick,
}: { body: string; className?: string } & BlankHooks) {
  const hooks = { activeKey, onBlankClick };
  const blocks = parseBlocks(body);
  return (
    <article className={cn("contract-paper", className)}>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case "heading": {
            const H = (`h${b.level}` as "h1" | "h2" | "h3");
            return (
              <H key={i}>
                <Inlines parts={b.content} {...hooks} />
              </H>
            );
          }
          case "paragraph":
            return (
              <p key={i}>
                <Inlines parts={b.content} {...hooks} />
              </p>
            );
          case "list": {
            const L = b.ordered ? "ol" : "ul";
            return (
              <L key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>
                    <Inlines parts={it} {...hooks} />
                  </li>
                ))}
              </L>
            );
          }
          case "table":
            return (
              <table key={i}>
                {b.header.length > 0 && (
                  <thead>
                    <tr>
                      {b.header.map((c, j) => (
                        <th key={j}>
                          <Inlines parts={c} {...hooks} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                )}
                <tbody>
                  {b.rows.map((r, j) => (
                    <tr key={j}>
                      {r.map((c, k) => (
                        <td key={k}>
                          <Inlines parts={c} {...hooks} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            );
        }
      })}
    </article>
  );
}
