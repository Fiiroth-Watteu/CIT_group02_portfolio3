import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ListGroup, Spinner, Alert } from 'react-bootstrap';
import { searchTitles } from '../services/titles';
import type { TitleSearchResult, SearchMode } from '../models/title';
import Pagination from './Pagination';

interface Props {
    q: string;
    offset: number;
    mode: SearchMode;
    onOffsetChange: (offset: number) => void;
  }

function TitleSearchResults({ q, mode, offset, onOffsetChange }: Props) {
  const [items, setItems] = useState<TitleSearchResult[]>([]);
  const [prev, setPrev] = useState<string | null>(null);
  const [next, setNext] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    searchTitles(q, mode, 20, offset)
      .then(page => {
        setItems(page.items);
        setPrev(page.prev);
        setNext(page.next);
      })
      .catch(() => setError('Could not load titles.'))
      .finally(() => setLoading(false));
  }, [q, mode, offset]); 

  function handlePageChange(backendUrl: string) {
    const newOffset = new URL(backendUrl, window.location.origin).searchParams.get('offset');
    onOffsetChange(Number(newOffset ?? 0));
  }

  if (loading) return <Spinner animation="border" />;
  if (error) return <Alert variant="danger">{error}</Alert>;
  if (items.length === 0) return <p>No titles found for "{q}".</p>;

  return (
    <>
      <ListGroup>
        {items.map(t => {
          const tconst = t.url.split('/').at(-1);
          return (
            <ListGroup.Item key={t.url} action as={Link} to={`/titles/${tconst}`}>
              {t.primary_title} {t.start_year && `(${t.start_year})`}
            </ListGroup.Item>
          );
        })}
      </ListGroup>
      <Pagination prev={prev} next={next} loading={loading} onPageChange={handlePageChange} />
    </>
  );
}

export default TitleSearchResults;