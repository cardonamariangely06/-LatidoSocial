import { Router } from 'express';
import { DonationInput } from './donation.model.ts';
import type { DonationRepository } from './donation.repository.ts';

export function createDonationRouter(donations: DonationRepository): Router {
    const router = Router();

    router.get('/', async (_req, res) => {
        res.json(await donations.list());
    });

    router.post('/', async (req, res) => {
        const input = DonationInput.parse(req.body);
        res.status(201).json(await donations.create(input));
    });

    return router;
}