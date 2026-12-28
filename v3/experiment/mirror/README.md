# A better mirror

This branch adds an offline benchmark and a prototype for interpreting answers. The public site and its settings are unchanged. [Results for all 107 cosmologies](REPORT.md) · [Follow-up checklist trials](COVERAGE.md) · [Original Cal playtest](https://github.com/busterbenson/cosmology-quiz/blob/06df88191be7e24ace37de749b394516b7c4cb42/drafts/cal/PLAYTEST-2026-12-27.md)

## What to try next

Keep the current router as the control. Test a neutral “I’m not sure” as an alternative. Keep using uncertainty for wording and follow-up choices. It helped a little on the mixed scripts and helped much more with sparse answers. Only five profiles gained mixed test credit, six lost some, and the rest stayed level. We need human feedback before picking a winner.

For the 107 sparse scripts, 75 saw the intended cosmology. The 32 misses break down into 10 with no net lift and 22 that other views outranked. In 26 cases, at least one unasked question could have provided support in standard wording. In six, the existing script has no further positive answer available. See the last table of the report. For example, Panpsychism never got its question about experience in a stone. Universal Mind got support but finished sixth. Those call for different fixes.

The follow-up trials reuse scripted endorsements to test five candidate checklists. Across separate optional extra-question runs, 16 of the original 32 sparse misses surfaced at least once. That is an upper bound across the five menus, not the performance of a router selecting one. The Limits menu alone improved the mixed test macro recall from 36.69% to 38.67% as an extra question; other menus traded mixed recall for coverage of specific profiles. Keep the ten-question public quiz unchanged. Next, test a routing rule that chooses among menus without knowing the intended profile, develop evidence for the remaining misses, and audit question wording with respondents before using a new menu for scoring.

Of the 107 labels, 26 received zero top-five credit in the mixed test. This does not establish that they are unreachable. The 428 cases include only two distinct primary pairings per profile before varying response style. Small samples and repeated scripts make large per-label swings easy. For example, reducing the empirical boost dropped Scientific Spirituality from 83.33% to 8.33% across just six appearances. Investigate direct questions before replacing the proxy.

The AI playtest gave identical answers to the strongest distinctions the quiz actually asked. Trust in experiments gave Reductive Materialism and Scientific Spirituality all their advantage over Poetic Naturalism. Equalizing those boosts reduced both leaders from 36.62 to 12.74 but put Conspiracy Analyst first. Its two answers might reflect one tobacco industry example. Counting the stronger one alone reduced 26.67 to 9.92. The existing transcript cannot tell us whether the respondent had two independent reasons. The combined changes brought that score down to 9.88, yet lowered mixed recall by 1.78 points.

Spiritual connection with AI can get support from trusting firsthand experience. In this test it never made the displayed list without either reporting something sacred in an AI exchange or saying AI is part of spiritual practice. Do not infer an individual respondent's reason from their shortlist. The two direct prompts also ask different things. A spiritual practice can involve an AI without attributing sacredness to the conversation.

## Test the distinction directly

Offer these as optional, unscored questions after the ten. Show them only when relevant, and first ask for a favorite and which answer the quiz misunderstood. Preserve a “none of these” response and multiple resonant answers. Avoid treating silence as a rejection.

- “Suppose we knew every physical detail of what happened in your brain as you read a poem. Would that explain everything about what the poem meant to you?”
- “When you learn how a star forms, does that ever feel like a spiritual experience?”
- “When a public story doesn’t add up, how often is deliberate coordination one of the first explanations you investigate?”

The poem question needs a comprehension check. A person might value a literary explanation and also believe the physics is complete. Let both survive. Test the last question on two people who both mention one documented cover-up but differ in their default explanation. Identical recorded answers must give identical scores until that distinction is elicited.

## Results prototype

The existing portrait filters globally ranked results by topic. [portrait.mjs](portrait.mjs) reranks each dimension using just its own substantive answers and keeps ties. It covers reality, consciousness, ways of knowing, divinity, the cosmos, spiritual practice, history and evidence, and technology. Topic assignments are provisional. A checklist can touch several dimensions, and its unselected options can affect a branch. Audit these at the option level before launch.

Lead with what the person said. With only one clue, show the answer and refrain from naming a winner. When multiple independent clues converge, show the local matches, the specific supporting answers and any tension with their favorite. Keep a person's pick separate from the scoring prediction.

**Example using a synthetic four-answer path**

> You lean toward consciousness coming first. When someone makes a claim about the world, you still want an experiment someone else can repeat.
>
> **Your biggest open question**
>
> If you stopped using the word “God,” what part of the question would still matter to you?

That example explicitly left God and purpose open. Of those two, the God question could distinguish 12 pairs on this shortlist and purpose could distinguish seven. This measures potential to separate ideas, not personal importance. The prototype counts each pair once when at least one possible answer would weight the two differently. Skip never becomes an open question. If nothing separates the candidates or several prompts tie, leave the choice open. Never invent an unresolved issue. Let the person choose a different question.

For a pilot, record only with consent whether the dimension descriptions fit, whether the open question interests them, and where the quiz overreached. Ask for their explanation before revealing the math. Treat multiple matches as valid. Audit false positives and omitted favorites separately.

## Reproduce

From the repository root with Node 24, run

```sh
node v3/build-pages.mjs
node v3/experiment/mirror/check.mjs
node v3/experiment/mirror/run.mjs
node v3/experiment/mirror/coverage.mjs
```

The check compares all 107 live scores on each of 428 generated paths with the built app, checks local dimension isolation, and exercises skip, uncertainty, AI and duplicate evidence. The runner reproduces the fixed replay and regenerates the report. It uses the current generated cohorts rather than copying the older BENCHMARK.md totals. Treat these as exploratory comparisons. The historical test split has been examined before, and the coverage experiments followed the first analysis. The 1,708 training examples, 427 validation cases and 428 test cases share a synthetic authoring process. No human accuracy or probabilities follow from these numbers.

## Reading the experiments

The live scorer has full repeats, no evidence normalization and a rarity coefficient of 0.5. The research layer adjusts individual contributions in the existing product, with ten significant digits for adjusted scores. Exact zeros stay zero. The live router ignores match scores, so score-only experiments reuse the same adaptive paths. Routing variants play the interviews again. A different final question in the Cal table is a suggestion only. We have no recorded answer to it.

- **empirical** matches both empirical boosts to Poetic Naturalism within the same wording mode.
- **directAI** removes the firsthand boost for Spiritual connection with AI.
- **cap** limits extra rarity amplification to 1.25 times the base multiplier. **noBonus** removes it.
- **halfPair** counts half of the weaker positive log contribution to Conspiracy Analyst when both specific collusion options appear. **onePair** keeps the stronger only. No other group changes.
- **neutralUnsure** neutralizes the score contribution only. Uncertainty still affects routing and wording.
- **combined** uses empirical, directAI, cap and halfPair together.
- **final** uses the tenth slot to separate supported leaders within 10% of one another. It estimates pairwise differences in log weights from training answer frequencies, adjusting for menu length. **both** adds the combined scorer.
- **cover1** and **cover3** give the last one or three turns an extra incentive to ask about profiles that have had no positive opportunity on a substantive turn. Each profile distributes one unit of potential across questions according to its strongest standard log boosts. Route merit and new coverage are each scaled to their maximum and added. **coverNeutral** also neutralizes uncertainty for scoring.

Top-five credit shares tied slots equally. Counts on screen include all ties, so these measures can move in opposite directions. The first label is a scripted primary, never a real person's pick. A skipped question provides no evidence. The all-unspecified-as-Unsure stress test also changes which questions are asked.
