import { createContext, useContext, useState, type ReactNode } from 'react';
import { requestToken } from '../services/auth';

// The logged-in user as the frontend needs it.
export interface AuthUser {
  id: number;
  username: string;
  url: string;   // e.g. /api/users/5
}

// What a logged-in session consists of: the user and the JWT sent with protected requests.
interface Session {
  user: AuthUser;
  token: string;
}

// What every component gets from useAuth().
interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

// Key under which the session is saved in localStorage.
const STORAGE_KEY = 'session';

// undefined = used outside AuthProvider (a programming error, see useAuth).
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// Reads a saved session when the app starts, so a reload keeps the user logged in.
// Known limitation: localStorage can be read by any script on the page (XSS risk).
function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;   // corrupt or unavailable storage: treat as logged out
  }
}

// Holds the login state for the whole app (2026-06 Authentication (client), slide 19).
export function AuthProvider({ children }: { children: ReactNode }) {
  // Passing the function (not calling it) means localStorage is only read on the first render.
  const [session, setSession] = useState<Session | null>(loadSession);

  async function login(username: string, password: string) {
    const data = await requestToken(username, password);
    const newSession: Session = {
      token: data.token,
      user: {
        url: data.user,
        id: Number(data.user.split('/').at(-1)),
        username,   // the token response has no username, so we keep the one typed in
      },
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSession));
    setSession(newSession);
  }

  // Only removes the token on this client; it stays valid on the server until it expires.
  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  }

  return (
    <AuthContext.Provider
      value={{ user: session?.user ?? null, token: session?.token ?? null, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook so components write useAuth() instead of useContext(AuthContext).
// Throwing here means a missing AuthProvider is found at once, and TypeScript
// knows the value is never undefined after this check.
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}