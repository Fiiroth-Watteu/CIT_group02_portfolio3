
import { Router } from 'express';
import { readPageParams, makePage } from '../paging.js';
import {
  searchTitles,
  getSimilarMovies,
  titleExists,
  type SearchMode,
  simpleSearch,
  structuredSearch
} from '../data/titles.js';
import { toTitleSearchItem } from '../mappers/titles.js';
import { getPopularActors } from '../data/persons.js';
import { getTitleById } from '../data/titleDetails.js';
import { readOptionalUser } from '../middleware/auth.js';

export const titlesRouter = Router();

const MODES = ['weighted', 'best', 'exact', 'simple'];

// Search routes
// GET /api/titles?q=...&mode=simple|weighted|best|exact
// GET /api/titles?title=...&plot=...&characters=...&person=...&mode=structured

titlesRouter.get('/', async (req, res) => {
  const mode = String(req.query.mode ?? 'weighted');
  const params = readPageParams(req.query);

  // Structured search uses four separate query parameters.
  if (mode === 'structured') {
    const title = String(req.query.title ?? '');
    const plot = String(req.query.plot ?? '');
    const characters = String(req.query.characters ?? '');
    const person = String(req.query.person ?? '');

    if ([title, plot, characters, person].every(s => s.length === 0)) {
      return res.status(400).json({
        error: 'at least one[1] query parameter is required'
      });
    }

    const user = readOptionalUser(req);
    if (user === 'invalid') {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    const userId = user?.id ?? null;

    const rows = await structuredSearch(
      title,
      plot,
      characters,
      person,
      params.limit + 1,
      params.offset,
      userId
    );

    return res.json(
      makePage(rows.map(toTitleSearchItem), params, req.originalUrl)
    );
  }

  // Check the search mode before calling the database.
  if (!MODES.includes(mode as typeof MODES[number])) {
    return res.status(400).json({ error: 'Unknown mode' });
  }

  // q may be repeated: ?q=adams&q=mads mikkelsen
  const raw = req.query.q;
  const list = Array.isArray(raw) ? raw : raw === undefined ? [] : [raw];
  const keywords = list.map(k => String(k).trim()).filter(k => k.length > 0);

  if (keywords.length === 0) {
    return res.status(400).json({
      error: 'Query parameter q is required'
    });
  }

  let rows;

  if (mode === 'simple') {
    const user = readOptionalUser(req);
    if (user === 'invalid') {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    const userId = user?.id ?? null;

    rows = await simpleSearch(
      keywords.join(' '),
      params.limit + 1,
      params.offset,
      userId
    );
  } else {
    rows = await searchTitles(
      mode as SearchMode,
      keywords,
      params.limit,
      params.offset
    );
  }

  return res.json(
    makePage(rows.map(toTitleSearchItem), params, req.originalUrl)
  );
});

// GET /api/titles/{tconst} - Title details
titlesRouter.get('/:tconst', async (req, res, next) => {
  try {
    const title = await getTitleById(req.params.tconst);

    if (!title) {
      return res.status(404).json({ error: 'No such title' });
    }

    return res.json({
      url: `/api/titles/${title.title_id}`,
      type: title.type,
      primary_title: title.primary_title,
      original_title: title.original_title,
      is_adult: title.is_adult,
      start_year: title.start_year === null ? null : Number(title.start_year),
      end_year: title.end_year === null ? null : Number(title.end_year),
      runtime: title.runtime,
      plot: title.plot,
      poster: title.poster,
      genres: title.genres,
      avg_rating: title.avg_rating === null ? null : Number(title.avg_rating),
      votes: title.votes,
      similar: `/api/titles/${title.title_id}/similar`,
      actors: `/api/titles/${title.title_id}/actors`
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/titles/{tconst}/similar
titlesRouter.get('/:tconst/similar', async (req, res) => {
  const { tconst } = req.params;

  if (!(await titleExists(tconst))) {
    return res.status(404).json({ error: 'No such title' });
  }

  const params = readPageParams(req.query);
  const rows = await getSimilarMovies(
    tconst,
    params.limit + 1,
    params.offset
  );

  return res.json(makePage(rows.map(r => ({
    url: `/api/titles/${r.title_id}`,
    primary_title: r.primary_title,
    similarity_score: r.similarity_score,
  })), params, req.originalUrl));
});

// GET /api/titles/{tconst}/actors
titlesRouter.get('/:tconst/actors', async (req, res) => {
  const { tconst } = req.params;

  if (!(await titleExists(tconst))) {
    return res.status(404).json({ error: 'No such title' });
  }

  const params = readPageParams(req.query);
  const rows = await getPopularActors(
    tconst,
    params.limit + 1,
    params.offset
  );

  return res.json(makePage(rows.map(r => ({
    url: `/api/persons/${r.person_id}`,
    primary_name: r.primary_name,
    // PostgreSQL numeric values come back as strings.
    name_rating: r.name_rating === null ? null : Number(r.name_rating),
  })), params, req.originalUrl));
});
