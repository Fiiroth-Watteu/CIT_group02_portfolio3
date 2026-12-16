// Response body of POST /api/tokens (docs/api-design.md).
export interface TokenResponse {
    token: string;
    user: string;   // URL of the logged-in user, e.g. /api/users/5
  }
  
  // Logs in by asking the backend for a JWT. Throws an Error with a user-friendly message on failure.
  export async function requestToken(username: string, password: string): Promise<TokenResponse> {
    const response = await fetch('/api/tokens', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
  
    // The backend gives the same 401 for unknown user and wrong password, so we do too.
    if (!response.ok) {
      throw new Error(response.status === 401 ? 'Wrong username or password.' : 'Could not log in.');
    }
  
    return response.json();
  }