import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Row, Col, Card, Spinner } from 'react-bootstrap';
import { getTitle } from '../services/titles';
import type { Title } from '../models/title';

// Hand-picked titles shown on the main page. The API has no "top rated" operation,
// so the list is fixed in the client; each title is loaded with GET /api/titles/{tconst}.
const FEATURED = [
  'tt0418455',
  'tt0167260',
  'tt0816692',
  'tt0468569',
  'tt1375666',
  'tt6751668',
  'tt2582802',
  'tt33764258',
];

// A title together with its id, so the card can link to /titles/{tconst}.
interface Featured {
  tconst: string;
  title: Title;
}

// Shows the featured titles as a grid of poster cards (4 per row on large screens).
function FeaturedTitles() {
  const [items, setItems] = useState<Featured[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load all titles at the same time; a title that fails to load is simply left out.
    Promise.allSettled(FEATURED.map(id => getTitle(id).then(title => ({ tconst: id, title }))))
      .then(results => {
        setItems(
          results
            .filter((r): r is PromiseFulfilledResult<Featured> => r.status === 'fulfilled')
            .map(r => r.value)
        );
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner animation="border" />;
  if (items.length === 0) return null;   // nothing to show: leave the section out

  return (
    <Row xs={2} md={3} lg={4} className="g-4">
      {items.map(({ tconst, title }) => (
        <Col key={tconst}>
          {/* The whole card is a router link to the title page (no page reload) */}
          <Link to={`/titles/${tconst}`} className="text-decoration-none text-reset">
            <Card className="h-100 main-featured-card">
              {/* Some titles have no poster (or "N/A"); show a grey placeholder instead */}
              {title.poster && title.poster !== 'N/A' ? (
                <Card.Img variant="top" src={title.poster} alt={title.primary_title} className="main-featured-poster" />
              ) : (
                <div className="main-featured-poster bg-secondary-subtle" />
              )}
              <Card.Body>
                <Card.Title className="fs-6 mb-1">{title.primary_title}</Card.Title>
                <Card.Text className="small text-body-secondary mb-0">
                  {title.start_year ?? ''}
                  {title.avg_rating !== null && <> · ★ {title.avg_rating}</>}
                </Card.Text>
              </Card.Body>
            </Card>
          </Link>
        </Col>
      ))}
    </Row>
  );
}

export default FeaturedTitles;