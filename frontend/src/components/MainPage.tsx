import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import FeaturedTitles from './FeaturedTitles';
import './MainPage.css'

// Front page (/). Introduces the application and points the user to the search bar
// and, if not logged in, to log in or register.
// The optional "Top rated" list from the wireframe is not implemented: the API has no endpoint for it.
function MainPage() {
  const { user } = useAuth();

  return (
    <>
      {/* Welcome banner: Bootstrap spacing and corners, gradient from MainPage.css */}
      <div className="p-5 mb-5 rounded-3 main-hero">
        <h1 className="display-5 fw-bold">Welcome to Movies</h1>
        <p className="fs-5 mb-4">
          Search for titles and persons with the search bar above. Open a title or a person to see
          details, popular actors, similar titles and co-players.
        </p>

        {/* Logged in: point to the profile. Logged out: explain what logging in gives. */}
        {user ? (
          <>
            <p>Logged in as <strong>{user.username}</strong>.</p>
            <Link to="/profile" className="btn btn-light">
              Go to your profile
            </Link>
          </>
        ) : (
          <p>Log in to rate and bookmark titles. Your searches and ratings are saved to your profile.</p>
        )}
      </div>

      {/* Featured titles: poster cards linking to the title pages */}
      <h2 className="h4 mb-3">Featured titles</h2>
      <FeaturedTitles />
    </>
  );
}

export default MainPage;