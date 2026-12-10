import type { SearchAnimeResults } from "../../types";
import { callAnimeAV1 } from "../helpers";
import { executeSearch } from "./executeSearch";

/** * Realiza una búsqueda de animes por una URL específica
 * @param {string} url - La URL específica para buscar animes
 * @returns {Promise<SearchAnimeResults | null>}
 * @example await searchAnimesByURL("https://animeav1.com/catalogo?search=one-piece")
 */
export const searchAnimesByURL = async (url: string): Promise<SearchAnimeResults | null> => {
  if (!url || (typeof url) !== "string") throw new Error("URL no válido o no proporcionado");
  try {
    const specificData = await callAnimeAV1(url);
    if (!specificData) return null;
    return executeSearch(specificData, url);
  }
  catch {
    return null;
  }
};
