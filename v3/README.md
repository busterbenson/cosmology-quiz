# Constellation Lab · V3

The lab starts with six reviewed questions. Select **Restart with candidates** for 24 additional questions and two multiple-choice alternatives. No production route imports the lab. Current counts, the ranges of all 107 profiles and the effects of every multiple-choice answer are in the [generated audit](AUDIT.md).

## Adaptive interview experiment

Open [the adaptive interview](http://127.0.0.1:8080/interview.html) after starting the server below. The [latest comparison](OPPORTUNITY.md) tests three new prompts and a routing bonus. The [previous audit](CONTACT.md) compares the two new lists with the previous binary questions. The [wording report](PHRASING.md) preserves the preceding experiment. The [earlier fixed-wording report](INTERVIEW.md) compares the old and expanded six, shows every branch and tests four adaptive policies against a fixed order. The existing six-question and candidate labs remain available for comparisons.

The interview uses 28 possible prompts. It includes the two God and physical reality alternatives, seven [multi-option drafts](data/interview.json), two new binary prompts and 17 questions from the candidate bank. It asks at most ten questions and stops earlier if no remaining prompt can change fresh coverage, leader separation or exits. The limit is a design assumption. A person can revisit answers in the trail. Switching the comparison policy keeps submitted answers.

### Ancient intervention and hidden knowledge

The live interview replaces the old questions about ancient contact and concealment. Each list reserves its original feature so no one receives both versions. Use `interview(data,{expanded:false,trials:[]})` to reproduce the previous bank. The earlier labs keep the binaries. The new lists can appear at any point in the interview.

In the earlier 26-question comparison, the two lists separated seven previously identical pairs. In 450 simulated ten-turn runs the interviewer chose hidden knowledge just once. Its value depends on reaching the right respondents. The [report](CONTACT.md) includes answer examples, individual weights and the limitations of the routing comparison.

### Response style and wording

The lab tracks two independent things. A submitted response changes the compatibility scores for that specific wording. The respondent’s optional confidence cue only influences future wording. The profile belongs to this interview and is recomputed from history after undo. There is no durable personality label. The **Wording** selector lets you hold future questions at standard phrasing without changing recorded answers.

The first two non-skipped questions use standard language. God normally opens. Physical reality often follows, but an answer can route elsewhere. Every substantive answer offers “Leaning this way,” “Confident” or no signal. The explicit answer “I don’t think it’s possible for us to know” can be held confidently. Skip supplies neither evidence nor a style observation. Unsure uses its own weights and counts as a tentative signal.

The policy in [phrasing.mjs](phrasing.mjs) counts confident signals minus leaning and Unsure signals. It adds half a point per list with at least 75% selected, then divides by non-skipped answers plus two. With at least two observations, a negative margin of two and a score at or below −0.2 unlock exploratory wording. A positive margin of two, or two broad lists with a nonnegative margin, and a score of at least 0.1 unlock strong wording. Other paths stay standard. A plain answer with no cue is not a confidence vote.

The nine main prompts have three stems each. Nineteen binary follow-ups retain their premise and change the strength of the Yes and No labels. Exploratory single choices soften support and conflict. Strong single answers retain the authored weight ceiling. Strong wording softens Unsure. The engine ranks remaining questions using the actual response weights for the preferred wording.

| Core list feature | Exploratory | Standard | Strong |
|---|---:|---:|---:|
| Checked, ordinary weight 10 | 2 | 5 | 10 |
| Unchecked, ordinary weight 10 | 0.2 | 0.5 | 0.8 |
| Checked, ordinary weight 5 | 2 | 5 | 5 |
| Unchecked, ordinary weight 5 | 0.5 | 0.8 | 1 |

Only a positive weight of 5 or 10 qualifies for an omission penalty. Weaker associations stay neutral when omitted. None is an explicit rejection in all forms. Unsure and Skip never process omissions. An exploratory endorsement cannot establish a hard contradiction. No amount of confidence turns a weak doctrinal link into a strong one.

After six turns the default checks whether two to eight leaders are tied. If so, 65% of the ranking score comes from the share of branches assigning those leaders different weights, with 35% from the balanced measure. Standard wording can replace the preferred form for a question if it improves this score by more than 0.01. The thresholds are provisional. The first simulation identified a rise in ties for tentative answers. The report reruns the comparison with a different random seed and the same response plans across policies. It cannot establish whether wording actually changes what people select.

### Evidence

- Ways of knowing and cosmic purpose are single-choice. A preference for one way of knowing does not reject all others. Deliberate creation and cosmic purpose can vary independently. Being unsure about a creator’s aim differs from explicitly denying an aim.
- Rain and other realities accept multiple selections. Unchecked boxes follow the limited omission rule above. None explicitly rejects every listed mechanism or possibility. None, Unsure and Skip are mutually exclusive with all other selections. The possibility of another reality receives less support than a firm commitment. Rejecting every possibility can strongly contradict a profile.
- Thirty-one new features have weights keyed by permanent worldview ID. Six previously scored features are reused. Unspecified pairs are neutral. Inspect each assigned rationale in the data. Rain effects are weak inferences. A profile’s ritual practice does not establish confidence in weather control.
- One prompt contributes at most its strongest positive and strongest negative factor per profile. Two weak endorsements do not turn into strong evidence by checking two related boxes. This also limits uncertainty to one penalty and one boost per prompt. Uncertainty uses independent feature weights, so a given question can have no uncertainty evidence. Skip always bypasses scoring.
- The experiment reserves underlying prompts and close substitutes so they cannot be asked again. It tracks whether any submitted answer changed a score, even if later evidence brought it back to 1. A score at or below 0.25 can still recover.

### Choosing the next question

Each step recomputes three estimates using the current scores. The default ranks by mean number of previously untouched profiles moved for the first six turns, then uses a balanced measure. That measure weights profiles that have never moved with a weight of 0.6 times their fraction among viable profiles. Of the remaining weight, 80% rewards giving different factors to pairs among the top eight viable scores including ties, and 20% rewards exits. Each term is a fraction. Other policies keep using the balanced measure, prioritize fresh coverage alone or prioritize leading pairs alone. The balanced measure settles ties. The six-turn switch is provisional. It was chosen after looking at the simulation results and should be checked on new data.

We do not know how often people will choose each option. For comparison only, give each substantive single answer equal weight. For multi-select, give every singleton, None, and the entire group of multi-tick responses one share each. Average within that last group. Skip and Unsure do affect the next question when submitted, but are excluded from the ranking estimate. The benchmark uses the same synthetic answers for each policy. It cannot measure accuracy, user satisfaction or the true prevalence of beliefs.

### Giving overlooked views a chance

The default keeps the existing adaptive policy. Select **Give overlooked views a chance** in the interview lab to compare the experimental policy. The dynamic bonus can apply on turns 3–9 outside protected tie breaks. It counts remaining unblocked prompts with a substantive multiplier of at least 2 in the current wording for each untouched viable profile. For profiles with one or two such routes, each supporting question earns log10(peak) divided by the squared route count. If the sum is S, add 0.12 × min(1, untouched / (5 × turns left)) × (1 − exp(−S)) to its routing score. The cap and pressure curve are provisional. This option is deterministic. **Compare fixed sixth turn** retains the earlier seeded rule. Later paths can diverge because different answers enter the history. The score preview and tally use the same weights under either policy.

For the fixed comparison, count for each untouched viable profile the prompts in the whole active bank with any non-neutral standard response (N). For a candidate prompt let P be its largest substantive multiplier in the proposed wording. Sum log10(P) / N² across profiles where P is at least 2. Add 0.35 times the square root of that sum times U³ to the usual fresh-coverage score. U is a uniform pseudorandom draw per interview and topic, stable until restart. The random term keeps the same rare cluster from taking the slot every time. Coefficients and timing are experimental. The ranking table displays the actual bonus.

The evaluation fixes the overlooked group to the 34 profiles with at most two opportunities in the previous bank. The algorithm uses a continuous weight for all untouched viable profiles. With all three changes the option increased mean overlooked profiles reached from 13.67 to 14.22 and first-place ties from 138 to 143 in 450 synthetic runs. No ground truth is assumed. See the [comparison and audit](OPPORTUNITY.md).

The new life-force question replaces the overlapping vital-energy binary. It uses the previous general feature plus two specific ones. A specific affirmative choice gives 10× to its defining profile and 5× to the related one. Both gives 10× to each. The quantum prompt asks about a belief concerning awareness with the apparatus held constant. Literal AI divinity is separate from AI practice or sentience. All 107 profiles have distinct full-menu patterns and 83 can reach both cutoffs on different answer paths.

Use `interview(data,{trials:[]})` to reproduce the 26-question baseline, or pass a subset of `quantum-mind`, `life-force` and `divine-ai` in the trials array.

From the repository root run the following commands.

```sh
node v3/tests/opportunity.mjs > v3/OPPORTUNITY.md
node v3/tests/contact.mjs > v3/CONTACT.md
node v3/tests/play.mjs
node v3/tests/phrasing.mjs > v3/PHRASING.md
node v3/tests/interview.mjs > v3/INTERVIEW.md
node v3/tests/check.mjs
node v3/tests/pairs.mjs
node v3/tests/lab.mjs
node v3/tests/candidates.mjs > v3/AUDIT.md
python3 -m http.server 8080 --bind 127.0.0.1 --directory v3
```

Open the [reviewed six](http://127.0.0.1:8080/) or the [candidate lab](http://127.0.0.1:8080/?candidates=1). Select a question to preview Yes, No and Unsure. Select a dot for the profile, rationale and references. Use the history to revisit an answer. The CSV exports every feature and profile, including neutral cells and alternative weights. Switching banks starts a new interview.

## What makes a question useful?

The same question can do several jobs. The lab offers five sort orders. Live comparisons use the remaining viable profiles. The last two measures evaluate the design of the bank and stay fixed as you answer.

| Measure | What it tells you |
|---|---|
| Minimum exits | On the weaker of Yes and No, how many currently viable profiles fall to 0.25 or below? This is the default. Ties favor strong evidence, then movement. |
| Minimum movement | How many viable profiles change at all on the weaker branch? |
| Live pair separation | How many pairs of viable profiles get different multipliers, even on the less separating branch? A small difference counts as much as a large one. |
| Newly reaching both thresholds | How many additional profiles could reach both ≤0.25 and ≥4 on different answer paths? The table also reports each endpoint separately. Filter the profiles by this measure to see their names. |
| Ties split | How many pairs with identical Yes, No and Unsure patterns now differ on at least one response? Two profiles can still tie on a particular interview. |

Each candidate is compared with the six reviewed features. A reviewed feature is compared with the other five. Counts across questions overlap. The lab marks related questions, including ones already reviewed. They can still be asked together for experiments. Correlated evidence can exaggerate scores.

The approach borrows [content balancing in adaptive testing](https://pmc.ncbi.nlm.nih.gov/articles/PMC5968224/) and [pair separation in the test cover problem](https://pure.tue.nl/ws/files/2021610/559540.pdf#page=4). Research on [dependence between items](https://www.cambridge.org/core/journals/psychometrika/article/abs/adjusting-for-information-inflation-due-to-local-dependency-in-moderately-large-item-clusters/3A1CAFB5794DB50916A060856137F218) motivates the overlap warnings. Without response data we cannot estimate answer frequencies or claim calibrated information gain. The [Pew questionnaire guidance](https://www.pewresearch.org/writing-survey-questions/) motivates testing the compound forms against their separate versions.

## Multiple choice

Open **Try multiple choice** before answering a related question. [Options](data/choices.json) carry explicit feature effects. The engine counts each feature once, including across variants. Selecting a joint answer produces one history entry. Omitted features stay available. Skip uses a neutral multiplier and retires the listed features. Undo restores them.

- **Do you believe in God?** uses the proposed six responses. Exactly one reuses the Yes weight. Plurality permits several gods or deities, including worship of one while accepting others. The universe as God or source leaves the count unresolved. Disbelief differs from plurality. Doubt about existence differs from doubt about exclusivity. These responses replace the count weight with an explicit per-profile factor, with 1 as the default. They do not infer a maker or the purpose of creation.
- **Which of these views about reality feels most true?** compares matter first, consciousness first, two fundamental aspects and a deeper basis for both. The first choice says matter is fundamental because an evolutionary timeline alone does not exclude mind-first views. This alternative uses the physical foundations feature. Space and time remain available as a separate question.

### Evidence from unselected answers

A missing selection is not a No. Two explicit settings let a response inherit evidence. The selected response names conflicting alternatives in `contrasts`, and a particular profile under that alternative supplies an `ifExcluded` weight and reason. An explicit judgment on the selected response always wins, including a neutral judgment. If several conflicts apply, only the strongest penalty counts. Skip alone bypasses weighting. The lab and CSV show the resulting factor and reason.

For a multiple-choice Unsure response without an explicit judgment, the strongest direct endorsement among the other answers supplies a milder penalty. A 10 gives ×0.5 and a 5 gives ×0.8. Weaker matches and contradictions contribute nothing to this fallback. Two strong matches never stack. Explicit judgments still take priority, including 1 for compatible uncertainty or a boost for agnosticism. For example, Scientific Pantheism can revere nature while leaving the word God open. The ordinary single-feature prompts keep their independent Unsure scores.

For example, a basis deeper than mind and matter conflicts with Reductive Materialism and Universal Mind (each ×0.1). It fits It from Bit and [Mathematical Universe](https://arxiv.org/abs/0704.0646) (each ×5), with room for disagreement about the role of observers. A simulation suggests another layer (×2), though the simulator could inhabit an ordinary physical world. A consciously generated simulation gets ×0.5 instead.

Treat these as interpretations of the individual descriptions. [Madhyamaka](https://plato.stanford.edu/entries/madhyamaka/) motivates leaving Buddhist Emptiness neutral on a deeper basis. [Yogācāra](https://plato.stanford.edu/archives/spr2026/entries/yogacara/) includes different interpretations of mind-only. [Śaṅkara](https://plato.stanford.edu/archives/fall2022/entries/shankara/) illustrates why nondual language can point to consciousness itself. No tradition receives a blanket multiplier.

The audit treats the multiple-choice questions as alternatives and reports them separately. The bank ranges refer to the single-feature questions. They do not assume that all 30 will be asked in ten turns.

## Weight review

[Profiles](data/worldviews.json) contain 98 reference descriptions and nine proposals. Nothing is inferred from family, aliases or metadata. [Questions](data/questions.json) map to [features](data/features.json) by ID. [Reviewed judgments](data/scores.json) and [candidate judgments](data/candidates.json) use stable profile IDs. Every missing candidate pair expands to three neutral weights. Open means that there is a reason to leave a question unsettled. Missing means there is insufficient evidence.

Each score starts at 1. Yes and No can independently use 0, 0.1, 0.2, 0.5, 1, 2, 5 or 10. Reserve 10 and 0.1 for defining matches and contradictions. Use 5 and 0.2 for strong evidence, 2 and 0.5 for weaker evidence. Zero is irreversible and unused. Unsure uses 0.5, 0.8, 1, 1.25 or 2. An open position alone earns no bonus. At or below 0.25 a profile stops guiding selection but continues scoring and can recover. Scores are unnormalized editorial judgments.

The review changed 25 of the original 642 weight triples. Of the 365 previously missing cells, nine now have explicit neutral rationales. The remaining 356 stay neutral for lack of support. Candidate judgments include 209 directional assignments, 42 explicit open cases and 2,317 neutral defaults. Three profiles still have no movement across the 30 binary prompts, namely Philosophical Dualism, Robotheism and Effective accelerationism.

### Evidence boundaries

- [Creation and conservation](https://plato.stanford.edu/entries/creation-conservation/index.html) differ conceptually. Naming a maker need not rule out every other god. Naming a purpose for evolution need not give the entire universe a purpose.
- [Panpsychism](https://plato.stanford.edu/entries/panpsychism/) raises the problem of combining small subjects. A particle having experience does not imply that a stone has one unified experience. [Personhood in animism](https://www.anthroencyclopedia.com/entry/animism) is another distinct claim.
- [Spiritual beliefs](https://www.pewresearch.org/religious-landscape-study/2023/12/07/spiritual-beliefs/) about spirits, ancestors and landscapes can be asked separately. Receiving a message does not establish that asking for rain changes the weather.
- [Kant’s account of space and time](https://plato.stanford.edu/entries/kant-transcendental-idealism/) and [emergent space](https://arxiv.org/abs/1001.0785) can support the same answer for different reasons. [Mathematical identity](https://arxiv.org/abs/0704.0646) is stronger than using mathematics to explain physics.
- A meaningful AI interaction does not establish [machine consciousness](https://arxiv.org/abs/2308.08708). A historical or scientific claim appearing in a profile does not establish its truth. See [sources](data/sources.json) and the links in the lab.

The literature informs the distinctions. It does not supply numerical multipliers or validate the quiz. Compare the capped sensitivity run in the audit. Before promotion, check how people understand “source,” “natural,” and “basic,” how often they choose Skip, and whether joint questions hide mixed answers.

## Coverage and respondent experiments

[Audit of the 24 gaps](GAPS.md) covers the standard full menu. Open [the trial](interview.html?coverage=1) to include five extra checklists. Their draft weights address one profile per claim. Keep this isolated from the ordinary bank until shared beliefs and duplicate evidence are reviewed.

[Respondent runs](RESPONDENTS.md) compare both banks with all three routers. [Sparse scripts](recovery.md) remain a separate diagnostic. Use the JSON option to inspect individual answer paths and ties.

```sh
node v3/tests/gaps.mjs > v3/GAPS.md
node v3/tests/dynamic.mjs
node v3/tests/respondents.mjs > v3/RESPONDENTS.md
node v3/tests/respondents.mjs --json
```

## Verification

The base checks cover 4,096 paths, answer order, recovery and alternate phrasings. Pair checks cover 15 fixed pairs and 150 adaptive plans. Candidate checks exercise all profile bounds, question previews, response mappings, duplicate prevention and source IDs. Lab tests run the UI handlers against a simulated DOM and inspect CSV output.

## Multi-label trial

[Benchmark](BENCHMARK.md) · [Pages build](PAGES.md) · [Real participant plan](REAL_USERS.md)

The standalone quiz uses the frozen validation winner in experiment/selected.json. Existing lab defaults are unchanged. No fitted endorsement probabilities are displayed. The quiz shows positive scores through rank five, including tied results. The benchmark uses fractional credit at the boundary to avoid rewarding long ties.

Run `node v3/tests/multilabel.mjs`, `node v3/tests/cohort.mjs`, `node v3/tests/log.mjs`, `node v3/tests/info.mjs`, and `node v3/tests/optimize.mjs`. Review the selected configuration before updating the deployed JSON. The grid varies score normalization, repeated evidence, boost rarity, routing, option cost and matching strength. Negative evidence of 0.2 or stronger bypasses normalization. Rarity uses the number of positively affected profiles, not prevalence among people.

The generator uses earlier scripts, complementary dimension pairs, answer vocabulary, illustrative backgrounds and perturbations. It has no weight input. Two variants of each pair stay together and exact duplicate plans are dropped. Individual scripts recur across splits. Pairings can still conflict, and background beliefs may also be valid matches. A single split tests generalization to unseen combinations of familiar scripts. The earlier single-target benchmark is not comparable.

For routing, synthetic training examples receive extra mass for exact answer matches, including explicit Unsure. Skip neither changes mass nor scores. For each remaining prompt we sum marginal binary entropy reductions across the 107 targets, discount by response rate, then divide by a length cost. This approximation can count correlated labels twice. Confidence changes wording and answer weights as before. The model does not estimate wording-specific response probabilities. It uses the same ten-turn cap. No participant data is used.
