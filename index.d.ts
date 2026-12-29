// g1000-trainer — unofficial embeddable G1000 PFD/MFD displays.
// Training only — not for navigation. Not affiliated with or endorsed
// by Garmin or Textron/Cessna.

export const VERSION: string;
export const DISPLAY_WIDTH: 1024;
export const DISPLAY_HEIGHT: 768;

export interface Waypoint {
  id: string;
  lat: number;
  lon: number;
  name?: string;
  /** APT | VOR | NDB | FIX | USER (default FIX) */
  kind?: string;
  elev?: number;
  freq?: string | number;
  [key: string]: unknown;
}

/** A flight-plan leg: a known waypoint id, or a waypoint with coordinates. */
export type FlightPlanLeg = string | Waypoint;

export interface G1000Engine {
  rpm: number;
  /** Manifold pressure, inHg. */
  man: number;
  /** Fuel flow, gal/h. */
  ff: number;
  oilP: number;
  oilT: number;
  cht: number;
  egt: number;
  /** Effective fraction of rated power from throttle/prop/mixture. */
  power?: number;
  /** Mixture lean enough for rough running. */
  rough?: boolean;
  fuelL: number;
  fuelR: number;
  volts: number;
  essVolts: number;
  amps: number;
  sbyAmps: number;
  vac: number;
  engHrs: number;
  fuelUsed: number;
  galRem: number;
  /** One for each cylinder, in place of values spread around cht and egt. null: a dead probe. */
  chts?: (number | null)[];
  egts?: (number | null)[];
}

/**
 * Documented, stable state fields for setState(). Angles in degrees,
 * altitude feet, speeds knots, vertical speed ft/min, baro inHg.
 * Unknown keys pass through to the internal state as an escape hatch.
 */
/**
 * What a host measured, for a flight it replays (a data log): shown in place
 * of what the trainer works out from the position. A field left out is still
 * worked out. Each setState({measured}) replaces the one before.
 */
export interface MeasuredReadings {
  /** CDI, full scale at -1 and 1, positive with the course to the right. null: no needle. */
  cdi?: number | null;
  /** "": neither is shown. */
  toFrom?: "TO" | "FROM" | "";
  /** Distance (NM) and bearing (degrees magnetic) to the active waypoint. */
  to?: { dis: number; brg: number };
  /**
   * Vertical deviation, full scale at -1 and 1, positive above the path:
   * glideslope, glidepath or VNV. null: no scale.
   */
  vertical?: { kind: "GS" | "GP" | "V"; dev: number } | null;
  /** Flight director command bars, degrees; shown with afcs.fd on. */
  fd?: { pitchCmd: number; rollCmd: number };
  /** The PFD's time box, for example { zone: "UTC", hms: "17:42:01" }. */
  clock?: { zone: string; hms: string };
  /** How fast the airspeed changes, knots per second, for the trend vector. */
  iasTrend?: number;
}

export interface G1000StatePatch {
  lat?: number;
  lon?: number;
  /** Indicated altitude (what the tape shows). */
  alt?: number;
  /** Geometric/pressure altitude; defaults to alt when alt is set. */
  altTrue?: number;
  /** Magnetic, like trk, crs, hdgBug and windDir. */
  hdg?: number;
  trk?: number;
  measured?: MeasuredReadings;
  pitch?: number;
  roll?: number;
  slip?: number;
  ias?: number;
  tas?: number;
  gs?: number;
  vs?: number;
  /** null: not known. No bug is drawn, and no value ("---" for the altitude). */
  hdgBug?: number | null;
  altBug?: number | null;
  crs?: number;
  /** Magnetic variation, east positive; -13, New York's, until set. */
  magvar?: number;
  baro?: number;
  windDir?: number;
  windSpd?: number;
  oat?: number;
  /** Engine levers, 0-1, full forward 1: black throttle, blue prop
   *  (constant-speed types; selects governed RPM), red mixture
   *  (1 full rich, 0 idle cutoff). */
  throttle?: number;
  prop?: number;
  mixture?: number;
  /** Cowl flaps 0 closed – 1 open (182T); cools CHT, small drag cost. */
  cowlFlaps?: number;
  paused?: boolean;
  /**
   * Who flies in step() with the autopilot off. "TRK FPL+V" (default) follows
   * the flight plan, "TRK FPL" its course only, "MANUAL" the bugs. "YOKE" is a
   * pilot by hand: on the flight director's bars, or without them on the
   * heading and altitude the airplane was left at.
   */
  demoMode?: "MANUAL" | "TRK FPL" | "TRK FPL+V" | "YOKE";
  /** Sim clock, seconds. */
  time?: number;
  /** EIS values. Those left out keep their current value; null shows none. */
  engine?: { [reading in keyof G1000Engine]?: G1000Engine[reading] | null };
  /** Frequencies, NAV1 and NAV2: active and standby. null: not known. */
  nav?: { a: number | null; s: number | null }[];
  /** COM1 and COM2. */
  com?: { a: number | null; s: number | null }[];
  /** null: no transponder box. */
  xpdr?: Record<string, unknown> | null;
  /** false: neither softkeys nor page icons, for a host without the keys. */
  softkeys?: boolean;
  /** Failure modes to set/clear; see fail(). */
  fail?: Partial<Record<FailureName, boolean>>;
  [key: string]: unknown;
}

/** A fail-able component (Pilot's Guide App A). */
export type FailureName = "ahrs" | "magnetometer" | "adc" | "oat" |
  "gia1" | "gia2" | "com1" | "com2" | "nav1" | "nav2" | "gs1" | "gs2" |
  "gps1" | "gps2" | "xpdr" | "gea" | "oilP" | "oilT" | "cht" | "egt" |
  "ff" | "rpm" | "man" | "fuelL" | "fuelR" | "vac" | "volts" | "amps" |
  "cht1" | "cht2" | "cht3" | "cht4" | "cht5" | "cht6" |
  "egt1" | "egt2" | "egt3" | "egt4" | "egt5" | "egt6" |
  "afcsPitch" | "afcsRoll" | "pfdDisplay" | "mfdDisplay";

/** An airplane that comes with the trainer. */
export type AircraftId = "172S" | "182T" | "DA40";

/** One engine gauge. app/eis.js draws each kind and explains its options. */
export interface GaugeConfig {
  kind: "arc" | "bar" | "tank" | "columns" | "row" | "numbers" | "title" | "line"
    /** Two engines: on one bar lying down, or on scales side by side. */
    | "pair" | "slide"
    /** As on a Cirrus Perspective strip: a standing scale, and a column for each cylinder. */
    | "upright" | "cylinders";
  label?: string;
  /** The reading it shows: a field of state.engine. */
  value?: string;
  /** tank, numbers, pair, slide and an upright one for two tanks: the two readings, left and right. */
  values?: [string, string];
  /** The two ends of the scale (all but row, numbers, title and line). */
  scale?: [min: number, max: number];
  /** Colored ranges, drawn in order. */
  bands?: [from: number, to: number, color: "white" | "green" | "yellow" | "red"][];
  ticks?: number;
  /** How far apart the marks are (tank, slide, upright, cylinders). */
  every?: number;
  /** bar: its name on the left and its number on the right. */
  aside?: boolean;
  /** Decimals of its number, or the step it is rounded to. */
  digits?: number;
  step?: number;
  [option: string]: unknown;
}

/**
 * Everything that differs between airplanes. Start from a copy of a
 * built-in one, aircraft("172S"), and take the numbers from the
 * airplane's own handbook. app/aircraft.js explains each field.
 */
/** An airplane's own alert: shown once `value` (any of them, if several) is
 *  below, above or from a number on, for `for` seconds. */
export interface Annunciation {
  msg: string;
  /** Red with a WARNING softkey, or yellow with CAUTION. */
  level: "WARNING" | "CAUTION";
  value: string | string[];
  below?: number;
  above?: number;
  from?: number;
  for?: number;
  /** It has a switch of its own: shown also when the gauge has failed. */
  switch?: boolean;
}

export interface AircraftConfig {
  id: string;
  /** Reference speeds, KIAS. */
  /** vglide null: none is shown (a twin). */
  speeds: { vr: number; vx: number; vy: number; vglide: number | null };
  /** Colored ranges of the airspeed tape, KIAS. */
  asi: Record<"red" | "white" | "green" | "yellow", [from: number, to: number]> & { low?: [from: number, to: number] };
  cylinders: number;
  /** Engine levers fitted, left to right. Default: throttle/prop/mixture
   *  if a manifold-pressure gauge is fitted, else throttle/mixture. */
  levers?: ("throttle" | "prop" | "mixture")[];
  /** Selected RPM range of the prop lever; needed with a prop lever. */
  propRpm?: [min: number, max: number];
  /** Prop lever position (0-1) the type starts with. */
  propDefault?: number;
  /** Synthetic vision. true: fitted; false: not, even with terrain; left out: once there is terrain. */
  svt?: boolean;
  /** Cowl-flap control fitted. */
  cowlFlaps?: boolean;
  /** What the Annunciation Window can say, most important first, from the
   *  readings in state.engine. Left out: nothing is annunciated. */
  cas?: Annunciation[];
  /** Usable gallons in both tanks, filled to the tabs and full. */
  fuel: { tabs: number; full: number };
  /** Engine gauges by name. fuel's scale is one tank. */
  gauges: { fuel: GaugeConfig; [name: string]: GaugeConfig };
  /** What each engine page shows, top to bottom: [name, y]. */
  eis: Record<"ENGINE", [name: string, ...y: number[]][]> & Partial<Record<"LEAN" | "SYSTEM", [name: string, ...y: number[]][]>>;
  performance: {
    /** Level flight: [power 0-1, KTAS, RPM, GPH, manifold inHg?], from 0 to 1. */
    power: [power: number, ktas: number, rpm: number, gph: number, man?: number][];
    /** Rate of climb at sea level with full power, ft/min at Vy. */
    climb: number;
    /** Stall speed with the flaps up, KIAS. */
    stall: number;
  };
}

/** Letters of one height. The size nearest to the one asked for is drawn. */
export interface BitmapFace {
  /** Height in pixels: a capital is pix - 2 high, under two empty rows. */
  pix: number;
  /** Rows a letter can have. */
  line: number;
  /**
   * Character -> [advance, ...rows from the top], `advance` bits a row, the
   * leftmost pixel the highest bit. Empty rows at the end can be left out.
   * "0" and "?" (drawn for a missing character) are needed.
   */
  g: Record<string, number[]>;
}

export interface G1000Options {
  /** A built-in airplane, or your own (default "182T"). */
  aircraft?: AircraftId | AircraftConfig;
  /**
   * Screen lettering. Default "inconsolata"; layout is the same with either.
   * Or your own bitmap faces, one for each height; the layout is made for
   * heights 8 to 25 and the advances of app/font-public.js.
   */
  font?: "noto" | "inconsolata" | BitmapFace[];
  /** The g1000-trainer/charts module, if charts are wanted. */
  charts?: unknown;
  /** The g1000-trainer/terrain module, if synthetic vision is wanted. */
  terrain?: unknown;
  flightPlan?: FlightPlanLeg[];
  flightPlanOptions?: { activeLeg?: number; directTo?: string };
  state?: G1000StatePatch;
  /** When setState sets hdg without trk, copy hdg to trk. */
  deriveTrack?: boolean;
}

/** Elevations on a grid, row by row from the north west. */
export interface TerrainGrid {
  /** Its north and west edges, and the side of a cell, in degrees. */
  north: number; west: number; step: number;
  cols: number; rows: number;
  /** Feet, for the middle of each cell. */
  h: Int16Array;
}
export interface TerrainData extends TerrainGrid {
  /** 255 where a cell is water, else 0. */
  wet: Uint8Array;
  /** The water's outlines for the maps, in tiles of any size: rings of lon, lat, lon, lat..., filled even-odd. */
  shores?: { /** West, south, east, north. */ b: [number, number, number, number]; sea: number[][]; lakes: number[][] }[];
  /** Coarser and wider, for the far ranges. */
  wide?: TerrainGrid;
  /** By airport: [id, lat, lon, ft, id, lat, lon, ft, width ft], both ends. */
  runways?: Record<string, (string | number)[][]>;
  /** What the MFD's database list calls it. */
  region?: string;
}
export interface NavData {
  points?: object[];
  procedures?: Record<string, object>;
  airways?: object[];
  mora?: { lat: number; lon: number; rows: (number | null)[][] };
  localizers?: { apt: string; rwy: string; freq: number; lat: number; lon: number; t: number; w: number; thr: [number, number, number] | null; gs: [number, number] | null }[];
  /** [lat * 10000, lon * 10000, ft above the ground, ft above the sea, lit], one after another, the lowest top first. */
  obstacles?: ArrayLike<number>;
  map?: { meta: { bbox: number[] }; geo: object; airspace: object[]; wide?: object };
  /** For the AUX - System Status page. */
  region?: string;
  cycle?: string;
}
export interface NavSource {
  point(id: string): object | undefined;
  starting(text: string, kind?: string): object[];
  named?(text: string, by: { city: boolean; airport: boolean }): object[];
}

export interface G1000Instance {
  readonly version: string;
  /**
   * Internal state object (escape hatch). The documented setState()
   * fields are the stable API; direct state shape may change in
   * minor releases.
   */
  readonly state: Record<string, any>;
  /** Mount the PFD into an element (creates a canvas) or onto a canvas. Returns the canvas. */
  mountPFD(el: HTMLElement | HTMLCanvasElement): HTMLCanvasElement;
  mountMFD(el: HTMLElement | HTMLCanvasElement): HTMLCanvasElement;
  /** Draw both mounted displays once. The host owns the clock. */
  render(): void;
  drawPFD(ctx: CanvasRenderingContext2D): void;
  drawMFD(ctx: CanvasRenderingContext2D): void;
  setState(patch: G1000StatePatch): Record<string, any>;
  setFlightPlan(legs: FlightPlanLeg[], opts?: { activeLeg?: number; directTo?: string }): string[];
  /** A copy of a known waypoint, or null. */
  waypoint(id: string): Waypoint | null;
  addWaypoints(list: Waypoint[]): number;
  /**
   * Change airplane: its reference speeds, engine gauges, fuel and
   * performance. False if the id is unknown; throws a TypeError that
   * names the missing field if a config is incomplete.
   */
  setAircraft(aircraft: AircraftId | AircraftConfig | (string & {})): boolean;
  /**
   * Nav data of your own, at any time: what is given replaces what was there.
   * The flight plan, loaded procedures and user waypoints stay. Shapes as in
   * app/data-faa.js and app/data-map.js; see docs/embedding.md.
   */
  setNavData(data: NavData): void;
  /** Asked for what isn't in the data: an id, an identifier being typed, a name. */
  setNavSource(source: NavSource | null): void;
  /** A copy of an airplane's config, or null. */
  aircraft(id: AircraftId | (string & {})): AircraftConfig | null;
  softkey(unit: "PFD" | "MFD", index: number): void;
  softkeyLabels(unit: "PFD" | "MFD"): string[];
  /** Bezel keys: MENU, CLR, ENT, "D→", FPL, PROC. */
  /** `held` is CLR held down: the default map on the MFD, no window on the PFD. */
  key(label: string, unit?: "PFD" | "MFD", options?: { held?: boolean }): void;
  /**
   * Turn a knob. outer: the ring (ALT thousands, NAV and COM MHz, FMS group).
   * unit: whose knob, for FMS and RANGE (default "MFD"). radio: "NAV1" to
   * "COM2", default the first; pass tuned() for the one with the tuning box.
   */
  knob(
    name: "HDG" | "ALT" | "CRS" | "BARO" | "FMS" | "RANGE" | "NAV" | "COM",
    delta?: number,
    opts?: { outer?: boolean; unit?: "PFD" | "MFD"; radio?: string }
  ): void;
  /**
   * Push a knob: HDG sets the bug to the heading, CRS centers the needle, NAV
   * and COM tune the other radio, FMS is the cursor, RANGE the map pointer.
   */
  push(name: "HDG" | "ALT" | "CRS" | "FMS" | "RANGE" | "NAV" | "COM", opts?: { unit?: "PFD" | "MFD" }): void;
  /** Standard altimeter setting, 29.92. */
  stdBaro(): void;
  /** Flip-flop: active and standby of the radio with the tuning box. */
  swap(radio: "NAV" | "COM"): void;
  /** The radio with the tuning box. */
  tuned(radio: "NAV" | "COM"): "NAV1" | "NAV2" | "COM1" | "COM2";
  /** The approaches at an airport. faf: its final approach fix; null, none is published. */
  approaches(airport: string): { name: string; transitions: string[]; faf: string | null }[];
  /**
   * Puts an approach at the end of the flight plan, in place of the one that is
   * loaded. transition: one of its transitions; left out, vectors. activate:
   * "vectors" is vectors-to-final, "approach" flies direct to its first fix;
   * left out, it is loaded and not active. False, and no change, if the
   * airport, approach or transition is unknown.
   */
  loadApproach(airport: string, name: string, opts?: { transition?: string; activate?: "vectors" | "approach" }): boolean;
  /** A character from a keyboard (A-Z, 0-9), or "BACK", into the open field. */
  type(character: string): void;
  /** Whether a field is open for typing, for a host that shows its own keyboard. */
  typing(): boolean;
  /** Whether RANGE was pushed on this display: pan() then moves its pointer. */
  panning(unit: "PFD" | "MFD"): boolean;
  /** The RANGE joystick: moves the pointer, the inset map or the chart, in display pixels. */
  pan(unit: "PFD" | "MFD", dx: number, dy: number): void;
  /** AFCS keys: FD, AP, YD, HDG, NAV, APR, BC, ALT, VS, FLC, VNV, UP, DN.
   *  "GA" and "AP DISC" (the yoke/throttle switches) also work here. */
  afcs(label: string): void;
  /**
   * GMA 1347 audio panel key by panel label: "COM1 MIC", "COM2 MIC",
   * COM1, COM2, PA (182T only), SPKR, "MKR/MUTE", "HI SENS", DME,
   * NAV1, ADF, NAV2, "MAN SQ", PLAY, PILOT, COPLT, "DISPLAY BACKUP".
   * False for keys not used in Cessna Nav III aircraft (COM3 MIC,
   * COM3, "COM 1/2", TEL, AUX) and PA on other airplanes.
   */
  audio(key: string): boolean;
  /** GA go-around switch: FD wings-level 7° pitch-up, AP disconnects,
   *  missed approach activates when an approach is loaded. */
  ga(): boolean;
  /** CWS control wheel steering: hold (true) to hand-fly with the AP
   *  engaged, release (false) to re-engage at the new reference. */
  cws(held: boolean): boolean;
  /** AP DISC red yoke switch: disconnect the autopilot; press again
   *  to end the flashing AP, which is yellow for 5 seconds, or red until
   *  then if it disconnected by itself. True if either did something. */
  apDisc(): boolean;
  /** Fail/restore a component; AHRS/ADC/AFCS failures disconnect the AP. */
  fail(name: FailureName, on?: boolean): boolean;
  failures(): Partial<Record<FailureName, boolean>>;
  /** Advance the built-in flight model by dt seconds. */
  step(dt: number): void;
  /** Pass the g1000-trainer/charts module. Returns chart airport ids. */
  registerCharts(chartsModule: unknown): string[];
  /** Pass the g1000-trainer/terrain module, for synthetic vision (SYN VIS). */
  registerTerrain(terrainModule: unknown): Promise<boolean>;
  /**
   * Terrain of the host's own, in place of the module's, for around the airplane; call it again
   * as the airplane flies on. null: some is on its way, so nothing is said to be missing.
   */
  setTerrain(terrain: TerrainData | null): void;
  /**
   * Opt-in live weather fetch. Hosted free tiers are
   * non-commercial/educational — see NOTICE. Default is SAMPLE data.
   * `server` is the host's own address for TFRs, AIREPs, icing and turbulence,
   * which no web page can read from their sources; without it they are N/A.
   * It is asked with ?product=tfr, airep, icing&alt=9000 or turbulence&alt=21000
   * and answers as docs/embedding.md says.
   */
  fetchWeather(options?: { server?: string }): Promise<boolean>;
  /** Optional rAF loop (sim + render). Returns false if unavailable/already running. */
  start(opts?: { sim?: boolean }): boolean;
  stop(): void;
  destroy(): void;
}

export function createG1000(options?: G1000Options): G1000Instance;
export default createG1000;
