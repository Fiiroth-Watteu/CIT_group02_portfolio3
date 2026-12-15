import { useState, type SubmitEvent } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router';
import { Navbar, Nav, Container, Form } from 'react-bootstrap';

function Layout() {
  const { pathname } = useLocation()
  const isTitlePage = pathname.startsWith('/titles/')

  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();                 // stop the browser's full page reload
    const q = query.trim();
    if (!q) return;                     // don't search for nothing
    navigate(`/search?q=${encodeURIComponent(q)}`);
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
          <Nav>
            <Nav.Link as={NavLink} to="/login">Log in</Nav.Link>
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