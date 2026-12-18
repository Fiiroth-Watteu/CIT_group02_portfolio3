import { Link, useLocation } from 'react-router';

// Shown for any URL that matches no route (the catch-all route "*").
// Tells the user what went wrong and offers a way back instead of an empty page (Nielsen heuristic 9).
function NotFoundPage() {
  // The URL the user tried to open, so the message says exactly what was not found.
  const { pathname } = useLocation();

  return (
    <div className="text-center py-5">
      <h1 className="display-4">Page not found</h1>
      <p className="lead">
        There is no page at <code>{pathname}</code>.
      </p>
      <p>Check the address, or use the search bar above to find a title or a person.</p>
      {/* A router link styled as a Bootstrap button (no page reload) */}
      <Link to="/" className="btn btn-primary">
        Go to the front page
      </Link>
    </div>
  );
}

export default NotFoundPage;