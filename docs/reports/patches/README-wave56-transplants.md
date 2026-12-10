# Wave-5/6 nested-repo transplant artifacts (2026-12-10)

These patches carry the nested-repo changes that were implemented and verified
in the `pwa-ipad` worktree copies of the `astro-studio` and `exoplanets`
gitlinks. They are applied (uncommitted) in the MAIN checkout's nested copies;
nested commits and pushes remain a separate explicit decision, so parent
gitlinks intentionally stay at `258532b` (astro-studio) / `9522970`
(exoplanets).

- `wave56-l4-astro-studio.patch` — GW250114 SNR 78.6 → 76.9 (GWTC-5.0
  abstract, arXiv:2605.27225) plus the Hawking-note replacement, hand-synced
  across `gw-events.js`, `panel-out.html`, regenerated `ui/index.html`,
  `web/assets/app.js`, `web/sw.js` (5 files). Verified in MAIN context:
  studio check 36 report path passes (see swarm graph evidence).
- `wave56-bls-exoplanets.patch` — cadence-adaptive binning in
  `evaluate_trappist1_fold.py` (20 s output byte-identical regression),
  120 s TRAPPIST-1 supplement evidence (`trappist1-b-fold120s.{json,md}`),
  sidecar + FITS promotion records, EVIDENCE.md row, new tests. The 120 s
  FITS file itself is gitignored in the nested repo and is not in the patch;
  its sha256 is `025cdaf0edca26fea87d74f5d62ac8becb8a552296120e8a7e28d48f172e3e3b`
  (see `s24-mast-probe-2026-12-10.md`).

To transplant for real: apply the patch inside the nested repo, run its
checks, commit there, push to its GitHub remote, then bump the parent gitlink
in a follow-up commit.
