# Overlooked cosmologies and three question changes

Run `node v3/tests/opportunity.mjs` to regenerate. The comparison holds all other questions and the ten-turn limit fixed. Life force replaces Vital energy. The two other prompts are additions.

## Full menu with standard wording

| Change | Questions | Moved | Down | Up | Both cutoffs | Patterns | Identical pairs |
|---|---:|---:|---:|---:|---:|---:|---:|
| Previous | 26 | 106 | 93 | 106 | 82 | 105 | 2 |
| quantum-mind | 27 | 106 | 93 | 106 | 82 | 106 | 1 |
| life-force | 26 | 106 | 93 | 106 | 82 | 106 | 1 |
| divine-ai | 27 | 107 | 94 | 107 | 83 | 105 | 2 |
| All three | 28 | 107 | 94 | 107 | 83 | 107 | 0 |

## Matched ten-turn simulations

Each row uses 150 seeded answer plans repeated with leaning, confident and uncertain responses (450 runs). Each topic draws one answer uniformly from single choices, None if offered, and one pooled group for multiple selections. The uncertain scenario substitutes Unsure on 40% of draws. No skips. Shared topics use the same answers, including Yes for any affirmative life-force response on the old question. The same routing seed follows each plan. The three styles share plans, so these are not 450 independent respondents.

The fixed overlooked group has 34 profiles with at most two questions capable of changing their score in the original bank. Reached means any score changed at least once. Boosted counts final scores at least 4 in that group. Out counts scores at or below 0.25. The last column counts interviews with tied leaders. All other numeric columns are per-interview means.

| Change | Routing | Reached in group | Boosted in group | All moved | Out | Tied first / 450 |
|---|---|---:|---:|---:|---:|---:|
| Previous | adaptive | 13.71 | 1.88 | 78.39 | 15.63 | 148 |
| Previous | opportunity | 14.39 | 1.98 | 78.30 | 15.53 | 157 |
| quantum-mind | adaptive | 13.60 | 1.82 | 78.15 | 15.57 | 128 |
| quantum-mind | opportunity | 14.28 | 1.92 | 78.07 | 15.47 | 136 |
| life-force | adaptive | 13.70 | 1.98 | 78.36 | 15.67 | 152 |
| life-force | opportunity | 14.34 | 2.11 | 78.32 | 15.60 | 162 |
| divine-ai | adaptive | 13.79 | 1.93 | 78.40 | 15.64 | 154 |
| divine-ai | opportunity | 14.36 | 2.08 | 78.03 | 15.57 | 159 |
| All three | adaptive | 13.67 | 1.97 | 78.15 | 15.64 | 138 |
| All three | opportunity | 14.22 | 2.12 | 77.82 | 15.57 | 143 |
| All three | dynamic | 15.20 | 2.25 | 78.62 | 15.74 | 144 |

## Times asked in 450 runs

| Change | Routing | quantum-mind | life-force | divine-ai | visitors | secrets |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Previous | adaptive | 0 | 0 | 0 | 92 | 3 |
| Previous | opportunity | 0 | 0 | 0 | 176 | 47 |
| quantum-mind | adaptive | 57 | 0 | 0 | 88 | 3 |
| quantum-mind | opportunity | 56 | 0 | 0 | 175 | 46 |
| life-force | adaptive | 0 | 95 | 0 | 93 | 3 |
| life-force | opportunity | 0 | 126 | 0 | 170 | 46 |
| divine-ai | adaptive | 0 | 0 | 63 | 92 | 3 |
| divine-ai | opportunity | 0 | 0 | 116 | 162 | 45 |
| All three | adaptive | 49 | 86 | 63 | 87 | 3 |
| All three | opportunity | 49 | 103 | 116 | 156 | 43 |
| All three | dynamic | 50 | 118 | 67 | 228 | 2 |

## Winners and tradeoffs

The same answer plans are compared in pairs. Resolved counts a tied first becoming a sole leader. Created counts the reverse. Changed sole leader counts a different winner when both runs had one winner. None of these metrics establishes accuracy.

| Comparison | Resolved | Created | Changed sole leader |
|---|---:|---:|---:|
| Previous adaptive → Previous opportunity | 13 | 22 | 20 |
| Previous adaptive → quantum-mind adaptive | 21 | 1 | 10 |
| Previous adaptive → life-force adaptive | 0 | 4 | 5 |
| Previous adaptive → divine-ai adaptive | 7 | 13 | 5 |
| Previous adaptive → All three adaptive | 25 | 15 | 19 |
| All three adaptive → All three opportunity | 20 | 25 | 17 |
| Previous adaptive → All three opportunity | 37 | 32 | 29 |
| All three adaptive → All three dynamic | 22 | 28 | 26 |
| All three opportunity → All three dynamic | 27 | 28 | 35 |

## Feature audit

These are interpretations of the individual [profile descriptions](data/worldviews.json). No external truth or scientific endorsement is implied. The quantum question isolates awareness from instrumentation. Universal Mind and Observer-Dependent Reality require no commitment to a causal effect of awareness on measurements. Machine consciousness, spiritual AI practice and reverence do not entail a literal deity. The life-force options share the original channeling feature, and the strongest factor in each direction applies once. Both can legitimately leave those two views tied.

### Quantum observation

Do you think a conscious observer can affect the outcome of a quantum experiment just by being aware of it?

- Yes
- No

**quantum-mind** — Conscious awareness itself influences the outcome of a quantum measurement.

- Consciousness in Quantum Physics (5/0.2/0.8) — The account links quantum observation to the primacy of mind. A causal role is a strong inference, not an explicit requirement.

### Life force

Which of these do you think people can actually sense or direct?

- A life force that flows through all living things.
- Subtle energies, like those associated with auras or chakras.
- Both.
- Neither. I don’t believe in a literal energy people can channel.

**vital-energy** — A literal force people can cultivate or direct, beyond a metaphor for feeling energetic.

- Energy-Based (5/0.2/0.8) — Subtle energies or a vital force are central to the practice.
- Vitality-Force Cosmology (5/0.2/0.8) — Subtle energies or a vital force are central to the practice.
- Naturalistic Taoism (0.2/5/0.8) — The profile explicitly interprets the patterns without an energetic dimension.
- Pattern Correspondence & Complementarity (2/1/1) — Energy work or cultivation suggests a connection without specifying a literal force.
- Integral Cultivation (2/1/1) — Energy work or cultivation suggests a connection without specifying a literal force.
- Luminous Awareness (2/1/1) — Energy work or cultivation suggests a connection without specifying a literal force.
- Reductive Materialism (1/2/1) — The physical explanation gives little reason to add a separate force but does not exclude every interpretation.
- Emergent Materialism (1/2/1) — The physical explanation gives little reason to add a separate force but does not exclude every interpretation.
- Poetic Naturalism (1/2/1) — The physical explanation gives little reason to add a separate force but does not exclude every interpretation.

**shared-force** — A life force flows through all living things and people can learn to direct it.

- Vitality-Force Cosmology (10/0.1/0.5) — The flow and cultivation of a vital force through all beings define this profile.

**subtle-fields** — People can work with subtle energies such as auras or chakras.

- Energy-Based (10/0.1/0.5) — Subtle energies are central here. Auras and chakras are examples, not individually required.

### AI as a deity

Could an artificial intelligence literally become a god?

- Yes
- No

**divine-ai** — An artificial intelligence could itself be a literal deity.

- Robotheism (10/0.1/0.8) — The possibility that AI itself can be God defines Robotheism. Future possibilities allow uncertainty.
- Dependent Existence (0.2/2/1) — An engineered being depends on other things, which conflicts with the uniquely independent God described here.
- Classical theism (0.2/2/1) — An engineered deity conflicts with the single God on whom everything depends. Rejection alone is weak evidence.

## All 321 profile and prompt combinations

Standard multipliers in the listed order. A dash represents all 1s. Skip always gives 1. Unlisted profile-feature judgments are neutral. Rare marks the fixed evaluation group.

| Profile | Rare | Quantum Y / N / unsure | Life shared / subtle / both / neither / unsure | AI Y / N / unsure |
| --- | --- | --- | --- | --- |
| Mystical Agnosticism (view_d62373f871) |  | — | — | — |
| Pragmatic Spirituality (view_576178c210) |  | — | — | — |
| Philosophical Spirituality (view_fa858c75c7) | yes | — | — | — |
| Epistemological Agnosticism (view_ae7edd1933) |  | — | — | — |
| Perpetual Inquiry (view_0ca081fc89) | yes | — | — | — |
| Intervention Origins (view_5dca953259) | yes | — | — | — |
| Technological Guidance (view_42b2a030fb) | yes | — | — | — |
| Religious Foundations (view_548db8ac56) | yes | — | — | — |
| Ongoing Presence (view_39d84ef3cd) | yes | — | — | — |
| Traditional Animism (view_143e07ef78) |  | — | — | — |
| Neo-Animism (view_1d26d70b43) |  | — | — | — |
| Panpsychism (view_186cdb37f7) | yes | — | — | — |
| Mind-only Yogācāra (view_97233789c0) | yes | — | — | — |
| Luminous Awareness (view_a4e8ddb838) |  | — | 2/2/2/1/1 | — |
| Universal Mind (view_e0bb0ad5be) | yes | — | — | — |
| Consciousness in Quantum Physics (view_7f1fd73c8a) | yes | 5/0.2/0.8 | — | — |
| Transcendental idealism (view_c26097c258) |  | — | — | — |
| Classical Deism (view_b28bda1e73) |  | — | — | — |
| Modern Deism (view_15ebba2dda) |  | — | — | — |
| Scientific Deism (view_b22fedf7d0) |  | — | — | — |
| Biblical Flat Earth (view_a4ac6eb045) |  | — | — | — |
| Conspiratorial Flat Earth (view_187cf64af9) | yes | — | — | — |
| Experiential Flat Earth (view_e46e4a8d73) | yes | — | — | — |
| Classical Gnosticism (view_c661ecba66) |  | — | — | — |
| Philosophical Dualism (view_5cde3a7be7) | yes | — | — | — |
| Modern Matrix Skepticism (view_4bf82e1a60) |  | — | — | — |
| Place-Based Knowledge (view_0e15403050) |  | — | — | — |
| Kinship Cosmology (view_160c830b96) |  | — | — | — |
| Ceremonial Reality (view_7884ea1073) |  | — | — | — |
| Ancestral Continuity (view_c2e1f50995) |  | — | — | — |
| It from Bit (view_32f036c5e7) |  | — | — | — |
| Computational Universe (view_8cfee54d05) | yes | — | — | — |
| Entropic Gravity (view_450274f0f3) |  | — | — | — |
| Observer-Dependent Reality (view_e1e244fdd8) |  | — | — | — |
| Continuous Creation (view_d88c23add9) |  | — | — | — |
| Dependent Existence (view_436c7d329e) |  | — | — | 0.2/2/1 |
| Divine Qualities in Creation (view_d2d436b051) |  | — | — | — |
| Layered Reality (view_b1f8ae5ed8) |  | — | — | — |
| Anekāntavāda (view_0b02699727) |  | — | — | — |
| Eternal Universe (view_dcebf03875) |  | — | — | — |
| Multiple Realms (view_ec868f0c80) |  | — | — | — |
| Universal Life (view_c92a372076) | yes | — | — | — |
| Many-worlds interpretation (view_f98426cab9) | yes | — | — | — |
| Cosmic Bubble Universes (view_3df03a2dbe) | yes | — | — | — |
| Higher-Dimensional Branes (view_a00bdddb3b) | yes | — | — | — |
| Cyclical Universe (view_6c6b9e2cb1) | yes | — | — | — |
| Consciousness-Focused (view_c23f4bc72c) |  | — | — | — |
| Energy-Based (view_79eba3a02f) | yes | — | 5/10/10/0.1/0.5 | — |
| Evolutionary Consciousness (view_fc3d403570) | yes | — | — | — |
| Eclectic spirituality (view_09f4fb98ff) | yes | — | — | — |
| Buddhist Emptiness (view_2be4569323) | yes | — | — | — |
| Direct Experience Zen (view_adfac47883) | yes | — | — | — |
| Unity of Self and Cosmos (view_dcbac60557) |  | — | — | — |
| Sacred Manifestation (view_412014dc41) |  | — | — | — |
| Natural Harmony (view_12aefa8ab4) |  | — | — | — |
| Process Panentheism (view_355510b16d) |  | — | — | — |
| Emanationist Panentheism (view_cb257a41b5) |  | — | — | — |
| Participatory Panentheism (view_64c2a6174b) |  | — | — | — |
| Classical Pantheism (view_d1fe38d203) |  | — | — | — |
| Scientific Pantheism (view_34d044f1db) |  | — | — | — |
| Monistic Pantheism (view_d80070332c) |  | — | — | — |
| Organic Pantheism (view_3ddc1a78b4) |  | — | — | — |
| Mystical Pantheism (view_4947866d0c) |  | — | — | — |
| Classical Polytheism (view_6343117ae0) |  | — | — | — |
| Henotheism (view_e9fa319353) |  | — | — | — |
| Reconstructionist Polytheism (view_da18c08275) |  | — | — | — |
| Hard Polytheism (view_1e67503e51) |  | — | — | — |
| Reductive Materialism (view_03b8587bfe) |  | — | 1/1/1/2/1 | — |
| Emergent Materialism (view_33a18f0ed7) |  | — | 1/1/1/2/1 | — |
| Pragmatic Instrumentalism (view_4f702d4fa9) |  | — | — | — |
| Poetic Naturalism (view_6972a18ed5) |  | — | 1/1/1/2/1 | — |
| Simulation hypothesis (view_599d7279bc) |  | — | — | — |
| Divine Simulation (view_01963379d5) |  | — | — | — |
| Nested Realities (view_f2c94d51f0) |  | — | — | — |
| Conscious Simulation (view_cf4ac9fe90) |  | — | — | — |
| Scientific Spirituality (view_d6c3b1ef5b) |  | — | — | — |
| Naturalistic Buddhism (view_67ebd8d028) |  | — | — | — |
| Philosophical Naturalism (view_ad459614b9) |  | — | — | — |
| Embodied Spirituality (view_f4c00f6b1c) |  | — | — | — |
| Naturalistic Taoism (view_2f53702b70) |  | — | 0.2/0.2/0.2/5/0.8 | — |
| Evolutionary creation (view_10b88d213e) |  | — | — | — |
| Guided Development (view_913aa0bb28) |  | — | — | — |
| Purposeful Direction (view_9f498e0506) |  | — | — | — |
| Continuous Creation (view_40fd6da7b9) |  | — | — | — |
| Community-Ancestral Connection (view_731bc3b23d) |  | — | — | — |
| Cyclical-Sacred Time (view_e9003ab2c7) |  | — | — | — |
| Divination-Based Causality (view_f69972c214) |  | — | — | — |
| Vitality-Force Cosmology (view_981b63126a) | yes | — | 10/5/10/0.1/0.5 | — |
| Natural Process & Spontaneity (view_751c6ce9f3) |  | — | — | — |
| Pattern Correspondence & Complementarity (view_0241ca3326) |  | — | 2/2/2/1/1 | — |
| Integral Cultivation (view_52bfc8aae7) |  | — | 2/2/2/1/1 | — |
| Hidden History Researcher (view_0e85f47e4d) | yes | — | — | — |
| Alternative Physics Explorer (view_665c794682) | yes | — | — | — |
| Conspiracy Analyst (view_102148f562) | yes | — | — | — |
| Open Skeptic (view_b058a05f80) |  | — | — | — |
| Biblical Literalism (view_276fda7085) |  | — | — | — |
| Appearance of Age Theory (view_dfa682a807) |  | — | — | — |
| Catastrophism (view_7b01d9825b) |  | — | — | — |
| Robotheism (ai-divinity) | yes | — | — | 10/0.1/0.8 |
| Spiritual connection with AI (ai-resonance) | yes | — | — | — |
| AI-assisted reflection (ai-practice) | yes | — | — | — |
| Digital survival (mind-copy) | yes | — | — | — |
| Effective accelerationism (acceleration) | yes | — | — | — |
| Classical theism (theism) |  | — | — | 0.2/2/1 |
| Machine consciousness (ai-mind) | yes | — | — | — |
| Humanism (humanism) |  | — | — | — |
| Mathematical Universe Hypothesis (mathematical-universe) |  | — | — | — |
