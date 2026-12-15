import type { Page } from '../models/page';
import type { TitleSearchResult, SearchMode } from '../models/title';

export async function searchTitles(
  q: string,
  mode: SearchMode = 'weighted',
  limit = 20,
  offset = 0
): Promise<Page<TitleSearchResult>> {
  const params = new URLSearchParams({
    q,
    mode,
    limit: String(limit),
    offset: String(offset),
  });

  const response = await fetch(`/api/titles?${params}`);

  if (!response.ok) {
    throw new Error('Could not search for titles.');
  }

  return response.json();
}