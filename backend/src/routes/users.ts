import { Router } from 'express';
import { generateSalt, hashPassword } from '../auth/crypto.js';
import { createUser, findUserForLogin, deleteUser, getUser, UserRow} from '../data/user.js';
import { toUser } from '../mappers/users.js';
import { getRatingHistory, giveRating} from '../data/ratings.js';
import { toRatingItem } from '../mappers/ratings.js';
import { getTitleBookmarks, getPersonBookmarks } from '../data/bookmarks.js';
import { readPageParams, makePage } from '../paging.js';
import { pool } from '../db.js';
import { getSearchHistory } from '../data/searches.js';
import { toSearchedItem } from '../mappers/searches.js';
import { titleExists } from '../data/titles.js';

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
  const id = await getUser(Number(req.params.id));
  if (!id) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const profile = toUser(id.user_id, id.username, id.email);
  res.status(200).location(profile.url).json(profile);
});

//GET /api/users/{id}/ratings 200 | 404 gets a list of ratings for a user
usersRouter.get('/:id/ratings', async (req, res) => {
  const id = await getUser(Number(req.params.id));
  if (!id) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const params = readPageParams(req.query);
  const ratings = await getRatingHistory(Number(req.params.id),params.limit ,params.offset);
  res.json(makePage(await Promise.all (ratings.map(toRatingItem)), params, req.originalUrl))
});

// PUT /api/users/{id}/ratings/{tconst}   200 | 400 | 401 | 403 | 404   give or change a rating (1-D.3)
usersRouter.put('/:id/ratings/:tconst', async (req, res) => {
  const score = req.body?.rating_score;
  if (!Number.isInteger(score) || score < 1 || score > 10) {
    return res.status(400).json({ error: 'rating_score must be a whole number from 1 to 10' });
  }
  const { id, tconst } = req.params;
  if (!(await titleExists(tconst))) {
    return res.status(404).json({ error: 'Title not found' });
  }
  const message = await giveRating(Number(id), tconst, score);
  if (message === 'user not found') {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json({
    url: `/api/users/${id}/ratings/${tconst}`,
    title: `/api/titles/${tconst}`,
    rating_score: score,
  });
});

// GET /api/users/{id}/searches 200 | 404 gets a list of searches done
usersRouter.get('/:id/searches', async (req, res) => {
  const id = await getUser(Number(req.params.id));
  if (!id) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const params = readPageParams(req.query);
  const searches = await getSearchHistory(Number(req.params.id),params.limit ,params.offset);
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

// Get a user's bookmarked titles.
usersRouter.get('/:id/title-bookmarks', async (req, res, next) => {
  try {
    const userId = Number(req.params.id);
    const params = readPageParams(req.query);
    const rows = await getTitleBookmarks(userId, params.limit + 1, params.offset);

    const items = rows.map(title => ({
      url: `/api/users/${userId}/title-bookmarks/${title.title_id}`,
      title: {
        url: `/api/titles/${title.title_id}`,
        primary_title: title.primary_title
      }
    }));

    res.json(makePage(items, params, req.originalUrl));
  } catch (error) {
    next(error);
  }
});

// Get a user's bookmarked persons.
usersRouter.get('/:id/person-bookmarks', async (req, res, next) => {
  try {
    const userId = Number(req.params.id);
    const params = readPageParams(req.query);
    const rows = await getPersonBookmarks(userId, params.limit + 1, params.offset);

    const items = rows.map(person => ({
      url: `/api/users/${userId}/person-bookmarks/${person.person_id}`,
      person: {
        url: `/api/persons/${person.person_id}`,
        primary_name: person.primary_name
      }
    }));

    res.json(makePage(items, params, req.originalUrl));
  } catch (error) {
    next(error);
  }
});

// Create a title bookmark.
usersRouter.post('/:id/title-bookmarks', async (req, res, next) => {
  try {
    const userId = Number(req.params.id);
    const { title } = req.body ?? {};

    if (typeof title !== 'string' || !/^\/api\/titles\/[a-zA-Z0-9]+$/.test(title)) {
      res.status(400).json({ error: 'Invalid title URL' });
      return;
    }

    const titleId = title.split('/').pop()!;
    const result = await pool.query<{ status: string }>(
      'SELECT Create_title_bookmark($1, $2) AS status',
      [userId, titleId]
    );
    const status = result.rows[0].status;

    if (status === 'title not found' || status === 'user not found') {
      res.status(400).json({ error: status });
      return;
    }
    if (status === 'bookmark already exists') {
      res.status(409).json({ error: status });
      return;
    }

    const titleResult = await pool.query<{ title_id: string; primary_title: string }>(
      `SELECT BTRIM(title_id) AS title_id, primary_title
       FROM title WHERE BTRIM(title_id) = $1`,
      [titleId]
    );
    const savedTitle = titleResult.rows[0];
    const bookmarkUrl = `/api/users/${userId}/title-bookmarks/${titleId}`;

    res.status(201).location(bookmarkUrl).json({
      url: bookmarkUrl,
      title: {
        url: `/api/titles/${savedTitle.title_id}`,
        primary_title: savedTitle.primary_title
      }
    });
  } catch (error) {
    next(error);
  }
});

// Create a person bookmark.
usersRouter.post('/:id/person-bookmarks', async (req, res, next) => {
  try {
    const userId = Number(req.params.id);
    const { person } = req.body ?? {};

    if (typeof person !== 'string' || !/^\/api\/persons\/[a-zA-Z0-9]+$/.test(person)) {
      res.status(400).json({ error: 'Invalid person URL' });
      return;
    }

    const personId = person.split('/').pop()!;
    const result = await pool.query<{ status: string }>(
      'SELECT Create_person_bookmark($1, $2) AS status',
      [userId, personId]
    );
    const status = result.rows[0].status;

    if (status === 'person not found' || status === 'user not found') {
      res.status(400).json({ error: status });
      return;
    }
    if (status === 'bookmark already exists') {
      res.status(409).json({ error: status });
      return;
    }

    const personResult = await pool.query<{ person_id: string; primary_name: string }>(
      `SELECT BTRIM(person_id) AS person_id, primary_name
       FROM person WHERE BTRIM(person_id) = $1`,
      [personId]
    );
    const savedPerson = personResult.rows[0];
    const bookmarkUrl = `/api/users/${userId}/person-bookmarks/${personId}`;

    res.status(201).location(bookmarkUrl).json({
      url: bookmarkUrl,
      person: {
        url: `/api/persons/${savedPerson.person_id}`,
        primary_name: savedPerson.primary_name
      }
    });
  } catch (error) {
    next(error);
  }
});

// Delete a title bookmark.
usersRouter.delete('/:id/title-bookmarks/:tconst', async (req, res, next) => {
  try {
    const result = await pool.query<{ status: string }>(
      'SELECT Delete_title_bookmark($1, $2) AS status',
      [Number(req.params.id), req.params.tconst]
    );

    if (result.rows[0].status === 'bookmark not found') {
      res.status(404).json({ error: 'Bookmark not found' });
      return;
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

// Delete a person bookmark.
usersRouter.delete('/:id/person-bookmarks/:nconst', async (req, res, next) => {
  try {
    const result = await pool.query<{ status: string }>(
      'SELECT Delete_person_bookmark($1, $2) AS status',
      [Number(req.params.id), req.params.nconst]
    );

    if (result.rows[0].status === 'bookmark not found') {
      res.status(404).json({ error: 'Bookmark not found' });
      return;
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});
