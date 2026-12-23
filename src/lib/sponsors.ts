import type { Locale, Pillar } from './categories';
import {
  SPONSORS as SPONSORS_DATA,
  SPONSOR_LABEL as SPONSOR_LABEL_DATA,
  PILLAR_SPONSOR as PILLAR_SPONSOR_DATA,
  resolveSponsor as resolveSponsorImpl,
  sponsorUrl as sponsorUrlImpl,
} from './sponsors.data.mjs';

// Sponsorship as DATA, not markup.
//
// The data + resolution live ONCE in `sponsors.data.mjs` (plain ESM) so the
// Astro site and the Node-run Facebook poster share the same 13-language tables
// and routing. This file is the TypeScript surface — the `Sponsor` type and the
// typed re-exports the components import. SponsorCTA.astro renders it.
//
// Integrity: sensitive (3R+1) content is NEVER sponsored — civic content must not
// carry a commercial ask (enforced in resolveSponsor). The sponsor block is
// visually distinct and links carry rel="sponsored"; the display name is the
// sponsor's domain so the destination is clear.

export interface Sponsor {
  id: string;
  /** Display name — the sponsor's domain (e.g. `1company.com`). Lowercase. */
  name: string;
  url: string;
  heading: Record<Locale, string>;
  blurb: Record<Locale, string>; // rendered after the bold name; keep leading space
  cta: Record<Locale, string>;
}

export const SPONSORS: Record<string, Sponsor> = SPONSORS_DATA as Record<string, Sponsor>;

/** Short, localized "Sponsored" disclosure label for the Facebook sponsor comment. */
export const SPONSOR_LABEL: Record<Locale, string> = SPONSOR_LABEL_DATA as Record<Locale, string>;

/** Default sponsor per pillar. */
export const PILLAR_SPONSOR: Partial<Record<Pillar, string>> = PILLAR_SPONSOR_DATA as Partial<Record<Pillar, string>>;

/**
 * Resolve the sponsor for an article. Precedence: explicit `sponsor: "none"` opts
 * out; an explicit sponsor id wins; then a financing-specific slug -> 1financing;
 * then a company category or curated company slug / the pillar default ->
 * 1company. Sensitive (3R+1) content is NEVER sponsored.
 */
export function resolveSponsor(
  articleSponsor: string | null | undefined,
  pillar: Pillar | undefined,
  sensitive: boolean,
  category?: string,
  slug?: string,
): Sponsor | undefined {
  return resolveSponsorImpl(articleSponsor, pillar, sensitive, category, slug) as Sponsor | undefined;
}

/** UTM-tagged destination for a resolved sponsor (per-article attribution). */
export function sponsorUrl(sponsor: Sponsor, category: string, slug: string): string {
  return sponsorUrlImpl(sponsor, category, slug);
}
