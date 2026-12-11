import { Outlet, NavLink } from 'react-router';
import { Navbar, Nav, Container, Form } from 'react-bootstrap';

function Layout() {
  return (
    <>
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
      <Container className="py-4">
        <Outlet />
      </Container>
    </>
  );
}

export default Layout;