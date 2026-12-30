# Procedures flown by the tests

`node tools/test-flights.mjs` flies real departures, arrivals, approaches and missed approaches on
autopilot, in a wind of 20 kt, and a few things that a pilot sets up by hand (OBS outbound, a climb in
a hold, a VOR radial, a STAR by VNAV). It is part of `npm test`.

- `procedures.mjs`: which ones, what each has that the others don't, and the plan it has to give.
- `faa.json`: their FAA data (CIFP and NASR, public domain), of one cycle. It does not follow the
  cycles: a procedure may be amended or canceled, and the tests are about the simulator.

Each flight has to go to its fixes in order, pass each as near as the turn there allows, stay within
0.15 NM of a course once on it, fly holds the right way around and keep to the published altitudes.
DME arcs, RF legs and courses from a fix are measured from the fix, not with the simulator's own
crosstrack, which knows nothing of a leg that was loaded wrong.

`--only=KBOI` flies those with that in their name, `-v` says how each leg went, `--plans` prints the plans.

To add one, or to take a newer cycle: a line in `procedures.mjs`, then

```
python3 tools/fetch_faa_data.py --us --cycle 2026-12-24 --dtpp-cycle 2613 --cache /tmp/faa --out-json us-nav.json
node tools/flight-data.mjs us-nav.json
```

Compare the plan with the published procedure before it goes in.
