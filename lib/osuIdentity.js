import { createHash } from 'node:crypto';

const ME_URL = 'https://osu.ppy.sh/api/v2/me';
// osu! access tokens live 24 hours and only carry public, identify: a 30 minute cache cuts /me calls without real risk.
const CACHE_MS = 30 * 60_000;
const REJECTED_CACHE_MS = 60_000;
const MAX_CACHED = 2000;
const TIMEOUT_MS = 5000;
const cache = new Map();
const pending = new Map();

const hashOf = (token) => createHash('sha256').update(token).digest('hex');

export function bearerToken(request) {
  const header = request.headers.get('authorization') ?? '';
  return header.startsWith('Bearer ') ? header.slice(7).trim() : '';
}

function remember(key, user, expiresAt) {
  if (cache.size >= MAX_CACHED) cache.clear();
  cache.set(key, { user, expiresAt });
  return user;
}

// Only a hash of the token is kept, and the account always comes from osu!, never from the client.
// Rejected tokens are remembered for a minute and parallel requests share one lookup,
// so neither a made-up token nor the app's startup burst turns into repeated /me calls.
export async function osuUser(token, now = Date.now(), fetcher = fetch) {
  if (!token) return null;
  const key = hashOf(token);
  const cached = cache.get(key);
  if (cached && cached.expiresAt > now) return cached.user;

  if (!pending.has(key)) pending.set(key, lookup(key, token, now, fetcher).finally(() => pending.delete(key)));
  return pending.get(key);
}

async function lookup(key, token, now, fetcher) {
  const response = await fetcher(ME_URL, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.status === 401 || response.status === 403) return remember(key, null, now + REJECTED_CACHE_MS);
  if (!response.ok) throw new Error('osu! is unavailable');

  const me = await response.json();
  const id = me?.id;
  if (!Number.isSafeInteger(id) || id <= 0) return remember(key, null, now + REJECTED_CACHE_MS);
  const user = { id, username: typeof me.username === 'string' ? me.username : '' };
  return remember(key, user, now + CACHE_MS);
}

export const osuUserId = async (token, now = Date.now(), fetcher = fetch) => (await osuUser(token, now, fetcher))?.id ?? null;
