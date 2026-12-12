// Represents the short person information used in lists
// and search results returned by the backend API.
export interface PersonSummary {
  url: string;
  primary_name: string;
}

// Represents a person item returned by the person search endpoint.
// It extends PersonSummary because it also contains the basic person fields.
export interface PersonSearchResult extends PersonSummary {
  birth_year: number | null;
  death_year: number | null;
  name_rating: number | null;
}

// Represents the full person information returned by
// GET /api/persons/:nconst in our backend API.

export interface Person {
  // Relative API URL identifying this person.
  url: string;

  // Person's primary name.
  primary_name: string;

  // Birth and death years can be null if the information is unknown.
  birth_year: number | null;
  death_year: number | null;

  // Name rating can also be null if no rating is available.
  name_rating: number | null;

  // Relative API URLs for related person information.
  co_players: string;
  words: string;
}
// Represents a person who has worked with the selected person.
// Used by the co-players endpoint.
export interface PersonCoPlayer extends PersonSummary {
  frequency: number;
}

// Represents a word associated with the titles a person is involved in.
// Used by the person's words endpoint.
export interface PersonWord {
  word: string;
  frequency: number;
}