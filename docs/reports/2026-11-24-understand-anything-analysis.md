# Understand Anything analysis hand-off — 2026-11-24

The AstroPhysics repository now has a complete, validated Understand Anything knowledge graph: 444 analyzed files, 1,511 nodes, 2,926 edges, 8 architectural layers, 15 guided-tour steps, and 49 named layer containers.

## Method

The analysis followed the full `/understand` pipeline: deterministic scan and semantic batching, per-batch file analysis, deterministic merge and normalization, assemble review, architecture analysis, container naming, tour construction, deterministic validation, fingerprint generation, and metadata finalization. Batch outputs were independently checked for JSON validity, unique node IDs, file-level coverage, and self-edge absence before merging.

The architectural layers are:

1. Backend API & Persistence
2. Web UI & Experience
3. Web Domain Logic & State
4. Native Apple Applications
5. Python Research Core
6. Testing & Quality Assurance
7. Documentation & Research Knowledge
8. Infrastructure & Configuration

## Provenance of reported numbers

| Number | Value | Provenance |
|---|---:|---|
| Files analyzed | 444 | derived from `.ua/intermediate/scan-result.json` before cleanup |
| Batches completed | 37/37 | cross-check: batch output files plus input-file coverage audit |
| Nodes | 1,511 | derived from final deterministic review of `knowledge-graph.json` |
| Edges | 2,926 | derived from final deterministic review of `knowledge-graph.json` |
| Layers | 8 | derived from normalized `layers.json` |
| Guided-tour steps | 15 | derived from normalized `tour.json` |
| Named container groups | 49 | derived from `container-labels.json` |
| Validation issues | 0 | cross-check: deterministic graph validation after assembly |
| Validation warnings | 1 | derived: 23 orphan nodes have no edges |
| Fingerprint baseline | 444 files | quoted from `build-fingerprints.mjs` output: `Fingerprints baseline: 444 files` |

## What is assumed

- The scan represents the repository state at commit `62ce4b67862765814b3b584833ded3d9898aeb66`, with untracked local `.devin/` and `.ua/` directories present during analysis.
- Batch 11 contains agent-definition documents from `.devin/agents/`. That contamination is accepted for this run; `.devin/` is already present in `.ua/.understandignore` for future runs.
- The 23 orphan-node warning is a completeness warning, not a validation failure. It mainly reflects files or symbols that have no graph relationship yet.
- `.ua/` is a local generated analysis artifact. This report is committed; the generated graph itself remains local unless the project decides to publish it.

## What is unknown

- Whether the container labels are consumed by the currently installed dashboard version. They are preserved in `.ua/container-labels.json`; the upstream core `Layer` schema has no labels field, so they were not embedded into `knowledge-graph.json`.
- Whether the Swift cross-module relationships are complete. Some Swift batches had empty `neighborMap` data, so relationships inside single-module Swift code may be represented as `depends_on` rather than imports.
- Whether all documentation edges are semantically ideal. The assemble reviewer restored five dropped documentation edges by retargeting them to existing config/document nodes.

## Reproduction

From the repository root:

```bash
python3 /Users/dawe/.agents/skills/understand/merge-batch-graphs.py /Users/dawe/Developer/AstroPhysics
node /Users/dawe/.agents/skills/understand/build-fingerprints.mjs .ua/intermediate/fingerprint-input.json
```

The final local artifacts are:

- `.ua/knowledge-graph.json`
- `.ua/container-labels.json`
- `.ua/fingerprints.json`
- `.ua/meta.json`
- `.ua/analysis-summary.json`

Dashboard verification performed in this session:

```text
GET /                                      -> 200 text/html
GET /knowledge-graph.json?token=<token>    -> 200 application/json
```
