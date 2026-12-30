# V3 question audit

Generated with `node v3/tests/candidates.mjs`. Each row uses the individual profile and independent answer weights. Bounds allow every combination of answers, including Skip. They do not predict actual respondents.

| Bank | Can reach ≤0.25 | Can reach ≥4 | Both | Distinct patterns |
|---|---:|---:|---:|---:|
| Reviewed six | 34 | 48 | 34 | 42 |
| With all candidates | 84 | 95 | 84 | 94 |
| With candidate factors limited to 0.5–2 | 60 | 83 | 60 | 94 |

## Question comparisons

Exits, movement and live pair comparisons start from 107 equal scores. Low, high, both and ties compare each candidate to the reviewed six. For a reviewed question, restore it to the other five. Ties count pairs whose entire response patterns were identical before adding the feature. Counts overlap across rows.

| Feature | Status | Yes exits | No exits | Yes moved | No moved | Unsure moved | Min pairs | New low | New high | New both | Ties split |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Physical foundations | audit | 12 | 4 | 31 | 27 | 18 | 2395 | 13 | 16 | 13 | 416 |
| Deliberate creation | candidate | 2 | 8 | 22 | 25 | 10 | 2022 | 7 | 2 | 7 | 45 |
| Age of Earth | candidate | 3 | 2 | 8 | 5 | 5 | 516 | 2 | 1 | 2 | 41 |
| Exactly one God | audit | 5 | 1 | 25 | 23 | 9 | 2085 | 9 | 10 | 9 | 259 |
| Cosmic purpose | audit | 1 | 2 | 17 | 10 | 3 | 1006 | 3 | 3 | 3 | 130 |
| Vital energy | candidate | 1 | 2 | 6 | 6 | 3 | 617 | 3 | 3 | 3 | 121 |
| Physical foundations of space and time | candidate | 2 | 1 | 3 | 5 | 3 | 314 | 2 | 3 | 2 | 77 |
| Ultimate separation | candidate | 1 | 1 | 4 | 4 | 2 | 417 | 1 | 1 | 1 | 49 |
| Spiritual life without the supernatural | candidate | 0 | 6 | 13 | 20 | 6 | 1276 | 6 | 7 | 6 | 212 |
| Sacred in nature | candidate | 0 | 5 | 21 | 11 | 5 | 1086 | 5 | 7 | 5 | 218 |
| Spiritual communication | candidate | 0 | 4 | 20 | 17 | 4 | 1626 | 6 | 6 | 6 | 231 |
| Simulated world | audit | 0 | 4 | 4 | 4 | 3 | 415 | 3 | 3 | 3 | 40 |
| Ancient visitors | candidate | 0 | 4 | 4 | 4 | 4 | 412 | 4 | 4 | 4 | 136 |
| More than one universe | candidate | 0 | 3 | 5 | 3 | 3 | 314 | 3 | 3 | 3 | 141 |
| Flat Earth | candidate | 0 | 3 | 3 | 3 | 3 | 312 | 3 | 2 | 3 | 47 |
| Spiritual realms | candidate | 0 | 2 | 12 | 10 | 2 | 986 | 4 | 3 | 4 | 156 |
| Experience over teaching | audit | 0 | 2 | 21 | 4 | 2 | 417 | 2 | 6 | 2 | 531 |
| Opposites | candidate | 0 | 2 | 4 | 4 | 2 | 417 | 4 | 2 | 4 | 50 |
| Living landscape | candidate | 0 | 2 | 6 | 3 | 2 | 314 | 2 | 4 | 2 | 110 |
| People beyond humans | candidate | 0 | 2 | 5 | 2 | 2 | 210 | 2 | 4 | 2 | 84 |
| Hidden truth | candidate | 0 | 2 | 5 | 2 | 4 | 210 | 2 | 2 | 2 | 151 |
| True model or useful tool | candidate | 0 | 1 | 10 | 5 | 1 | 514 | 1 | 4 | 1 | 215 |
| Fine tuning | candidate | 0 | 1 | 7 | 4 | 1 | 417 | 2 | 2 | 2 | 0 |
| Limits of knowledge | candidate | 0 | 1 | 7 | 2 | 1 | 211 | 1 | 2 | 1 | 146 |
| Machines that feel | candidate | 0 | 1 | 2 | 1 | 1 | 106 | 1 | 1 | 1 | 73 |
| AI in spiritual life | candidate | 0 | 1 | 2 | 1 | 1 | 106 | 1 | 2 | 1 | 47 |
| Mathematical reality | candidate | 0 | 1 | 1 | 1 | 1 | 106 | 1 | 1 | 1 | 2 |
| Single perspective | candidate | 1 | 0 | 1 | 7 | 1 | 106 | 1 | 2 | 1 | 109 |
| A spiritual turning point | candidate | 0 | 1 | 1 | 1 | 1 | 106 | 1 | 1 | 1 | 0 |
| Influencing rain | audit | 0 | 0 | 13 | 9 | 0 | 882 | 1 | 5 | 1 | 96 |

## Profile ranges

The final column lists candidates that individually close a remaining gap when added to the reviewed six. Some profiles need a combination.

| Profile | Family | Six min | Six max | All min | All max | Reaches both with all | Individual additions |
|---|---|---:|---:|---:|---:|---|---|
| Mystical Agnosticism | Agnostic Spiritual Seeker | 1 | 5 | 0.5 | 40 | No | — |
| Pragmatic Spirituality | Agnostic Spiritual Seeker | 1 | 2 | 1 | 4 | No | — |
| Philosophical Spirituality | Agnostic Spiritual Seeker | 1 | 1 | 1 | 2 | No | — |
| Epistemological Agnosticism | Agnostic Spiritual Seeker | 1 | 2.5 | 0.05 | 100 | Yes | Limits of knowledge |
| Perpetual Inquiry | Agnostic Spiritual Seeker | 1 | 1 | 1 | 4 | No | — |
| Intervention Origins | Ancient Astronaut Theory | 1 | 1 | 0.1 | 10 | Yes | Ancient visitors |
| Technological Guidance | Ancient Astronaut Theory | 1 | 1 | 0.1 | 10 | Yes | Ancient visitors |
| Religious Foundations | Ancient Astronaut Theory | 1 | 1 | 0.1 | 10 | Yes | Ancient visitors |
| Ongoing Presence | Ancient Astronaut Theory | 1 | 1 | 0.1 | 10 | Yes | Ancient visitors |
| Traditional Animism | Animism | 1 | 2 | 0.1 | 160 | Yes | People beyond humans |
| Neo-Animism | Animism | 1 | 1 | 1 | 16 | No | — |
| Panpsychism | Animism | 1 | 2 | 1 | 4 | No | — |
| Mind-only Yogācāra | Consciousness-First | 0.1 | 10 | 0.1 | 10 | Yes | — |
| Luminous Awareness | Consciousness-First | 0.1 | 20 | 0.1 | 40 | Yes | — |
| Universal Mind | Consciousness-First | 0.1 | 10 | 0.1 | 10 | Yes | — |
| Consciousness in Quantum Physics | Consciousness-First | 0.1 | 10 | 0.1 | 10 | Yes | — |
| Transcendental idealism | Consciousness-First | 1 | 1 | 0.05 | 40 | Yes | Physical foundations of space and time |
| Classical Deism | Deism | 0.25 | 20 | 0.0125 | 400 | Yes | — |
| Modern Deism | Deism | 1 | 2 | 0.1 | 40 | Yes | Deliberate creation |
| Scientific Deism | Deism | 0.5 | 2 | 0.025 | 40 | Yes | Deliberate creation, Fine tuning |
| Biblical Flat Earth | Flat Earth Conspiracy | 0.5 | 4 | 0.05 | 80 | Yes | Flat Earth |
| Conspiratorial Flat Earth | Flat Earth Conspiracy | 1 | 1 | 0.01 | 100 | Yes | Hidden truth, Flat Earth |
| Experiential Flat Earth | Flat Earth Conspiracy | 1 | 2 | 0.1 | 20 | Yes | Flat Earth |
| Classical Gnosticism | Gnosticism/Esoteric Dualism | 0.5 | 4 | 0.1 | 80 | Yes | Deliberate creation |
| Philosophical Dualism | Gnosticism/Esoteric Dualism | 1 | 1 | 1 | 1 | No | — |
| Modern Matrix Skepticism | Gnosticism/Esoteric Dualism | 1 | 2 | 0.1 | 40 | Yes | Hidden truth |
| Place-Based Knowledge | Indigenous Relational Worldview | 1 | 2 | 0.2 | 80 | Yes | Spiritual communication |
| Kinship Cosmology | Indigenous Relational Worldview | 1 | 1 | 0.04 | 100 | Yes | People beyond humans, Living landscape |
| Ceremonial Reality | Indigenous Relational Worldview | 1 | 2 | 1 | 16 | No | — |
| Ancestral Continuity | Indigenous Relational Worldview | 1 | 2 | 0.05 | 80 | Yes | Spiritual communication |
| It from Bit | Information-Theoretic Cosmology | 0.1 | 10 | 0.1 | 20 | Yes | — |
| Computational Universe | Information-Theoretic Cosmology | 0.5 | 2 | 0.5 | 2 | No | — |
| Entropic Gravity | Information-Theoretic Cosmology | 1 | 1 | 0.1 | 10 | Yes | Physical foundations of space and time |
| Observer-Dependent Reality | Information-Theoretic Cosmology | 0.5 | 2 | 0.5 | 8 | No | — |
| Continuous Creation | Islamic Philosophical Cosmology | 0.05 | 50 | 0.01 | 250 | Yes | — |
| Dependent Existence | Islamic Philosophical Cosmology | 0.05 | 50 | 0.0025 | 1000 | Yes | — |
| Divine Qualities in Creation | Islamic Philosophical Cosmology | 0.5 | 20 | 0.125 | 80 | Yes | Deliberate creation, Sacred in nature |
| Layered Reality | Islamic Philosophical Cosmology | 1 | 1 | 0.1 | 20 | Yes | Spiritual realms |
| Anekāntavāda | Jain Cosmology | 1 | 1 | 0.05 | 40 | Yes | Single perspective |
| Eternal Universe | Jain Cosmology | 0.1 | 10 | 0.001 | 4000 | Yes | — |
| Multiple Realms | Jain Cosmology | 0.1 | 10 | 0.1 | 80 | Yes | — |
| Universal Life | Jain Cosmology | 1 | 1 | 0.2 | 10 | Yes | Living landscape |
| Many-worlds interpretation | Multiverse Theory | 1 | 1 | 0.1 | 10 | Yes | More than one universe |
| Cosmic Bubble Universes | Multiverse Theory | 1 | 1 | 0.1 | 10 | Yes | More than one universe |
| Higher-Dimensional Branes | Multiverse Theory | 1 | 1 | 1 | 2 | No | — |
| Cyclical Universe | Multiverse Theory | 1 | 1 | 0.2 | 5 | Yes | More than one universe |
| Consciousness-Focused | New Age Spiritualism | 0.2 | 10 | 0.2 | 10 | Yes | — |
| Energy-Based | New Age Spiritualism | 1 | 1 | 0.2 | 5 | Yes | Vital energy |
| Evolutionary Consciousness | New Age Spiritualism | 1 | 2 | 0.1 | 20 | Yes | A spiritual turning point |
| Eclectic spirituality | New Age Spiritualism | 0.1 | 10 | 0.1 | 20 | Yes | — |
| Buddhist Emptiness | Non-Dual Traditions | 0.5 | 4 | 0.05 | 40 | Yes | Ultimate separation |
| Direct Experience Zen | Non-Dual Traditions | 0.2 | 5 | 0.2 | 10 | Yes | — |
| Unity of Self and Cosmos | Non-Dual Traditions | 0.1 | 20 | 0.1 | 20 | Yes | — |
| Sacred Manifestation | Non-Dual Traditions | 1 | 2 | 0.2 | 10 | Yes | Sacred in nature |
| Natural Harmony | Non-Dual Traditions | 1 | 2 | 0.2 | 160 | Yes | Opposites |
| Process Panentheism | Panentheism | 0.5 | 5 | 0.5 | 10 | No | — |
| Emanationist Panentheism | Panentheism | 0.05 | 50 | 0.025 | 100 | Yes | — |
| Participatory Panentheism | Panentheism | 0.25 | 20 | 0.125 | 40 | Yes | — |
| Classical Pantheism | Pantheism | 0.1 | 25 | 0.05 | 100 | Yes | — |
| Scientific Pantheism | Pantheism | 0.5 | 4 | 0.005 | 800 | Yes | Spiritual life without the supernatural, Spiritual communication, Sacred in nature, Spiritual realms |
| Monistic Pantheism | Pantheism | 1 | 1 | 0.5 | 2 | No | — |
| Organic Pantheism | Pantheism | 0.1 | 10 | 0.02 | 100 | Yes | — |
| Mystical Pantheism | Pantheism | 1 | 2 | 0.2 | 10 | Yes | Sacred in nature |
| Classical Polytheism | Polytheism | 0.1 | 20 | 0.05 | 80 | Yes | — |
| Henotheism | Polytheism | 0.1 | 10 | 0.05 | 40 | Yes | — |
| Reconstructionist Polytheism | Polytheism | 0.2 | 5 | 0.2 | 20 | Yes | — |
| Hard Polytheism | Polytheism | 0.1 | 10 | 0.1 | 40 | Yes | — |
| Reductive Materialism | Scientific Materialism | 0.025 | 80 | 0.00625 | 1280 | Yes | — |
| Emergent Materialism | Scientific Materialism | 0.025 | 80 | 0.00625 | 1280 | Yes | — |
| Pragmatic Instrumentalism | Scientific Materialism | 1 | 1 | 0.1 | 20 | Yes | True model or useful tool |
| Poetic Naturalism | Scientific Materialism | 0.025 | 80 | 0.00625 | 2560 | Yes | — |
| Simulation hypothesis | Simulation Hypothesis | 0.1 | 20 | 0.05 | 40 | Yes | — |
| Divine Simulation | Simulation Hypothesis | 0.1 | 20 | 0.05 | 40 | Yes | — |
| Nested Realities | Simulation Hypothesis | 0.2 | 5 | 0.2 | 10 | Yes | — |
| Conscious Simulation | Simulation Hypothesis | 0.002 | 500 | 0.001 | 1000 | Yes | — |
| Scientific Spirituality | Spiritual Naturalism | 0.5 | 4 | 0.02 | 1600 | Yes | Spiritual life without the supernatural, Sacred in nature |
| Naturalistic Buddhism | Spiritual Naturalism | 0.5 | 4 | 0.1 | 80 | Yes | Spiritual life without the supernatural |
| Philosophical Naturalism | Spiritual Naturalism | 0.5 | 4 | 0.025 | 160 | Yes | Spiritual life without the supernatural, Spiritual communication, Spiritual realms |
| Embodied Spirituality | Spiritual Naturalism | 1 | 2 | 0.1 | 20 | Yes | Spiritual life without the supernatural |
| Naturalistic Taoism | Spiritual Naturalism | 0.5 | 4 | 0.01 | 1600 | Yes | Spiritual life without the supernatural, Vital energy, Opposites |
| Evolutionary creation | Theistic Evolution | 0.25 | 10 | 0.005 | 500 | Yes | — |
| Guided Development | Theistic Evolution | 0.5 | 10 | 0.05 | 200 | Yes | Deliberate creation, Age of Earth |
| Purposeful Direction | Theistic Evolution | 0.5 | 10 | 0.25 | 80 | Yes | Deliberate creation |
| Continuous Creation | Theistic Evolution | 0.125 | 20 | 0.025 | 200 | Yes | — |
| Community-Ancestral Connection | Traditional African Cosmologies | 1 | 1 | 0.05 | 40 | Yes | Spiritual communication |
| Cyclical-Sacred Time | Traditional African Cosmologies | 1 | 1 | 0.1 | 20 | Yes | Spiritual realms |
| Divination-Based Causality | Traditional African Cosmologies | 1 | 1 | 0.1 | 20 | Yes | Spiritual communication |
| Vitality-Force Cosmology | Traditional African Cosmologies | 1 | 1 | 0.2 | 5 | Yes | Vital energy |
| Natural Process & Spontaneity | Traditional Daoist Cosmology | 0.5 | 4 | 0.0125 | 160 | Yes | Deliberate creation, Opposites, Fine tuning |
| Pattern Correspondence & Complementarity | Traditional Daoist Cosmology | 1 | 1 | 0.1 | 80 | Yes | Opposites |
| Integral Cultivation | Traditional Daoist Cosmology | 1 | 2 | 1 | 8 | No | — |
| Hidden History Researcher | Unconventional Skeptic | 1 | 1 | 1 | 2 | No | — |
| Alternative Physics Explorer | Unconventional Skeptic | 1 | 1 | 1 | 2 | No | — |
| Conspiracy Analyst | Unconventional Skeptic | 1 | 1 | 1 | 2 | No | — |
| Open Skeptic | Unconventional Skeptic | 1 | 1 | 0.5 | 8 | No | — |
| Biblical Literalism | Young Earth Creationism | 0.125 | 40 | 0.00125 | 4000 | Yes | — |
| Appearance of Age Theory | Young Earth Creationism | 0.25 | 20 | 0.0025 | 2000 | Yes | — |
| Catastrophism | Young Earth Creationism | 1 | 1 | 0.1 | 20 | Yes | Age of Earth |
| Robotheism | AI and the sacred | 1 | 1 | 1 | 1 | No | — |
| Spiritual connection with AI | AI and the sacred | 1 | 1 | 1 | 5 | No | — |
| AI-assisted reflection | AI and the sacred | 1 | 2 | 0.2 | 10 | Yes | AI in spiritual life |
| Digital survival | Minds and technology | 1 | 1 | 1 | 2 | No | — |
| Effective accelerationism | Minds and technology | 1 | 1 | 1 | 1 | No | — |
| Classical theism | Creator and creation | 0.01 | 200 | 0.005 | 800 | Yes | — |
| Machine consciousness | Minds and technology | 1 | 1 | 0.1 | 10 | Yes | Machines that feel |
| Humanism | Ethics and meaning | 1 | 1 | 1 | 2 | No | — |
| Mathematical Universe Hypothesis | Mathematical cosmology | 0.5 | 2 | 0.05 | 20 | Yes | Mathematical reality |

## Multiple-choice alternatives

Both variants are optional. Counts use the revised weights from a fresh start. Skip and Unsure are excluded from the minimum. The God variant replaces the count weight for specific responses. The physical variant applies one weight, including explicit conflicts with other foundations.

| Variant | Response | Moved | Out | Viable |
|---|---|---:|---:|---:|
| Belief in God | Yes, one and only one God. | 25 | 5 | 102 |
| Belief in God | Yes, potentially more than one god or deity. | 20 | 1 | 106 |
| Belief in God | I think of the universe itself as God or source. | 17 | 0 | 107 |
| Belief in God | No, I do not. | 28 | 21 | 86 |
| Belief in God | I’m not sure. | 27 | 0 | 107 |
| Belief in God | Skip | 0 | 0 | 107 |
| Belief in God | Minimum exits across substantive choices | — | 0 | — |
| Physical reality | Matter and energy are fundamental. They eventually gave rise to life and minds. | 19 | 5 | 102 |
| Physical reality | Mind or consciousness is fundamental. Matter and energy appear within it. | 15 | 4 | 103 |
| Physical reality | Mind and matter are both fundamental, like spirit and body. Neither comes from the other. | 19 | 7 | 100 |
| Physical reality | Something else is more fundamental than both mind and matter. | 28 | 8 | 99 |
| Physical reality | I’m not sure. | 18 | 0 | 107 |
| Physical reality | Skip | 0 | 0 | 107 |
| Physical reality | Minimum exits across substantive choices | — | 4 | — |

## Unsure by alternative

Explicit judgments override the strongest direct match. The inherited column counts only penalties supplied by this fallback.

| Question | ×0.5 | ×0.8 | Neutral | ×1.25 | ×2 | Inherited |
|---|---:|---:|---:|---:|---:|---:|
| Belief in God | 20 | 5 | 80 | 2 | 0 | 6 |
| Physical reality | 5 | 11 | 89 | 0 | 2 | 16 |
