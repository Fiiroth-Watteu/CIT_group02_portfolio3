import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ListGroup, Spinner, Alert } from 'react-bootstrap';
import { searchTitles } from '../services/titles';
import type { TitleSearchResult } from '../models/title';

interface Props {
  q: string;
}

function TitleSearchResults({ q }: Props) {
  const [items, setItems] = useState<TitleSearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    searchTitles(q)
      .then(page => setItems(page.items))
      .catch(() => setError('Could not load titles.'))
      .finally(() => setLoading(false));
  }, [q]);

  if (loading) return <Spinner animation="border" />;
  if (error) return <Alert variant="danger">{error}</Alert>;
  if (items.length === 0) return <p>No titles found for "{q}".</p>;

  return (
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
  );
}

export default TitleSearchResults;