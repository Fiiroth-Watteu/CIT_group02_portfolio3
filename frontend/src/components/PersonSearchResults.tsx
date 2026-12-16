
import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import type { PersonSearchResult } from '../models/person';
import type { Page } from '../models/page';

import { searchPersons } from '../services/persons';
import { formatPersonYear, formatNameRating } from '../utils/personHelpers';

// Props received by the PersonSearchResults component.
interface PersonSearchResultsProps {
  q: string;
}

// Store the search results and the current loading/error states.
interface PersonSearchState {
  query: string;
  page: Page<PersonSearchResult> | null;
  loading: boolean;
  error: string | null;
}

function PersonSearchResults({ q }: PersonSearchResultsProps) {
  // Store the search results and the current loading/error states.
  const [searchState, setSearchState] = useState<PersonSearchState>({
    query: '',
    page: null,
    loading: false,
    error: null,
  });

  // Use results only when they belong to the current search query.
  const page = searchState.query === q ? searchState.page : null;
  const error = searchState.query === q ? searchState.error : null;

  // A new query is loading until its first results are received.
  const loading =
    q.trim() !== '' &&
    (searchState.query !== q || searchState.loading);

  // Fetch the first five persons whenever the search query changes.
  useEffect(() => {
    // Do not search when the query is empty.
    if (!q.trim()) {
      return;
    }

    // Prevent an older request from updating the state after the query changes.
    let ignore = false;

    async function fetchPersons() {
      try {
        // Fetch the first five persons.
        const result = await searchPersons(q, 5, 0);

        if (!ignore) {
          setSearchState({
            query: q,
            page: result,
            loading: false,
            error: null,
          });
        }
      } catch (err) {
        // Show an error message if the request fails.
        if (!ignore) {
          setSearchState({
            query: q,
            page: null,
            loading: false,
            error:
              err instanceof Error
                ? err.message
                : 'Something went wrong while searching.',
          });
        }
      }
    }

    fetchPersons();

    return () => {
      ignore = true;
    };
  }, [q]);

  // Load the next five persons when the user clicks Show more.
  async function handleShowMore() {
    // Do not load more results if there is no next page or a request is running.
    if (!page?.next || loading) {
      return;
    }

    // Read the limit and offset values from the next-page URL.
    const pageUrl = new URL(page.next, 'http://localhost');

    const limit = Number(pageUrl.searchParams.get('limit')) || 5;
    const offset = Number(pageUrl.searchParams.get('offset')) || page.items.length;

    try {
      setSearchState((previousState) => ({
        ...previousState,
        loading: true,
        error: null,
      }));

      // Fetch the next five persons.
      const result = await searchPersons(q, limit, offset);

      setSearchState((previousState) => {
        // Do not update results if the user has started another search.
        if (previousState.query !== q || !previousState.page) {
          return previousState;
        }

        return {
          query: q,
          page: {
            ...result,
            // Keep the existing persons and append the new persons.
            items: [...previousState.page.items, ...result.items],
          },
          loading: false,
          error: null,
        };
      });
        } catch (err) {
      // Show an error message if loading more persons fails.
      setSearchState((previousState) => {
        // Ignore errors from an older search query.
        if (previousState.query !== q) {
          return previousState;
        }

        return {
          ...previousState,
          loading: false,
          error:
            err instanceof Error
              ? err.message
              : 'Something went wrong while loading more persons.',
        };
      });

    }
    }

  return (
    <section className="person-search-results">
      <div className="mb-4">
        <h2 className="fw-bold mb-2">Person Search Results</h2>

        {q.trim() && (
          <p className="text-muted mb-0">
            Showing results for <strong>"{q}"</strong>
          </p>
        )}
      </div>

      {/* Show a message while the backend request is running. */}
      {loading && !page && (
        <div className="alert alert-info" role="status">
          Loading persons...
        </div>
      )}

      {/* Show an error message if the request fails. */}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {!q.trim() && (
        <div className="alert alert-secondary">
          Enter a person's name in the search bar to find people.
        </div>
      )}

      {/* Show a message when the search returns no persons. */}
      {!loading && !error && page && page.items.length === 0 && (
        <div className="alert alert-warning">
          No persons found. Try searching with another name.
        </div>
      )}

      {/* Display the persons returned by the backend. */}
      {page && page.items.length > 0 && (
        <>
          <div className="row row-cols-1 row-cols-md-2 g-3">
            {page.items.map((person) => {
              // Extract the IMDb person ID from the API URL.
              const nconst = person.url.substring(
                person.url.lastIndexOf('/') + 1
              );

              return (
                <div className="col" key={nconst}>
                  <div className="card h-100 shadow-sm">
                    <div className="card-body">
                      <h5 className="card-title fw-bold mb-3">
                        <Link
                          to={`/persons/${encodeURIComponent(nconst)}`}
                          className="text-decoration-none"
                        >
                          {person.primary_name}
                        </Link>
                      </h5>

                      <p className="card-text mb-2">
                        <strong>Birth year:</strong>{' '}
                        {formatPersonYear(person.birth_year)}
                      </p>

                      <p className="card-text mb-2">
                        <strong>Death year:</strong>{' '}
                        {formatPersonYear(person.death_year)}
                      </p>

                      <p className="card-text mb-0">
                        <strong>Name rating:</strong>{' '}
                        {formatNameRating(person.name_rating)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Show the Show more button only when another page is available. */}
          {page.next && (
            <div className="text-center mt-4">
              <button
                type="button"
                className="btn btn-outline-primary"
                onClick={handleShowMore}
                disabled={loading}
              >
                {loading ? 'Loading...' : 'Show more'}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default PersonSearchResults;
