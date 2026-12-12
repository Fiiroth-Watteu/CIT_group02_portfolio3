
import type {
  Person,
  PersonSearchResult,
  PersonCoPlayer,
  PersonWord,
} from '../models/person';

import type { Page } from '../models/page';

// Base URL of our backend API.
const API_BASE_URL = 'http://localhost:3000/api';

// Fetch the full information of one person using their IMDb ID.
export async function getPersonById(nconst: string): Promise<Person> {
  const response = await fetch(
    `${API_BASE_URL}/persons/${encodeURIComponent(nconst)}`
  );

  // Check whether the backend returned a successful response.
  if (!response.ok) {
    throw new Error(
      response.status === 404
        ? 'Person not found.'
        : 'Could not load person information.'
    );
  }

  // Convert the JSON response into a Person object.
  const data: Person = await response.json();

  return data;
}

// Search for persons by name.
// The backend returns a paginated list of matching persons.
export async function searchPersons(
  name: string,
  limit = 20,
  offset = 0
): Promise<Page<PersonSearchResult>> {
  const params = new URLSearchParams({
    name,
    limit: String(limit),
    offset: String(offset),
  });

  const response = await fetch(
    `${API_BASE_URL}/persons?${params.toString()}`
  );

  // Check whether the backend returned a successful response.
  if (!response.ok) {
    throw new Error(
      response.status === 400
        ? 'Please provide a person name to search.'
        : 'Could not search for persons.'
    );
  }

  // Convert the JSON response into a paginated list of persons.
  const data: Page<PersonSearchResult> = await response.json();

  return data;
}

// Fetch the people who have worked with the selected person.
// The backend returns a paginated list of co-players.
export async function getPersonCoPlayers(
  nconst: string,
  limit = 20,
  offset = 0
): Promise<Page<PersonCoPlayer>> {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });

  const response = await fetch(
    `${API_BASE_URL}/persons/${encodeURIComponent(nconst)}/co-players?${params.toString()}`
  );

  // Check whether the backend returned a successful response.
  if (!response.ok) {
    throw new Error(
      response.status === 404
        ? 'Person not found.'
        : 'Could not load co-players.'
    );
  }

  // Convert the JSON response into a paginated list of co-players.
  const data: Page<PersonCoPlayer> = await response.json();

  return data;
}

// Fetch words associated with the titles a person is involved in.
// The backend returns a paginated list of words and their frequencies.
export async function getPersonWords(
  nconst: string,
  limit = 20,
  offset = 0
): Promise<Page<PersonWord>> {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });

  const response = await fetch(
    `${API_BASE_URL}/persons/${encodeURIComponent(nconst)}/words?${params.toString()}`
  );

  // Check whether the backend returned a successful response.
  if (!response.ok) {
    throw new Error(
      response.status === 404
        ? 'Person not found.'
        : 'Could not load person words.'
    );
  }

  // Convert the JSON response into a paginated list of words.
  const data: Page<PersonWord> = await response.json();

  return data;
}
