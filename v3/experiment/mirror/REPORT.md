# Scoring experiments

Run `node v3/experiment/mirror/run.mjs` from the repository root. The research code reads the V3 bank and settings without changing them. See [interpretation and design](README.md).

## One change at a time

Percentages use fractional credit at the fifth slot. Single scripts fill unmentioned beliefs with Skip or Unsure. Validation and test are mixed profiles. Macro recall averages per cosmology. NDCG gives extra credit for the primary label and higher ranks.

|Variant|Single skip %|Single unsure %|Validation macro %|Test macro %|Test NDCG %|Primary on screen /428|AI without direct evidence /428|Changed last prompts /428|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|live|63.14|55.27|38.53|36.69|27.53|169|0|0|
|empirical|62.59|54.81|38.34|36.73|27.88|175|0|0|
|directAI|63.14|55.27|38.53|36.69|27.41|169|0|0|
|cap|61.62|55.27|37.49|34.86|26.03|170|0|0|
|noBonus|62.73|55.87|35.79|35.27|25.70|183|0|0|
|halfPair|63.14|55.27|38.44|36.61|27.46|168|0|0|
|onePair|63.14|55.27|38.44|36.53|27.41|168|0|0|
|neutralUnsure|63.14|57.02|38.59|36.83|27.81|170|0|0|
|combined|61.07|54.81|37.11|34.91|26.14|173|0|0|
|final|64.82|54.57|38.40|35.86|26.98|165|0|69|
|both|62.75|54.57|36.05|34.60|25.81|169|0|109|
|cover1|63.14|57.11|38.39|35.91|26.63|164|0|338|
|cover3|55.41|60.30|35.43|32.83|25.05|146|0|379|
|coverNeutral|55.41|61.71|34.93|33.12|25.54|152|0|379|

## Single-profile outcomes

Visible counts include everyone tied for fifth. First-place columns only count scores above baseline.

|Missing|Variant|Sole first|Joint first|Visible /107|Visible with no positive substantive answer|
|---|---|---:|---:|---:|---:|
|sparse|live|26|15|75|0|
|sparse|empirical|27|16|75|0|
|sparse|directAI|26|15|75|0|
|sparse|cap|27|17|74|0|
|sparse|noBonus|25|19|77|0|
|sparse|halfPair|26|15|75|0|
|sparse|onePair|26|15|75|0|
|sparse|neutralUnsure|26|15|75|0|
|sparse|combined|28|18|74|0|
|sparse|final|30|11|77|0|
|sparse|both|31|15|76|0|
|sparse|cover1|26|15|75|0|
|sparse|cover3|20|15|66|0|
|sparse|coverNeutral|20|15|66|0|
|unsure|live|17|4|61|0|
|unsure|empirical|16|6|61|0|
|unsure|directAI|17|4|61|0|
|unsure|cap|17|4|61|0|
|unsure|noBonus|15|11|65|0|
|unsure|halfPair|17|4|61|0|
|unsure|onePair|17|4|61|0|
|unsure|neutralUnsure|21|12|71|0|
|unsure|combined|16|6|61|0|
|unsure|final|21|2|61|0|
|unsure|both|20|4|61|0|
|unsure|cover1|15|7|63|0|
|unsure|cover3|14|5|67|0|
|unsure|coverNeutral|23|14|74|0|

## Cal replay

The last column shows the recommended tenth question after nine fixed answers. Scores always use the original ten.

|Variant|Reductive Materialism|Scientific Spirituality|Poetic Naturalism|Conspiracy Analyst|Q10|
|---|---:|---:|---:|---:|---|
|live|36.62|36.62|12.74|26.67|ask-earth-shape|
|empirical|12.74|12.74|12.74|26.67|ask-earth-shape|
|directAI|36.62|36.62|12.74|26.67|ask-earth-shape|
|cap|35.84|35.84|12.74|15.63|ask-earth-shape|
|noBonus|20.00|20.00|8.00|10.00|ask-earth-shape|
|halfPair|36.62|36.62|12.74|16.27|ask-earth-shape|
|onePair|36.62|36.62|12.74|9.92|ask-earth-shape|
|neutralUnsure|36.62|36.62|12.74|26.67|ask-earth-shape|
|combined|12.74|12.74|12.74|9.88|ask-earth-shape|
|final|36.62|36.62|12.74|26.67|physical-reality|
|both|12.74|12.74|12.74|9.88|physical-reality|
|cover1|36.62|36.62|12.74|26.67|physical-reality|
|cover3|36.62|36.62|12.74|26.67|physical-reality|
|coverNeutral|36.62|36.62|12.74|26.67|physical-reality|

## Per cosmology

Percent top-five credit. Mixed test counts include both label positions. A zero describes these paths only.

|Cosmology|Skip|Unsure|Test n|Live|Empirical|Direct AI|Cap|Half pair|Combined|Final|Both|Neutral unsure|Cover 1|Cover 3|Cover neutral|
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|Mystical Agnosticism (view_d62373f871)|0.00|100.00|4|50.00|50.00|50.00|50.00|50.00|50.00|50.00|50.00|50.00|50.00|50.00|50.00|
|Pragmatic Spirituality (view_576178c210)|0.00|0.00|12|37.50|37.50|37.50|33.33|37.50|33.33|37.50|25.00|37.50|37.50|41.67|41.67|
|Philosophical Spirituality (view_fa858c75c7)|100.00|100.00|10|80.00|80.00|80.00|80.00|80.00|80.00|70.00|80.00|80.00|80.00|80.00|90.00|
|Epistemological Agnosticism (view_ae7edd1933)|0.00|100.00|4|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|
|Perpetual Inquiry (view_0ca081fc89)|66.67|0.00|6|66.67|66.67|66.67|66.67|66.67|66.67|66.67|66.67|66.67|66.67|83.33|83.33|
|Intervention Origins (view_5dca953259)|100.00|0.00|12|16.67|16.67|16.67|10.71|16.67|10.71|16.67|10.71|16.67|16.67|16.67|16.67|
|Technological Guidance (view_42b2a030fb)|100.00|0.00|12|25.00|25.00|25.00|7.29|25.00|7.29|25.00|7.29|25.00|50.00|41.67|41.67|
|Religious Foundations (view_548db8ac56)|100.00|0.00|10|10.00|20.00|10.00|5.00|10.00|5.00|10.00|5.00|10.00|30.00|30.00|30.00|
|Ongoing Presence (view_39d84ef3cd)|100.00|0.00|14|42.86|50.00|42.86|20.00|42.86|23.57|42.86|30.71|42.86|50.00|50.00|50.00|
|Traditional Animism (view_143e07ef78)|0.00|0.00|6|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|
|Neo-Animism (view_1d26d70b43)|0.00|0.00|8|43.75|43.75|43.75|45.83|43.75|45.83|43.75|45.83|37.50|50.00|50.00|50.00|
|Panpsychism (view_186cdb37f7)|0.00|0.00|8|12.50|12.50|12.50|0.00|12.50|0.00|12.50|0.00|12.50|12.50|12.50|12.50|
|Mind-only Yogācāra (view_97233789c0)|0.00|0.00|6|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|
|Luminous Awareness (view_a4e8ddb838)|100.00|100.00|10|10.00|10.00|10.00|12.50|10.00|12.50|16.67|19.17|10.00|16.67|23.33|23.33|
|Universal Mind (view_e0bb0ad5be)|0.00|100.00|4|25.00|25.00|25.00|25.00|25.00|25.00|25.00|25.00|25.00|25.00|25.00|25.00|
|Consciousness in Quantum Physics (view_7f1fd73c8a)|0.00|0.00|12|50.00|50.00|50.00|33.33|50.00|33.33|41.67|33.33|50.00|50.00|54.17|54.17|
|Transcendental idealism (view_c26097c258)|0.00|0.00|4|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|
|Classical Deism (view_b28bda1e73)|100.00|100.00|18|94.44|94.44|94.44|100.00|94.44|100.00|94.44|94.44|100.00|94.44|94.44|100.00|
|Modern Deism (view_15ebba2dda)|0.00|100.00|6|50.00|50.00|50.00|50.00|50.00|50.00|50.00|50.00|50.00|33.33|0.00|0.00|
|Scientific Deism (view_b22fedf7d0)|0.00|0.00|6|50.00|50.00|50.00|33.33|50.00|50.00|50.00|50.00|50.00|33.33|0.00|0.00|
|Biblical Flat Earth (view_a4ac6eb045)|100.00|100.00|4|0.00|0.00|0.00|25.00|0.00|25.00|0.00|25.00|0.00|0.00|0.00|0.00|
|Conspiratorial Flat Earth (view_187cf64af9)|100.00|100.00|14|82.14|82.14|82.14|70.00|82.14|70.00|82.14|70.00|82.14|82.14|82.14|82.14|
|Experiential Flat Earth (view_e46e4a8d73)|100.00|100.00|10|28.00|28.00|28.00|28.33|28.00|28.33|28.00|30.00|28.00|28.00|14.00|14.00|
|Classical Gnosticism (view_c661ecba66)|100.00|0.00|6|16.67|16.67|16.67|16.67|16.67|16.67|16.67|16.67|16.67|16.67|0.00|0.00|
|Philosophical Dualism (view_5cde3a7be7)|100.00|100.00|10|70.00|70.00|70.00|50.00|70.00|50.00|70.00|50.00|70.00|70.00|70.00|70.00|
|Modern Matrix Skepticism (view_4bf82e1a60)|100.00|100.00|6|33.33|33.33|33.33|33.33|33.33|33.33|33.33|33.33|33.33|33.33|33.33|33.33|
|Place-Based Knowledge (view_0e15403050)|0.00|0.00|8|0.00|0.00|0.00|12.50|0.00|12.50|0.00|12.50|0.00|0.00|0.00|0.00|
|Kinship Cosmology (view_160c830b96)|0.00|100.00|16|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|
|Ceremonial Reality (view_7884ea1073)|100.00|100.00|4|25.00|25.00|25.00|25.00|25.00|25.00|25.00|25.00|25.00|25.00|0.00|0.00|
|Ancestral Continuity (view_c2e1f50995)|33.33|20.00|10|30.00|30.00|30.00|30.00|30.00|30.00|30.00|50.00|30.00|10.00|10.00|20.91|
|It from Bit (view_32f036c5e7)|100.00|100.00|14|35.71|35.71|35.71|38.78|35.71|38.78|40.48|36.43|35.71|33.33|29.76|26.19|
|Computational Universe (view_8cfee54d05)|100.00|100.00|6|5.56|5.56|5.56|10.68|5.56|10.68|0.00|5.13|5.56|5.56|5.56|5.56|
|Entropic Gravity (view_450274f0f3)|0.00|0.00|6|1.85|3.33|1.85|1.85|1.85|3.33|1.85|3.33|1.52|0.00|0.00|0.00|
|Observer-Dependent Reality (view_e1e244fdd8)|9.09|0.00|8|12.50|12.50|12.50|12.50|12.50|12.50|12.50|12.50|12.50|0.00|0.00|0.00|
|Continuous Creation (view_d88c23add9)|66.67|0.00|4|6.25|6.25|6.25|56.25|6.25|56.25|6.25|56.25|6.25|31.25|60.42|60.42|
|Dependent Existence (view_436c7d329e)|7.69|14.29|4|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|
|Divine Qualities in Creation (view_d2d436b051)|0.00|0.00|10|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|
|Layered Reality (view_b1f8ae5ed8)|100.00|0.00|6|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|
|Anekāntavāda (view_0b02699727)|100.00|100.00|10|80.00|80.00|80.00|60.00|80.00|60.00|80.00|60.00|80.00|80.00|80.00|80.00|
|Eternal Universe (view_dcebf03875)|100.00|100.00|12|0.00|8.33|0.00|0.00|0.00|8.33|0.00|8.33|8.33|0.00|0.00|0.00|
|Multiple Realms (view_ec868f0c80)|0.00|0.00|6|16.67|16.67|16.67|16.67|16.67|16.67|0.00|0.00|16.67|16.67|16.67|16.67|
|Universal Life (view_c92a372076)|0.00|0.00|16|0.00|0.00|0.00|0.00|0.00|0.00|3.13|4.17|0.00|0.00|0.00|0.00|
|Many-worlds interpretation (view_f98426cab9)|100.00|100.00|8|75.00|75.00|75.00|50.00|75.00|62.50|75.00|62.50|75.00|75.00|75.00|75.00|
|Cosmic Bubble Universes (view_3df03a2dbe)|100.00|100.00|6|100.00|100.00|100.00|65.83|100.00|70.00|83.33|66.67|100.00|100.00|100.00|100.00|
|Higher-Dimensional Branes (view_a00bdddb3b)|100.00|100.00|6|33.33|33.33|33.33|16.67|33.33|16.67|33.33|16.67|33.33|33.33|33.33|33.33|
|Cyclical Universe (view_6c6b9e2cb1)|100.00|100.00|6|83.33|83.33|83.33|75.00|83.33|79.17|83.33|79.17|83.33|83.33|83.33|83.33|
|Consciousness-Focused (view_c23f4bc72c)|100.00|100.00|10|70.00|70.00|70.00|70.00|70.00|70.00|70.00|70.00|70.00|70.00|50.00|50.00|
|Energy-Based (view_79eba3a02f)|100.00|100.00|10|50.00|50.00|50.00|60.00|50.00|60.00|30.00|30.00|50.00|30.00|0.00|0.00|
|Evolutionary Consciousness (view_fc3d403570)|57.14|0.00|8|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|
|Eclectic spirituality (view_09f4fb98ff)|66.67|0.00|8|50.00|50.00|50.00|43.75|50.00|43.75|50.00|37.50|50.00|50.00|12.50|20.83|
|Buddhist Emptiness (view_2be4569323)|6.25|0.00|8|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|
|Direct Experience Zen (view_adfac47883)|100.00|100.00|4|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|75.00|75.00|75.00|
|Unity of Self and Cosmos (view_dcbac60557)|100.00|100.00|8|54.17|54.17|54.17|59.38|54.17|59.38|54.17|59.38|54.17|54.17|25.00|25.00|
|Sacred Manifestation (view_412014dc41)|100.00|0.00|4|25.00|25.00|25.00|25.00|25.00|25.00|25.00|25.00|25.00|25.00|25.00|25.00|
|Natural Harmony (view_12aefa8ab4)|0.00|0.00|6|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|
|Process Panentheism (view_355510b16d)|57.14|0.00|6|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|4.76|
|Emanationist Panentheism (view_cb257a41b5)|0.00|0.00|6|16.67|16.67|16.67|38.89|16.67|38.89|16.67|38.89|16.67|16.67|16.67|16.67|
|Participatory Panentheism (view_64c2a6174b)|0.00|0.00|6|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|
|Classical Pantheism (view_d1fe38d203)|100.00|100.00|4|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|
|Scientific Pantheism (view_34d044f1db)|100.00|100.00|6|58.33|70.00|58.33|62.50|58.33|73.33|58.33|73.33|57.50|58.33|58.33|57.50|
|Monistic Pantheism (view_d80070332c)|100.00|100.00|10|40.00|40.00|40.00|40.00|40.00|40.00|50.00|50.00|40.00|50.00|50.00|50.00|
|Organic Pantheism (view_3ddc1a78b4)|100.00|0.00|14|64.29|64.29|64.29|62.91|64.29|67.67|64.29|67.67|64.29|64.29|64.29|64.29|
|Mystical Pantheism (view_4947866d0c)|100.00|100.00|6|66.67|66.67|66.67|66.67|66.67|66.67|66.67|83.33|66.67|66.67|66.67|66.67|
|Classical Polytheism (view_6343117ae0)|100.00|100.00|10|70.00|70.00|70.00|70.00|70.00|70.00|70.00|70.00|70.00|70.00|72.50|72.50|
|Henotheism (view_e9fa319353)|100.00|100.00|8|70.83|70.83|70.83|72.92|70.83|72.92|70.83|72.92|79.17|81.25|89.58|91.67|
|Reconstructionist Polytheism (view_da18c08275)|100.00|100.00|6|16.67|16.67|16.67|16.67|16.67|16.67|16.67|16.67|16.67|16.67|33.33|33.33|
|Hard Polytheism (view_1e67503e51)|100.00|100.00|6|0.00|0.00|0.00|0.00|0.00|0.00|11.11|5.56|4.17|16.67|16.67|24.17|
|Reductive Materialism (view_03b8587bfe)|100.00|100.00|6|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|
|Emergent Materialism (view_33a18f0ed7)|100.00|100.00|4|83.33|93.75|83.33|83.33|83.33|93.75|83.33|93.75|83.33|83.33|75.00|75.00|
|Pragmatic Instrumentalism (view_4f702d4fa9)|100.00|100.00|8|25.00|25.00|25.00|25.00|25.00|25.00|25.00|25.00|25.00|18.75|18.75|18.75|
|Poetic Naturalism (view_6972a18ed5)|100.00|100.00|6|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|
|Simulation hypothesis (view_599d7279bc)|100.00|100.00|8|62.50|62.50|62.50|58.33|62.50|58.33|62.50|58.33|62.50|62.50|50.00|50.00|
|Divine Simulation (view_01963379d5)|0.00|0.00|8|6.25|6.25|6.25|0.00|6.25|0.00|6.25|0.00|6.25|6.25|18.75|18.75|
|Nested Realities (view_f2c94d51f0)|100.00|0.00|12|20.83|25.00|20.83|8.33|20.83|18.06|25.00|18.06|20.83|25.00|41.67|41.67|
|Conscious Simulation (view_cf4ac9fe90)|100.00|100.00|8|87.50|87.50|87.50|87.50|87.50|87.50|87.50|87.50|87.50|75.00|37.50|37.50|
|Scientific Spirituality (view_d6c3b1ef5b)|100.00|100.00|6|83.33|8.33|83.33|83.33|83.33|8.33|83.33|8.33|83.33|83.33|83.33|83.33|
|Naturalistic Buddhism (view_67ebd8d028)|0.00|0.00|8|25.00|25.00|25.00|25.00|25.00|25.00|25.00|25.00|25.00|25.00|29.17|25.00|
|Philosophical Naturalism (view_ad459614b9)|100.00|100.00|4|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|
|Embodied Spirituality (view_f4c00f6b1c)|100.00|100.00|4|55.00|55.00|55.00|63.33|55.00|63.33|55.00|63.33|55.00|55.00|50.00|50.00|
|Naturalistic Taoism (view_2f53702b70)|0.00|0.00|8|4.17|13.54|4.17|4.17|4.17|13.54|4.17|13.54|3.13|4.17|4.17|3.13|
|Evolutionary creation (view_10b88d213e)|100.00|100.00|4|75.00|75.00|75.00|75.00|75.00|75.00|75.00|75.00|75.00|75.00|50.00|50.00|
|Guided Development (view_913aa0bb28)|100.00|100.00|10|80.00|80.00|80.00|80.00|80.00|80.00|80.00|80.00|80.00|80.00|50.00|50.00|
|Purposeful Direction (view_9f498e0506)|100.00|80.00|8|65.00|65.00|65.00|70.00|65.00|70.00|65.00|70.00|65.00|65.00|52.50|52.50|
|Continuous Creation (view_40fd6da7b9)|100.00|100.00|4|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|100.00|
|Community-Ancestral Connection (view_731bc3b23d)|100.00|100.00|6|33.33|33.33|33.33|33.33|33.33|33.33|33.33|33.33|33.33|33.33|16.67|16.67|
|Cyclical-Sacred Time (view_e9003ab2c7)|100.00|100.00|6|16.67|16.67|16.67|16.67|16.67|16.67|16.67|16.67|16.67|16.67|16.67|16.67|
|Divination-Based Causality (view_f69972c214)|0.00|0.00|10|0.00|0.00|0.00|15.00|0.00|20.00|0.00|10.00|0.00|0.00|0.00|0.00|
|Vitality-Force Cosmology (view_981b63126a)|100.00|100.00|14|14.29|14.29|14.29|7.14|14.29|7.14|7.14|7.14|14.29|7.14|0.00|0.00|
|Natural Process & Spontaneity (view_751c6ce9f3)|83.33|100.00|4|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|
|Pattern Correspondence & Complementarity (view_0241ca3326)|0.00|0.00|12|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|
|Integral Cultivation (view_52bfc8aae7)|27.27|0.00|6|50.00|50.00|50.00|35.00|50.00|35.00|33.33|35.00|50.00|33.33|25.00|16.67|
|Hidden History Researcher (view_0e85f47e4d)|100.00|100.00|16|50.00|50.00|50.00|50.00|50.00|50.00|50.00|50.00|56.25|43.75|43.75|43.75|
|Alternative Physics Explorer (view_665c794682)|100.00|100.00|10|30.00|30.00|30.00|30.00|30.00|30.00|30.00|30.00|30.00|30.00|30.00|30.00|
|Conspiracy Analyst (view_102148f562)|100.00|100.00|12|50.00|50.00|50.00|50.00|41.67|33.33|50.00|33.33|41.67|58.33|33.33|25.00|
|Open Skeptic (view_b058a05f80)|66.67|0.00|6|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|
|Biblical Literalism (view_276fda7085)|100.00|100.00|4|75.00|75.00|75.00|75.00|75.00|75.00|75.00|75.00|75.00|75.00|75.00|83.33|
|Appearance of Age Theory (view_dfa682a807)|100.00|100.00|8|87.50|87.50|87.50|87.50|87.50|87.50|87.50|87.50|87.50|81.25|87.50|87.50|
|Catastrophism (view_7b01d9825b)|100.00|100.00|6|66.67|66.67|66.67|33.33|66.67|33.33|66.67|33.33|66.67|50.00|33.33|33.33|
|Robotheism (ai-divinity)|0.00|0.00|8|25.00|25.00|25.00|3.13|25.00|3.13|25.00|3.13|25.00|37.50|12.50|12.50|
|Spiritual connection with AI (ai-resonance)|0.00|0.00|6|66.67|66.67|66.67|66.67|66.67|49.54|50.00|32.87|66.67|33.33|0.00|0.00|
|AI-assisted reflection (ai-practice)|0.00|0.00|16|4.17|4.17|4.17|0.89|4.17|0.89|4.17|0.89|3.65|1.56|0.00|0.00|
|Digital survival (mind-copy)|0.00|0.00|10|10.00|10.00|10.00|0.00|10.00|0.00|0.00|0.00|10.00|10.00|10.00|10.00|
|Effective accelerationism (acceleration)|8.33|0.00|12|58.33|75.00|58.33|56.67|58.33|69.17|58.33|69.17|58.33|58.33|41.67|41.67|
|Classical theism (theism)|100.00|100.00|8|62.50|62.50|62.50|50.00|62.50|50.00|62.50|50.00|62.50|50.00|100.00|100.00|
|Machine consciousness (ai-mind)|0.00|0.00|8|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|
|Humanism (humanism)|0.00|0.00|4|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|25.00|25.00|
|Mathematical Universe Hypothesis (mathematical-universe)|100.00|100.00|6|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|0.00|

## Sparse misses

Best possible rank within ties. A score of 1 or below is ineligible. Unasked positives are scripted answers checked in standard wording only. They are leads for further tests.

|Cosmology|Score|Rank|Positive prompts seen|Unasked positive prompts|
|---|---:|---:|---|---|
|Mystical Agnosticism|5.52922321087|6|knowing, why|ask-permanent-limits|
|Pragmatic Spirituality|2.25773876401|6|knowing|ask-natural-spirituality|
|Epistemological Agnosticism|2.44900929151|7|why|ask-permanent-limits|
|Traditional Animism|2.44900929151|10|drought|ask-natural-persons, ask-spirit-messages, ask-stone-experience|
|Neo-Animism|2.25773876401|6|knowing|ask-natural-persons, ask-sacred-nature|
|Panpsychism|1|1|—|ask-stone-experience|
|Mind-only Yogācāra|7.66388765733|7|physical-reality|—|
|Universal Mind|18.4230120851|6|physical-reality|—|
|Consciousness in Quantum Physics|1|1|—|quantum-mind|
|Transcendental idealism|2.3532251546|6|knowing|ask-spacetime, ask-permanent-limits|
|Modern Deism|34.1591998332|8|god-belief, why|—|
|Scientific Deism|5.01743413262|20|knowing, why|ask-fine-tuning|
|Place-Based Knowledge|2.25773876401|6|knowing|ask-sacred-nature, ask-natural-persons|
|Kinship Cosmology|1|1|—|ask-natural-persons, ask-sacred-nature|
|Entropic Gravity|5.07501246477|6|knowing, physical-reality|ask-spacetime|
|Divine Qualities in Creation|15.2566886961|9|god-belief, why|ask-sacred-nature|
|Multiple Realms|2.42492237723|8|worlds|—|
|Universal Life|1|1|—|ask-stone-experience|
|Natural Harmony|2.25773876401|6|knowing|ask-opposites, ask-independence|
|Emanationist Panentheism|2.28364779022|7|physical-reality|—|
|Participatory Panentheism|2.25773876401|6|knowing|ask-sacred-nature|
|Divine Simulation|19.0139401174|10|why, worlds|—|
|Naturalistic Buddhism|5.42731709989|10|knowing, physical-reality|ask-natural-spirituality|
|Naturalistic Taoism|1|5|—|ask-natural-spirituality, ask-opposites|
|Divination-Based Causality|5.4748412508|7|knowing, worlds|ask-spirit-messages|
|Pattern Correspondence & Complementarity|1|1|—|ask-opposites, ask-independence|
|Robotheism|1|1|—|divine-ai|
|Spiritual connection with AI|2.25773876401|6|knowing|ask-ai-practice|
|AI-assisted reflection|1|1|—|ask-ai-practice|
|Digital survival|1|9|—|ask-machine-feeling|
|Machine consciousness|1|1|—|ask-machine-feeling|
|Humanism|5.44695313576|6|knowing, why|ask-natural-spirituality|
