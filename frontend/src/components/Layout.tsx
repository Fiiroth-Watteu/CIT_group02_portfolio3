import { useState, type SubmitEvent } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router';
import { Navbar, Nav, Container, Form } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

function Layout() {
  //const { pathname } = useLocation()
  //const isTitlePage = pathname.startsWith('/titles/')
  
  // The full location is passed to the login page so it can send the user back afterwards.
  const location = useLocation();
  const isTitlePage = location.pathname.startsWith('/titles/');

  const [query, setQuery] = useState('');
  const navigate = useNavigate();


    // Login state shared by the whole app (AuthContext).
    const { user, logout } = useAuth();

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
    {!isTitlePage && (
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
          {/* OLD */}
          {/* <Nav>
            <Nav.Link as={NavLink} to="/login">Log in</Nav.Link>
          </Nav> */}
          {/* NEW */}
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
    )}
      {isTitlePage ? (
        <Outlet />
      ) : (
        <Container className="py-4">
          <Outlet />
        </Container>
)}
    </>
  );
}

export default Layout;