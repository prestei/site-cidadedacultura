import { buildFeedResponse, fetchInstagramFeed } from "../../lib/instagram-feed.mjs";

const CACHE_SECONDS = 60 * 60;

export default async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Accept",
      },
    });
  }

  if (req.method !== "GET") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const accessToken = Netlify.env.get("INSTAGRAM_ACCESS_TOKEN");
  const userId = Netlify.env.get("INSTAGRAM_USER_ID");
  const limit = Number(Netlify.env.get("INSTAGRAM_FEED_LIMIT") || 12);

  if (!accessToken || !userId) {
    return new Response(
      JSON.stringify({
        error: "instagram_not_configured",
        message: "Defina INSTAGRAM_ACCESS_TOKEN e INSTAGRAM_USER_ID no Netlify.",
      }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    const { posts } = await fetchInstagramFeed({ accessToken, userId, limit });
    return new Response(JSON.stringify(buildFeedResponse(posts)), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": `public, max-age=${CACHE_SECONDS}, stale-while-revalidate=86400`,
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    console.error("[netlify/instagram]", error);
    return new Response(
      JSON.stringify({
        error: "instagram_fetch_failed",
        message: error instanceof Error ? error.message : "Falha ao buscar posts",
      }),
      { status: 502, headers: { "Content-Type": "application/json" } }
    );
  }
};

export const config = {
  path: "/api/instagram",
};