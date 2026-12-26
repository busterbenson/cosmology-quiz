# Constellation Lab

This draft runs independently of the production quiz. From the repository root, run the following commands.

```sh
node v3/tests/check.mjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory v3
```

Open [the local lab](http://127.0.0.1:8080/). The browser needs HTTP to load modules and JSON. No package install or build is required.

## Try an interview

- **Test openers** compares first questions by the number of documented exclusions on the smaller branch, then the weight challenged. Choosing an opener enables strict mode in the browser. The standard tests still start with the automatic choice. Run `node v3/tests/openers.mjs` to compare fixed first questions across ten-step paths.
- In **Explore**, use the small Yes and No controls in the constellation to preview a branch. Choose a large answer to advance. Back and the path buttons revisit earlier steps. A new answer replaces the later part of the path.
- Open **Why this question?** to see both conflict totals and any documented deal-breakers. **Questions** lets you try a different prompt at that node. **Weights** shows the two projected values for every entry. Select a name to inspect a mapping or change it for this session.
- **Strategy** changes selection, conflict penalties, and viability. Existing answers stay in place. The tests rerun from the start. Reload to undo local edits and reset the session.
- **Compare** opens Eclectic spirituality, called Eclectic Synthesis in V2. The written V2 interview ends with a named choice. The V3 test infers a shortlist and counts skips. The two step counts measure different tasks.
- **Tests** checks all binary paths up to ten questions, including mixed answers. Early stops are counted separately. The case budget applies only to individual worldview tests. A clear top-five result needs positive support, viability and the entire tie inside five.
- **Profile** lists legacy concept tags for review. The new questions have no profile scores yet. Naming and afterlife notes do not affect compatibility.

## Edit the source data

| File | Purpose |
| --- | --- |
| [data/questions.json](data/questions.json) | V3 prompts, expected yes and no answers, and reasons for proposed deal-breakers |
| [data/worldviews.json](data/worldviews.json) | IDs, descriptions, aliases, naming sources, afterlife notes and proposal status |
| [tests/answers.json](tests/answers.json) | Sparse example answers based on descriptions. Missing answers are skips. |
| [cosmology-v3-reference.json](cosmology-v3-reference.json) | Written V2 routes, legacy profile tags and audit |
| [engine.mjs](engine.mjs) | Scoring, next-question selection, ranking and test logic shared by the browser and Node |

A compatible answer keeps the weight and adds a match. A conflicting answer reduces the weight. A missing mapping provides no evidence. Only viable weights inform the next selection. A conflict can lower weight while leaving a view above the cutoff. In strict mode, a documented conflict can set a weight to zero.

The mappings and example answers are editorial drafts. Testing the mappings against themselves checks consistency only. The description tests expose gaps in the examples and in the selector. Neither predicts how people will answer.

## Coverage and conditional follow-ups

Run `node v3/tests/coverage.mjs --list` to identify entries that survive every possible conflict under the default cutoff with strict mode enabled. It also tests asking Q120 first and following up with Q108 either always or only after No. A skipped follow-up adds no inferred evidence. Each complete path has equal weight in the reported mean. The experiment leaves the automatic selector unchanged.

## Feature and split audit

Open **Splits** at the start to compare possible origin claims and inspect the written V2 routes. Revisit the tab after answering to rank features and explore the next two prompts.

### Questions to avoid

“Do you belong to an organization that represents your beliefs?” measures affiliation. Two people can share the same beliefs and give opposite answers. Leave this question out of the interview, ranking and exclusions. Apply the same test to names, religious identity, vocabulary and community membership. A possible follow-up should ask about a concrete belief that distinguishes the remaining views. Allow overlapping matches.

### Vocabulary and origin claims

[data/vocabulary.json](data/vocabulary.json) links exact phrases to roles for each worldview. Empty lists indicate missing evidence. The separate Brahman note is contextual, with sources. It makes no assignment to all Hindus. Words can inspire an option but never score an answer.

The opening experiment previews specific claims without changing the automatic interview. The design and self-unfolding claims use opposite sides of Q108. The mind claim uses No on Q101. The simulation claim tests deliberate creation at the level of the world we experience and limits explicit support to the four simulation entries. The two open responses provide no evidence. Selecting a claim does not imply rejection of the others. These are illustrative proxies, not validated interpretations. Do not credit the same evidence again in a follow-up.

Run `node v3/tests/vocabulary.mjs` to verify the roster, phrase evidence, membership of each result group and soft versus strict previews.

- The local split score is the lesser of two shares on the weaker side, by viable count and by viable weight. A six-versus-six split gets 50% among twelve equally weighted entries and 5.66% among 106. This measures exposure to a conflict. The actual amount lost depends on the penalty and strict mode.
- The two-step comparison maximizes the smallest total weight reduction over the four possible binary answer pairs. It allows a different follow-up after each answer. It evaluates 20,412 trees at the initial 28-question bank size. The automatic selector remains separate.
- The placement test considers every unused question at every automatic decision point through step ten. The adjustable 25% bar is exploratory. Meeting the bar does not validate wording or philosophical claims. Manual tests and skipped answers can reach other states.
- The legacy feature index preserves required, opposed, neutral and missing annotations. Unmatched rows stay open. Regenerate with `node v3/tests/index-features.mjs` from the repository root after reviewing any matrix changes. Use `--check` for a read-only check. Run `node v3/tests/splits.mjs` to verify the comparisons, grouping counts and paths.
