// Where each sheet in the homepage flow is, and what state it is in.
//   lane    moving along its lane
//   held    parked in the waiting row
//   leaving approved, sliding off along the waiting row
//   back    sent for a re-check, sliding back to the line as a sheet
//   away    unseen until its place in the lane comes round again
export type Mode = 'lane' | 'held' | 'leaving' | 'back' | 'away';

export interface Slot {
  lane: number;
  offset: number;
}

/** Deals sheets out over the lanes, evenly spaced along each, so none can overlap. */
export function slots(count: number, lanes: number, loop: number): Slot[] {
  return Array.from({ length: count }, (_, i) => {
    const lane = i % lanes;
    const inLane = Math.ceil((count - lane) / lanes);
    const spacing = loop / inLane;
    // Golden-ratio stagger keeps neighbouring lanes from lining up.
    const stagger = Math.round(((lane * 0.618) % 1) * spacing);
    return { lane, offset: Math.floor(i / lanes) * spacing + stagger };
  });
}

/** Left edge of a slot after t seconds. */
export function slotX(offset: number, speed: number, t: number, loop: number, start: number): number {
  return start + ((offset + speed * t) % loop);
}

export function nextMode(
  mode: Mode,
  s: { x: number; prevX: number; ownX: number; line: number; width: number; limit: boolean; cleared: boolean },
): Mode {
  if (mode === 'lane' && s.limit && !s.cleared && s.x >= s.line) return 'held';
  if (mode === 'leaving' && s.ownX > s.width) return 'away';
  if (mode === 'back' && s.ownX <= s.line) return 'away';
  if (mode === 'away' && s.x < s.prevX) return 'lane';
  return mode;
}
