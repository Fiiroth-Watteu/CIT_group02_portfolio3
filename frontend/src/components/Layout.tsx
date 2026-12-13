
import { useState } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router';
import { Navbar, Nav, Container, Form } from 'react-bootstrap';

function Layout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // Store the current search input value.
  const [query, setQuery] = useState('');

  const isTitlePage = pathname.startsWith('/titles/');

  // Navigate to the search page when the form is submitted.
  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const searchText = query.trim();

    // Do not search when the input is empty.
    if (!searchText) {
      return;
    }

    navigate(`/search?q=${encodeURIComponent(searchText)}`);
  }

  return (
    <>
      {!isTitlePage && (
        <Navbar bg="dark" data-bs-theme="dark" expand="md">
          <Container>
            <Navbar.Brand as={NavLink} to="/">Movies</Navbar.Brand>

            <Form className="flex-grow-1 mx-3" onSubmit={handleSearch}>
              <Form.Control
                type="search"
                placeholder="Search titles and persons"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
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
