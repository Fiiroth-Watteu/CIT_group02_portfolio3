import type { Page } from '../models/page';
import type { TitleSearchResult, SearchMode, Title } from '../models/title';

// Searches titles through the backend: GET /api/titles?q=...&mode=...&limit=...&offset=...
// Covers exact-match (1-D.11), best-match (1-D.12) and weighted search (1-D.14).
// The result is one page of items plus prev/next URLs (same paging format as the backend, 2-C.6).
export async function searchTitles(
  q: string,
  mode: SearchMode = 'weighted',
  limit = 20,
  offset = 0,
  token: string | null = null
): Promise<Page<TitleSearchResult>> {
  // URLSearchParams encodes the values, so spaces and special characters in q are safe.
  const params = new URLSearchParams({
    q,
    mode,
    limit: String(limit),
    offset: String(offset),
  });

  const headers: HeadersInit = {};
  if(token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // Relative URL: the Vite proxy forwards /api to the backend, so no hardcoded host or port.
  const response = await fetch(`/api/titles?${params}`, {headers});

  // The service only fetches data; the component decides how to show the error.
  if (!response.ok) {
    throw new Error('Could not search for titles.');
  }

  return response.json();
}

// Fetches one title: GET /api/titles/{tconst}. Used for the featured titles on the main page.
export async function getTitle(tconst: string): Promise<Title> {
  const response = await fetch(`/api/titles/${encodeURIComponent(tconst)}`);

  if (!response.ok) {
    throw new Error('Could not load the title.');
  }

  return response.json();
}