
import { Router } from 'express';
import { readPageParams, makePage } from '../paging.js';
import {
  personExists,
  personNameSearch,
  getPersonById,
  personCoPlayersById,
} from '../data/persons.js';
import { personWords } from '../data/words.js';
import { toYear } from '../mappers/titles.js';

export const personsRouter = Router();

// GET /api/persons?name=...   200 | 400
// Find persons by name and return a paged list.
personsRouter.get('/', async (req, res) => {
  const name = String(req.query.name ?? '').trim();

  if (name.length === 0) {
    return res.status(400).json({ error: 'Query parameter name is required' });
  }

  const params = readPageParams(req.query);
  const rows = await personNameSearch(name, params.limit, params.offset);

  res.json(makePage(rows.map(person => ({
    url: `/api/persons/${person.person_id}`,
    primary_name: person.primary_name,
    birth_year: toYear(person.birth_year),
    death_year: toYear(person.death_year),
    name_rating: person.name_rating,
  })), params, req.originalUrl));
});

// GET /api/persons/{nconst}/co-players   200 | 404
// Check the parent person before returning their co-players.
personsRouter.get('/:nconst/co-players', async (req, res) => {
  const { nconst } = req.params;

  if (!(await personExists(nconst))) {
    return res.status(404).json({ error: 'No such person' });
  }

  const params = readPageParams(req.query);
  const rows = await personCoPlayersById(nconst, params.limit, params.offset);

  res.json(makePage(rows.map(person => ({
    url: `/api/persons/${person.person_id}`,
    primary_name: person.primary_name,
    frequency: person.frequency,
  })), params, req.originalUrl));
});

// GET /api/persons/{nconst}/words   200 | 404
// A person with no indexed words still receives 200 with an empty list.
personsRouter.get('/:nconst/words', async (req, res) => {
  const { nconst } = req.params;

  if (!(await personExists(nconst))) {
    return res.status(404).json({ error: 'No such person' });
  }

  const params = readPageParams(req.query);
  const rows = await personWords(nconst, params.limit, params.offset);

  res.json(makePage(rows, params, req.originalUrl));
});

// GET /api/persons/{nconst}   200 | 404
// Return the full person representation and links to related resources.
personsRouter.get('/:nconst', async (req, res) => {
  const { nconst } = req.params;

  if (!(await personExists(nconst))) {
    return res.status(404).json({ error: 'No such person' });
  }

  const person = await getPersonById(nconst);

  // The existence check above should normally guarantee a matching row.
  if (!person) {
    return res.status(404).json({ error: 'No such person' });
  }

  res.json({
    url: `/api/persons/${person.person_id}`,
    primary_name: person.primary_name,
    birth_year: toYear(person.birth_year),
    death_year: toYear(person.death_year),
    name_rating: person.name_rating,
    co_players: `/api/persons/${person.person_id}/co-players`,
    words: `/api/persons/${person.person_id}/words`,
  });
});
