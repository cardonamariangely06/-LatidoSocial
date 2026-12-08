// Prueba de integración: API /api/campaigns contra PostgreSQL REAL (TEST_DATABASE_URL)
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try {
  process.loadEnvFile('.env');
} catch {
  // En CI las variables llegan desde el entorno.
}

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp(pool);

let organizerId: number;

beforeEach(async () => {
  await pool.query('TRUNCATE TABLE donacion, campana_categorias, actualizacion, campana, usuario RESTART IDENTITY CASCADE');

  const { rows } = await pool.query<{ id: number }>(
    `INSERT INTO usuario (nombre, email, password_hash, rol)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    ['Organizador Prueba', `org_${Date.now()}_${Math.random()}@latido.test`, 'hash_prueba', 'organizador'],
  );
  organizerId = rows[0]!.id;
});

afterAll(async () => {
  await pool.end();
});

describe('API /api/campaigns', () => {
  it('crea una campaña (POST) y la lista (GET)', async () => {
    const payload = {
      organizerId,
      title: 'Jornada médica comunitaria',
      description: 'Recaudación para insumos médicos y atención primaria.',
      goalAmount: 1500,
      deadline: '2026-12-31',
    };

    const created = await request(app).post('/api/campaigns').send(payload);
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      organizerId,
      title: 'Jornada médica comunitaria',
      goalAmount: 1500,
      raisedAmount: 0,
      status: 'activa',
    });
    expect(created.body.id).toBeTypeOf('number');

    const list = await request(app).get('/api/campaigns');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].id).toBe(created.body.id);
  });

  it('obtiene una campaña por ID (GET /:id) y responde 404 si no existe', async () => {
    const created = await request(app).post('/api/campaigns').send({
      organizerId,
      title: 'Apoyo escolar inicial',
      description: 'Útiles y mochilas para niños de primaria.',
      goalAmount: 800,
    });

    const okRes = await request(app).get(`/api/campaigns/${created.body.id}`);
    expect(okRes.status).toBe(200);
    expect(okRes.body.title).toBe('Apoyo escolar inicial');

    const notFoundRes = await request(app).get('/api/campaigns/999999');
    expect(notFoundRes.status).toBe(404);
  });

  it('rechaza datos inválidos con 400', async () => {
    const res = await request(app).post('/api/campaigns').send({
      organizerId,
      title: '   ',
      description: 'Corta',
      goalAmount: -10,
    });
    expect(res.status).toBe(400);
  });

  it('edita una campaña existente (PUT /:id)', async () => {
    const created = await request(app).post('/api/campaigns').send({
      organizerId,
      title: 'Campaña original',
      description: 'Descripción original de la campaña social.',
      goalAmount: 1000,
    });

    const updated = await request(app)
      .put(`/api/campaigns/${created.body.id}`)
      .send({
        organizerId,
        title: 'Campaña actualizada',
        description: 'Descripción actualizada y ampliada de la campaña.',
        goalAmount: 2500,
        deadline: '2026-11-30',
      });

    expect(updated.status).toBe(200);
    expect(updated.body).toMatchObject({
      id: created.body.id,
      title: 'Campaña actualizada',
      goalAmount: 2500,
    });
  });

  it('elimina una campaña (DELETE /:id) y luego responde 404', async () => {
    const created = await request(app).post('/api/campaigns').send({
      organizerId,
      title: 'Campaña temporal',
      description: 'Campaña creada para probar eliminación.',
      goalAmount: 500,
    });

    const delRes = await request(app).delete(`/api/campaigns/${created.body.id}`);
    expect(delRes.status).toBe(204);

    const afterGet = await request(app).get(`/api/campaigns/${created.body.id}`);
    expect(afterGet.status).toBe(404);
  });

  it('protege contra inyección SQL guardando el texto literalmente', async () => {
    const maliciousTitle = "Campaña'); DROP TABLE campana; --";
    const res = await request(app).post('/api/campaigns').send({
      organizerId,
      title: maliciousTitle,
      description: 'Prueba de seguridad en parámetros SQL.',
      goalAmount: 600,
    });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe(maliciousTitle);

    const list = await request(app).get('/api/campaigns');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
  });
});