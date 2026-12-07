
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';

// Test person search by name.
describe('GET /api/persons?name=', () => {
  it('returns matching persons for a valid name', async () => {
    const res = await request(app).get('/api/persons?name=Tom%20Hanks');

    expect(res.status).toBe(200);
    expect(res.body.items).toBeInstanceOf(Array);
    expect(res.body.items.length).toBeGreaterThan(0);
    expect(res.body.items[0]).toHaveProperty('url');
    expect(res.body.items[0]).toHaveProperty('primary_name');
  });

  it('returns 400 when name is missing', async () => {
    const res = await request(app).get('/api/persons');

    expect(res.status).toBe(400);
  });

  it('supports pagination', async () => {
    const res = await request(app).get('/api/persons?name=Tom&limit=5');

    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeLessThanOrEqual(5);
  });
});

// Test retrieving one person's details.
describe('GET /api/persons/:nconst', () => {
  it('returns details for an existing person', async () => {
    const res = await request(app).get('/api/persons/nm0000158');

    expect(res.status).toBe(200);
    expect(res.body.url).toBe('/api/persons/nm0000158');
    expect(res.body.primary_name).toBe('Tom Hanks');
    expect(res.body).toHaveProperty('co_players');
    expect(res.body).toHaveProperty('words');
  });

  it('returns 404 for a person that does not exist', async () => {
    const res = await request(app).get('/api/persons/nm0000000');

    expect(res.status).toBe(404);
  });
});

// Test retrieving a person's co-players.
describe('GET /api/persons/:nconst/co-players', () => {
  it('returns co-players for an existing person', async () => {
    const res = await request(app).get(
      '/api/persons/nm0000158/co-players?limit=5'
    );

    expect(res.status).toBe(200);
    expect(res.body.items).toBeInstanceOf(Array);
    expect(res.body.items.length).toBeLessThanOrEqual(5);
  });

  it('returns 404 for a person that does not exist', async () => {
    const res = await request(app).get(
      '/api/persons/nm0000000/co-players'
    );

    expect(res.status).toBe(404);
  });
});

// Existing words route tests.
describe('GET /api/persons/{nconst}/words', () => {
  it("returns Tom Hanks' most frequent words first", async () => {
    const res = await request(app).get('/api/persons/nm0000158/words?limit=5');

    expect(res.status).toBe(200);
    expect(res.body.items[0]).toEqual({ word: 'tom', frequency: 35 });
    expect(res.body.items.length).toBe(5);
    expect(res.body.next).toContain('offset=5');
  });

  it('answers 404 for a person that does not exist', async () => {
    const res = await request(app).get('/api/persons/nm0000000/words');

    expect(res.status).toBe(404);
  });
});
