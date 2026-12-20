import { existsSync } from 'node:fs';
import path from 'node:path';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { ZodError } from 'zod';
import { createCampaignRepository } from '../campaigns/campaign.repository.ts';
import { createCampaignRouter } from '../campaigns/campaign.routes.ts';
import { createDonationRepository } from '../donations/donation.repository.ts';
import { createDonationRouter } from '../donations/donation.routes.ts';
import { createUserRepository } from '../users/user.repository.ts';
import { createUserRouter } from '../users/user.routes.ts';
import type { Pool } from '../shared/db.ts';
import { logger } from '../shared/logger.ts';
import type { OperationLog } from '../shared/operation-log.ts';

const webDist = path.resolve(import.meta.dirname, '../../dist/web');

export type AppOptions = {
  operationLog?: OperationLog;
};

export function createApp(pool: Pool, options: AppOptions = {}): Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.use((req, _res, next) => {
    logger.debug(`${req.method} ${req.url}`);
    next();
  });

  // Endpoint de salud: verifica que Express y PostgreSQL respondan (usado por Playwright y Docker)
  app.get('/api/health', async (_req, res) => {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  });

  // Instanciar repositorios y conectar las rutas con sus prefijos de API
  const campaignRepo = createCampaignRepository(pool);
  const donationRepo = createDonationRepository(pool);
  const userRepo = createUserRepository(pool);

  app.use('/api/campaigns', createCampaignRouter(campaignRepo, options.operationLog));
  app.use('/api/donations', createDonationRouter(donationRepo));
  app.use('/api/users', createUserRouter(userRepo));

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
  });

  // En producción y en E2E, el mismo servidor entrega el frontend compilado (npm run build)
  if (existsSync(webDist)) {
    app.use(express.static(webDist));
    app.get(/^\/(?!api\/).*/, (_req, res) => {
      res.sendFile(path.join(webDist, 'index.html'));
    });
  }

  // Manejo centralizado de errores de validación (Zod) e inesperados
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ZodError) {
      res.status(400).json({
        error: 'Datos de entrada inválidos',
        issues: err.issues,
        details: err.flatten(),
      });
      return;
    }

    logger.error('Error no controlado', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  });

  return app;
}