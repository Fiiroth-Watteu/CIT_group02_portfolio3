import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';
import { pool } from '../src/db.js';

const TITLE = 'tt0418455';   // Adam's Apples
let userId: number;
let token: string;

beforeAll(async () => {
  const name = `rating_test_${Date.now()}`;
  const password = 'secret123';
  await request(app).post('/api/users')
    .send({ username: name, email: `${name}@test.dk`, password })
    .expect(201);
  const login = await request(app).post('/api/tokens')
    .send({ username: name, password })
    .expect(200);
  token = login.body.token;
  userId = Number(login.body.user.split('/').at(-1));   // '/api/users/42' → 42
});

afterAll(async () => {
  await pool.query('DELETE FROM users WHERE user_id = $1', [userId]);   // cascades to rating_history
});

describe('PUT /api/users/:id/ratings/:tconst', () => {
  it('gives a rating (200) and changes it (200)', async () => {
    const url = `/api/users/${userId}/ratings/${TITLE}`;

    const first = await request(app).put(url)
      .set('Authorization', `Bearer ${token}`)
      .send({ rating_score: 7 })
      .expect(200);
    expect(first.body.rating_score).toBe(7);

    await request(app).put(url)
      .set('Authorization', `Bearer ${token}`)
      .send({ rating_score: 9 })
      .expect(200);

    // Check the database: one row, with the new score
    const rows = await pool.query(
      'SELECT rating_score FROM rating_history WHERE user_id = $1 AND title_id = $2',
      [userId, TITLE],
    );
    expect(rows.rows.length).toBe(1);
    expect(Number(rows.rows[0].rating_score)).toBe(9);
  });

  it('rejects a score outside 1-10 with 400', async () => {
    await request(app).put(`/api/users/${userId}/ratings/${TITLE}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ rating_score: 11 })
      .expect(400);
  });

  it('answers 404 for a title that does not exist', async () => {
    await request(app).put(`/api/users/${userId}/ratings/tt0000000`)
      .set('Authorization', `Bearer ${token}`)
      .send({ rating_score: 5 })
      .expect(404);
  });

  it('rejects a request without a token with 401', async () => {
    await request(app).put(`/api/users/${userId}/ratings/${TITLE}`)
      .send({ rating_score: 5 })
      .expect(401);
  });
});