import { BrowserRouter, Routes, Route, useParams } from 'react-router';
import Layout from './components/Layout.tsx';
import PersonPage from './components/PersonPage';
import TitleDetailsPage from './components/TitleDetailsPage';
import SearchPage from './components/SearchPage.tsx';
import { AuthProvider } from './context/AuthContext';

// PersonPage takes nconst as a prop; this reads it from the URL
function PersonRoute() {
  const { nconst } = useParams();
  return <PersonPage nconst={nconst!} />;
}
function TitleRoute() {
  const { tconst } = useParams();
  return <TitleDetailsPage tconst={tconst!} />;
}

function App() {
  return (
  // Login state must be available on every page, so the provider wraps the whole app.
  <AuthProvider>
  <BrowserRouter>
  <Routes>
    <Route path="/" element={<Layout />}>
      <Route index element={<h1>Main page</h1>} />
      <Route path="search" element={<SearchPage />} />
      <Route path="titles/:tconst" element={<TitleRoute />} /> 
      <Route path="persons/:nconst" element={<PersonRoute />} />
      <Route path="login" element={<h1>Log in</h1>} />
      <Route path="register" element={<h1>Register</h1>} />
      <Route path="profile" element={<h1>Profile</h1>} />
      <Route path="*" element={<h1>Page not found</h1>} />
    </Route>
  </Routes>
</BrowserRouter>
</AuthProvider>
);
}

export default App;
