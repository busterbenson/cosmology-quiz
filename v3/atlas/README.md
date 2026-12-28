# Cosmology Quiz atlas

[Compare the maps](https://cosmology-quiz.com/#atlas) or read [the 107-view audit](AUDIT.md). The default is Balanced (Blend). Changing the map in the atlas keeps the selected pair and does not change the quiz. The original layout is frozen in original.json. The default also supplies coordinates for new renders of old results, so local pattern summaries can change. Scores, IDs and stored brightness are independent of position.

## Three kinds of connection

- A solid line means a similar answer profile and at least one answer that boosts both views. We compare 107 individual option columns with cosine similarity of log multipliers. We floor multipliers at 0.1. For placement only, we ignore negative checklist entries because each column also scores the omission of every other box. This approximation can hide direct negative evidence too. Without shared positive support, similarity gets a quarter of its usual weight. Quiz scores and the pair comparison still use the actual option weights.
- A dotted line means a shared topic, even if the two answers differ. The 69 topics in relationships.json overlap. Similarity is 65% cosine of topic membership plus 35% for any overlap. A topic can connect views from different families.
- A dashed line poses a possible next question. The 66 questions are editorial thought experiments. No implication, hierarchy or actual conversion rate is implied. Direction matters in the text. Layout uses undirected edges and 45% strength for a two-hop connection within a shared topic.

Each pair gets at most one line. For distances up to 16% of map width, direct questions take priority, followed by common support with answer similarity of at least 0.28, then topics. Skip ordinary edges when both stars already have three lines or one has six and the other has a line. Original uses the old rules. Absence of a line is inconclusive. No axis has a fixed meaning.

## How to compare

Six mixes each get six t-SNE runs using perplexities 8, 18, 30 and seeds 7 and 21. Spread and swap points for readability. Select by local similarity with a cost for long question paths. Labels are hand placed on the default. Each trial uses the same 5,671 pairs. The original used 70% answer similarity, 20% question overlap and 10% broad facets. It also used different edge rules. The new runs vary only the three mix weights.

Answer fit and topic fit measure the similarity captured by the five nearest plotted neighbors per star, summed across views and divided by the maximum available sum for five neighbors. Answer fit uses the original unmodified positive cosine with common support so all models face the same reference. Short paths count editorial pairs within 16% of field width. AI gap is the distance between AI-assisted reflection and Robotheism as a percentage of width. These diagnostics describe the map, not people's beliefs. The same inputs inform placement and evaluation. A useful next test would give readers unlabeled versions and ask which neighborhoods make sense to them.

Balanced keeps the AI triangle near both spiritual practices and minds beyond biology. More context has slightly better answer and topic fit, but keeps two fewer question paths close. Answers first is best among the new maps for answer fit. Topics first trades away substantial answer fit. Next questions first keeps every path short, with the weakest answer fit.

## Rebuild from v3

Use Node 24, Python, NumPy, SciPy and scikit-learn 1.8. The order assertion protects all indexed relationships. Check landmark positions and read the new audit before publishing.

    OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python atlas/layout.py
    node tests/atlas.mjs
    node build-pages.mjs && node tests/site.mjs && node tests/pilot.mjs
