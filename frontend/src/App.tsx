import { BrowserRouter, Routes, Route, useParams } from 'react-router';
import Layout from './components/Layout.tsx';
import PersonPage from './components/PersonPage';
import TitleDetailsPage from './components/TitleDetailsPage';
import SearchPage from './components/SearchPage.tsx';
import { AuthProvider } from './context/AuthContext';
import RegisterPage from './components/RegisterPage.tsx';
import LoginPage from './components/LoginPage.tsx';
import MainPage from './components/MainPage';
import NotFoundPage from './components/NotFoundPage.tsx';
import UserPage from './components/UserPage.tsx';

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
    <Route index element={<MainPage />} />
      <Route path="search" element={<SearchPage />} />
      <Route path="titles/:tconst" element={<TitleRoute />} /> 
      <Route path="persons/:nconst" element={<PersonRoute />} />
      <Route path="login" element={<LoginPage/>} />
      <Route path="register" element={<RegisterPage/>} />
      <Route path="profile" element={<UserPage/>} />
      <Route path="*" element={<NotFoundPage />} />

    </Route>
  </Routes>
</BrowserRouter>
</AuthProvider>
);
}

export default App;
