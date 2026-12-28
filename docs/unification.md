# Shared-core unification plan (legacy + Perspective+)

Status: adopted Dec 28, 2026. Direction (1) shared core, two shells;
may converge to (2) one app eventually. **Not a one-way door**: every
step below is a separately revertible PR, both shells keep building
and shipping throughout, and no step deletes a working path until its
replacement is screenshot-diffed against the same reference.

## Where we are

Legacy is split modules (`state/pfd/mfd/eis/wx/aircraft/bezel`, ~8.7k
lines); Perspective+ is one ~6.8k-line monolith (`app/perspective.js`).
Duplication is semantic, not copy-paste (46 exact-matching lines):
the same instruments/nav/map reimplemented for different hardware
(GFC700 vs GMC707, GCU), geometry (legacy 1024x768 isotropic;
Perspective PFD guest-anisotropic 840x592, MFD native 840x592) and
aircraft. Already shared as identical files: `data-faa`, `data-map`,
`data-obstacles`, `charts-data`, and `wx.js` (unmodified, via a
getter shim delegating legacy `S` fields onto Perspective state).

## Perspective vs Perspective+ (clarified Dec 28, 2026)

These are different generations, and the distinction changes the
calculus — there are two shells, not three:

- **Plain Perspective** is the original G1000-based Cirrus deck
  (G3-G5, guide 190-00820, "Cirrus Perspective by Garmin", no "+").
  Its differences from the legacy G1000 we already model are
  marginal: principally the Cirrus EIS strip/layout and keypad
  details on the same underlying system. It therefore belongs in
  the **legacy shell as aircraft configuration**, not as a separate
  app. PR #127 (merged Dec 28, 2026) is exactly that shape: its
  twin/Perspective EIS gauge kinds (`slide`, `pair`, `upright`,
  `cylinders`, `dial.sweep`/`dial.beside`, `aside`, from DA42 guide
  190-00962-04 and plain-Perspective SR2x guide 190-00820-11
  Fig 3-3) are data-driven kinds in legacy `app/eis.js` for host /
  legacy aircraft configs (e.g. a DA42 or plain-Perspective SR2x
  config); no new built-in airplane was added, and the built-in
  172S/182T/DA40 are drawn as before. Adding such a config later is
  config work validated against its own guide, not new shell work.
- **Perspective+** is Cirrus's G1000 **NXi** installation (G6 from
  2017, guide 190-02183-03): GCU 479 QWERTY keypad + HOME key,
  GMC 707 autopilot controller, faster GDU displays, dual ADAHRS,
  animated weather / SurfaceWatch / visual approaches. That is a
  genuinely different deck, so it stays a **separate shell**
  (`app/perspective.js`) over the shared core until/unless the
  step-6 decision gate says otherwise.
- **#127 is not evidence for Perspective+ strip fidelity.** Its
  kinds come from plain-Perspective Fig 3-3; the Perspective+
  guide's revision history explicitly lists "Updated EIS", so
  layout/scales/colours are not guaranteed identical across
  generations (same SR20/22/22T engines, so the gauge *set* largely
  carries over — the depiction may not). Before those kinds render
  the Perspective+ shell's strip, validate against 190-02183-03
  Fig 3-3 and oracle EIS captures; scales #127 marked inferred
  `[I]` stay inferred. Naming in code/docs must say "Perspective"
  for 190-00820 material and not imply Perspective+.

## Obstacles, ranked

1. **State shape `S`**: 118 legacy fields vs 49 Perspective fields,
   4 names overlap, 3 with different types. Shared code touching `S`
   needs an adapter (the wx shim is the pattern; it had a hole —
   `S.magvar` — fixed with this plan).
2. **Geometry**: three coordinate spaces (above). Drawing code needs
   a transform layer; ellipse-vs-circle is deliberate on Perspective.
3. **Font/text**: legacy 1bpp pix-height atlas vs Perspective
   advance/cap-height atlas + overlay seam. Needs a metrics
   abstraction before text code can be shared.
4. **Global-script architecture**: sharing = a script both load;
   19 same-name collisions to resolve first (incl. `brgTo`:
   legacy magnetic, Perspective true — rename before sharing nav).
5. **Provenance**: candidate-labelled Perspective behaviour must not
   be laundered into "shared = proven" by merging.

## Steps (each revertible, in order)

1. **Pure helpers** (`app/shared-geo.js` or similar): distNm, brg
   (true/magnetic named explicitly), clamp/wrap/angDiff/ang3,
   altTarget, sunTimes, airport size class, obstacle colour.
   Both shells load it; delete local copies. No behaviour change.
2. **EIS strip convergence** (#127 gauge kinds merged; they are
   legacy-shell/host config kinds from plain Perspective / DA42 —
   see above): Perspective+ strip (two hand-drawn copies, ~148
   lines) renders via `app/eis.js` kinds under the anisotropic
   transform — geometry already matches (151x686 guest strip).
   Needs: text/color shim into `gtxt` + geometry audit, readings
   adapter, unknown-value format hook (SR22 `?` must not become
   red X), LOP/lean overlays, and per-airframe scales/bands/layout
   validated against guide 190-02183-03 Fig 3-3 + oracle captures
   (not inherited from plain-Perspective 190-00820 Fig 3-3).
   Engine page stays hand-drawn. Screenshot-diff vs oracle.
3. **Map symbology** behind a projection callback: symbol/shield/
   flag drawing, label declutter core, basemap ring tracing.
4. **Nav algorithms** over shared CIFP data: guidance/sequencing,
   VNV, PROC load — behind a state adapter, legacy depth (holds,
   airways) as the superset. Guide-verified behaviour wins;
   candidate labels travel with the code.
5. **AFCS/sim**: only if state shapes converge; different hardware
   vocabularies may legitimately stay separate.
6. **Decision gate for (2) one app**: revisit when steps 1-4 land.
   Criteria: Perspective geometry/font expressible as config,
   oracle captures closing candidate labels, package API impact.

## Rules

- One subsystem per PR; screenshot diff + full test suite each time.
- No step may break the public/full overlay separation or leak audit.
- Candidate/`[U]` labels are preserved through moves, never dropped.
- Plain-Perspective (190-00820) material is never cited as
  Perspective+ (190-02183) fidelity evidence, and vice versa.
- If a step turns out wrong, revert that PR; shells keep working.
