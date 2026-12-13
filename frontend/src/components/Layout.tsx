import { Outlet, NavLink, useLocation } from 'react-router';
import { Navbar, Nav, Container, Form } from 'react-bootstrap';

function Layout() {
  const { pathname } = useLocation()
  const isTitlePage = pathname.startsWith('/titles/')

  return (
    <>
    {!isTitlePage && (
      <Navbar bg="dark" data-bs-theme="dark" expand="md">
        <Container>
          <Navbar.Brand as={NavLink} to="/">Movies</Navbar.Brand>
          <Form className="flex-grow-1 mx-3">
            <Form.Control type="search" placeholder="Search titles and persons" />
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