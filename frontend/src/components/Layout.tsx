import { useState, type SubmitEvent } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router';
import { Navbar, Nav, Container, Form } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

// Shared layout for every page: the navbar on top and the current page below it (3-E.1, 3-E.2).
function Layout() {
  // The full location is passed to the login page so it can send the user back afterwards.
  const location = useLocation();
  const navigate = useNavigate();

  // Text in the navbar search field (controlled input).
  const [query, setQuery] = useState('');

  // Login state shared by the whole app (AuthContext).
  const { user, logout } = useAuth();

  // Go to the search page; the search text is kept in the URL so the search can be bookmarked.
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();                 // stop the browser's full page reload
    const q = query.trim();
    if (!q) return;                     // don't search for nothing
    navigate(`/search?q=${encodeURIComponent(q)}`);
  }

  // Log out and leave any page that needs a login.
  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <>
      {/* The same navbar on every page (3-E.2, consistency) */}
      <Navbar bg="dark" data-bs-theme="dark" expand="md">
        <Container>
          <Navbar.Brand as={NavLink} to="/">Home</Navbar.Brand>
          <Form className="flex-grow-1 mx-3" onSubmit={handleSubmit}>
            <Form.Control
              type="search"
              placeholder="Search titles and persons"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </Form>
          {/* Shows who is logged in, or the links to log in and register */}
          <Nav>
            {user ? (
              <>
                <Nav.Link as={NavLink} to="/profile">{user.username}</Nav.Link>
                <Nav.Link onClick={handleLogout}>Log out</Nav.Link>
              </>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/login" state={{ from: location }}>Log in</Nav.Link>
                <Nav.Link as={NavLink} to="/register">Register</Nav.Link>
              </>
            )}
          </Nav>
        </Container>
      </Navbar>

      {/* The current page (chosen by the router) is rendered here */}
      <Container className="py-4">
        <Outlet />
      </Container>
    </>
  );
}

export default Layout;