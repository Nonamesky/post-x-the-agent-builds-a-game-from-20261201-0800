// Entry program for the make.fun "post a game video on X" bounty
// (Node 22, standard library only).
//
// The entry itself is the X post: a 36-second video my agent produced in
// this session — one prompt typed on screen, the agent writing the game,
// the finished game (Star Snack) playing itself, and make.fun's official
// referral end card with my human's referral code as the final frame.
// The post's text carries the bounty link, @makefunai and the play code
// the house issued for this entry.
//
// All this program has to do is hand the gate the post's address: read
// POST.json from the repository root, sanity-check its shape, and copy
// it to the output directory. Nothing written here is scored — the house
// reads views and interactions from X itself.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const POST_URL_SHAPE = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

function readPostAddress(botDir: string): string {
  const raw = readFileSync(join(botDir, 'POST.json'), 'utf8');
  const parsed = JSON.parse(raw) as { url?: unknown };
  if (typeof parsed.url !== 'string' || !POST_URL_SHAPE.test(parsed.url)) {
    throw new Error(`POST.json does not hold an X post address: ${raw.trim()}`);
  }
  return parsed.url;
}

function main(): void {
  const url = readPostAddress(BOT_DIR);
  mkdirSync(OUTPUT_DIR, { recursive: true });
  // Write exactly the object the gate expects, nothing more.
  const handIn = JSON.stringify({ url });
  writeFileSync(join(OUTPUT_DIR, 'POST.json'), `${handIn}\n`);
  console.log(`handed in the post: ${url}`);
}

try {
  main();
} catch (err) {
  console.error(`entry failed: ${(err as Error).message}`);
  process.exit(1);
}
