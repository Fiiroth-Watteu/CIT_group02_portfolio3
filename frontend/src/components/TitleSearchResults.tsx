import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ListGroup, Spinner, Alert } from 'react-bootstrap';
import { searchTitles } from '../services/titles';
import type { TitleSearchResult, SearchMode } from '../models/title';
import Pagination from './Pagination';
import { useAuth } from '../context/AuthContext';

interface Props {
  q: string;
  mode: SearchMode;
  offset: number;
  // The parent (SearchPage) owns the URL, so this component only reports the new offset.
  onOffsetChange: (offset: number) => void;
}

// Shows one page of title search results with links to the title pages and pagination.
function TitleSearchResults({ q, mode, offset, onOffsetChange }: Props) {
  const [items, setItems] = useState<TitleSearchResult[]>([]);
  const [prev, setPrev] = useState<string | null>(null);
  const [next, setNext] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useAuth();

  // Fetch again whenever the query, mode or page changes.
  useEffect(() => {
    setLoading(true);
    setError('');
    searchTitles(q, mode, 20, offset, token)
      .then(page => {
        setItems(page.items);
        setPrev(page.prev);
        setNext(page.next);
      })
      .catch(() => setError('Could not load titles.'))
      .finally(() => setLoading(false));
  }, [q, mode, offset, token]);

  // Pagination gives the backend URL of the new page (e.g. /api/titles?...&offset=20).
  // Only its offset is needed; the parent then updates the frontend URL.
  function handlePageChange(backendUrl: string) {
    const newOffset = new URL(backendUrl, window.location.origin).searchParams.get('offset');
    onOffsetChange(Number(newOffset ?? 0));
  }

  // Always show the user what is happening: loading, error or no results.
  if (loading) return <Spinner animation="border" />;
  if (error) return <Alert variant="danger">{error}</Alert>;
  if (items.length === 0) return <p>No titles found for "{q}".</p>;

  return (
    <>
      <ListGroup>
        {items.map(t => {
          // The backend gives a URL (/api/titles/tt0418455); the frontend route only needs the id.
          const tconst = t.url.split('/').at(-1);
          return (
            // as={Link} makes the item a router link, so no full page reload.
            <ListGroup.Item key={t.url} action as={Link} to={`/titles/${tconst}`}>
              {t.primary_title} {t.start_year && `(${t.start_year})`}
            </ListGroup.Item>
          );
        })}
      </ListGroup>
      {/* Shared pagination component, reused from the title page for a consistent look */}
      <Pagination prev={prev} next={next} loading={loading} onPageChange={handlePageChange} />
    </>
  );
}

export default TitleSearchResults;