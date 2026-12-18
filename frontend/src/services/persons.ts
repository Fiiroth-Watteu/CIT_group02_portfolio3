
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

// Check whether a person is already bookmarked by the logged-in user.
export async function getPersonBookmarks(
  userId: number,
  nconst: string,
  token: string
): Promise<boolean> {
  // Start by requesting the first page of bookmarks (maximum 100).
  let pageUrl: string | null =
    `${API_BASE_URL}/users/${userId}/person-bookmarks?limit=100&offset=0`;

  // Continue checking pages until the person is found or there are no more pages.
  while (pageUrl) {
    const response = await fetch(pageUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Could not load person bookmarks.');
    }

    const data: Page<{
      url: string;
      person: {
        url: string;
        primary_name: string;
      };
    }> = await response.json();

    // Check whether the current person exists in this page.
    const isBookmarked = data.items.some(
      (bookmark) => bookmark.person.url === `/api/persons/${nconst}`
    );

    if (isBookmarked) {
      return true;
    }

    // Move to the next page if one exists.
    pageUrl = data.next
      ? new URL(data.next, 'http://localhost:3000').toString()
      : null;
  }

  return false;
}

// Add a person to the logged-in user's bookmarks.
export async function addPersonBookmark(
  userId: number,
  nconst: string,
  token: string
): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/users/${userId}/person-bookmarks`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        person: `/api/persons/${nconst}`,
      }),
    }
  );

  if (!response.ok) {
    throw new Error('Could not add person bookmark.');
  }
}

// Remove a person from the logged-in user's bookmarks.
export async function removePersonBookmark(
  userId: number,
  nconst: string,
  token: string
): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/users/${userId}/person-bookmarks/${nconst}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error('Could not remove person bookmark.');
  }
}
