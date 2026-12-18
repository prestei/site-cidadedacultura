import { buildFeedResponse, fetchInstagramFeed } from "../lib/instagram-feed.mjs";

const CACHE_SECONDS = 60 * 60;

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Accept");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  const userId = process.env.INSTAGRAM_USER_ID;
  const limit = Number(process.env.INSTAGRAM_FEED_LIMIT || 12);

  if (!accessToken || !userId) {
    return res.status(503).json({
      error: "instagram_not_configured",
      message: "Defina INSTAGRAM_ACCESS_TOKEN e INSTAGRAM_USER_ID no ambiente.",
    });
  }

  try {
    const { posts } = await fetchInstagramFeed({ accessToken, userId, limit });
    res.setHeader("Cache-Control", `public, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=86400`);
    return res.status(200).json(buildFeedResponse(posts));
  } catch (error) {
    console.error("[api/instagram]", error);
    return res.status(502).json({
      error: "instagram_fetch_failed",
      message: error instanceof Error ? error.message : "Falha ao buscar posts",
    });
  }
}