# Flight-sim integration — gap analysis (future work)

Note for a future contributor. The maintainer has X-Plane but not
MSFS, and no motion sim to test against, so this is untested
analysis, not a roadmap commitment.

## Already there

Display-first package API: mount PFD/MFD canvases, host-owned
render clock, `setState({...})`, coordinate flight plans,
programmatic softkeys/knobs/AFCS, failure injection via
`fail()`. Deterministic, no rAF/keyboard hijack unless
requested, instances isolated.

## Gaps

1. **State completeness.** Sims produce pitch/roll, slip, wind,
   OAT, baro, COM/NAV tuning + ident, transponder, gear/flaps/
   trim, per-tank fuel, electrical buses. `setState` covers
   about half; pitch/roll and nav flags exist internally but
   are not documented stable inputs. Needed: a documented sim
   state schema mapping X-Plane datarefs / MSFS SimVars to
   fields, units and sign conventions pinned.

2. **Control direction.** AFCS currently flies the internal
   model. In a sim it must either drive sim servos (X-Plane
   autopilot datarefs / MSFS AP events) with mode readback, or
   mirror sim AP state display-only (much easier). Radios need
   bidirectional sync (G1000 tuning writes sim, sim tuning
   reflects back) with loop prevention.

3. **Nav database.** Bundled data is one region, one cycle.
   Sim use needs worldwide/current data, ideally the sim's own
   (X-Plane CIFP / MSFS) so procedures match. Needed: runtime
   external CIFP-format dataset adapter.

4. **Rendering/hosting.** Canvas 2D 1024x768 x2. MSFS HTML
   gauge environment is friendly; X-Plane needs a C plugin
   shim hosting a webview (or renderer port) — the expensive
   path. Profile map label placement and weather layers at
   30-60 fps.

5. **Bezel input.** Knob/softkey API exists; hardware panels
   are event wiring. Mouse-in-cockpit needs a bezel hit-test
   API.

## Rough scope

MSFS HTML gauge mirroring state + bidirectional radios/AP
sync: weeks of evenings. X-Plane native: plugin shim first,
then the same work.
