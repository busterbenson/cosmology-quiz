# Constellation Lab · Six opening questions

The research branch starts with six questions, six distinct features and 106 individual descriptions. The first 98 records are the reference set. Eight are proposals. The table below shows every first answer in isolation. Start all scores at 1.

| Feature | Answer | Below 0.2 | Moved | Unchanged | Boosted | Lowered | Strong |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Physical foundations | Yes | 11 | 31 | 75 | 9 | 22 | 18 |
| | No | 4 | 26 | 80 | 22 | 4 | 18 |
| One and only one God | Yes | 4 | 26 | 80 | 18 | 8 | 21 |
| | No | 2 | 24 | 82 | 8 | 16 | 18 |
| Experience over teaching | Yes | 0 | 21 | 85 | 19 | 2 | 6 |
| | No | 1 | 6 | 100 | 2 | 4 | 5 |
| Cosmic purpose | Yes | 0 | 17 | 89 | 16 | 1 | 4 |
| | No | 1 | 11 | 95 | 5 | 6 | 3 |
| Influencing rain | Yes | 0 | 15 | 91 | 6 | 9 | 1 |
| | No | 0 | 10 | 96 | 9 | 1 | 0 |
| Simulated world | Yes | 0 | 4 | 102 | 4 | 0 | 4 |
| | No | 3 | 5 | 101 | 1 | 4 | 4 |

Moved includes everyone below 0.2. Strong means a multiplier at or below 0.2 or at or above 5. A score of exactly 0.2 stays viable. No prompt moves the target of 71 views on both branches. The best current single answer takes 11 below the line. The best guarantee across both answers is 4.

## Inspect the evidence

From the repository root, run the tests and serve the lab locally.

```sh
node v3/tests/check.mjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory v3
```

Open [the lab](http://127.0.0.1:8080/). Pick a feature in the comparison table to try it first. Preview either branch, inspect a dot or a name, revisit earlier answers, or export all 636 judgments as CSV. Once the interview has started, the table reports exits and movement among currently viable views. Previously low scores continue to update and can return. The earlier V2 context remains outside this dataset. No production route imports the experimental lab.

## Data and review method

- [Questions](data/questions.json) link to [features](data/features.json) by ID. Wording variants can point to one feature. The engine counts each feature once. The current test deliberately pins the six-feature review set.
- [Worldviews](data/worldviews.json) provide each entry's individual evidence. Entries with similar names are distinct by ID. Family, naming, [terminology](data/terminology.json) and afterlife metadata never contribute factors.
- [Judgments](data/scores.json) give separate Yes and No multipliers, a row scope, and a rationale when evidence is relevant. A cell marked missing means the profile is silent. An open cell records why competing readings remain possible. Both receive 1. [Context references](data/sources.json) clarify specific distinctions where linked. The primary material is the individual quiz description. These are provisional editorial assessments, not empirical probabilities or validated claims about all practitioners.
- Of 636 decisions, 26 identify core claims and 93 are inferences. Another 156 explicitly leave both answers open and 361 lack evidence. Across the six, 37 views have no directional score. Remaining neutral is no evidence of a match.
- Use 10 for a defining match, 5 for strong support and 2 for a lean. Use 0.5 for tension, 0.2 for strong tension and 0.1 for a direct conflict. Zero is reserved for irreversible exclusions and is unused. The two answers can have different strength. Unsure is always 1. The product can exceed 10. There is no normalization against other views.
- Rank each question by the smaller of the two exit counts, then the smaller strong count, then the smaller moved count. These are measures of separation within this draft. They do not validate the wording. Each person can land near multiple views.
- The check runs all 729 combinations of Yes, No and Unsure. It verifies products against independent integer fractions, reverses answer order, replaces family and name metadata, checks threshold and recovery behavior, and tests the distinct claims of individual profiles.

## Pairs of questions

Run `node v3/tests/pairs.mjs` for 15 fixed pairs and 150 plans that can choose a different second question for each first answer. Counts are remaining scores under 0.2 after both answers, including recovery. The mean gives each of the four substantive answer paths equal weight. The test does not add any new prompts.

| First | Second after Yes | Second after No | YY | YN | NY | NN |
|---|---|---|---:|---:|---:|---:|
| Physical foundations | Simulation | Simulation | 10 | 13 | 4 | 6 |
| Physical foundations | Experience | Experience | 10 | 12 | 4 | 5 |
| Physical foundations | One God | One God | 11 | 15 | 8 | 1 |
| Physical foundations | One God | Simulation | 11 | 15 | 4 | 6 |

The last plan gives the best mean among plans tied for best worst case. Its weakest path still leaves 102 viable. For a single multiple-choice question, count each option separately and retain the weakest one. One selection cannot establish that every unselected idea was rejected.
