
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';

import type { PersonSearchResult } from '../models/person';
import type { Page } from '../models/page';

import { searchPersons } from '../services/persons';
import { formatPersonYear, formatNameRating } from '../utils/personHelpers';

import Pagination from './Pagination';

// Props received by the PersonSearchResults component.
interface PersonSearchResultsProps {
  query: string;
}

function PersonSearchResults({ query }: PersonSearchResultsProps) {
  // Store the search results and the current loading/error states.
  const [page, setPage] = useState<Page<PersonSearchResult> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch persons from the backend using the search query and pagination values.
  const loadPage = useCallback(
    async (limit = 20, offset = 0) => {
      // Do not search when the query is empty.
      if (!query.trim()) {
        setPage(null);
        setError(null);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const result = await searchPersons(query, limit, offset);
        setPage(result);
      } catch (err) {
        // Show an error message if the request fails.
        setError(
          err instanceof Error
            ? err.message
            : 'Something went wrong while searching.'
        );
        setPage(null);
      } finally {
        setLoading(false);
      }
    },
    [query]
  );

  // Fetch persons whenever the search query changes.
  useEffect(() => {
    loadPage();
  }, [loadPage]);

  // Load another page when the user clicks Previous or Next.
  function handlePageChange(url: string) {
    // Read the limit and offset values from the pagination URL.
    const pageUrl = new URL(url, 'http://localhost');

    const limit = Number(pageUrl.searchParams.get('limit')) || 20;
    const offset = Number(pageUrl.searchParams.get('offset')) || 0;

    loadPage(limit, offset);
  }

  return (
    <section className="person-search-results">
      <h2>Person Search Results</h2>

      {/* Show a message while the backend request is running. */}
      {loading && <p>Loading persons...</p>}

      {/* Show an error message if the request fails. */}
      {error && <p role="alert">{error}</p>}

      {/* Show a message when the search returns no persons. */}
      {!loading && !error && page && page.items.length === 0 && (
        <p>No persons found.</p>
      )}

      {/* Display the persons returned by the backend. */}
      {page && page.items.length > 0 && (
        <>
          <ul>
            {page.items.map((person) => {
              // Extract the IMDb person ID from the API URL.
              const nconst = person.url.substring(
                person.url.lastIndexOf('/') + 1
              );

              return (
                <li key={nconst}>
                  <h3>
                    <Link to={`/persons/${encodeURIComponent(nconst)}`}>
                      {person.primary_name}
                    </Link>
                  </h3>

                  <p>
                    Birth year: {formatPersonYear(person.birth_year)}
                  </p>

                  <p>
                    Death year: {formatPersonYear(person.death_year)}
                  </p>

                  <p>
                    Name rating: {formatNameRating(person.name_rating)}
                  </p>
                </li>
              );
            })}
          </ul>

          {/* Reuse the existing pagination component. */}
          <Pagination
            prev={page.prev}
            next={page.next}
            loading={loading}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </section>
  );
}

export default PersonSearchResults;
