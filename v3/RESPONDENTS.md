# Respondents by cosmology

Run `node v3/tests/respondents.mjs`. Add `--json` for all answer paths, ranks and winning IDs. Each condition replays 107 hypothetical people with open, leaning and confident cues (321 runs). Fixed routing uses seeds 1, 2 and 3 respectively. The other routers ignore seeds. The cues share one plan per profile. They are sensitivity checks, not independent people.

The [profile scripts](tests/personas.mjs) override [illustrative backgrounds and individual additions](tests/backgrounds.mjs). Plans are authored before scoring. No target multipliers are consulted to answer. Unspecified topics use Skip. Explicit uncertainty still scores. Only prompts the router selects count. Wording varies but substantive choices stay fixed. The original sparse comparison is in [recovery.md](recovery.md).

These examples test routing and relative ranking, not population accuracy or exhaustive reachability. Co-beliefs may outrank the intended target. Candidate claims and respondent answers share profile descriptions, making the trial an optimistic test. Top five requires the entire tie group to fit. Touched means the intended profile received at least one nonneutral multiplier.

| Bank | Router | Sole first | Joint first | Top five | Touched | At least 4× | Mean answered | Distinct sole winners matching target / 107 |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 28 | adaptive | 31 | 14 | 108 | 285 | 206 | 7.26 | 14 |
| 28 | opportunity | 34 | 11 | 120 | 289 | 199 | 7.30 | 16 |
| 28 | dynamic | 30 | 19 | 124 | 293 | 208 | 7.40 | 13 |
| 33 | adaptive | 38 | 12 | 120 | 285 | 204 | 7.26 | 19 |
| 33 | opportunity | 37 | 11 | 123 | 289 | 198 | 7.31 | 18 |
| 33 | dynamic | 37 | 18 | 130 | 289 | 203 | 7.43 | 17 |

## The original 24 gaps

72 runs per condition. Claim shown counts interviews containing the intended new claim, including skips.

| Condition | Sole first | Top five | Touched | At least 4× | Claim shown |
|---|---:|---:|---:|---:|---:|
| 28adaptive | 0 | 11 | 57 | 28 | 0 |
| 28opportunity | 0 | 12 | 57 | 29 | 0 |
| 28dynamic | 0 | 15 | 57 | 30 | 0 |
| 33adaptive | 11 | 26 | 57 | 31 | 27 |
| 33opportunity | 9 | 22 | 57 | 31 | 23 |
| 33dynamic | 8 | 25 | 57 | 32 | 26 |

## Confusion by target

Open cue, ten turns maximum. Ranges show ties. The last two columns show the actual first-place results for dynamic routing. Large ties list the group size, with all IDs in the JSON output.

| Target | Default | Fixed | Dynamic | Trial dynamic | Dynamic winner | Trial dynamic winner |
|---|---|---|---|---|---|---|
| Mystical Agnosticism (Agnostic Spiritual Seeker) | 3 | 3 | 3 | 3 | Epistemological Agnosticism (Agnostic Spiritual Seeker) | Epistemological Agnosticism (Agnostic Spiritual Seeker) |
| Pragmatic Spirituality (Agnostic Spiritual Seeker) | 14–19 | 14–19 | 14–19 | 14–16 | Pragmatic Instrumentalism (Scientific Materialism) | Pragmatic Instrumentalism (Scientific Materialism) |
| Philosophical Spirituality (Agnostic Spiritual Seeker) | 4 | 4 | 4 | 2–3 | Pragmatic Instrumentalism (Scientific Materialism) | Pragmatic Instrumentalism (Scientific Materialism) |
| Epistemological Agnosticism (Agnostic Spiritual Seeker) | 1 | 1 | 1 | 1 | Epistemological Agnosticism (Agnostic Spiritual Seeker) | Epistemological Agnosticism (Agnostic Spiritual Seeker) |
| Perpetual Inquiry (Agnostic Spiritual Seeker) | 5–6 | 5–6 | 6–7 | 4 | Anekāntavāda (Jain Cosmology) | Anekāntavāda (Jain Cosmology) |
| Intervention Origins (Ancient Astronaut Theory) | 25–62 | 25–62 | 21–63 | 25–64 | Reductive Materialism (Scientific Materialism) | Reductive Materialism (Scientific Materialism) |
| Technological Guidance (Ancient Astronaut Theory) | 25–62 | 25–62 | 21–63 | 25–64 | Reductive Materialism (Scientific Materialism) | Reductive Materialism (Scientific Materialism) |
| Religious Foundations (Ancient Astronaut Theory) | 25–62 | 25–62 | 21–63 | 25–64 | Reductive Materialism (Scientific Materialism) | Reductive Materialism (Scientific Materialism) |
| Ongoing Presence (Ancient Astronaut Theory) | 25–62 | 25–62 | 21–63 | 25–64 | Reductive Materialism (Scientific Materialism) | Reductive Materialism (Scientific Materialism) |
| Traditional Animism (Animism) | 2–5 | 2–3 | 5 | 5 | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) |
| Neo-Animism (Animism) | 10 | 9–13 | 13–17 | 10 | Place-Based Knowledge (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) | Place-Based Knowledge (Indigenous Relational Worldview) |
| Panpsychism (Animism) | 29–64 | 24–64 | 29–64 | 29–64 | Reductive Materialism (Scientific Materialism), Scientific Spirituality (Spiritual Naturalism), Naturalistic Taoism (Spiritual Naturalism) | Reductive Materialism (Scientific Materialism), Scientific Spirituality (Spiritual Naturalism), Naturalistic Taoism (Spiritual Naturalism) |
| Mind-only Yogācāra (Consciousness-First) | 8–13 | 8–13 | 8–13 | 8–13 | Sacred Manifestation (Non-Dual Traditions) | Unity of Self and Cosmos (Non-Dual Traditions), Sacred Manifestation (Non-Dual Traditions) |
| Luminous Awareness (Consciousness-First) | 3–7 | 2–5 | 4–8 | 4–8 | Sacred Manifestation (Non-Dual Traditions) | Sacred Manifestation (Non-Dual Traditions) |
| Universal Mind (Consciousness-First) | 7–12 | 7–12 | 7–12 | 7–11 | Organic Pantheism (Pantheism) | Organic Pantheism (Pantheism) |
| Consciousness in Quantum Physics (Consciousness-First) | 3–4 | 3–4 | 3–4 | 3–4 | Naturalistic Taoism (Spiritual Naturalism) | Naturalistic Taoism (Spiritual Naturalism) |
| Transcendental idealism (Consciousness-First) | 10–25 | 10–25 | 2–3 | 7–18 | Mathematical Universe Hypothesis (Mathematical cosmology) | Mathematical Universe Hypothesis (Mathematical cosmology) |
| Classical Deism (Deism) | 2–3 | 2–3 | 2 | 2 | Biblical Literalism (Young Earth Creationism) | Biblical Literalism (Young Earth Creationism) |
| Modern Deism (Deism) | 5–6 | 5–6 | 5 | 5 | Biblical Literalism (Young Earth Creationism) | Biblical Literalism (Young Earth Creationism) |
| Scientific Deism (Deism) | 3–5 | 3–5 | 3–5 | 3–5 | Classical Deism (Deism) | Classical Deism (Deism) |
| Biblical Flat Earth (Flat Earth Conspiracy) | 13–18 | 3 | 3 | 3 | Biblical Literalism (Young Earth Creationism) | Biblical Literalism (Young Earth Creationism) |
| Conspiratorial Flat Earth (Flat Earth Conspiracy) | 33–67 | 33–67 | 33–67 | 33–67 | Reductive Materialism (Scientific Materialism), Emergent Materialism (Scientific Materialism), Poetic Naturalism (Scientific Materialism) | Reductive Materialism (Scientific Materialism), Emergent Materialism (Scientific Materialism), Poetic Naturalism (Scientific Materialism) |
| Experiential Flat Earth (Flat Earth Conspiracy) | 1 | 1 | 1 | 4–7 | Experiential Flat Earth (Flat Earth Conspiracy) | Pragmatic Instrumentalism (Scientific Materialism) |
| Classical Gnosticism (Gnosticism/Esoteric Dualism) | 2–3 | 2–3 | 8 | 8 | Ancestral Continuity (Indigenous Relational Worldview) | Ancestral Continuity (Indigenous Relational Worldview) |
| Philosophical Dualism (Gnosticism/Esoteric Dualism) | 13–19 | 13–19 | 13–19 | 13–17 | Classical Deism (Deism) | Classical Deism (Deism) |
| Modern Matrix Skepticism (Gnosticism/Esoteric Dualism) | 15–23 | 1–5 | 19–28 | 19–28 | Reductive Materialism (Scientific Materialism), Emergent Materialism (Scientific Materialism), Poetic Naturalism (Scientific Materialism) | Reductive Materialism (Scientific Materialism), Emergent Materialism (Scientific Materialism), Poetic Naturalism (Scientific Materialism) |
| Place-Based Knowledge (Indigenous Relational Worldview) | 1 | 1 | 1–3 | 1 | Place-Based Knowledge (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) | Place-Based Knowledge (Indigenous Relational Worldview) |
| Kinship Cosmology (Indigenous Relational Worldview) | 1–4 | 1–4 | 1–4 | 1–4 | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) |
| Ceremonial Reality (Indigenous Relational Worldview) | 9–10 | 9–10 | 9–10 | 9–10 | 6 tied | 6 tied |
| Ancestral Continuity (Indigenous Relational Worldview) | 1–4 | 1–4 | 1–4 | 1–4 | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) |
| It from Bit (Information-Theoretic Cosmology) | 3–5 | 3–5 | 3–5 | 1 | Naturalistic Taoism (Spiritual Naturalism) | It from Bit (Information-Theoretic Cosmology) |
| Computational Universe (Information-Theoretic Cosmology) | 4–6 | 4–6 | 3–5 | 2 | Mathematical Universe Hypothesis (Mathematical cosmology) | Mathematical Universe Hypothesis (Mathematical cosmology) |
| Entropic Gravity (Information-Theoretic Cosmology) | 10–13 | 10–13 | 10–13 | 10–12 | Naturalistic Taoism (Spiritual Naturalism) | Scientific Spirituality (Spiritual Naturalism) |
| Observer-Dependent Reality (Information-Theoretic Cosmology) | 10–13 | 10–13 | 10–13 | 1–2 | Naturalistic Taoism (Spiritual Naturalism) | Observer-Dependent Reality (Information-Theoretic Cosmology), Scientific Spirituality (Spiritual Naturalism) |
| Continuous Creation (Islamic Philosophical Cosmology) | 11–12 | 7–8 | 4–7 | 4–7 | Biblical Literalism (Young Earth Creationism) | Biblical Literalism (Young Earth Creationism) |
| Dependent Existence (Islamic Philosophical Cosmology) | 13–19 | 13–19 | 13–19 | 13–17 | Classical Deism (Deism) | Classical Deism (Deism) |
| Divine Qualities in Creation (Islamic Philosophical Cosmology) | 20–22 | 14–15 | 14–18 | 14–18 | Biblical Literalism (Young Earth Creationism) | Biblical Literalism (Young Earth Creationism) |
| Layered Reality (Islamic Philosophical Cosmology) | 13–19 | 28–37 | 19–22 | 19–22 | Biblical Literalism (Young Earth Creationism) | Biblical Literalism (Young Earth Creationism) |
| Anekāntavāda (Jain Cosmology) | 1 | 1 | 1 | 1 | Anekāntavāda (Jain Cosmology) | Anekāntavāda (Jain Cosmology) |
| Eternal Universe (Jain Cosmology) | 74 | 74 | 74 | 76 | Reductive Materialism (Scientific Materialism) | Reductive Materialism (Scientific Materialism) |
| Multiple Realms (Jain Cosmology) | 7–9 | 7–9 | 7–9 | 7–9 | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) |
| Universal Life (Jain Cosmology) | 13–17 | 23–31 | 23–31 | 23–31 | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) |
| Many-worlds interpretation (Multiverse Theory) | 14–26 | 14–26 | 14–26 | 13–26 | Naturalistic Taoism (Spiritual Naturalism) | Scientific Spirituality (Spiritual Naturalism) |
| Cosmic Bubble Universes (Multiverse Theory) | 14–26 | 14–26 | 14–26 | 13–26 | Naturalistic Taoism (Spiritual Naturalism) | Scientific Spirituality (Spiritual Naturalism) |
| Higher-Dimensional Branes (Multiverse Theory) | 14–26 | 14–26 | 14–26 | 13–26 | Naturalistic Taoism (Spiritual Naturalism) | Scientific Spirituality (Spiritual Naturalism) |
| Cyclical Universe (Multiverse Theory) | 14–26 | 14–26 | 14–26 | 13–26 | Naturalistic Taoism (Spiritual Naturalism) | Scientific Spirituality (Spiritual Naturalism) |
| Consciousness-Focused (New Age Spiritualism) | 6–12 | 6–13 | 6–12 | 4 | Organic Pantheism (Pantheism) | Organic Pantheism (Pantheism) |
| Energy-Based (New Age Spiritualism) | 27–45 | 28–45 | 27–45 | 27–45 | Organic Pantheism (Pantheism) | Organic Pantheism (Pantheism) |
| Evolutionary Consciousness (New Age Spiritualism) | 25–47 | 24–41 | 25–47 | 25–47 | Organic Pantheism (Pantheism), Mystical Pantheism (Pantheism) | Organic Pantheism (Pantheism), Mystical Pantheism (Pantheism) |
| Eclectic spirituality (New Age Spiritualism) | 7–11 | 7–11 | 8–11 | 9–12 | Anekāntavāda (Jain Cosmology) | Anekāntavāda (Jain Cosmology) |
| Buddhist Emptiness (Non-Dual Traditions) | 11–25 | 9–23 | 9–23 | 20–34 | 6 tied | Direct Experience Zen (Non-Dual Traditions) |
| Direct Experience Zen (Non-Dual Traditions) | 4–12 | 3–8 | 8–15 | 1 | Organic Pantheism (Pantheism), Mystical Pantheism (Pantheism) | Direct Experience Zen (Non-Dual Traditions) |
| Unity of Self and Cosmos (Non-Dual Traditions) | 3–7 | 2–5 | 4–8 | 2–3 | Sacred Manifestation (Non-Dual Traditions) | Sacred Manifestation (Non-Dual Traditions) |
| Sacred Manifestation (Non-Dual Traditions) | 3 | 3 | 3 | 3–5 | Organic Pantheism (Pantheism) | Organic Pantheism (Pantheism) |
| Natural Harmony (Non-Dual Traditions) | 3 | 2 | 5 | 5 | Organic Pantheism (Pantheism), Mystical Pantheism (Pantheism) | Direct Experience Zen (Non-Dual Traditions) |
| Process Panentheism (Panentheism) | 22–45 | 21–46 | 22–45 | 22–45 | Organic Pantheism (Pantheism), Mystical Pantheism (Pantheism) | Organic Pantheism (Pantheism), Mystical Pantheism (Pantheism) |
| Emanationist Panentheism (Panentheism) | 3–6 | 3–6 | 3–5 | 3–5 | Natural Process & Spontaneity (Traditional Daoist Cosmology), Classical theism (Creator and creation) | Natural Process & Spontaneity (Traditional Daoist Cosmology), Classical theism (Creator and creation) |
| Participatory Panentheism (Panentheism) | 24–41 | 22–42 | 24–41 | 24–41 | Organic Pantheism (Pantheism) | Organic Pantheism (Pantheism) |
| Classical Pantheism (Pantheism) | 6 | 6 | 6 | 6 | Organic Pantheism (Pantheism) | Organic Pantheism (Pantheism) |
| Scientific Pantheism (Pantheism) | 1 | 1 | 1 | 1 | Scientific Pantheism (Pantheism) | Scientific Pantheism (Pantheism) |
| Monistic Pantheism (Pantheism) | 4–5 | 4–5 | 4–5 | 4–5 | Organic Pantheism (Pantheism) | Organic Pantheism (Pantheism) |
| Organic Pantheism (Pantheism) | 1 | 1 | 1 | 1 | Organic Pantheism (Pantheism) | Organic Pantheism (Pantheism) |
| Mystical Pantheism (Pantheism) | 2 | 2 | 2 | 2 | Organic Pantheism (Pantheism) | Organic Pantheism (Pantheism) |
| Classical Polytheism (Polytheism) | 6–9 | 6 | 6–9 | 6–9 | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) |
| Henotheism (Polytheism) | 5–10 | 5–10 | 5–10 | 5–10 | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) |
| Reconstructionist Polytheism (Polytheism) | 9–10 | 9–10 | 9–10 | 9–10 | 6 tied | 6 tied |
| Hard Polytheism (Polytheism) | 10–12 | 7–10 | 10–12 | 10–12 | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) |
| Reductive Materialism (Scientific Materialism) | 1 | 1 | 1 | 1 | Reductive Materialism (Scientific Materialism) | Reductive Materialism (Scientific Materialism) |
| Emergent Materialism (Scientific Materialism) | 2 | 2–3 | 2–3 | 2–3 | Reductive Materialism (Scientific Materialism) | Reductive Materialism (Scientific Materialism) |
| Pragmatic Instrumentalism (Scientific Materialism) | 9 | 9 | 9 | 9 | Naturalistic Taoism (Spiritual Naturalism) | Scientific Spirituality (Spiritual Naturalism) |
| Poetic Naturalism (Scientific Materialism) | 4 | 3–4 | 3–4 | 4 | Reductive Materialism (Scientific Materialism) | Reductive Materialism (Scientific Materialism) |
| Simulation hypothesis (Simulation Hypothesis) | 10–13 | 10–13 | 10–13 | 10–11 | Naturalistic Taoism (Spiritual Naturalism) | Computational Universe (Information-Theoretic Cosmology) |
| Divine Simulation (Simulation Hypothesis) | 14–19 | 28–37 | 14–21 | 14–21 | Biblical Literalism (Young Earth Creationism) | Biblical Literalism (Young Earth Creationism) |
| Nested Realities (Simulation Hypothesis) | 14–26 | 14–26 | 14–26 | 13–26 | Naturalistic Taoism (Spiritual Naturalism) | Computational Universe (Information-Theoretic Cosmology) |
| Conscious Simulation (Simulation Hypothesis) | 4 | 4 | 4 | 5 | Organic Pantheism (Pantheism) | Organic Pantheism (Pantheism) |
| Scientific Spirituality (Spiritual Naturalism) | 1 | 1 | 1 | 1 | Scientific Spirituality (Spiritual Naturalism) | Scientific Spirituality (Spiritual Naturalism) |
| Naturalistic Buddhism (Spiritual Naturalism) | 2–5 | 4–5 | 4–5 | 4–5 | Emergent Materialism (Scientific Materialism) | Emergent Materialism (Scientific Materialism) |
| Philosophical Naturalism (Spiritual Naturalism) | 1 | 1 | 1 | 1 | Philosophical Naturalism (Spiritual Naturalism) | Philosophical Naturalism (Spiritual Naturalism) |
| Embodied Spirituality (Spiritual Naturalism) | 9 | 10 | 10 | 10 | Emergent Materialism (Scientific Materialism) | Emergent Materialism (Scientific Materialism) |
| Naturalistic Taoism (Spiritual Naturalism) | 1–2 | 1–2 | 1–2 | 1–2 | Reductive Materialism (Scientific Materialism), Naturalistic Taoism (Spiritual Naturalism) | Reductive Materialism (Scientific Materialism), Naturalistic Taoism (Spiritual Naturalism) |
| Evolutionary creation (Theistic Evolution) | 1 | 1 | 1 | 1 | Evolutionary creation (Theistic Evolution) | Evolutionary creation (Theistic Evolution) |
| Guided Development (Theistic Evolution) | 2–3 | 2 | 2 | 2 | Evolutionary creation (Theistic Evolution) | Evolutionary creation (Theistic Evolution) |
| Purposeful Direction (Theistic Evolution) | 5–7 | 3–4 | 3–4 | 3–4 | Guided Development (Theistic Evolution) | Guided Development (Theistic Evolution) |
| Continuous Creation (Theistic Evolution) | 6 | 3 | 3 | 3 | Evolutionary creation (Theistic Evolution) | Evolutionary creation (Theistic Evolution) |
| Community-Ancestral Connection (Traditional African Cosmologies) | 1–4 | 3–5 | 1–4 | 1–4 | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) |
| Cyclical-Sacred Time (Traditional African Cosmologies) | 1–6 | 1–6 | 1–6 | 1–6 | 6 tied | 6 tied |
| Divination-Based Causality (Traditional African Cosmologies) | 8–10 | 8–10 | 8–10 | 8–10 | Ancestral Continuity (Indigenous Relational Worldview) | Ancestral Continuity (Indigenous Relational Worldview) |
| Vitality-Force Cosmology (Traditional African Cosmologies) | 24–33 | 23–32 | 24–33 | 24–33 | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) | Place-Based Knowledge (Indigenous Relational Worldview), Kinship Cosmology (Indigenous Relational Worldview), Ancestral Continuity (Indigenous Relational Worldview), Community-Ancestral Connection (Traditional African Cosmologies) |
| Natural Process & Spontaneity (Traditional Daoist Cosmology) | 21–36 | 10–14 | 20–22 | 22–37 | Mystical Pantheism (Pantheism) | Direct Experience Zen (Non-Dual Traditions) |
| Pattern Correspondence & Complementarity (Traditional Daoist Cosmology) | 13–17 | 1 | 16–19 | 14–17 | Organic Pantheism (Pantheism), Mystical Pantheism (Pantheism) | Direct Experience Zen (Non-Dual Traditions) |
| Integral Cultivation (Traditional Daoist Cosmology) | 7–19 | 8–23 | 9–15 | 10–26 | Organic Pantheism (Pantheism) | Natural Process & Spontaneity (Traditional Daoist Cosmology) |
| Hidden History Researcher (Unconventional Skeptic) | 33–67 | 33–67 | 33–67 | 33–67 | Reductive Materialism (Scientific Materialism), Emergent Materialism (Scientific Materialism), Poetic Naturalism (Scientific Materialism) | Reductive Materialism (Scientific Materialism), Emergent Materialism (Scientific Materialism), Poetic Naturalism (Scientific Materialism) |
| Alternative Physics Explorer (Unconventional Skeptic) | 33–67 | 33–67 | 33–67 | 33–67 | Reductive Materialism (Scientific Materialism), Emergent Materialism (Scientific Materialism), Poetic Naturalism (Scientific Materialism) | Reductive Materialism (Scientific Materialism), Emergent Materialism (Scientific Materialism), Poetic Naturalism (Scientific Materialism) |
| Conspiracy Analyst (Unconventional Skeptic) | 33–67 | 33–67 | 33–67 | 33–67 | Reductive Materialism (Scientific Materialism), Emergent Materialism (Scientific Materialism), Poetic Naturalism (Scientific Materialism) | Reductive Materialism (Scientific Materialism), Emergent Materialism (Scientific Materialism), Poetic Naturalism (Scientific Materialism) |
| Open Skeptic (Unconventional Skeptic) | 5–6 | 5–6 | 5 | 5–6 | Anekāntavāda (Jain Cosmology) | Anekāntavāda (Jain Cosmology) |
| Biblical Literalism (Young Earth Creationism) | 1 | 1 | 1 | 1 | Biblical Literalism (Young Earth Creationism) | Biblical Literalism (Young Earth Creationism) |
| Appearance of Age Theory (Young Earth Creationism) | 2 | 2 | 2 | 2 | Biblical Literalism (Young Earth Creationism) | Biblical Literalism (Young Earth Creationism) |
| Catastrophism (Young Earth Creationism) | 6–10 | 4–6 | 4–5 | 4–5 | Biblical Literalism (Young Earth Creationism) | Biblical Literalism (Young Earth Creationism) |
| Robotheism (AI and the sacred) | 52–86 | 52–85 | 54–83 | 54–83 | Sacred Manifestation (Non-Dual Traditions), Organic Pantheism (Pantheism) | Sacred Manifestation (Non-Dual Traditions), Organic Pantheism (Pantheism) |
| Spiritual connection with AI (AI and the sacred) | 9–23 | 9–23 | 9–23 | 10–24 | Pragmatic Instrumentalism (Scientific Materialism) | Pragmatic Instrumentalism (Scientific Materialism) |
| AI-assisted reflection (AI and the sacred) | 12–58 | 12–56 | 12–58 | 13–58 | Anekāntavāda (Jain Cosmology) | Anekāntavāda (Jain Cosmology) |
| Digital survival (Minds and technology) | 25–62 | 25–62 | 21–63 | 25–64 | Reductive Materialism (Scientific Materialism) | Reductive Materialism (Scientific Materialism) |
| Effective accelerationism (Minds and technology) | 11–22 | 11–22 | 11–22 | 11–22 | Reductive Materialism (Scientific Materialism) | Reductive Materialism (Scientific Materialism) |
| Classical theism (Creator and creation) | 13–19 | 5–6 | 8–9 | 8–9 | Biblical Literalism (Young Earth Creationism) | Biblical Literalism (Young Earth Creationism) |
| Machine consciousness (Minds and technology) | 11–24 | 11–24 | 11–19 | 11–24 | Reductive Materialism (Scientific Materialism) | Reductive Materialism (Scientific Materialism) |
| Humanism (Ethics and meaning) | 10 | 11 | 10 | 11 | Philosophical Naturalism (Spiritual Naturalism) | Philosophical Naturalism (Spiritual Naturalism) |
| Mathematical Universe Hypothesis (Mathematical cosmology) | 3 | 3 | 1 | 1 | Mathematical Universe Hypothesis (Mathematical cosmology) | Mathematical Universe Hypothesis (Mathematical cosmology) |
