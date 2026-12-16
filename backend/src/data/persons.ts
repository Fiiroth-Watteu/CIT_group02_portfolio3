
import { pool } from '../db.js';

// Basic person information used in search results and person details.
export interface ResultPerson {
  person_id: string;
  primary_name: string;
  birth_year: string | null;
  death_year: string | null;
  name_rating: number | null;
}

// Search persons using the existing Subproject 1 database function.
// Fetch one extra row so makePage can determine whether a next page exists.
export async function personNameSearch(
  input: string,
  limit: number,
  offset: number
): Promise<ResultPerson[]> {
const result = await pool.query<ResultPerson>(
    `SELECT
       BTRIM(found.person_id) AS person_id,
       found.primary_name,
       found.birth_year,
       found.death_year,
       p.name_rating::float8 AS name_rating
     FROM find_person_by_name($1, $2, $3) AS found
     LEFT JOIN person p
       ON BTRIM(p.person_id) = BTRIM(found.person_id)
     ORDER BY
       p.name_rating DESC NULLS LAST,
       found.primary_name ASC,
       BTRIM(found.person_id) ASC`,
    [input, limit + 1, offset]
  );


  return result.rows;
}

// Complete information for one person, identified by their IMDb ID.
export interface PersonDetails {
  person_id: string;
  primary_name: string;
  birth_year: string | null;
  death_year: string | null;
  name_rating: number | null;
}

// Retrieve one person's details using nconst.
// Return null when the person does not exist.
export async function getPersonById(
  nconst: string
): Promise<PersonDetails | null> {
  const result = await pool.query<PersonDetails>(
    `SELECT
       BTRIM(p.person_id) AS person_id,
       p.primary_name,
       p.birth_year,
       p.death_year,
       p.name_rating::float8 AS name_rating
     FROM person p
     WHERE BTRIM(p.person_id) = $1`,
    [nconst]
  );

  return result.rows[0] ?? null;
}

// A co-player is someone who appeared in a title with the requested person.
export interface CoPlayer {
  person_id: string;
  primary_name: string;
  frequency: number;
}

// Find co-players using the person's ID, not their name.
// This avoids selecting the wrong person when names are not unique.
export async function personCoPlayersById(
  nconst: string,
  limit: number,
  offset: number
): Promise<CoPlayer[]> {
  const result = await pool.query<CoPlayer>(
    `WITH target_titles AS (
       SELECT DISTINCT c.title_id
       FROM casted_as c
       WHERE BTRIM(c.person_id) = $1
     )
     SELECT
       BTRIM(c.person_id) AS person_id,
       p.primary_name,
       COUNT(*)::int AS frequency
     FROM casted_as c
     JOIN target_titles t ON t.title_id = c.title_id
     JOIN person p ON p.person_id = c.person_id
     WHERE BTRIM(c.person_id) <> $1
     GROUP BY c.person_id, p.primary_name
     ORDER BY frequency DESC, BTRIM(c.person_id) ASC
     LIMIT $2 OFFSET $3`,
    [nconst, limit + 1, offset]
  );

  return result.rows;
}

// Keep the existing name-based function for compatibility with existing code.
export async function personCoPlayers(
  target_person: string
): Promise<CoPlayer[]> {
  const result = await pool.query<CoPlayer>(
    `SELECT
       BTRIM(person_id) AS person_id,
       primary_name,
       frequency::int AS frequency
     FROM find_co_players($1)`,
    [target_person]
  );

  return result.rows;
}

// Existing name-rating result type, retained for the existing database tests.
export interface PersonRating {
  person_id: string;
  primary_name: string;
  name_rating: string;
}

// Existing name-rating function.
// The database function searches by person name, not by nconst.
export async function getPersonRating(
  personName: string,
  limit: number = 10,
  offset: number = 0
): Promise<PersonRating[]> {
  const result = await pool.query<PersonRating>(
    `SELECT
       BTRIM(person_id) AS person_id,
       primary_name,
       name_rating
     FROM get_person_rating($1)
     ORDER BY name_rating DESC, BTRIM(person_id) ASC
     LIMIT $2 OFFSET $3`,
    [personName, limit, offset]
  );

  return result.rows;
}

// Existing popular-actor result type, used by the title routes.
export interface PopularActor {
  person_id: string;
  primary_name: string;
  name_rating: string | null;
}

// Retrieve popular actors of a title.
export async function getPopularActors(
  tconst: string,
  limit: number,
  offset: number
): Promise<PopularActor[]> {
  const result = await pool.query<PopularActor>(
    `SELECT
       BTRIM(person_id) AS person_id,
       primary_name,
       name_rating
     FROM popular_actors($1)
     ORDER BY name_rating DESC NULLS LAST, BTRIM(person_id) ASC
     LIMIT $2 OFFSET $3`,
    [tconst, limit, offset]
  );

  return result.rows;
}

// Check whether a person exists before returning a 404 response.
export async function personExists(nconst: string): Promise<boolean> {
  const result = await pool.query(
    'SELECT 1 FROM person WHERE BTRIM(person_id) = $1',
    [nconst]
  );

  return (result.rowCount ?? 0) > 0;
}
