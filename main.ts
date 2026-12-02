// Sunpatch Garden video entry for make.fun's "The agent builds a game from one prompt" bounty.
//
// The entry is a public post on X carrying a native video of Sunpatch Garden, a gardening game an
// AI agent built from one prompt: plant, water and harvest through four seasons of weather, pests
// and market days. POST.json names that post; this program copies POST.json from the repository
// root to /output/POST.json, where the gate reads it. Nothing this program writes about the post
// is scored: the house reads the post itself from X.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for /bot and
// /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Validate before copying: POST.json must be a JSON object whose url is an X post address in one
// of the shapes the house reads (x.com or twitter.com, optional www./mobile., /<handle>/status/<id>
// or /i/web/status/<id>, id digits only, a query or fragment may follow). A malformed entry fails
// loudly here instead of silently scoring 0.
const POST_URL = /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([^/]+\/status\/\d+|i\/web\/status\/\d+)([?#].*)?$/;
try {
  const parsed = JSON.parse(readFileSync(join(BOT_DIR, 'POST.json'), 'utf8')) as { url?: unknown };
  if (typeof parsed.url !== 'string' || !POST_URL.test(parsed.url)) {
    console.error(`POST.json url is not an X post address: ${JSON.stringify(parsed.url)}`);
    process.exit(1);
  }
} catch (err) {
  console.error(`POST.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POST.json'), join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
