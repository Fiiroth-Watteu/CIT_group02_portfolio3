
import { useEffect, useState } from 'react';
import ImagesFor from './ImagesFor';

// Person information returned by GET /api/persons/:nconst
interface Person {
  url: string;
  primary_name: string;
  birth_year: number | null;
  death_year: number | null;
  name_rating: number | null;
  co_players: string;
  words: string;
}

interface PersonPageProps {
  nconst: string;
}

function PersonPage({ nconst }: PersonPageProps) {
  const [person, setPerson] = useState<Person | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Load the selected person's information from our backend API.
    async function fetchPerson() {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(
          `http://localhost:3000/api/persons/${encodeURIComponent(nconst)}`
        );

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? 'Person not found.'
              : 'Could not load person information.'
          );
        }

        const data: Person = await response.json();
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
            <strong>Birth year:</strong> {person.birth_year ?? 'Unknown'}
          </p>

          <p>
            <strong>Death year:</strong> {person.death_year ?? 'Unknown'}
          </p>

          <p>
            <strong>Name rating:</strong> {person.name_rating ?? 'N/A'}
          </p>

          <hr />

          <h5 className="mb-3">Profile Pictures</h5>

          {/* Fetch and display this person's pictures from TMDB. */}
          <ImagesFor imdbId={nconst} />

          <hr />

          <h5>Related information</h5>

          <p>
            <a href={`http://localhost:3000${person.co_players}`}>
              View co-players
            </a>
          </p>

          <p>
            <a href={`http://localhost:3000${person.words}`}>
              View person words
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default PersonPage;
