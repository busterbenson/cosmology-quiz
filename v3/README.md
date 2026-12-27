# Constellation Lab · Six opening questions

The research branch starts with six questions, six distinct features and 107 individual descriptions. The first 98 records are the reference set. Nine are proposals. The table below shows each Yes and No answer in isolation. Start all scores at 1.

| Feature | Answer | At or below 0.25 | Moved | Unchanged | Boosted | Lowered | Strong |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Physical foundations | Yes | 14 | 31 | 76 | 9 | 22 | 18 |
| | No | 4 | 27 | 80 | 23 | 4 | 18 |
| One and only one God | Yes | 5 | 26 | 81 | 18 | 8 | 21 |
| | No | 13 | 24 | 83 | 8 | 16 | 18 |
| Experience over teaching | Yes | 2 | 21 | 86 | 19 | 2 | 6 |
| | No | 3 | 6 | 101 | 2 | 4 | 5 |
| Cosmic purpose | Yes | 1 | 17 | 90 | 16 | 1 | 4 |
| | No | 2 | 11 | 96 | 5 | 6 | 3 |
| Influencing rain | Yes | 0 | 15 | 92 | 6 | 9 | 1 |
| | No | 0 | 10 | 97 | 9 | 1 | 0 |
| Simulated world | Yes | 0 | 4 | 103 | 4 | 0 | 4 |
| | No | 4 | 5 | 102 | 1 | 4 | 4 |

Moved includes every score that changed. Strong means a multiplier at or below 0.2 or at or above 5. No prompt moves the two-thirds target of 72 views on both branches. Physical foundations moves 14 out on Yes. Exactly one God moves 5 out on Yes and 13 on No, the largest minimum across both answers. Eleven of the 13 rely on inferred exclusivity and need further review.

## Mathematical Universe Hypothesis

Search for “Tegmark” to inspect this proposal. [The Mathematical Universe](https://arxiv.org/abs/0704.0646) identifies physical reality with a mathematical structure. The physical foundations question allows more than one basic ingredient. A Yes multiplies this score by 0.5 and a No by 2. This is a provisional inference. The hypothesis allows simulations without requiring one. All five other features stay neutral. Wheeler’s It from Bit has its own record and stronger physical factors of 0.1 and 10.

## Uncertainty and skipping

“I’m not sure” uses an explicit multiplier stored for each view and feature. The initial editorial rule assigns 0.5 for a defining commitment in either direction (10), 0.8 for strong support (5), and 1 otherwise. The engine reads each value independently. Six exceptions keep Unsure at 1 despite a 5 on Yes. Modern Deism and Divine Qualities in Creation leave the exact count of gods unresolved. Mystical Pantheism, Purposeful Direction and Consciousness-Focused address related claims without resolving the specific question. Nested Realities explicitly describes a suspicion. Each exception is documented in the corresponding judgment. Use 2 for direct support for withholding judgment and 1.25 for indirect support. Mystical Agnosticism and Epistemological Agnosticism receive 2 on physical foundations and 1.25 on exactly one God. Their general doubt about ultimate reality is less specific to the number of gods. These are provisional interpretations. Missing evidence always stays neutral.

| Feature | ×0.5 | ×0.8 | ×1 | ×1.25 | ×2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Physical foundations | 15 | 3 | 87 | 0 | 2 |
| Exactly one God | 6 | 13 | 86 | 2 | 0 |
| Experience over teaching | 1 | 4 | 102 | 0 | 0 |
| Cosmic purpose | 1 | 2 | 104 | 0 | 0 |
| Influencing rain | 0 | 0 | 107 | 0 | 0 |
| Simulated world | 3 | 0 | 104 | 0 | 0 |

Skip advances without changing scores. Revisit it through the answer history. Ranking still compares Yes and No. Six Unsure answers leave 104 viable and give two views a score of 2.5. The two boosts can reflect the same underlying uncertainty, so treat that lead cautiously.

## Temporary cutoff

Only scores above 0.25 guide question selection. Every worldview keeps receiving multipliers, including those at or below the cutoff. A higher score restores its influence immediately. The filters show which views would leave or return on either answer.

- A No to exactly one God leaves 94 viable. A second No to physical foundations restores eight and moves four out, leaving 98.
- Divine Qualities in Creation allows matter to be fundamental while expressing divine qualities. Yes to physical foundations now leaves its score at 1. A No to exactly one God then takes it to 0.5.
- A score of 0.25 counts as out for now. Two 0.5 multipliers reach the line. A subsequent 2 brings the score to 0.5.

## Inspect the evidence

From the repository root, run the tests and serve the lab locally.

```sh
node v3/tests/check.mjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory v3
```

Open [the lab](http://127.0.0.1:8080/). Pick a feature in the comparison table to try it first. Preview any scored answer, inspect a dot or a name, revisit earlier answers, or export all 642 judgments as CSV. Once the interview has started, the table reports exits and movement among currently viable views. Previously low scores continue to update and can return. The earlier V2 context remains outside this dataset. No production route imports the experimental lab.

## Data and review method

- [Questions](data/questions.json) link to [features](data/features.json) by ID. Wording variants can point to one feature. The engine counts each feature once. The current test deliberately pins the six-feature review set.
- [Worldviews](data/worldviews.json) provide each entry's individual evidence. Entries with similar names are distinct by ID. Family, naming, [terminology](data/terminology.json) and afterlife metadata never contribute factors.
- [Judgments](data/scores.json) give independent Yes, No and Unsure multipliers, a row scope, and a rationale when evidence is relevant. A cell marked missing means the profile is silent. An open cell records why competing readings remain possible. Both receive 1 on Yes and No. [Context references](data/sources.json) clarify specific distinctions where linked. The primary material is the individual quiz description. These are provisional editorial assessments, not empirical probabilities or validated claims about all practitioners.
- Of 642 decisions, 26 identify core claims and 94 are inferences. Another 157 explicitly leave both answers open and 365 lack evidence. Across the six, 37 views have no directional score. Remaining neutral is no evidence of a match.
- Use 10 for a defining match, 5 for strong support and 2 for a lean. Use 0.5 for tension, 0.2 for strong tension and 0.1 for a direct conflict. Zero is reserved for irreversible exclusions and is unused. The three scored answers can differ in strength. The product can exceed 10. There is no normalization against other views.
- Rank each question by the smaller of the Yes and No exit counts, then the smaller strong count, then the smaller moved count. These are measures of separation within this draft. They do not validate the wording. Each person can land near multiple views.
- The check runs all 4,096 combinations of Yes, No, Unsure and Skip. It verifies products against independent integer fractions, reverses answer order, replaces family and name metadata, checks threshold and recovery behavior, and tests the distinct claims of individual profiles.

## Pairs of questions

Run `node v3/tests/pairs.mjs` for 15 fixed pairs and 150 plans that can choose a different second question for each first answer. Counts show how many scores are at or below 0.25 after both answers, including recovery. The mean gives each of the four substantive answer paths equal weight. The test does not add any new prompts.

| First | Second after Yes | Second after No | YY | YN | NY | NN |
|---|---|---|---:|---:|---:|---:|
| Physical foundations | Simulation | Simulation | 13 | 17 | 4 | 7 |
| Physical foundations | Experience | Experience | 16 | 17 | 5 | 7 |
| Physical foundations | One God | One God | 14 | 23 | 9 | 9 |
| One God | Physical foundations | Physical foundations | 14 | 9 | 23 | 9 |

Physical foundations and One God give the strongest minimum in either order. Their weakest path leaves 98 viable. For a single multiple-choice question, count each option separately and retain the weakest one. One selection cannot establish that every unselected idea was rejected.

With the current wording, each of these two questions ranks first after either substantive answer to the other. The final scores for a given pair of answers are identical in either order. On two Yes answers, 93 views remain above the cutoff, but none gets a boost from both. The questions alone cannot establish that a respondent identifies God with the physical universe.
