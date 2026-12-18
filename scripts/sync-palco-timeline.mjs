#!/usr/bin/env node
/**
 * Extrai imagens das páginas "No palco da Cidade da Cultura" (Wix) por ano
 * e grava cópias locais em assets/galeria-palco/{ano}/.
 *
 * Uso: node scripts/sync-palco-timeline.mjs
 *      SKIP_DOWNLOAD=1 — só atualiza URLs/JSON sem baixar de novo
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_FILE = path.join(ROOT, "data", "palco-timeline.json");
const OUT_JS = path.join(ROOT, "js", "palco-timeline-data.js");
const ASSETS_ROOT = path.join(ROOT, "assets", "galeria-palco");

const SKIP_DOWNLOAD = process.env.SKIP_DOWNLOAD === "1";
const CONCURRENCY = Math.min(12, Math.max(2, Number(process.env.DOWNLOAD_CONCURRENCY || 8)));

const BASE = "https://cidadedacultura.wixsite.com/cidadedacultura/";

const GLOBAL_SKIP = new Set([
  "1e2b8b_348eca811d12409fb053f0c622c3d2f4",
  "1e2b8b_2a91154431b84147b23d516c53d72447",
  "1e2b8b_7513ce66dc024381b0b5f55f1ddbbc91",
]);

const MEDIA_RE =
  /static\.wixstatic\.com\/media\/(1e2b8b_[a-f0-9]+)(~mv2)?\.(jpg|jpeg|png|webp)/gi;

const YEAR_SOURCES = {
  2008: ["no-palco-da-cidade-da-cultura-2008"],
  2009: ["no-palco-da-cidade-da-cultura-2009"],
  2010: ["no-palco-da-cidade-da-cultura-2010"],
  2011: ["no-palco-da-cidade-da-cultura-2011"],
  2012: ["no-palco-da-cidade-da-cultura-2012", "no-palco-da-cidade-da-cultura-2012-1"],
  2013: [],
  2014: ["no-palco-da-cidade-da-cultura-2014"],
  2015: ["no-palco-da-cidade-da-cultura-2015"],
  2016: ["no-palco-da-cidade-da-cultura-2016"],
  2017: ["no-palco-da-cidade-da-cultura-2017"],
  2018: ["no-palco-da-cidade-da-cultura-2018"],
  2019: [],
  2020: [],
};

function normalizeMediaId(rawId) {
  return rawId.replace(/~mv2$/i, "");
}

function mediaFileName(mediaId, ext, mv2Suffix) {
  const id = normalizeMediaId(mediaId);
  return mv2Suffix ? `${id}~mv2.${ext}` : `${id}.${ext}`;
}

function remoteFullUrl(fileName) {
  return `https://static.wixstatic.com/media/${fileName}/v1/fill/w_1400,h_1050,al_c,q_88,usm_0.66_1.00_0.01/image.jpg`;
}

function localRelPath(year, id) {
  return `assets/galeria-palco/${year}/${id}.jpg`;
}

async function fetchHtml(slug) {
  const res = await fetch(BASE + slug, {
    headers: { "User-Agent": "CidadeDaCultura-site-sync/1.0" },
  });
  if (!res.ok) throw new Error(`${slug}: HTTP ${res.status}`);
  return res.text();
}

function extractImages(html) {
  const seen = new Set();
  const images = [];
  let match;
  MEDIA_RE.lastIndex = 0;
  while ((match = MEDIA_RE.exec(html)) !== null) {
    const id = normalizeMediaId(match[1]);
    const ext = match[3].toLowerCase();
    const wixFile = mediaFileName(match[1], ext, Boolean(match[2]));
    if (GLOBAL_SKIP.has(id) || seen.has(id)) continue;
    seen.add(id);
    images.push({ id, wixFile, remote: remoteFullUrl(wixFile) });
  }
  return images;
}

async function fileExistsNonEmpty(filePath) {
  try {
    const stat = await fs.stat(filePath);
    return stat.isFile() && stat.size > 1024;
  } catch {
    return false;
  }
}

async function downloadToFile(remoteUrl, destPath) {
  const res = await fetch(remoteUrl, {
    headers: {
      "User-Agent": "CidadeDaCultura-site-sync/1.0",
      Referer: `${BASE}no-palco-da-cidade-da-cultura-2010`,
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 512) throw new Error("arquivo muito pequeno");
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  await fs.writeFile(destPath, buf);
}

async function runPool(tasks, worker) {
  let index = 0;
  let done = 0;
  const total = tasks.length;

  async function runner() {
    while (index < tasks.length) {
      const i = index++;
      await worker(tasks[i], i);
      done++;
      if (done % 50 === 0 || done === total) {
        process.stdout.write(`\r  download: ${done}/${total}`);
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, tasks.length) }, () => runner()));
  if (total) process.stdout.write("\n");
}

async function localizeImages(years) {
  const tasks = [];
  for (const entry of years) {
    if (!entry.images?.length) continue;
    for (const img of entry.images) {
      tasks.push({ year: entry.year, img });
    }
  }

  let skipped = 0;
  let ok = 0;
  let failed = 0;

  await runPool(tasks, async ({ year, img }) => {
    const rel = localRelPath(year, img.id);
    const abs = path.join(ROOT, rel);

    if (SKIP_DOWNLOAD && (await fileExistsNonEmpty(abs))) {
      img.file = rel;
      img.url = rel;
      img.thumb = rel;
      skipped++;
      return;
    }

    if (!SKIP_DOWNLOAD && (await fileExistsNonEmpty(abs))) {
      img.file = rel;
      img.url = rel;
      img.thumb = rel;
      skipped++;
      return;
    }

    try {
      await downloadToFile(img.remote, abs);
      img.file = rel;
      img.url = rel;
      img.thumb = rel;
      ok++;
    } catch (err) {
      failed++;
      img.file = null;
      img.url = img.remote;
      img.thumb = img.remote;
      console.warn(`\n  falha ${rel}: ${err instanceof Error ? err.message : err}`);
    }
  });

  console.log(`  ok: ${ok}, já existiam: ${skipped}, falha (mantém remoto): ${failed}`);
}

async function syncYear(year, slugs) {
  if (!slugs.length) {
    return {
      year,
      available: false,
      sourceUrl: `${BASE}no-palco-da-cidade-da-cultura-${year}`,
      images: [],
    };
  }

  const merged = new Map();
  for (const slug of slugs) {
    const html = await fetchHtml(slug);
    for (const img of extractImages(html)) {
      merged.set(img.id, img);
    }
  }

  const images = [...merged.values()];
  const primarySlug = slugs[0];
  const coverRel = images[0] ? localRelPath(year, images[0].id) : null;

  return {
    year,
    available: images.length > 0,
    slug: primarySlug,
    sourceUrl: `${BASE}${primarySlug}`,
    cover: coverRel,
    imageCount: images.length,
    images,
  };
}

const intro = {
  year: 2007,
  quote: "A música sempre foi o nosso maior convite.",
  chapter: "Os primeiros acordes",
  text:
    "O sonho começou com a força de um sertão que não cala. Hoje, esta linha do tempo reúne registros do palco da Cidade da Cultura — da agenda memória aos shows que marcaram cada temporada.",
  sourceUrl: `${BASE}no-palco-da-cidade-da-cultura-2007-1`,
};

try {
  const years = [];
  for (let year = 2008; year <= 2020; year++) {
    const entry = await syncYear(year, YEAR_SOURCES[year] ?? []);
    years.push(entry);
    const status = entry.available ? `${entry.imageCount} imgs` : "sem página";
    console.log(`${year}: ${status}`);
  }

  if (!SKIP_DOWNLOAD) {
    console.log("Baixando imagens para assets/galeria-palco/ …");
    await localizeImages(years);
  } else {
    await localizeImages(years);
  }

  for (const entry of years) {
    entry.images = entry.images.filter((img) => img.file);
    entry.imageCount = entry.images.length;
    entry.available = entry.imageCount > 0;
    entry.cover = entry.images[0]?.file ?? null;
    for (const img of entry.images) {
      delete img.wixFile;
      delete img.remote;
    }
  }

  const payload = {
    title: "No palco da Cidade da Cultura",
    intro,
    assetsBase: "assets/galeria-palco",
    updatedAt: new Date().toISOString(),
    years,
  };

  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
  const json = `${JSON.stringify(payload, null, 2)}\n`;
  await fs.writeFile(OUT_FILE, json, "utf8");
  await fs.writeFile(OUT_JS, `window.CIDADE_PALCO_TIMELINE = ${JSON.stringify(payload)};\n`, "utf8");
  console.log(`OK → ${path.relative(ROOT, OUT_FILE)}`);
  console.log(`OK → ${path.relative(ROOT, OUT_JS)}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}