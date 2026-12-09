const TOKEN_URL = 'https://osu.ppy.sh/oauth/token';
const USERS_URL = 'https://osu.ppy.sh/api/v2/users';
const MAX_IDS_PER_REQUEST = 50;
const USERNAME_CACHE_SECONDS = 3600;

let appToken = null;

// App-only token (client credentials): enough to read public profiles, no user login needed.
async function getAppToken() {
  if (appToken && appToken.expiresAt > Date.now()) return appToken.value;
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      client_id: process.env.OSU_CLIENT_ID,
      client_secret: process.env.OSU_CLIENT_SECRET,
      grant_type: 'client_credentials',
      scope: 'public',
    }),
    cache: 'no-store',
  });
  if (!response.ok) throw new Error('osu! token request failed');
  const { access_token, expires_in } = await response.json();
  appToken = { value: access_token, expiresAt: Date.now() + (expires_in - 60) * 1000 };
  return access_token;
}

// Returns a Map of osu! ID to username. Missing users are left out, so callers fall back to the ID.
export async function getUsernames(ids) {
  const unique = [...new Set(ids.map(String))];
  const usernames = new Map();
  if (!unique.length) return usernames;

  try {
    const token = await getAppToken();
    for (let i = 0; i < unique.length; i += MAX_IDS_PER_REQUEST) {
      const query = new URLSearchParams(unique.slice(i, i + MAX_IDS_PER_REQUEST).map((id) => ['ids[]', id]));
      const response = await fetch(`${USERS_URL}?${query}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        next: { revalidate: USERNAME_CACHE_SECONDS },
      });
      if (!response.ok) throw new Error('osu! users request failed');
      const { users } = await response.json();
      users.forEach(({ id, username }) => usernames.set(String(id), username));
    }
  } catch {
    console.error('osu! username lookup failed');
  }
  return usernames;
}
