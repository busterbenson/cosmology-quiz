# Ancient intervention and hidden knowledge

Run `node v3/tests/contact.mjs` to regenerate. Both menus contain 26 prompts. The two checklists replace two yes/no questions.

## Coverage across 107 profiles

Each row uses every permitted answer in standard wording. The two cutoffs can be reached on different paths. A tied pair has identical factors for every answer. The menu shows potential, independent of routing.

| Menu | Moved | Down | Up | Both cutoffs | Patterns | Tied pairs |
|---|---:|---:|---:|---:|---:|---:|
| Six | 96 | 68 | 96 | 46 | 91 | 62 |
| Six + Ancient intervention | 100 | 72 | 100 | 50 | 95 | 28 |
| Six + Hidden knowledge | 100 | 70 | 100 | 48 | 96 | 27 |
| Six + old binaries | 104 | 74 | 104 | 52 | 96 | 16 |
| Six + new lists | 104 | 74 | 104 | 52 | 100 | 9 |
| Previous bank | 106 | 93 | 106 | 82 | 101 | 9 |
| Replace only Ancient intervention | 106 | 93 | 106 | 82 | 104 | 3 |
| Replace only Hidden knowledge | 106 | 93 | 106 | 82 | 102 | 8 |
| Updated bank | 106 | 93 | 106 | 82 | 105 | 2 |

### Previous indistinguishable groups

- Intervention Origins · Technological Guidance · Religious Foundations · Ongoing Presence
- Universal Mind · Consciousness in Quantum Physics
- Energy-Based · Vitality-Force Cosmology
- Alternative Physics Explorer · Conspiracy Analyst

### Updated indistinguishable groups

- Universal Mind · Consciousness in Quantum Physics
- Energy-Based · Vitality-Force Cosmology

## Direct checks on former ties

With standard wording a single visitor choice gives its matching profile 5× and the other three 0.5×. Selecting two leaves those two tied at 5×. For the two investigative profiles, suppressed physics gives 2× to Alternative Physics Explorer and 1× to Conspiracy Analyst. Coordinated deception reverses that result. Choosing both, neither, Unsure or Skip leaves that pair tied.


## Ten-turn routing check

Each scenario uses the same 150 seeded plans for both banks. Each topic gets one draw. Single choices, None and the pool of multi-tick combinations each get one share. A checked claim maps to Yes on the old question, None to No. This approximation assumes the lists cover the beliefs in a plan. The uncertain scenario substitutes Unsure on 40% of draws. No skips. These synthetic choices test routing, not accuracy or prevalence.

| Plan | Bank | Mean moved | Mean at or below 0.25 | Tied first | Asked visitors | Asked hidden knowledge |
|---|---|---:|---:|---:|---:|---:|
| leaning | Previous | 79.6 | 17.1 | 57/150 | 18/150 | 1/150 |
| leaning | Updated | 79.6 | 17.4 | 57/150 | 20/150 | 0/150 |
| confident | Previous | 78.7 | 15.5 | 52/150 | 24/150 | 2/150 |
| confident | Updated | 78.7 | 15.5 | 51/150 | 24/150 | 1/150 |
| uncertain | Previous | 75.8 | 12.2 | 44/150 | 38/150 | 2/150 |
| uncertain | Updated | 75.7 | 12.4 | 42/150 | 38/150 | 0/150 |

## Feature audit

Judgments use the individual descriptions in [worldviews.json](data/worldviews.json). Numbers are compatibility multipliers, not probabilities. Dashes mean 1 / 1 / 1. The matrix gives the underlying Yes / No / Unsure factors. A list uses the strongest support and strongest conflict once each. None applies No across the list. Unsure uses its own factors. Skip bypasses all scores. See [wording rules](README.md#response-style-and-wording) for actual checked and omitted weights.

### Ancient intervention

- Which of these things do you think visitors from another planet might have done here?
- What, if anything, do you think visitors from another planet did here?
- Which of these things are you confident visitors from another planet did here?

**edited-humans** — They changed the genes of early humans.

- Intervention Origins — Genetic intervention in early humans defines this view.

**taught-technology** — They taught ancient civilizations advanced techniques.

- Technological Guidance — Knowledge transfer explains ancient achievements in this account.

**inspired-religion** — People mistook them for gods, giving rise to major religions.

- Religious Foundations — Religious traditions are explained as encounters with visitors.

**still-here** — They visited long ago and are still here, watching or influencing us.

- Ongoing Presence — The continued presence of ancient visitors is essential. Genetic programs are optional.

### Hidden knowledge

- Which of these things do you think might be deliberately hidden from us?
- Which of these things, if any, do you think are being deliberately hidden from us?
- Which of these things are you confident are being deliberately hidden from us?

**lost-history** — Evidence of entire civilizations missing from the history books.

- Hidden History Researcher — Omitted history is central, but deliberate suppression is only one explanation.

**suppressed-physics** — Discoveries that would overturn our understanding of physics.

- Alternative Physics Explorer — Suppression of unconventional physics is suspected. Withholding judgment fits too.

**coordinated-deception** — How much powerful institutions work together to mislead the public.

- Conspiracy Analyst — This profile investigates coordinated deception without requiring a verdict.
- Conspiratorial Flat Earth — Institutional deception fits, though the extent of coordination is unspecified.

**earth-concealment** — Evidence that the Earth is flat.

- Conspiratorial Flat Earth — Concealing Earth’s shape defines this view. Other flat Earth accounts do not require a cover-up.

**veil** — Our true nature and potential, because some force wants to keep us unaware.

- Modern Matrix Skepticism — Intentional deception about human potential is central. The agent need not be a human institution.

Neutral decisions include divine guidance without alien intervention, simulation without visitors, skepticism without suppression, secret teachings without intentional deception and historical gaps without a required cover-up. Neither materialism nor a religious commitment rules out extraterrestrial visitors by itself. No profile specifically requires a cover-up of alien contact. Ordinary error is compatible with rejecting all listed claims.

## All 963 judgments

| Profile | edited-humans | taught-technology | inspired-religion | still-here | lost-history | suppressed-physics | coordinated-deception | earth-concealment | veil |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Mystical Agnosticism (view_d62373f871) | — | — | — | — | — | — | — | — | — |
| Pragmatic Spirituality (view_576178c210) | — | — | — | — | — | — | — | — | — |
| Philosophical Spirituality (view_fa858c75c7) | — | — | — | — | — | — | — | — | — |
| Epistemological Agnosticism (view_ae7edd1933) | — | — | — | — | — | — | — | — | — |
| Perpetual Inquiry (view_0ca081fc89) | — | — | — | — | — | — | — | — | — |
| Intervention Origins (view_5dca953259) | 10/0.1/0.5 | — | — | — | — | — | — | — | — |
| Technological Guidance (view_42b2a030fb) | — | 10/0.1/0.5 | — | — | — | — | — | — | — |
| Religious Foundations (view_548db8ac56) | — | — | 10/0.1/0.5 | — | — | — | — | — | — |
| Ongoing Presence (view_39d84ef3cd) | — | — | — | 10/0.1/0.5 | — | — | — | — | — |
| Traditional Animism (view_143e07ef78) | — | — | — | — | — | — | — | — | — |
| Neo-Animism (view_1d26d70b43) | — | — | — | — | — | — | — | — | — |
| Panpsychism (view_186cdb37f7) | — | — | — | — | — | — | — | — | — |
| Mind-only Yogācāra (view_97233789c0) | — | — | — | — | — | — | — | — | — |
| Luminous Awareness (view_a4e8ddb838) | — | — | — | — | — | — | — | — | — |
| Universal Mind (view_e0bb0ad5be) | — | — | — | — | — | — | — | — | — |
| Consciousness in Quantum Physics (view_7f1fd73c8a) | — | — | — | — | — | — | — | — | — |
| Transcendental idealism (view_c26097c258) | — | — | — | — | — | — | — | — | — |
| Classical Deism (view_b28bda1e73) | — | — | — | — | — | — | — | — | — |
| Modern Deism (view_15ebba2dda) | — | — | — | — | — | — | — | — | — |
| Scientific Deism (view_b22fedf7d0) | — | — | — | — | — | — | — | — | — |
| Biblical Flat Earth (view_a4ac6eb045) | — | — | — | — | — | — | — | — | — |
| Conspiratorial Flat Earth (view_187cf64af9) | — | — | — | — | — | — | 2/1/1 | 10/0.1/0.5 | — |
| Experiential Flat Earth (view_e46e4a8d73) | — | — | — | — | — | — | — | — | — |
| Classical Gnosticism (view_c661ecba66) | — | — | — | — | — | — | — | — | — |
| Philosophical Dualism (view_5cde3a7be7) | — | — | — | — | — | — | — | — | — |
| Modern Matrix Skepticism (view_4bf82e1a60) | — | — | — | — | — | — | — | — | 10/0.1/0.5 |
| Place-Based Knowledge (view_0e15403050) | — | — | — | — | — | — | — | — | — |
| Kinship Cosmology (view_160c830b96) | — | — | — | — | — | — | — | — | — |
| Ceremonial Reality (view_7884ea1073) | — | — | — | — | — | — | — | — | — |
| Ancestral Continuity (view_c2e1f50995) | — | — | — | — | — | — | — | — | — |
| It from Bit (view_32f036c5e7) | — | — | — | — | — | — | — | — | — |
| Computational Universe (view_8cfee54d05) | — | — | — | — | — | — | — | — | — |
| Entropic Gravity (view_450274f0f3) | — | — | — | — | — | — | — | — | — |
| Observer-Dependent Reality (view_e1e244fdd8) | — | — | — | — | — | — | — | — | — |
| Continuous Creation (view_d88c23add9) | — | — | — | — | — | — | — | — | — |
| Dependent Existence (view_436c7d329e) | — | — | — | — | — | — | — | — | — |
| Divine Qualities in Creation (view_d2d436b051) | — | — | — | — | — | — | — | — | — |
| Layered Reality (view_b1f8ae5ed8) | — | — | — | — | — | — | — | — | — |
| Anekāntavāda (view_0b02699727) | — | — | — | — | — | — | — | — | — |
| Eternal Universe (view_dcebf03875) | — | — | — | — | — | — | — | — | — |
| Multiple Realms (view_ec868f0c80) | — | — | — | — | — | — | — | — | — |
| Universal Life (view_c92a372076) | — | — | — | — | — | — | — | — | — |
| Many-worlds interpretation (view_f98426cab9) | — | — | — | — | — | — | — | — | — |
| Cosmic Bubble Universes (view_3df03a2dbe) | — | — | — | — | — | — | — | — | — |
| Higher-Dimensional Branes (view_a00bdddb3b) | — | — | — | — | — | — | — | — | — |
| Cyclical Universe (view_6c6b9e2cb1) | — | — | — | — | — | — | — | — | — |
| Consciousness-Focused (view_c23f4bc72c) | — | — | — | — | — | — | — | — | — |
| Energy-Based (view_79eba3a02f) | — | — | — | — | — | — | — | — | — |
| Evolutionary Consciousness (view_fc3d403570) | — | — | — | — | — | — | — | — | — |
| Eclectic spirituality (view_09f4fb98ff) | — | — | — | — | — | — | — | — | — |
| Buddhist Emptiness (view_2be4569323) | — | — | — | — | — | — | — | — | — |
| Direct Experience Zen (view_adfac47883) | — | — | — | — | — | — | — | — | — |
| Unity of Self and Cosmos (view_dcbac60557) | — | — | — | — | — | — | — | — | — |
| Sacred Manifestation (view_412014dc41) | — | — | — | — | — | — | — | — | — |
| Natural Harmony (view_12aefa8ab4) | — | — | — | — | — | — | — | — | — |
| Process Panentheism (view_355510b16d) | — | — | — | — | — | — | — | — | — |
| Emanationist Panentheism (view_cb257a41b5) | — | — | — | — | — | — | — | — | — |
| Participatory Panentheism (view_64c2a6174b) | — | — | — | — | — | — | — | — | — |
| Classical Pantheism (view_d1fe38d203) | — | — | — | — | — | — | — | — | — |
| Scientific Pantheism (view_34d044f1db) | — | — | — | — | — | — | — | — | — |
| Monistic Pantheism (view_d80070332c) | — | — | — | — | — | — | — | — | — |
| Organic Pantheism (view_3ddc1a78b4) | — | — | — | — | — | — | — | — | — |
| Mystical Pantheism (view_4947866d0c) | — | — | — | — | — | — | — | — | — |
| Classical Polytheism (view_6343117ae0) | — | — | — | — | — | — | — | — | — |
| Henotheism (view_e9fa319353) | — | — | — | — | — | — | — | — | — |
| Reconstructionist Polytheism (view_da18c08275) | — | — | — | — | — | — | — | — | — |
| Hard Polytheism (view_1e67503e51) | — | — | — | — | — | — | — | — | — |
| Reductive Materialism (view_03b8587bfe) | — | — | — | — | — | — | — | — | — |
| Emergent Materialism (view_33a18f0ed7) | — | — | — | — | — | — | — | — | — |
| Pragmatic Instrumentalism (view_4f702d4fa9) | — | — | — | — | — | — | — | — | — |
| Poetic Naturalism (view_6972a18ed5) | — | — | — | — | — | — | — | — | — |
| Simulation hypothesis (view_599d7279bc) | — | — | — | — | — | — | — | — | — |
| Divine Simulation (view_01963379d5) | — | — | — | — | — | — | — | — | — |
| Nested Realities (view_f2c94d51f0) | — | — | — | — | — | — | — | — | — |
| Conscious Simulation (view_cf4ac9fe90) | — | — | — | — | — | — | — | — | — |
| Scientific Spirituality (view_d6c3b1ef5b) | — | — | — | — | — | — | — | — | — |
| Naturalistic Buddhism (view_67ebd8d028) | — | — | — | — | — | — | — | — | — |
| Philosophical Naturalism (view_ad459614b9) | — | — | — | — | — | — | — | — | — |
| Embodied Spirituality (view_f4c00f6b1c) | — | — | — | — | — | — | — | — | — |
| Naturalistic Taoism (view_2f53702b70) | — | — | — | — | — | — | — | — | — |
| Evolutionary creation (view_10b88d213e) | — | — | — | — | — | — | — | — | — |
| Guided Development (view_913aa0bb28) | — | — | — | — | — | — | — | — | — |
| Purposeful Direction (view_9f498e0506) | — | — | — | — | — | — | — | — | — |
| Continuous Creation (view_40fd6da7b9) | — | — | — | — | — | — | — | — | — |
| Community-Ancestral Connection (view_731bc3b23d) | — | — | — | — | — | — | — | — | — |
| Cyclical-Sacred Time (view_e9003ab2c7) | — | — | — | — | — | — | — | — | — |
| Divination-Based Causality (view_f69972c214) | — | — | — | — | — | — | — | — | — |
| Vitality-Force Cosmology (view_981b63126a) | — | — | — | — | — | — | — | — | — |
| Natural Process & Spontaneity (view_751c6ce9f3) | — | — | — | — | — | — | — | — | — |
| Pattern Correspondence & Complementarity (view_0241ca3326) | — | — | — | — | — | — | — | — | — |
| Integral Cultivation (view_52bfc8aae7) | — | — | — | — | — | — | — | — | — |
| Hidden History Researcher (view_0e85f47e4d) | — | — | — | — | 2/1/1 | — | — | — | — |
| Alternative Physics Explorer (view_665c794682) | — | — | — | — | — | 2/1/1.25 | — | — | — |
| Conspiracy Analyst (view_102148f562) | — | — | — | — | — | — | 2/1/1.25 | — | — |
| Open Skeptic (view_b058a05f80) | — | — | — | — | — | — | — | — | — |
| Biblical Literalism (view_276fda7085) | — | — | — | — | — | — | — | — | — |
| Appearance of Age Theory (view_dfa682a807) | — | — | — | — | — | — | — | — | — |
| Catastrophism (view_7b01d9825b) | — | — | — | — | — | — | — | — | — |
| Robotheism (ai-divinity) | — | — | — | — | — | — | — | — | — |
| Spiritual connection with AI (ai-resonance) | — | — | — | — | — | — | — | — | — |
| AI-assisted reflection (ai-practice) | — | — | — | — | — | — | — | — | — |
| Digital survival (mind-copy) | — | — | — | — | — | — | — | — | — |
| Effective accelerationism (acceleration) | — | — | — | — | — | — | — | — | — |
| Classical theism (theism) | — | — | — | — | — | — | — | — | — |
| Machine consciousness (ai-mind) | — | — | — | — | — | — | — | — | — |
| Humanism (humanism) | — | — | — | — | — | — | — | — | — |
| Mathematical Universe Hypothesis (mathematical-universe) | — | — | — | — | — | — | — | — | — |
