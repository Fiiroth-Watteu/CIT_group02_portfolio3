
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import ImagesFor from './ImagesFor';
import Pagination from './Pagination';
import type { Person, PersonCoPlayer, PersonWord } from '../models/person';
import type { Page } from '../models/page';
import { useAuth } from '../context/AuthContext';
import {
  formatPersonYear,
  formatNameRating,
} from '../utils/personHelpers';
import {
  getPersonById,
  getPersonCoPlayers,
  getPersonWords,
  getPersonBookmarks,
  addPersonBookmark,
  removePersonBookmark,
} from '../services/persons';

interface PersonPageProps {
  nconst: string;
}

// Number of items displayed on each page.
const PAGE_SIZE = 10;

// Extract the pagination parameters from the backend's page URL.
function getPageParams(url: string): { limit: number; offset: number } {
  const parsedUrl = new URL(url, 'http://localhost');

  return {
    limit: Number(parsedUrl.searchParams.get('limit')) || PAGE_SIZE,
    offset: Number(parsedUrl.searchParams.get('offset')) || 0,
  };
}

function PersonPage({ nconst }: PersonPageProps) {
  const { user, token } = useAuth();

  const [person, setPerson] = useState<Person | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // State for the co-players section.
  const [coPlayers, setCoPlayers] = useState<PersonCoPlayer[]>([]);
  const [coPlayersPage, setCoPlayersPage] = useState<Page<PersonCoPlayer> | null>(null);
  const [coPlayersLoading, setCoPlayersLoading] = useState(false);
  const [coPlayersError, setCoPlayersError] = useState('');

  // State for the word frequencies section.
  const [words, setWords] = useState<PersonWord[]>([]);
  const [wordsPage, setWordsPage] = useState<Page<PersonWord> | null>(null);
  const [wordsLoading, setWordsLoading] = useState(false);
  const [wordsError, setWordsError] = useState('');

  // State for the person's bookmark.
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [bookmarkError, setBookmarkError] = useState('');

  // Load the selected person's information from our backend API.
  useEffect(() => {
    async function fetchPerson() {
      try {
        setLoading(true);
        setError('');

        const data = await getPersonById(nconst);
        setPerson(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Something went wrong.'
        );
      } finally {
        setLoading(false);
      }
    }

    fetchPerson();
  }, [nconst]);

  // Load co-players for the selected person.
  async function fetchCoPlayers(limit = PAGE_SIZE, offset = 0) {
    try {
      setCoPlayersLoading(true);
      setCoPlayersError('');

      const data = await getPersonCoPlayers(nconst, limit, offset);

      setCoPlayers(data.items);
      setCoPlayersPage(data);
    } catch (err) {
      setCoPlayersError(
        err instanceof Error ? err.message : 'Could not load co-players.'
      );
    } finally {
      setCoPlayersLoading(false);
    }
  }

  // Load word frequencies for the selected person.
  async function fetchWords(limit = PAGE_SIZE, offset = 0) {
    try {
      setWordsLoading(true);
      setWordsError('');

      const data = await getPersonWords(nconst, limit, offset);

      setWords(data.items);
      setWordsPage(data);
    } catch (err) {
      setWordsError(
        err instanceof Error ? err.message : 'Could not load person words.'
      );
    } finally {
      setWordsLoading(false);
    }
  }

  // Load the first page of both sections when the selected person changes.
  useEffect(() => {
    setCoPlayers([]);
    setCoPlayersPage(null);
    setWords([]);
    setWordsPage(null);

    fetchCoPlayers();
    fetchWords();
  }, [nconst]);

  // Check whether the selected person is already bookmarked.
  useEffect(() => {
    let cancelled = false;

    async function checkBookmark() {
      setIsBookmarked(false);
      setBookmarkError('');

      if (!user || !token) {
        setBookmarkLoading(false);
        return;
      }

      try {
        setBookmarkLoading(true);

        const bookmarked = await getPersonBookmarks(
          user.id,
          nconst,
          token
        );

        if (!cancelled) {
          setIsBookmarked(bookmarked);
        }
      } catch (err) {
        if (!cancelled) {
          setBookmarkError(
            err instanceof Error
              ? err.message
              : 'Could not check bookmark status.'
          );
        }
      } finally {
        if (!cancelled) {
          setBookmarkLoading(false);
        }
      }
    }

    checkBookmark();

    return () => {
      cancelled = true;
    };
  }, [user, token, nconst]);

  // Add or remove the selected person from the user's bookmarks.
  async function handleBookmarkClick() {
    if (!user || !token) return;

    try {
      setBookmarkLoading(true);
      setBookmarkError('');

      if (isBookmarked) {
        await removePersonBookmark(user.id, nconst, token);
        setIsBookmarked(false);
      } else {
        await addPersonBookmark(user.id, nconst, token);
        setIsBookmarked(true);
      }
    } catch (err) {
      setBookmarkError(
        err instanceof Error
          ? err.message
          : 'Could not update person bookmark.'
      );
    } finally {
      setBookmarkLoading(false);
    }
  }

  // Handle pagination for co-players.
  function handleCoPlayersPageChange(url: string) {
    const { limit, offset } = getPageParams(url);
    fetchCoPlayers(limit, offset);
  }

  // Handle pagination for word frequencies.
  function handleWordsPageChange(url: string) {
    const { limit, offset } = getPageParams(url);
    fetchWords(limit, offset);
  }

  if (loading) {
    return <p className="text-center mt-5">Loading person information...</p>;
  }

  if (error) {
    return <div className="alert alert-danger m-4">{error}</div>;
  }

  if (!person) {
    return <p className="text-center mt-5">No person information available.</p>;
  }

  return (
    <div className="container mt-5">
      <div className="card shadow-sm">
        <div className="card-body p-4">
          <h1 className="card-title mb-4">{person.primary_name}</h1>

          <p>
            <strong>Birth year:</strong>{' '}
            {formatPersonYear(person.birth_year)}
          </p>

          <p>
            <strong>Death year:</strong>{' '}
            {formatPersonYear(person.death_year)}
          </p>

          <p>
            <strong>Name rating:</strong>{' '}
            {formatNameRating(person.name_rating)}
          </p>

          {user && (
            <div className="mb-3">
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleBookmarkClick}
                disabled={bookmarkLoading}
              >
                {bookmarkLoading
                  ? 'Please wait...'
                  : isBookmarked
                    ? 'Remove Bookmark'
                    : 'Add Bookmark'}
              </button>

              {bookmarkError && (
                <div className="alert alert-danger mt-2">
                  {bookmarkError}
                </div>
              )}
            </div>
          )}

          <hr />

          <h5 className="mb-3">Profile Pictures</h5>

          {/* Fetch and display this person's pictures from TMDB. */}
          <ImagesFor imdbId={nconst} />

          <hr />

          {/* Display co-players and word frequencies side by side. */}
          <div className="row g-4">

            {/* Left column: Co-players. */}
            <div className="col-12 col-md-6">
              <h5 className="mb-3">Co-players</h5>

              {coPlayersLoading && <p>Loading co-players...</p>}

              {coPlayersError && (
                <div className="alert alert-danger">{coPlayersError}</div>
              )}

              {!coPlayersLoading && !coPlayersError && coPlayers.length === 0 && (
                <p>No co-players found.</p>
              )}

              {!coPlayersLoading && coPlayers.length > 0 && (
                <>
                  <ul>
                    {coPlayers.map((coPlayer) => (
                      <li key={coPlayer.url}>
                        <Link to={`/persons/${coPlayer.url.split('/').pop()}`}>
                          {coPlayer.primary_name}
                        </Link>
                        {' — worked together '}
                        {coPlayer.frequency} times
                      </li>
                    ))}
                  </ul>

                  {coPlayersPage && (
                    <Pagination
                      prev={coPlayersPage.prev}
                      next={coPlayersPage.next}
                      loading={coPlayersLoading}
                      onPageChange={handleCoPlayersPageChange}
                    />
                  )}
                </>
              )}
            </div>

            {/* Right column: Person words. */}
            <div className="col-12 col-md-6">
              <h5 className="mb-3">Person words</h5>

              {wordsLoading && <p>Loading word frequencies...</p>}

              {wordsError && (
                <div className="alert alert-danger">{wordsError}</div>
              )}

              {!wordsLoading && !wordsError && words.length === 0 && (
                <p>No word frequencies found.</p>
              )}

              {!wordsLoading && words.length > 0 && (
                <>
                  <ul>
                    {words.map((item) => (
                      <li key={item.word}>
                        {item.word} — {item.frequency}
                      </li>
                    ))}
                  </ul>

                  {wordsPage && (
                    <Pagination
                      prev={wordsPage.prev}
                      next={wordsPage.next}
                      loading={wordsLoading}
                      onPageChange={handleWordsPageChange}
                    />
                  )}
                </>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default PersonPage;
