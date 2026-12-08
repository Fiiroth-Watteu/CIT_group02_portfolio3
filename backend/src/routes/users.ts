import { Router } from 'express';

import { generateSalt, hashPassword } from '../auth/crypto.js';
import { createUser, findUserForLogin, deleteUser, getUser, UserRow} from '../data/user.js';
import { toUser } from '../mappers/users.js';
import { getRatingHistory } from '../data/ratings.js';
import { readPageParams, makePage } from '../paging.js';
import { toRatingItem } from '../mappers/ratings.js';
import { getSearchHistory } from '../data/searches.js';
import { toSearchedItem } from '../mappers/searches.js';

export const usersRouter = Router();

// DELETE /api/users/{id}   204 | 401 | 403 | 404   delete own user (guarded in app.ts)
usersRouter.delete('/:id', async (req, res) => {
  const deleted = await deleteUser(Number(req.params.id));
  if (!deleted) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.status(204).end();
});

// GET /api/users/{id} ...  get rofile  200 | 404
usersRouter.get('/:id', async (req, res) => {
  const id = await getUser(Number(req.params));
  if (!id) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const profile = toUser(id.user_id, id.username, id.email);
  res.status(200).location(profile.url).json(profile);
});

//GET /api/users/{id}/ratings 200 | 404 gets a list of ratings for a user
usersRouter.get('/:id/ratings', async (req, res) => {
  const id = await getUser(Number(req.params));
  if (!id) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const params = readPageParams(req.query);
  const ratings = await getRatingHistory(Number(req.params),params.limit ,params.offset);
  res.json(makePage(ratings.map(toRatingItem), params, req.originalUrl))
});

// PUT 

// GET /api/users/{id}/searches 200 | 404 gets a list of searches done
usersRouter.get('/:id/searches', async (req, res) => {
  const id = await getUser(Number(req.params));
  if (!id) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const params = readPageParams(req.query);
  const searches = await getSearchHistory(Number(req.params),params.limit ,params.offset);
  res.json(makePage(searches.map(toSearchedItem), params, req.originalUrl))
});

// POST /api/users   201 | 400 | 409   create user (open route)
usersRouter.post('/', async (req, res) => {
  const { username, email, password } = req.body ?? {};
  if (![username, email, password].every(v => typeof v === 'string' && v.length > 0)) {
    return res.status(400).json({ error: 'username, email and password are required' });
  }

  // Hash before storing: salted, iterated SHA-256 (2-A.4, security lectures I and II).
  const salt = generateSalt();
  const hash = await hashPassword(salt, password);
  const message = await createUser(username, email, hash, salt);
  if (message !== 'user has been created') {
    return res.status(409).json({ error: message });   // username taken or email in use
  }

  const created = await findUserForLogin(username);
  const user = toUser(created!.user_id, username, email);
  res.status(201).location(user.url).json(user);
});