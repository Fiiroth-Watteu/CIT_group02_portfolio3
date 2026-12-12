
import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import ImagesFor from './ImagesFor';
import Pagination from './Pagination';

import type {
  Person,
  PersonCoPlayer,
  PersonWord,
} from '../models/person';

import type { Page } from '../models/page';

import {
  getPersonById,
  getPersonCoPlayers,
  getPersonWords,
} from '../services/persons';

import {
  formatPersonYear,
  formatNameRating,
} from '../utils/personHelpers';

interface PersonPageProps {
  nconst: string;
}

function PersonPage({ nconst }: PersonPageProps) {
  // Store the selected person's information.
  const [person, setPerson] = useState<Person | null>(null);

  // Store loading and error information for the person request.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Store the current page of co-players.
  const [coPlayersPage, setCoPlayersPage] =
    useState<Page<PersonCoPlayer> | null>(null);

  const [coPlayersLoading, setCoPlayersLoading] = useState(true);
  const [coPlayersError, setCoPlayersError] = useState('');

  // Store the current page of person-related words.
  const [wordsPage, setWordsPage] =
    useState<Page<PersonWord> | null>(null);

  const [wordsLoading, setWordsLoading] = useState(true);
  const [wordsError, setWordsError] = useState('');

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

  // Load the first page of co-players when the selected person changes.
  useEffect(() => {
    async function fetchCoPlayers() {
      try {
        setCoPlayersLoading(true);
        setCoPlayersError('');
        setCoPlayersPage(null);

        const data = await getPersonCoPlayers(nconst, 5, 0);

        setCoPlayersPage(data);
      } catch (err) {
        setCoPlayersError(
          err instanceof Error
            ? err.message
            : 'Could not load co-players.'
        );
      } finally {
        setCoPlayersLoading(false);
      }
    }

    fetchCoPlayers();
  }, [nconst]);

  // Load the first page of words when the selected person changes.
  useEffect(() => {
    async function fetchWords() {
      try {
        setWordsLoading(true);
        setWordsError('');
        setWordsPage(null);

        const data = await getPersonWords(nconst, 5, 0);

        setWordsPage(data);
      } catch (err) {
        setWordsError(
          err instanceof Error
            ? err.message
            : 'Could not load person words.'
        );
      } finally {
        setWordsLoading(false);
      }
    }

    fetchWords();
  }, [nconst]);

  // Handle requests for the previous or next co-players page.
  async function handleCoPlayersPageChange(url: string) {
    try {
      setCoPlayersLoading(true);
      setCoPlayersError('');

      const pageUrl = new URL(url, window.location.origin);

      const limit = Number(pageUrl.searchParams.get('limit') ?? '5');
      const offset = Number(pageUrl.searchParams.get('offset') ?? '0');

      const data = await getPersonCoPlayers(nconst, limit, offset);

      setCoPlayersPage(data);
    } catch (err) {
      setCoPlayersError(
        err instanceof Error
          ? err.message
          : 'Could not load co-players.'
      );
    } finally {
      setCoPlayersLoading(false);
    }
  }

  // Handle requests for the previous or next person words page.
  async function handleWordsPageChange(url: string) {
    try {
      setWordsLoading(true);
      setWordsError('');

      const pageUrl = new URL(url, window.location.origin);

      const limit = Number(pageUrl.searchParams.get('limit') ?? '5');
      const offset = Number(pageUrl.searchParams.get('offset') ?? '0');

      const data = await getPersonWords(nconst, limit, offset);

      setWordsPage(data);
    } catch (err) {
      setWordsError(
        err instanceof Error
          ? err.message
          : 'Could not load person words.'
      );
    } finally {
      setWordsLoading(false);
    }
  }

  // Show a loading message while person information is being fetched.
  if (loading) {
    return <p className="text-center mt-5">Loading person information...</p>;
  }

  // Show an error if the person request fails.
  if (error) {
    return <div className="alert alert-danger m-4">{error}</div>;
  }

  // Handle the case where no person information is available.
  if (!person) {
    return <p className="text-center mt-5">No person information available.</p>;
  }

  return (
    <div className="container mt-5">
      <div className="card shadow-sm">
        <div className="card-body p-4">

          <h1 className="card-title mb-4">
            {person.primary_name}
          </h1>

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

          <hr />

          <h5 className="mb-3">Profile Pictures</h5>

          {/* Fetch and display this person's pictures from TMDB. */}
          <ImagesFor imdbId={nconst} />

          <hr />

          <h5 className="mb-3">Co-players</h5>

          {coPlayersLoading && (
            <p>Loading co-players...</p>
          )}

          {coPlayersError && (
            <div className="alert alert-danger">
              {coPlayersError}
            </div>
          )}

          {!coPlayersLoading &&
            !coPlayersError &&
            coPlayersPage &&
            coPlayersPage.items.length === 0 && (
              <p>No co-players found.</p>
            )}

          {coPlayersPage && coPlayersPage.items.length > 0 && (
            <>
              <ul className="list-group mb-3">
                {coPlayersPage.items.map((coPlayer) => {
                  // Extract the IMDb ID from the person's API URL.
                  const personId = coPlayer.url.split('/').pop();

                  return (
                    <li
                      className="list-group-item d-flex justify-content-between align-items-center"
                      key={coPlayer.url}
                    >
                      {personId ? (
                        <Link to={`/persons/${personId}`}>
                          {coPlayer.primary_name}
                        </Link>
                      ) : (
                        coPlayer.primary_name
                      )}

                      <span>
                        Frequency: {coPlayer.frequency}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <Pagination
                prev={coPlayersPage.prev}
                next={coPlayersPage.next}
                loading={coPlayersLoading}
                onPageChange={handleCoPlayersPageChange}
              />
            </>
          )}

          <hr />

          <h5 className="mb-3">Person Words</h5>

          {wordsLoading && (
            <p>Loading person words...</p>
          )}

          {wordsError && (
            <div className="alert alert-danger">
              {wordsError}
            </div>
          )}

          {!wordsLoading &&
            !wordsError &&
            wordsPage &&
            wordsPage.items.length === 0 && (
              <p>No words found for this person.</p>
            )}

          {wordsPage && wordsPage.items.length > 0 && (
            <>
              <ul className="list-group mb-3">
                {wordsPage.items.map((item) => (
                  <li
                    className="list-group-item d-flex justify-content-between align-items-center"
                    key={item.word}
                  >
                    <span>{item.word}</span>

                    <span>
                      Frequency: {item.frequency}
                    </span>
                  </li>
                ))}
              </ul>

              <Pagination
                prev={wordsPage.prev}
                next={wordsPage.next}
                loading={wordsLoading}
                onPageChange={handleWordsPageChange}
              />
            </>
          )}

        </div>
      </div>
    </div>
  );
}

export default PersonPage;
