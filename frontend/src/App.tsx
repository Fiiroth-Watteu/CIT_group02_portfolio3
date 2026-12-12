import { BrowserRouter, Routes, Route, useParams } from 'react-router';
import Layout from './components/Layout.tsx';
import PersonPage from './components/PersonPage';

// PersonPage takes nconst as a prop; this reads it from the URL
function PersonRoute() {
  const { nconst } = useParams();
  return <PersonPage nconst={nconst!} />;
}

function App() {
  return (
  <BrowserRouter>
  <Routes>
    <Route path="/" element={<Layout />}>
      <Route index element={<h1>Main page</h1>} />
      <Route path="search" element={<h1>Search results</h1>} />
      <Route path="titles/:tconst" element={<h1>Title page</h1>} />
      <Route path="persons/:nconst" element={<PersonRoute />} />
      <Route path="login" element={<h1>Log in</h1>} />
      <Route path="register" element={<h1>Register</h1>} />
      <Route path="profile" element={<h1>Profile</h1>} />
      <Route path="*" element={<h1>Page not found</h1>} />
    </Route>
  </Routes>
</BrowserRouter>
);
}

export default App;
