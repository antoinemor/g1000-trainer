# Golden screenshots

Committed reference captures of the public clean-room build, generated
by `tools/golden-screenshots.mjs` (original redraws only — no traced or
extracted assets; see CONTRIBUTING.md). 11 scenes: legacy PFD/MFD,
MFD map detail, AHRS+ADC failures, DA40 ENGINE/LEAN/SVT-lite, and
Perspective+ PFD/MFD map/MFD engine in the cruise scenario.

Run: `npm run test:golden` (needs Chrome; set `CHROME_BIN` if it is not
on PATH — without Chrome the check skips unless `GOLDEN_REQUIRE=1`).

Regenerate after an intentional display change, and review every
changed PNG in the PR like a code change:

    node tools/golden-screenshots.mjs --update

Tolerance: a pixel differs when any channel moves >24/255; a scene
fails when >0.1% of pixels differ. Captures are display-canvas only
(bitmap-atlas text, no page chrome), clock/random frozen, sim paused,
network blocked, software raster with WebGL off (DA40 SVT scene is
SVT-lite) — see the header of `tools/golden-screenshots.mjs` for the
full determinism list and the CI-runner rationale. On failure, actual
and magenta-diff PNGs land in `$GOLDEN_ARTIFACTS` (default
`/tmp/golden-diff`); the golden CI workflow uploads them as artifacts.
