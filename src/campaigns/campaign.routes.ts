import express, { Router } from 'express';
import { z } from 'zod';
import type { OperationLog } from '../shared/operation-log.ts';
import { campaignsToCsv, parseCampaignCsv } from './campaign.csv.ts';
import { CampaignInput } from './campaign.model.ts';
import type { CampaignRepository } from './campaign.repository.ts';

const IdParam = z.coerce.number().int().positive();

export function createCampaignRouter(
    campaigns: CampaignRepository,
    operationLog?: OperationLog,
): Router {
    const router = Router();

    router.get('/', async (_req, res) => {
        res.json(await campaigns.list());
    });

    // H5.2: respaldo JSON descargable de las campañas actuales.
    router.get('/backup', async (_req, res) => {
        const items = await campaigns.list();
        res.setHeader('Content-Disposition', 'attachment; filename="latidosocial-backup.json"');
        res.json({
            exportedAt: new Date().toISOString(),
            total: items.length,
            campaigns: items,
        });
    });

    // H5.3: exportar campañas a archivo CSV.
    router.get('/export.csv', async (_req, res) => {
        const items = await campaigns.list();
        const csv = campaignsToCsv(items);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="latidosocial-campanas.csv"');
        res.send(csv);
    });

    // H5.3: importar campañas masivamente desde CSV reportando errores línea por línea.
    router.post(
        '/import',
        express.text({ type: ['text/csv', 'text/plain'], limit: '2mb' }),
        async (req, res) => {
            const csvText =
                typeof req.body === 'string'
                    ? req.body
                    : typeof (req.body as { csv?: unknown } | undefined)?.csv === 'string'
                        ? (req.body as { csv: string }).csv
                        : '';

            const { valid, errors } = parseCampaignCsv(csvText);
            const imported = await campaigns.createMany(valid);

            if (imported > 0) {
                await operationLog?.write({ action: 'import_csv', entity: 'campaign', id: imported });
            }

            const status = imported === 0 && errors.length > 0 ? 400 : 201;
            res.status(status).json({
                imported,
                totalErrors: errors.length,
                errors,
            });
        },
    );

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
        const created = await campaigns.create(input);
        await operationLog?.write({ action: 'create', entity: 'campaign', id: created.id });
        res.status(201).json(created);
    });

    router.put('/:id', async (req, res) => {
        const campaign = await campaigns.update(
            IdParam.parse(req.params.id),
            CampaignInput.parse(req.body),
        );
        if (!campaign) {
            res.status(404).json({ error: 'Campaña no encontrada' });
            return;
        }
        await operationLog?.write({ action: 'update', entity: 'campaign', id: campaign.id });
        res.json(campaign);
    });

    router.delete('/:id', async (req, res) => {
        const id = IdParam.parse(req.params.id);
        const removed = await campaigns.remove(id);
        if (removed) {
            await operationLog?.write({ action: 'delete', entity: 'campaign', id });
        }
        res.status(removed ? 204 : 404).end();
    });

    return router;
}