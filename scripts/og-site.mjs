// @ts-check
/**
 * Honesty's own reader for `src/lib/og/site.json` — the file that names this
 * app's share-card identity.
 *
 * These three helpers used to live in the platform's PWA module, alongside the
 * code that rewrote the head of every document served and injected a remote
 * script into it. That module is gone. The helpers are not platform code — they
 * read a file this repository owns — so they are kept, here, under a name that
 * says what they do.
 *
 * `scripts/brand-check.mjs` is the only caller.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

/** Where this app declares its share-card identity. */
export const OG_SITE_REL_PATH = "src/lib/og/site.json";

/**
 * The parsed site identity, or `{}` when the file is missing or unreadable.
 * Never throws: a brand check must be able to report on a project that has no
 * site.json at all.
 * @param {string} [cwd]
 * @returns {Record<string, unknown>}
 */
export function readOgSite(cwd = process.cwd()) {
  try {
    const raw = readFileSync(join(cwd, OG_SITE_REL_PATH), "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Whether the site declares a hand-made share card rather than a generated one.
 * @param {Record<string, unknown>} [site]
 * @returns {boolean}
 */
export function siteHasCustomCard(site = {}) {
  return String(site.card ?? "").toLowerCase() === "custom";
}
