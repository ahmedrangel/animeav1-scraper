import { load } from "cheerio";
import { getQuery, withQuery } from "ufo";
import type { PartialAnimeData, SearchAnimeResults } from "../../types";
import { animeav1URL, getSvelteData } from "../helpers";

export const executeSearch = (searchData: string, currentURL: string): SearchAnimeResults => {
  const $ = load(searchData);

  const search: SearchAnimeResults = {
    currentPage: 1,
    hasNextPage: false,
    previousPage: null,
    nextPage: null,
    totalPages: 0,
    totalResults: 0,
    media: []
  };

  const { results, pagination } = getSvelteData($) || {};
  const mediaMap: PartialAnimeData[] | undefined = results?.map((item) => ({
    id: item.id,
    title: item.title,
    cover: item.cover,
    synopsis: item.synopsis,
    slug: item.slug,
    type: item.category as PartialAnimeData["type"],
    url: `${animeav1URL}/media/${item.slug}`
  }));
  if (mediaMap?.length) search.media.push(...mediaMap);
  const { currentPage, totalPages, totalRecords } = pagination || {};
  search.totalPages = totalPages || 1;
  search.nextPage = currentPage && currentPage < (totalPages || 1) ? withQuery(currentURL, { page: (currentPage ? Number(currentPage) + 1 : 2) }) : null;
  search.previousPage = totalPages && currentPage && currentPage > 1 && totalPages >= currentPage ? withQuery(currentURL, { page: (currentPage ? Number(currentPage) - 1 : 1) }) : null;
  const pageFromQuery = search.nextPage ? Number(getQuery(search.nextPage)?.page) : search.previousPage ? Number(getQuery(search.previousPage)?.page) : null;
  const isNextPage = search.nextPage && pageFromQuery;
  const isPreviousPage = search.previousPage && pageFromQuery;
  const inferredPage = isNextPage ? pageFromQuery - 1 : isPreviousPage ? pageFromQuery + 1 : null;
  search.currentPage = inferredPage || 1;
  search.hasNextPage = search.nextPage ? true : false;
  search.totalResults = totalRecords || 0;
  return search;
};
