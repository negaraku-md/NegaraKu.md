// fb-sponsor.mjs — build the disclosed sponsor Facebook comment (the SECOND
// comment, comment mode only) for an article.
//
// SSOT so the live poster (post-backlog-to-facebook.mjs) and the on-demand
// repair sweep (backfill-sponsor-comments.mjs) build byte-identical comment text
// from the SAME funnel the on-site CTA uses — the 13-language blurbs are the real
// drift risk, so the builder lives once, here.
//
// Funnel + integrity: 1company on business/company articles, 1financing on
// genuinely financing topics, and NOTHING on sensitive (3R+1) content — exactly
// resolveSponsor's contract. The page derives `sensitive` from the content
// schema (sensitivity defaults to 'none'), so a missing frontmatter field is
// non-sensitive here too, matching the page.

import { pillarOf } from './facebook.mjs';
import { resolveSponsor, sponsorUrl, SPONSOR_LABEL } from '../../src/lib/sponsors.data.mjs';

// Returns the localized second-comment text, or null when no sponsor applies
// (non-business, or sensitive) — then no second comment is posted.
export function buildSponsorComment(data, lang) {
  const sensitive = (data.sensitivity ?? 'none') !== 'none';
  const sponsor = resolveSponsor(data.sponsor, pillarOf(data.category), sensitive, data.category, data.slug);
  if (!sponsor) return null;
  // Distinct UTM channel so sponsor clicks from FB comments are measured apart
  // from the on-site article-cta clicks.
  const url = sponsorUrl(sponsor, data.category, data.slug, { source: 'facebook', medium: 'sponsor-comment' });
  const heading = sponsor.heading[lang] ?? sponsor.heading.en;
  const blurb = sponsor.blurb[lang] ?? sponsor.blurb.en;      // begins with a leading space
  const cta = sponsor.cta[lang] ?? sponsor.cta.en;
  const label = SPONSOR_LABEL[lang] ?? SPONSOR_LABEL.en;
  return [heading, `${label} · ${sponsor.name}${blurb}`, `${cta}: ${url}`].join('\n');
}
