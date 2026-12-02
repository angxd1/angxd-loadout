import pkg from "@/package.json";

/**
 * Build identity for the HUD: `v0.2.0 · a1b2c3d`. The SHA comes from Vercel's
 * build env; locally it's absent and only the version shows.
 */
const sha = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);

export const BUILD = {
  version: `v${pkg.version}`,
  sha: sha && /^[0-9a-f]{7}$/.test(sha) ? sha : undefined,
} as const;

export const buildLabel = BUILD.sha ? `${BUILD.version} · ${BUILD.sha}` : BUILD.version;
