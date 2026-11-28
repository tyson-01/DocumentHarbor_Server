const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ms = (value) => (reduceMotion ? 0 : value);

// One step of the mechanism each, parts are staggered by their slot index
export const STAGGER_MS = ms(35);
export const RETRACT_MS = ms(200);
export const LEAF_MS = ms(180);
export const SEAM_MS = ms(120);
export const INK_MS = ms(160);
export const BOOT_MS = ms(500);

const MAX_STAGGER = 7;

// Caps sink, leaves close, seams fade. Opening runs it backwards.
export const SCREEN_MS = RETRACT_MS + LEAF_MS + SEAM_MS + MAX_STAGGER * STAGGER_MS;

// Caps sink and rise in their holes
export const swapMs = (count) => RETRACT_MS + Math.max(count - 1, 0) * STAGGER_MS;

export const MECHANICS_STYLE = {
  '--stagger': `${STAGGER_MS}ms`,
  '--retract': `${RETRACT_MS}ms`,
  '--leaf': `${LEAF_MS}ms`,
  '--seam': `${SEAM_MS}ms`,
  '--ink-time': `${INK_MS}ms`,
};
