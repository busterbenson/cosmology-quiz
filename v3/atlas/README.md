# Sky atlas

Open /#atlas or finish a quiz. Only the highlights change from person to person. Private answers never enter the atlas build. The exported positions are part of the release so a browser never needs to run a projection.

## What distance means

We ask which standard single-option answers score similarly across two profiles. A checklist option is scored as the only box selected. This includes the quiz’s omission penalties. Skip, uncertainty, compound checklist submissions and respondent confidence are excluded. The columns describe the quiz’s beliefs about beliefs. They cannot establish how closely people or traditions actually agree.

We use cosine similarity of log10 multipliers, floored at 0.1 for the map alone (70%). Neutral entries are zero after taking logs. Two further cosine similarities track the largest absolute log per question (20%) and membership in broad descriptive facets (10%). No family or rank is used. The weights are design choices. Neighbors on the map can disagree. Axis directions have no interpretation.

The 2D t-SNE projection uses the resulting chord distance. We spread crowded areas and swap points to reward nearby matches and discourage strongly opposed neighbors. Landmark captions are approximate editorial guides. Recheck them visually on regeneration.

## Layout comparison

Fraction of five most similar other profiles that appear among five closest physical neighbors, averaged over 107 views. Ties broken by array sort order. This measures display fidelity on the same data used for layout, not independent model accuracy.

| Layout | Blended similarity | Answer weights only |
| --- | ---: | ---: |
| Random reference | 4.9% | 3.6% |
| Classical scaling | 30.1% | 29.5% |
| t-SNE, perplexity 30 and seed 21 | 69.2% | 59.3% |
| Final layout with spacing and swaps | 69.7% | 59.4% |

A separate trial using perplexity 15 and seed 7 with swaps kept 70.5% on the blended measure but only 57.6% on answers and left more empty space. We preferred the more balanced version. Global distance rank correlation in the final layout was 0.455. Avoid interpreting large gaps as philosophical opposites.

A drawn line requires similarity of at least 0.32, a map gap under 16% of the field width and a common supporting answer. The comparison list uses the original similarity with a floor of 0.12 and common support, regardless of map gap. It shows up to five. Eight profiles have no candidates. Fifteen have no drawn edge.

## Updating

Run from v3 with NumPy, SciPy, scikit-learn 1.8 and Node 24.

    OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python atlas/layout.py
    node tests/atlas.mjs
    node build-pages.mjs && node tests/site.mjs && node tests/pilot.mjs

The layout is sensitive to numerical and library changes. Inspect the generated atlas and captions before publishing. Comparing pairs and changing highlights never alters a saved personal pick or a quiz score.
