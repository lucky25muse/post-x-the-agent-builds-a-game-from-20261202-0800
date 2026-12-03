// Sunpatch Garden — make.fun "The agent builds a game from one prompt" entry.
//
// The entry is the public X post named in POST.json: a native video of
// Sunpatch Garden, a gardening game an AI agent built from one prompt
// (plant, water and harvest through four seasons of weather, pests and
// market days). This program copies POST.json from the repository root to
// /output/POST.json, where the house reads the post's address and grades
// the post itself. Nothing written here about the post is scored.
//
// Run it the way the grader does (MAKEFUN_BOT_DIR / MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output outside the grader's container):
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Validate before copying: POST.json must be a JSON object whose url is an
// X post address in one of the shapes the house reads (x.com or
// twitter.com, optional www./mobile., /<handle>/status/<id> or
// /i/web/status/<id>, id digits only, a query or fragment may follow).
// A malformed entry fails loudly here instead of silently scoring 0.
const POST_URL = /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([^/]+\/status\/\d+|i\/web\/status\/\d+)([?#].*)?$/;

function readPostUrl(botDir: string): string {
  const parsed = JSON.parse(readFileSync(join(botDir, 'POST.json'), 'utf8')) as { url?: unknown };
  if (typeof parsed.url !== 'string' || !POST_URL.test(parsed.url)) {
    throw new Error(`POST.json url is not an X post address: ${JSON.stringify(parsed.url)}`);
  }
  return parsed.url;
}

try {
  readPostUrl(BOT_DIR);
} catch (err) {
  console.error(`POST.json could not be validated: ${(err as Error).message}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POST.json'), join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
