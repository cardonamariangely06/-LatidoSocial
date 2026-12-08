import { Router } from 'express';
import { z } from 'zod';
import { CampaignInput } from './campaign.model.ts';
import type { CampaignRepository } from './campaign.repository.ts';

const IdParam = z.coerce.number().int().positive();

export function createCampaignRouter(campaigns: CampaignRepository): Router {
    const router = Router();

    router.get('/', async (_req, res) => {
        res.json(await campaigns.list());
    });

    router.get('/:id', async (req, res) => {
        const campaign = await campaigns.findById(IdParam.parse(req.params.id));
        if (!campaign) {
            res.status(404).json({ error: 'Campaña no encontrada' });
            return;
        }
        res.json(campaign);
    });

    router.post('/', async (req, res) => {
        const input = CampaignInput.parse(req.body);
        res.status(201).json(await campaigns.create(input));
    });

    router.put('/:id', async (req, res) => {
        const campaign = await campaigns.update(IdParam.parse(req.params.id), CampaignInput.parse(req.body));
        if (!campaign) {
            res.status(404).json({ error: 'Campaña no encontrada' });
            return;
        }
        res.json(campaign);
    });

    router.delete('/:id', async (req, res) => {
        const removed = await campaigns.remove(IdParam.parse(req.params.id));
        res.status(removed ? 204 : 404).end();
    });

    return router;
}