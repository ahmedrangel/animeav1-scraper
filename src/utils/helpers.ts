import { $fetch, type FetchOptions } from "ofetch";
import type { CheerioAPI } from "cheerio";
import type { SvelteCatalogData, SvelteData } from "../types";

export const animeav1URL = "https://animeav1.com";
export const animeav1CDN = "https://cdn.animeav1.com";

const fetchAnimeAV1 = async (
  path: string = "",
  options?: FetchOptions<any>
) => {
  return $fetch.raw<string>(path, {
    baseURL: animeav1URL,
    ...options
  }).catch(() => null);
};

export const callAnimeAV1 = Object.assign(
  async (path: string = "", options?: FetchOptions<any>): Promise<string | null> => {
    const response = await fetchAnimeAV1(path, options);
    return response?._data ?? null;
  },
  {
    raw: fetchAnimeAV1
  }
);

const getEnum = (array: readonly string[]) => {
  return Object.fromEntries(
    array.map(item => [item, item.toLowerCase().replace(/\s+/g, "-").normalize("NFD").replace(/[^\w-]+/g, "")])
  );
};

export const AnimeGenres = ["Acción", "Aventura", "Ciencia Ficción", "Comedia", "Deportes", "Drama", "Fantasía", "Misterio", "Recuentos de la Vida", "Romance", "Seinen", "Shoujo", "Shounen", "Sobrenatural", "Suspenso", "Terror", "Antropomórfico", "Artes Marciales", "Carreras", "Detectives", "Ecchi", "Elenco Adulto", "Escolares", "Espacial", "Gore", "Gourmet", "Harem", "Histórico", "Idols (Hombre)", "Idols (Mujer)", "Infantil", "Isekai", "Josei", "Juegos Estrategia", "Mahou Shoujo", "Mecha", "Militar", "Mitología", "Música", "Parodia", "Psicológico", "Samurai", "Shoujo Ai", "Shounen Ai", "Superpoderes", "Vampiros"] as const;

export const AnimeStatuses = ["En emisión", "Finalizado", "Próximamente"] as const;
export const AnimeTypes = ["OVA", "ONA", "TV Anime", "Película", "Especial"] as const;
export const FilterOrderTypes = ["Predeterminado", "Puntuación", "Populares", "Título", "Últimos Agregados", "Últimos Estrenos"] as const;

export const FilterOrderEnum = {
  "Predeterminado": "default",
  "Puntuación": "score",
  "Populares": "popular",
  "Título": "title",
  "Últimos Agregados": "latest_added",
  "Últimos Estrenos": "latest_released"
};

export const AnimeTypeEnum = getEnum(AnimeTypes);

export const AnimeStatusEnum = {
  "En emisión": "emision",
  "Finalizado": "finalizado",
  "Próximamente": "proximamente"
};

export const AnimeGenreEnum = getEnum(AnimeGenres);

export const getSvelteData = ($: CheerioAPI) => {
  const script = $("script").map((_, el) => $(el).html()).get().find(script => script?.includes("data:{media:") || script?.includes("data:{results:"));
  if (!script) return null;
  const marker = script.includes("data:{media:") ? "data:{media:" : "data:{results:";
  const objectStart = script.indexOf("{", script.indexOf(marker) + "data:".length);

  if (marker === "data:{results:") {
    const resultsIndex = script.indexOf("results:[", objectStart);
    if (resultsIndex === -1) return null;
    const resultsStart = resultsIndex + "results:".length;
    const resultsEnd = script.indexOf("],total:", resultsStart);
    if (resultsEnd === -1) return null;
    const paginationIndex = script.indexOf("pagination:{", resultsEnd);
    if (paginationIndex === -1) return null;
    const paginationStart = paginationIndex + "pagination:".length;
    const paginationEnd = script.indexOf("}", paginationStart);
    if (paginationEnd === -1) return null;

    const categories: Record<string, string> = {};
    for (const [, key, name] of script.slice(0, objectStart).matchAll(/([A-Za-z_$][\w$]*)\.name=("(?:\\.|[^"\\])*");/g)) {
      categories[key] = JSON.parse(name);
    }

    const results = script.slice(resultsStart, resultsEnd + 1)
      .replace(/category:([A-Za-z_$][\w$]*)(?=[,}])/g, (match, key: string) => categories[key] ? `category:${JSON.stringify(categories[key])}` : match)
      .replace(/([{,])(\w+):/g, "$1\"$2\":");
    const parsedResults = JSON.parse(results) as Array<Omit<SvelteCatalogData, "id"> & { id: string, cover: string }>;
    const pagination = script.slice(paginationStart, paginationEnd + 1).replace(/([{,])(\w+):/g, "$1\"$2\":");
    return {
      results: parsedResults.map(result => ({
        ...result,
        id: Number(result.id),
        cover: `${animeav1CDN}/covers/${result.id}.jpg`
      })),
      pagination: JSON.parse(pagination)
    } as SvelteData;
  }

  const data = script.slice(objectStart, script.indexOf("},uses:", objectStart) + 1)
    .replace(/\bvoid\s+0\b/g, "null")
    .replace(/([{,])(\w+):/g, "$1\"$2\":");
  if (!data) return null;
  return JSON.parse(data) as SvelteData;
};