export type Point = [number, number];
export type XY = { x: number; y: number };
export type Piece = XY &
  DeviceOptions & {
    id?: string;
    part: string;
    fragile?: boolean;
  };
export type Fixture = XY &
  DeviceOptions & {
    id: string;
    dynamic?: boolean;
    holds?: number;
    type: string;
    path?: Point[];
    chain_length?: number;
    requires?: string;
    color?: string;
    landing?: Point;
    range?: Point;
    wait?: boolean;
    eyelet?: boolean;
    manual?: "build" | "live";
    fragileSleep?: boolean;
    auto?: string;
  };
export type Tap = {
  angle?: number;
  power?: number;
  aimAt?: string;
  direction?: number;
  load?: string;
  target: string;
  action?: string;
  at?: "build";
  at_s?: number;
};
export type Solution = { name: string; parts: Piece[]; taps: Tap[] };
export type Scenery = {
  foreground?: "canopy" | "ferns" | "roots" | "none";
  effects?: ("fireflies" | "spores" | "mist" | "light_shafts" | "rain")[];
  density?: number;
  grade?: string;
};
export type Level = {
  flood?: {
    y: number;
    top: number;
    delay_s: number;
    rise: number;
    drain?: string;
  };
  flavour?:
    | "contraption"
    | "timing"
    | "launch"
    | "balance"
    | "light"
    | "critters"
    | "detour"
    | "escape";
  scenery?: Scenery;
  nudges?: number;
  id: string;
  title: string;
  intro_text: string;
  hints?: string;
  difficulty: number;
  tutorial: boolean;
  teaches: string[];
  world: string;
  terrain: { type: string; points: Point[] }[];
  fixed: Fixture[];
  spawn: XY & { direction: string; interval_s?: number };
  creatures: { type: string; color?: string }[];
  tray: { part: string; count: number; knobs?: Record<string, Point> }[];
  slots?: Piece[];
  placement: string;
  par_parts: number;
  target_times: { solve_s: number; machine_s: number };
  solutions: Solution[];
  must_fail: Solution[];
  background: { image?: string | null; scene: string };
  music_override?: string | null;
};

export type DeviceOptions = {
  knobs?: Record<string, number>;
  rotation?: number;
  facing?: string;
  target?: string;
  width?: number;
  height?: number;
  from?: string;
  to?: string;
  via?: string;
  threshold?: number;
  load?: string;
  count?: number;
  cuttable?: boolean;
};
