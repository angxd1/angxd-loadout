/** `/` is boot → title → menu (M2), so recruiter mode can link back to it. */
export const FULL_EXPERIENCE_LIVE = false;

/**
 * Loadout screens that exist as their own route. Until a screen ships (M3/M4),
 * its menu item routes to the matching recruiter-mode section instead — never
 * a dead end or a "coming soon" page. Flip a flag when the screen lands.
 */
export const SCREEN_LIVE = {
  campaign: false,
  squads: false,
  loadout: false,
  barracks: false,
  comms: false,
  intel: false,
  options: false,
} as const;
