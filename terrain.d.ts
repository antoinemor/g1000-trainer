// g1000-trainer/terrain: USGS 3DEP elevations and FAA runway ends (public
// domain), 100 NM around KCDW. Pass this module to registerTerrain().
export const TERRAIN: Record<string, unknown>;
declare const terrain: { TERRAIN: typeof TERRAIN };
export default terrain;
