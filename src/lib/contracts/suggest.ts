/**
 * Which template a client should get, when the app has to guess.
 *
 * A template says who it is written for on two axes — domestic or foreign, company or
 * person — and leaves either one empty when it does not care. A client says the same two
 * things about itself, also possibly empty. The guess is the template that agrees with
 * the client on the most axes the client has answered, without contradicting it on any.
 *
 * A contradiction disqualifies outright: a contract for a private person sent to a
 * company is the wrong document, not a slightly worse one. And a tie is not broken by
 * luck. A domestic client who has not said whether they are a company fits the domestic
 * company template and the domestic person template equally, and picking one would be a
 * coin toss dressed up as a suggestion — so the answer is null and the person chooses. A
 * wrong guess filled in automatically is worse than an empty choice they can see.
 */

export type Fit = { region: string | null; entity: string | null };

const AXES = ["region", "entity"] as const;

/** How well a template fits a client: -1 when it contradicts it, else axes agreed on. */
export function fitScore(template: Fit, client: Fit): number {
  let score = 0;
  for (const axis of AXES) {
    const want = client[axis];
    const offers = template[axis];
    if (!want || !offers) continue;
    if (want !== offers) return -1;
    score += 1;
  }
  return score;
}

/**
 * Axes the client left open that the template leaves open too.
 *
 * Where the client has not said, a template that does not care is the safe fit and one
 * written for a particular answer is a guess. So among equally good matches, the one
 * that assumes less wins.
 */
function openness(template: Fit, client: Fit): number {
  return AXES.filter((axis) => !client[axis] && !template[axis]).length;
}

/** The best-fitting template for a client, or null when none fits or two fit equally. */
export function suggestTemplate<T extends Fit>(templates: T[], client: Fit | null): T | null {
  const who = client ?? { region: null, entity: null };
  const ranked = templates
    .map((t) => ({ t, score: fitScore(t, who), open: openness(t, who) }))
    .filter((r) => r.score >= 0)
    .sort((a, b) => b.score - a.score || b.open - a.open);

  const [first, second] = ranked;
  if (!first) return null;
  if (second && second.score === first.score && second.open === first.open) return null;
  return first.t;
}
