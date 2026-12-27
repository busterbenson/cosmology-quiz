# How wording changes the interview

All figures use 107 individual profiles. Rebuild with `node v3/tests/phrasing.mjs`.

## Potential coverage

Rows describe a menu of questions, not one respondent. The six use all allowed answers and the full bank assumes all 26 were available. The interview asks at most ten. The first two in the sensitivity rows use standard wording for God and physical reality, followed by the stated form for the other four. The live order can differ.

| Menu | Can move | Down | Up | Can reach both ≤0.25 and ≥4 | Distinct patterns |
|---|---:|---:|---:|---:|---:|
| Earlier six | 96 | 68 | 96 | 43 | 91 |
| Six · exploratory | 96 | 65 | 96 | 36 | 91 |
| Six · standard | 96 | 68 | 96 | 46 | 91 |
| Six · strong | 96 | 68 | 96 | 46 | 91 |
| Earlier full bank | 106 | 93 | 106 | 82 | 101 |
| Full bank · standard | 106 | 93 | 106 | 82 | 101 |

Untouched in the full standard bank — Robotheism.

### Remaining identical patterns

- Intervention Origins · Technological Guidance · Religious Foundations · Ongoing Presence
- Universal Mind · Consciousness in Quantum Physics
- Energy-Based · Vitality-Force Cosmology
- Alternative Physics Explorer · Conspiracy Analyst

## Where to add evidence

Each row adds one existing follow-up to the six standard prompts. The last column counts additional profiles that can reach both cutoffs. Rows overlap.

| Follow-up | Newly moved | New patterns | Newly reaching both |
|---|---:|---:|---:|
| Hidden truth | 4 | 4 | 2 |
| Ancient visitors | 4 | 1 | 4 |
| Living landscape | 1 | 2 | 2 |
| Sacred in nature | 1 | 2 | 4 |
| Machines that feel | 1 | 1 | 1 |
| Flat Earth | 1 | 1 | 2 |
| True model or useful tool | 0 | 2 | 2 |
| AI in spiritual life | 0 | 2 | 1 |
| People beyond humans | 0 | 1 | 2 |
| Ultimate separation | 0 | 1 | 1 |
| Spiritual communication | 0 | 1 | 4 |
| Physical foundations of space and time | 0 | 1 | 2 |
| Spiritual life without the supernatural | 0 | 0 | 4 |
| Limits of knowledge | 0 | 0 | 1 |
| Vital energy | 0 | 0 | 3 |
| Opposites | 0 | 0 | 3 |
| Age of Earth | 0 | 0 | 1 |
| Mathematical reality | 0 | 0 | 1 |
| Fine tuning | 0 | 0 | 0 |
| A spiritual turning point | 0 | 0 | 1 |

## Wording by question

The first two live turns with non-skipped answers use standard wording. The next turn can use the variants below. Binary follow-ups keep their premise and change the response labels.

| Topic | Exploratory | Standard | Strong |
|---|---|---|---|
| Belief in God | Which of these views about God could you most easily imagine being true? | Do you believe in God? | Which statement about God would you confidently stand behind? |
| Physical reality | Which of these explanations of reality seems most plausible to you? | Which of these views about reality feels most true? | Which view of what reality is made of would you confidently stand behind? |
| Ways of knowing | If you had to start somewhere to understand reality, which approach would you try first? | If you really wanted to understand the nature of reality, which would you trust most? | Which approach would you confidently trust most to understand reality? |
| Cosmic purpose | Which explanation for why the universe exists are you most open to? | Why do you think the universe exists? | Which statement about why the universe exists would you confidently stand behind? |
| Influencing rain | Imagine a drought. Which of these might make rain more likely? | Imagine a drought. Which of these do you believe would make rain more likely? | Imagine a drought. Which of these would you confidently expect to increase the chance of rain? |
| Other realities | Which of these do you think might actually exist? | Which of these do you believe actually exist? | Which of these are you confident actually exist? |

## Paired routing check

The same 150 synthetic plans per scenario run with standard and adaptive wording, with and without the late tie check. The seed is different from the exploratory run that motivated the tie check. Each plan independently draws an answer per topic. For lists the whole set of combinations with two or more ticks shares the weight of one single option. The uncertain scenario replaces 40% of answers with Unsure. Leaning and confident scenarios mark all substantive answers with the named cue. There are no skips. No assumption that easier wording converts uncertainty to a substantive answer. These are sensitivity tests, not accuracy estimates.

| Signal plan | Wording | Turns | Mean moved | Mean out | Tied first | Mean nonstandard prompts |
|---|---|---:|---:|---:|---:|---:|
| leaning | standard | 6 | 73.5 | 16.2 | 38.7% | 0.0 |
| leaning | standard | 10 | 79.9 | 16.9 | 31.3% | 0.0 |
| leaning | auto | 6 | 73.6 | 17.1 | 50.7% | 4.0 |
| leaning | auto | 10 | 80.3 | 17.9 | 41.3% | 8.0 |
| leaning | standard + tie check | 6 | 73.5 | 16.2 | 38.7% | 0.0 |
| leaning | standard + tie check | 10 | 79.7 | 17.1 | 28.7% | 0.0 |
| leaning | auto + tie check | 6 | 73.6 | 17.1 | 50.7% | 4.0 |
| leaning | auto + tie check | 10 | 80.0 | 17.9 | 32.7% | 7.8 |
| confident | standard | 6 | 73.5 | 16.2 | 38.7% | 0.0 |
| confident | standard | 10 | 79.9 | 16.9 | 31.3% | 0.0 |
| confident | auto | 6 | 72.5 | 15.7 | 36.0% | 4.0 |
| confident | auto | 10 | 79.2 | 16.6 | 27.3% | 8.0 |
| confident | standard + tie check | 6 | 73.5 | 16.2 | 38.7% | 0.0 |
| confident | standard + tie check | 10 | 79.7 | 17.1 | 28.7% | 0.0 |
| confident | auto + tie check | 6 | 72.5 | 15.7 | 36.0% | 4.0 |
| confident | auto + tie check | 10 | 79.1 | 16.6 | 25.3% | 8.0 |
| uncertain | standard | 6 | 70.7 | 11.0 | 52.0% | 0.0 |
| uncertain | standard | 10 | 76.3 | 13.2 | 38.7% | 0.0 |
| uncertain | auto | 6 | 70.7 | 11.2 | 57.3% | 1.6 |
| uncertain | auto | 10 | 76.5 | 12.7 | 39.3% | 4.7 |
| uncertain | standard + tie check | 6 | 70.7 | 11.0 | 52.0% | 0.0 |
| uncertain | standard + tie check | 10 | 76.5 | 13.2 | 34.0% | 0.0 |
| uncertain | auto + tie check | 6 | 70.7 | 11.2 | 57.3% | 1.6 |
| uncertain | auto + tie check | 10 | 76.6 | 12.7 | 35.3% | 4.6 |

## Full standard bank by profile

Each score range is a mathematical bound across the full menu. No single user is asked the entire menu.

| Profile | Minimum | Maximum | Reaches both |
|---|---:|---:|---|
| Mystical Agnosticism | 0.5 | 40 | No |
| Pragmatic Spirituality | 1 | 8 | No |
| Philosophical Spirituality | 0.8 | 10 | No |
| Epistemological Agnosticism | 0.05 | 200 | Yes |
| Perpetual Inquiry | 1 | 4 | No |
| Intervention Origins | 0.1 | 10 | Yes |
| Technological Guidance | 0.1 | 10 | Yes |
| Religious Foundations | 0.1 | 10 | Yes |
| Ongoing Presence | 0.1 | 10 | Yes |
| Traditional Animism | 0.1 | 320 | Yes |
| Neo-Animism | 1 | 32 | No |
| Panpsychism | 0.5 | 4 | No |
| Mind-only Yogācāra | 0.2 | 5 | Yes |
| Luminous Awareness | 0.16 | 50 | Yes |
| Universal Mind | 0.1 | 10 | Yes |
| Consciousness in Quantum Physics | 0.1 | 10 | Yes |
| Transcendental idealism | 0.05 | 160 | Yes |
| Classical Deism | 0.005 | 400 | Yes |
| Modern Deism | 0.05 | 80 | Yes |
| Scientific Deism | 0.025 | 40 | Yes |
| Biblical Flat Earth | 0.005 | 200 | Yes |
| Conspiratorial Flat Earth | 0.01 | 100 | Yes |
| Experiential Flat Earth | 0.08 | 50 | Yes |
| Classical Gnosticism | 0.04 | 80 | Yes |
| Philosophical Dualism | 0.8 | 10 | No |
| Modern Matrix Skepticism | 0.1 | 40 | Yes |
| Place-Based Knowledge | 0.2 | 160 | Yes |
| Kinship Cosmology | 0.04 | 400 | Yes |
| Ceremonial Reality | 1 | 32 | No |
| Ancestral Continuity | 0.04 | 400 | Yes |
| It from Bit | 0.5 | 20 | No |
| Computational Universe | 0.8 | 10 | No |
| Entropic Gravity | 0.1 | 40 | Yes |
| Observer-Dependent Reality | 1 | 16 | No |
| Continuous Creation | 0.02 | 100 | Yes |
| Dependent Existence | 0.005 | 200 | Yes |
| Divine Qualities in Creation | 0.05 | 20 | Yes |
| Layered Reality | 0.1 | 20 | Yes |
| Anekāntavāda | 0.25 | 80 | Yes |
| Eternal Universe | 0.002 | 2000 | Yes |
| Multiple Realms | 0.1 | 40 | Yes |
| Universal Life | 0.2 | 10 | Yes |
| Many-worlds interpretation | 0.1 | 10 | Yes |
| Cosmic Bubble Universes | 0.1 | 10 | Yes |
| Higher-Dimensional Branes | 0.1 | 10 | Yes |
| Cyclical Universe | 0.2 | 10 | Yes |
| Consciousness-Focused | 0.5 | 20 | No |
| Energy-Based | 0.2 | 10 | Yes |
| Evolutionary Consciousness | 0.1 | 20 | Yes |
| Eclectic spirituality | 0.5 | 5 | No |
| Buddhist Emptiness | 0.1 | 20 | Yes |
| Direct Experience Zen | 0.5 | 10 | No |
| Unity of Self and Cosmos | 0.5 | 20 | No |
| Sacred Manifestation | 0.1 | 100 | Yes |
| Natural Harmony | 0.2 | 320 | Yes |
| Process Panentheism | 0.1 | 40 | Yes |
| Emanationist Panentheism | 0.05 | 20 | Yes |
| Participatory Panentheism | 0.05 | 20 | Yes |
| Classical Pantheism | 0.05 | 200 | Yes |
| Scientific Pantheism | 0.005 | 8000 | Yes |
| Monistic Pantheism | 0.2 | 20 | Yes |
| Organic Pantheism | 0.016 | 500 | Yes |
| Mystical Pantheism | 0.064 | 125 | Yes |
| Classical Polytheism | 0.05 | 40 | Yes |
| Henotheism | 0.05 | 40 | Yes |
| Reconstructionist Polytheism | 0.2 | 32 | Yes |
| Hard Polytheism | 0.1 | 20 | Yes |
| Reductive Materialism | 0.005 | 3200 | Yes |
| Emergent Materialism | 0.00625 | 2560 | Yes |
| Pragmatic Instrumentalism | 0.08 | 200 | Yes |
| Poetic Naturalism | 0.00625 | 1280 | Yes |
| Simulation hypothesis | 0.1 | 40 | Yes |
| Divine Simulation | 0.1 | 20 | Yes |
| Nested Realities | 0.2 | 20 | Yes |
| Conscious Simulation | 0.01 | 125 | Yes |
| Scientific Spirituality | 0.016 | 8000 | Yes |
| Naturalistic Buddhism | 0.1 | 320 | Yes |
| Philosophical Naturalism | 0.02 | 1600 | Yes |
| Embodied Spirituality | 0.08 | 100 | Yes |
| Naturalistic Taoism | 0.01 | 6400 | Yes |
| Evolutionary creation | 0.004 | 500 | Yes |
| Guided Development | 0.02 | 400 | Yes |
| Purposeful Direction | 0.1 | 40 | Yes |
| Continuous Creation | 0.04 | 100 | Yes |
| Community-Ancestral Connection | 0.05 | 160 | Yes |
| Cyclical-Sacred Time | 0.1 | 80 | Yes |
| Divination-Based Causality | 0.1 | 40 | Yes |
| Vitality-Force Cosmology | 0.2 | 10 | Yes |
| Natural Process & Spontaneity | 0.025 | 80 | Yes |
| Pattern Correspondence & Complementarity | 0.1 | 320 | Yes |
| Integral Cultivation | 1 | 8 | No |
| Hidden History Researcher | 1 | 2 | No |
| Alternative Physics Explorer | 1 | 2 | No |
| Conspiracy Analyst | 1 | 2 | No |
| Open Skeptic | 0.5 | 16 | No |
| Biblical Literalism | 0.001 | 2500 | Yes |
| Appearance of Age Theory | 0.001 | 1000 | Yes |
| Catastrophism | 0.05 | 40 | Yes |
| Robotheism | 1 | 1 | No |
| Spiritual connection with AI | 1 | 10 | No |
| AI-assisted reflection | 0.2 | 10 | Yes |
| Digital survival | 1 | 2 | No |
| Effective accelerationism | 1 | 2 | No |
| Classical theism | 0.05 | 160 | Yes |
| Machine consciousness | 0.1 | 20 | Yes |
| Humanism | 1 | 8 | No |
| Mathematical Universe Hypothesis | 0.05 | 200 | Yes |
