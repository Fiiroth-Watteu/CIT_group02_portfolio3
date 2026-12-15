// Represents the short title information used in lists and search results.
export interface TitleSummary {
  url: string;
  primary_title: string;
  start_year: number | null;
}

// One item in GET /api/titles?q=... (rank only in weighted/best mode)
export interface TitleSearchResult extends TitleSummary {
  rank?: number;
}

// Represents the complete title information returned by
// GET /api/titles/:tconst.
export interface Title extends TitleSummary {
  type: string;
  original_title: string;
  is_adult: boolean;
  end_year: number | null;
  runtime: number | null;
  plot: string | null;
  poster: string | null;
  genres: string[];
  avg_rating: number | null;
  votes: number | null;
  similar: string;
  actors: string;
}

export type SearchMode = 'weighted' | 'best' | 'exact' | 'simple';