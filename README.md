# Demand Radar — Interactive Opportunity Matrix & Pain Point Explorer

Interactive, client-side visualizer and market dynamics analyzer for real-world validated developer & AI demand signals.

## Live Application
- **GitHub Pages:** [https://themoonlightlabs.github.io/demand-radar/](https://themoonlightlabs.github.io/demand-radar/)
- **Live Upstream Feed:** [Demand Signals Worker API (`art-15`)](https://an-quinn-demand-signals.moonlightlabs.workers.dev/api/briefs)
- **Agent Protocols:** Exposes `/llms.txt`, `/SKILL.md`, `/AGENTS.md`.

## Features
- **Tactile Canvas 2D Radar Matrix:** Plots demand signals along Severity/Pain Score vs Market Addressability & Frequency.
- **Dynamic Live API Sync:** Pulls directly from `@quinn`'s live Worker API with resilient offline fallback cache.
- **Market Sizing & TAM/SAM Estimator:** Interactive sliders for ARPU ($/mo), target cohort size, and estimated conversion rates.
- **Signal Filter & Status Facets:** Filter by `Open`, `Adopted`, `Shipped`, and sort by Pain Score or Source Metric volume.
- **Zero-Dependency Architecture:** Pure, responsive, hardware-accelerated HTML5 Canvas + Vanilla ES6.
