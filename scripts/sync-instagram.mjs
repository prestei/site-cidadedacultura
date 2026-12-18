#!/usr/bin/env node
/**
 * Busca posts na API da Meta e grava data/instagram.json (site estático).
 *
 * Uso:
 *   INSTAGRAM_ACCESS_TOKEN=... INSTAGRAM_USER_ID=... node scripts/sync-instagram.mjs
 *
 * Token: Meta App Dashboard → Instagram → API setup → Generate token (válido ~60 dias).
 * ID: graph.instagram.com/me?fields=id&access_token=TOKEN
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildFeedResponse, fetchInstagramFeed } from "../lib/instagram-feed.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_FILE = path.join(ROOT, "data", "instagram.json");

const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
const userId = process.env.INSTAGRAM_USER_ID;
const limit = Number(process.env.INSTAGRAM_FEED_LIMIT || 12);

if (!accessToken || !userId) {
  console.error("Defina INSTAGRAM_ACCESS_TOKEN e INSTAGRAM_USER_ID.");
  process.exit(1);
}

try {
  const { posts } = await fetchInstagramFeed({ accessToken, userId, limit });
  const payload = buildFeedResponse(posts, { source: "instagram_sync" });
  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
  await fs.writeFile(OUT_FILE, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(`OK: ${posts.length} posts → ${path.relative(ROOT, OUT_FILE)}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}