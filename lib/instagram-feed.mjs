const MEDIA_FIELDS =
  "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url,thumbnail_url}";

export function normalizeInstagramItems(items) {
  if (!Array.isArray(items)) return [];

  return items
    .map((item) => {
      if (!item) return null;

      let image = item.media_url;

      if (item.media_type === "VIDEO") {
        image = item.thumbnail_url || item.media_url;
      } else if (item.media_type === "CAROUSEL_ALBUM" && item.children?.data?.length) {
        const first =
          item.children.data.find((child) => child.media_type === "IMAGE") || item.children.data[0];
        image = first?.media_url || first?.thumbnail_url;
      }

      if (!image || !item.permalink) return null;

      const rawCaption = typeof item.caption === "string" ? item.caption.trim() : "";
      const caption = rawCaption.split("\n")[0].slice(0, 140);

      return {
        id: item.id,
        permalink: item.permalink,
        image,
        alt: caption || "Publicação no Instagram da Cidade da Cultura",
        caption,
        mediaType: item.media_type,
        timestamp: item.timestamp || null,
      };
    })
    .filter(Boolean);
}

export async function fetchInstagramFeed({ accessToken, userId, limit = 12, graphVersion = "v21.0" }) {
  if (!accessToken || !userId) {
    throw new Error("INSTAGRAM_ACCESS_TOKEN e INSTAGRAM_USER_ID são obrigatórios");
  }

  const url = new URL(`https://graph.instagram.com/${graphVersion}/${userId}/media`);
  url.searchParams.set("fields", MEDIA_FIELDS);
  url.searchParams.set("limit", String(Math.min(Math.max(limit, 1), 25)));
  url.searchParams.set("access_token", accessToken);

  const response = await fetch(url);
  const bodyText = await response.text();

  if (!response.ok) {
    throw new Error(`Instagram API ${response.status}: ${bodyText}`);
  }

  let payload;
  try {
    payload = JSON.parse(bodyText);
  } catch {
    throw new Error("Resposta inválida da Instagram API");
  }

  return {
    posts: normalizeInstagramItems(payload.data),
    paging: payload.paging || null,
  };
}

export function buildFeedResponse(posts, { source = "instagram_api" } = {}) {
  return {
    updatedAt: new Date().toISOString(),
    source,
    posts,
  };
}