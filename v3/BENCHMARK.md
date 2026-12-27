# Multi-label benchmark

Run `node v3/tests/optimize.mjs`. Same 33 prompts and ten turns for each comparison. Each scenario has two intended matches. A primary match earns twice the gain of a secondary in NDCG. Equal scores share rank credit. Scores at or below 1 do not fill unused slots. P@5 divides by five even with two labels, so its ceiling is 40%. Macro recall gives each profile equal weight. All columns are percentages.

Training / validation / test sizes: 1708 / 427 / 428. Validation selects the maximum mean of macro recall and NDCG@5 over 180 configurations. Test results never select parameters.

| Test condition | P@5 | Recall@5 | Macro recall@5 | NDCG@5 | NDCG after five turns |
|---|---:|---:|---:|---:|---:|
| Original adaptive | 9.87 | 24.68 | 26.18 | 19.04 | 15.02 |
| Dynamic bonus | 10.19 | 25.47 | 27.02 | 19.59 | 15.74 |
| Log only | 9.87 | 24.68 | 26.18 | 19.04 | 15.02 |
| Normalize | 9.39 | 23.47 | 24.28 | 17.83 | 14.07 |
| Discount overlaps | 9.26 | 23.15 | 23.88 | 17.53 | 14.08 |
| Information gain | 11.90 | 29.74 | 28.92 | 21.41 | 18.33 |
| Information gain with original scores | 12.23 | 30.57 | 30.87 | 22.26 | 19.56 |
| Rarity only | 10.21 | 25.52 | 27.06 | 19.37 | 15.32 |
| Tuned information gain | 12.90 | 32.26 | 32.37 | 23.57 | 20.91 |
| Validation winner | 12.90 | 32.26 | 32.37 | 23.57 | 20.91 |

## Validation leaders

| Router | Parameters | Validation objective |
|---|---|---:|
| "adaptive" | {"alpha":0,"repeat":0.5,"rarity":0.5} | 25.38 |
| "dynamic" | {"alpha":0,"repeat":0.5,"rarity":0.5} | 26.34 |
| {"cost":0.25,"match":3} | {"alpha":0,"repeat":1,"rarity":0.5} | 28.60 |
| {"cost":0,"match":3} | {"alpha":0,"repeat":1,"rarity":0.5} | 27.10 |
| {"cost":0.5,"match":3} | {"alpha":0,"repeat":1,"rarity":0.5} | 27.61 |
| {"cost":0.25,"match":6} | {"alpha":0.5,"repeat":1,"rarity":0.5} | 28.28 |

Selected configuration: `{"route":{"cost":0.25,"match":3},"params":{"alpha":0,"repeat":1,"rarity":0.5},"objective":0.2860446758985083}`.

## Recall by dimension and profile

Overlapping dimensions count a label once per applicable dimension. Small per-profile samples are diagnostic only.

| Dimension or profile | Original | Selected |
|---|---:|---:|
| divinity | 44.21 | 45.72 |
| history | 20.90 | 41.22 |
| knowing | 21.13 | 35.24 |
| mind | 17.04 | 19.71 |
| practice | 22.72 | 31.33 |
| reality | 28.46 | 23.41 |
| structure | 12.09 | 25.49 |
| technology | 0.00 | 16.67 |
| Effective accelerationism (Minds and technology) | 0.00 | 41.67 |
| Robotheism (AI and the sacred) | 0.00 | 25.00 |
| Machine consciousness (Minds and technology) | 0.00 | 0.00 |
| AI-assisted reflection (AI and the sacred) | 0.00 | 0.00 |
| Spiritual connection with AI (AI and the sacred) | 0.00 | 50.00 |
| Humanism (Ethics and meaning) | 0.00 | 0.00 |
| Mathematical Universe Hypothesis (Mathematical cosmology) | 0.00 | 0.00 |
| Digital survival (Minds and technology) | 0.00 | 0.00 |
| Classical theism (Creator and creation) | 60.42 | 87.50 |
| Divine Simulation (Simulation Hypothesis) | 0.00 | 0.00 |
| Pattern Correspondence & Complementarity (Traditional Daoist Cosmology) | 0.00 | 0.00 |
| Reductive Materialism (Scientific Materialism) | 100.00 | 100.00 |
| Eclectic spirituality (New Age Spiritualism) | 0.00 | 6.25 |
| Anekāntavāda (Jain Cosmology) | 72.00 | 80.00 |
| Perpetual Inquiry (Agnostic Spiritual Seeker) | 0.00 | 66.67 |
| Place-Based Knowledge (Indigenous Relational Worldview) | 33.33 | 12.50 |
| Hidden History Researcher (Unconventional Skeptic) | 0.00 | 43.75 |
| Conspiracy Analyst (Unconventional Skeptic) | 0.00 | 33.33 |
| Evolutionary creation (Theistic Evolution) | 50.00 | 50.00 |
| Natural Harmony (Non-Dual Traditions) | 0.00 | 0.00 |
| Traditional Animism (Animism) | 16.67 | 0.00 |
| Modern Deism (Deism) | 11.11 | 66.67 |
| Kinship Cosmology (Indigenous Relational Worldview) | 10.42 | 4.06 |
| Panpsychism (Animism) | 0.00 | 0.00 |
| Conspiratorial Flat Earth (Flat Earth Conspiracy) | 0.00 | 64.29 |
| Neo-Animism (Animism) | 6.25 | 25.00 |
| Hard Polytheism (Polytheism) | 42.46 | 0.00 |
| Biblical Literalism (Young Earth Creationism) | 50.00 | 75.00 |
| Buddhist Emptiness (Non-Dual Traditions) | 0.00 | 0.00 |
| Naturalistic Taoism (Spiritual Naturalism) | 64.58 | 4.17 |
| It from Bit (Information-Theoretic Cosmology) | 60.00 | 28.57 |
| Emergent Materialism (Scientific Materialism) | 100.00 | 83.33 |
| Scientific Pantheism (Pantheism) | 83.33 | 75.00 |
| Process Panentheism (Panentheism) | 0.00 | 0.00 |
| Ongoing Presence (Ancient Astronaut Theory) | 0.00 | 21.43 |
| Organic Pantheism (Pantheism) | 88.10 | 64.29 |
| Cosmic Bubble Universes (Multiverse Theory) | 0.00 | 33.33 |
| Continuous Creation (Theistic Evolution) | 79.17 | 100.00 |
| Sacred Manifestation (Non-Dual Traditions) | 75.00 | 25.00 |
| Technological Guidance (Ancient Astronaut Theory) | 0.00 | 16.67 |
| Dependent Existence (Islamic Philosophical Cosmology) | 0.00 | 0.00 |
| Entropic Gravity (Information-Theoretic Cosmology) | 51.85 | 1.85 |
| Mystical Pantheism (Pantheism) | 91.67 | 83.33 |
| Modern Matrix Skepticism (Gnosticism/Esoteric Dualism) | 0.00 | 16.67 |
| Pragmatic Instrumentalism (Scientific Materialism) | 37.50 | 25.00 |
| Integral Cultivation (Traditional Daoist Cosmology) | 0.00 | 33.33 |
| Religious Foundations (Ancient Astronaut Theory) | 0.00 | 0.00 |
| Pragmatic Spirituality (Agnostic Spiritual Seeker) | 8.33 | 41.67 |
| Simulation hypothesis (Simulation Hypothesis) | 10.00 | 25.00 |
| Philosophical Dualism (Gnosticism/Esoteric Dualism) | 60.29 | 70.00 |
| Intervention Origins (Ancient Astronaut Theory) | 0.00 | 25.00 |
| Classical Polytheism (Polytheism) | 39.50 | 70.00 |
| Participatory Panentheism (Panentheism) | 0.00 | 0.00 |
| Alternative Physics Explorer (Unconventional Skeptic) | 0.00 | 20.00 |
| Naturalistic Buddhism (Spiritual Naturalism) | 41.67 | 29.17 |
| Poetic Naturalism (Scientific Materialism) | 66.67 | 83.33 |
| Cyclical Universe (Multiverse Theory) | 22.92 | 66.67 |
| Community-Ancestral Connection (Traditional African Cosmologies) | 50.00 | 48.33 |
| Natural Process & Spontaneity (Traditional Daoist Cosmology) | 0.00 | 0.00 |
| Ceremonial Reality (Indigenous Relational Worldview) | 25.00 | 25.00 |
| Energy-Based (New Age Spiritualism) | 10.00 | 60.00 |
| Catastrophism (Young Earth Creationism) | 41.67 | 50.00 |
| Consciousness in Quantum Physics (Consciousness-First) | 41.67 | 50.00 |
| Computational Universe (Information-Theoretic Cosmology) | 26.19 | 0.00 |
| Guided Development (Theistic Evolution) | 80.00 | 80.00 |
| Mind-only Yogācāra (Consciousness-First) | 0.00 | 0.00 |
| Vitality-Force Cosmology (Traditional African Cosmologies) | 16.67 | 14.29 |
| Purposeful Direction (Theistic Evolution) | 65.83 | 50.00 |
| Higher-Dimensional Branes (Multiverse Theory) | 0.00 | 16.67 |
| Biblical Flat Earth (Flat Earth Conspiracy) | 25.00 | 0.00 |
| Luminous Awareness (Consciousness-First) | 29.00 | 10.00 |
| Philosophical Naturalism (Spiritual Naturalism) | 100.00 | 100.00 |
| Direct Experience Zen (Non-Dual Traditions) | 50.00 | 75.00 |
| Epistemological Agnosticism (Agnostic Spiritual Seeker) | 25.00 | 25.00 |
| Open Skeptic (Unconventional Skeptic) | 2.38 | 16.67 |
| Layered Reality (Islamic Philosophical Cosmology) | 16.67 | 0.00 |
| Scientific Deism (Deism) | 6.75 | 50.00 |
| Classical Deism (Deism) | 72.59 | 94.44 |
| Consciousness-Focused (New Age Spiritualism) | 14.00 | 60.00 |
| Transcendental idealism (Consciousness-First) | 0.00 | 0.00 |
| Ancestral Continuity (Indigenous Relational Worldview) | 63.33 | 34.00 |
| Classical Gnosticism (Gnosticism/Esoteric Dualism) | 0.00 | 0.00 |
| Universal Life (Jain Cosmology) | 0.00 | 0.00 |
| Emanationist Panentheism (Panentheism) | 38.61 | 16.67 |
| Conscious Simulation (Simulation Hypothesis) | 54.17 | 62.50 |
| Classical Pantheism (Pantheism) | 10.00 | 0.00 |
| Divine Qualities in Creation (Islamic Philosophical Cosmology) | 0.00 | 0.00 |
| Mystical Agnosticism (Agnostic Spiritual Seeker) | 0.00 | 50.00 |
| Scientific Spirituality (Spiritual Naturalism) | 83.33 | 83.33 |
| Monistic Pantheism (Pantheism) | 53.33 | 30.00 |
| Continuous Creation (Islamic Philosophical Cosmology) | 26.92 | 29.17 |
| Reconstructionist Polytheism (Polytheism) | 4.76 | 0.00 |
| Unity of Self and Cosmos (Non-Dual Traditions) | 30.00 | 37.50 |
| Eternal Universe (Jain Cosmology) | 0.00 | 0.00 |
| Appearance of Age Theory (Young Earth Creationism) | 87.50 | 87.50 |
| Universal Mind (Consciousness-First) | 25.00 | 25.00 |
| Observer-Dependent Reality (Information-Theoretic Cosmology) | 12.50 | 12.50 |
| Experiential Flat Earth (Flat Earth Conspiracy) | 3.33 | 25.33 |
| Cyclical-Sacred Time (Traditional African Cosmologies) | 22.22 | 16.67 |
| Henotheism (Polytheism) | 53.87 | 89.58 |
| Multiple Realms (Jain Cosmology) | 16.67 | 16.67 |
| Nested Realities (Simulation Hypothesis) | 14.58 | 25.00 |
| Embodied Spirituality (Spiritual Naturalism) | 25.00 | 30.00 |
| Divination-Based Causality (Traditional African Cosmologies) | 13.67 | 0.00 |
| Many-worlds interpretation (Multiverse Theory) | 10.63 | 12.50 |
| Philosophical Spirituality (Agnostic Spiritual Seeker) | 20.00 | 80.00 |
| Evolutionary Consciousness (New Age Spiritualism) | 0.00 | 0.00 |
