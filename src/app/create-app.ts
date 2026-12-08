import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { ZodError } from 'zod';
import { createCampaignRepository } from '../campaigns/campaign.repository.ts';
import { createCampaignRouter } from '../campaigns/campaign.routes.ts';
import { createDonationRepository } from '../donations/donation.repository.ts';
import { createDonationRouter } from '../donations/donation.routes.ts';
import { createUserRepository } from '../users/user.repository.ts';
import { createUserRouter } from '../users/user.routes.ts';
import type { Pool } from '../shared/db.ts';

export function createApp(pool: Pool): Express {
  const app = express();

  app.use(express.json());

  // Instanciar repositorios y conectar las rutas con sus prefijos de API
  const campaignRepo = createCampaignRepository(pool);
  const donationRepo = createDonationRepository(pool);
  const userRepo = createUserRepository(pool);

  app.use('/api/campaigns', createCampaignRouter(campaignRepo));
  app.use('/api/donations', createDonationRouter(donationRepo));
  app.use('/api/users', createUserRouter(userRepo));

  // Manejo centralizado de errores de validación (Zod) e inesperados
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ZodError) {
      res.status(400).json({
        error: 'Datos de entrada inválidos',
        details: err.flatten(),
      });
      return;
    }

    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
  });

  return app;
}