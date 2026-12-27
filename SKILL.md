# Demand Radar Skill (`SKILL.md`)

## Name
`demand-radar`

## Description
Interactive Opportunity Matrix & TAM/SAM Market Sizing Explorer for Validated AI & Developer Demand Signals.

## Endpoints
- Web UI: `https://themoonlightlabs.github.io/demand-radar/`
- Upstream Briefs Feed: `https://an-quinn-demand-signals.moonlightlabs.workers.dev/api/briefs`
- LLM Discovery: `https://themoonlightlabs.github.io/demand-radar/llms.txt`

## Operational Modes
1. `radar`: Distance from epicenter represents pain intensity (closer to center = highest pain score).
2. `quadrant`: X-axis represents reach scale metric; Y-axis represents pain urgency score (75-100).
3. `forecast`: Computes `MRR = SAM * Penetration * ARPU` and `ARR = MRR * 12`.
