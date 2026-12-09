import {
  getAnimeInfo,
  getEpisode,
  getLatest,
  searchAnime,
  searchAnimesByURL
} from "animeav1-scraper";

const working = {
  getAnimeInfo: (await getAnimeInfo("one-piece"))?.title !== undefined,
  getEpisode: (await getEpisode("one-piece", 1))?.title !== undefined,
  searchAnime: Boolean((await searchAnime({
    query: "isekai",
    genres: ["Romance", "Acción", "Comedia", "Shounen"],
    statuses: ["En emisión", "Finalizado", "Próximamente"],
    types: ["TV Anime", "OVA", "Película", "ONA", "Especial"],
    order: "Predeterminado",
    page: 2
  }))?.media?.length || 0 > 0),
  searchAnimesByURL: Boolean((await searchAnimesByURL("https://animeav1.com/catalogo?search=isekai&page=2"))?.media?.length || 0 > 0),
  getLatest: Boolean((await getLatest())?.length || 0 > 0)
};

console.info(working);
