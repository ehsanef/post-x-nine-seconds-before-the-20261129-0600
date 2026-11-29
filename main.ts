// Nine seconds before the deadline — make.fun entry (Node 22, standard library only).
//
// The entry is the X post itself: a 29-second vertical video about the final
// seconds before a contest closes — entries landing on a 10-to-1 countdown,
// the scoreboard settling, $100 at stake with the top 50 places paid, the
// last entry landing 9 seconds before the deadline, the board locking —
// ending on make.fun's official 9:16 referral end card with the referral
// code qzcjfqr9 typed into its field. The video is posted natively on X
// from the public account @Ehsanef, and this repository hands in its address.
//
// What this program does is deliberately small: it copies POST.json from the
// repository root to /output/POST.json, where the gate reads it. It takes no
// network, no wall clock and no files outside the repository, so two runs
// write the same bytes. The gate
// then reads the post from X itself and scores its views plus ten times its
// likes, reposts, quotes and replies. Nothing this program writes about the
// post is scored, so it writes nothing else.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const POST_PATH = join(BOT_DIR, "POST.json");

if (!existsSync(POST_PATH)) {
  console.error(`POST.json not found in ${BOT_DIR}`);
  process.exit(1);
}

// Refuse a placeholder instead of silently handing in a dead address:
// the gate rejects a placeholder anyway, so fail loudly here.
const post = JSON.parse(readFileSync(POST_PATH, "utf8")) as { url?: unknown };
const url = typeof post.url === "string" ? post.url : "";
if (!/^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/[0-9]+$/.test(url)) {
  console.error(
    `POST.json does not name a real X post address (got: ${JSON.stringify(url)})`,
  );
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(POST_PATH, join(OUTPUT_DIR, "POST.json"));
console.log(`Handed in post: ${url}`);
