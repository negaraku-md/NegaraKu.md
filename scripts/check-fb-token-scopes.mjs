// check-fb-token-scopes.mjs — READ-ONLY diagnostic. Answers one question:
// can the poster's System-User token post a first comment on its OWN Pages'
// posts (pages_manage_engagement) WITHOUT an approved App Review?
//
// It posts NOTHING and changes NOTHING. It only:
//   1. reads the token's granted scopes (via debug_token if app creds are set,
//      else /me/permissions),
//   2. mints a sample Page token (the same call the poster uses),
//   3. reads that Page's latest post and its comments (proves the read path).
//
// The token value is read from the environment and never printed.
//
// Run (PowerShell):
//   $env:FB_PAGE_ACCESS_TOKEN="<your system-user token>"; node scripts/check-fb-token-scopes.mjs
// Optional, for the definitive scope list (app secret is also a GitHub secret):
//   $env:FB_APP_ID="1554778636693740"; $env:FB_APP_SECRET="<app secret>"
// Optional: pick which Page to probe (default ms):
//   node scripts/check-fb-token-scopes.mjs --page en
import { GRAPH, PAGES, pageTokenFor } from './lib/facebook.mjs';

const TOKEN = process.env.FB_PAGE_ACCESS_TOKEN;
const APP_ID = process.env.FB_APP_ID || '1554778636693740';
const APP_SECRET = process.env.FB_APP_SECRET;
const argPage = (() => { const i = process.argv.indexOf('--page'); return i !== -1 ? process.argv[i + 1] : 'ms'; })();

// The page permissions that matter for posting + first-comment on OWNED pages.
const WANT = {
  pages_show_list: 'list the Pages the system user manages',
  pages_read_engagement: 'read Page posts/metadata (needed to post)',
  pages_manage_posts: 'create Page posts  ← already proven live by the poster',
  pages_read_user_content: 'read comments/UGC on the Page',
  pages_manage_engagement: 'post/reply to comments  ← REQUIRED for first-comment mode',
};

const mask = (s) => (s ? `${s.slice(0, 4)}…${s.slice(-4)} (len ${s.length})` : '(unset)');

async function j(url, label) {
  const res = await fetch(url);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = body.error || {};
    throw new Error(`${label}: HTTP ${res.status} — ${e.message || JSON.stringify(body)}${e.code ? ` (code ${e.code})` : ''}`);
  }
  return body;
}

async function getScopes() {
  // Preferred: debug_token gives the authoritative scopes array — needs an app token.
  if (APP_SECRET) {
    const appToken = `${APP_ID}|${APP_SECRET}`;
    const d = await j(`${GRAPH}/debug_token?input_token=${encodeURIComponent(TOKEN)}&access_token=${encodeURIComponent(appToken)}`, 'debug_token');
    return { via: 'debug_token', scopes: d.data?.scopes || [], type: d.data?.type, raw: d.data };
  }
  // Fallback: /me/permissions lists granted permissions on the token itself.
  const p = await j(`${GRAPH}/me/permissions?access_token=${encodeURIComponent(TOKEN)}`, '/me/permissions');
  const scopes = (p.data || []).filter((x) => x.status === 'granted').map((x) => x.permission);
  return { via: '/me/permissions', scopes };
}

async function main() {
  if (!TOKEN) {
    console.error('FB_PAGE_ACCESS_TOKEN is not set. Set it in your shell first (it is never printed).');
    process.exit(1);
  }
  console.log(`Token: ${mask(TOKEN)}`);
  console.log(`App id: ${APP_ID}${APP_SECRET ? ' (+secret → using debug_token)' : ' (no secret → using /me/permissions)'}\n`);

  // 1) Scopes --------------------------------------------------------------
  let scopeInfo;
  try { scopeInfo = await getScopes(); }
  catch (e) { console.error(`Could not read scopes — ${e.message}`); process.exit(2); }
  const have = new Set(scopeInfo.scopes);
  console.log(`Granted scopes (via ${scopeInfo.via}${scopeInfo.type ? `, token type ${scopeInfo.type}` : ''}):`);
  for (const [perm, why] of Object.entries(WANT)) {
    console.log(`  ${have.has(perm) ? '✅' : '❌'} ${perm.padEnd(26)} — ${why}`);
  }
  const extras = scopeInfo.scopes.filter((s) => !(s in WANT));
  if (extras.length) console.log(`  (also granted: ${extras.join(', ')})`);

  // 2) Read-only live proof on one owned Page ------------------------------
  const pageId = PAGES[argPage];
  console.log(`\nProbing Page "${argPage}" (${pageId}) — read-only:`);
  if (!pageId) { console.log('  (no Page id for that language)'); }
  else {
    try {
      const pageToken = await pageTokenFor(pageId, TOKEN);
      console.log('  ✅ minted a Page access token (owned-asset path works)');
      const posts = await j(`${GRAPH}/${pageId}/posts?limit=1&fields=id,created_time,message&access_token=${encodeURIComponent(pageToken)}`, 'posts');
      const post = posts.data?.[0];
      if (!post) console.log('  ℹ️  no recent posts to read comments from');
      else {
        console.log(`  ✅ read latest post ${post.id} (${post.created_time || ''})`);
        try {
          const c = await j(`${GRAPH}/${post.id}/comments?limit=1&summary=true&access_token=${encodeURIComponent(pageToken)}`, 'comments');
          console.log(`  ✅ read its comments (pages_read_user_content works) — ${c.summary?.total_count ?? c.data?.length ?? 0} comment(s)`);
        } catch (e) { console.log(`  ⚠️  reading comments failed — ${e.message}`); }
      }
    } catch (e) { console.log(`  ❌ ${e.message}`); }
  }

  // 3) Verdict -------------------------------------------------------------
  console.log('\n──────── VERDICT ────────');
  if (have.has('pages_manage_engagement')) {
    console.log('✅ pages_manage_engagement IS on the token. On your own Business-owned Pages this');
    console.log('   works at Standard Access — first-comment mode needs NO App Review. Skip the review.');
  } else {
    console.log('❌ pages_manage_engagement is NOT on the token yet. Re-mint the System-User token in');
    console.log('   Business Settings WITH pages_manage_engagement selected, then re-run this check.');
    console.log('   (Granting a scope to a system user for OWNED Pages does not require App Review.)');
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
