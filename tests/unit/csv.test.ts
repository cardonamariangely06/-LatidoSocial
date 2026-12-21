// Pruebas unitarias de H5.3 · Importar y exportar CSV (1.000 filas y errores línea por línea).
import { describe, expect, it } from 'vitest';
import { campaignsToCsv, parseCampaignCsv } from '../../src/campaigns/campaign.csv.ts';
import type { Campaign } from '../../src/campaigns/campaign.model.ts';
import { parseCsvLine } from '../../src/shared/csv.ts';

describe('CSV de campañas (H5.3)', () => {
    it('parsea y escapa correctamente campos con comas y comillas', () => {
        expect(parseCsvLine('1,"Salud, vida y apoyo","Descripción con ""comillas""",1500,2026-12-31')).toEqual([
            '1',
            'Salud, vida y apoyo',
            'Descripción con "comillas"',
            '1500',
            '2026-12-31',
        ]);
    });

    it('exporta campañas a CSV y conserva todos los campos al re-parsear', () => {
        const campaigns: Campaign[] = [
            {
                id: 1,
                organizerId: 1,
                title: 'Jornada médica, zona norte',
                description: 'Insumos y medicinas para familias vulnerables.',
                goalAmount: 2500,
                raisedAmount: 400,
                status: 'activa',
                deadline: '2026-12-31',
                createdAt: '2026-12-19T00:00:00.000Z',
            },
        ];

        const csv = campaignsToCsv(campaigns);
        const result = parseCampaignCsv(csv);

        expect(result.errors).toEqual([]);
        expect(result.valid).toHaveLength(1);
        expect(result.valid[0]).toEqual({
            organizerId: 1,
            title: 'Jornada médica, zona norte',
            description: 'Insumos y medicinas para familias vulnerables.',
            goalAmount: 2500,
            deadline: '2026-12-31',
        });
    });

    it('importa 1.000 filas válidas y reporta errores línea por línea con exactitud', () => {
        const rows = ['organizerId,title,description,goalAmount,deadline'];
        for (let i = 1; i <= 1000; i++) {
            rows.push(`1,Campaña masiva #${i},Descripción solidaria válida número ${i}.,${100 + i},2026-12-31`);
        }
        rows.push('1,Ok,Descripción válida para probar error de título,-50,2026-12-31');
        rows.push('1,Campaña válida,Corta,300,2026-12-31');

        const result = parseCampaignCsv(rows.join('\n'));

        expect(result.valid).toHaveLength(1000);
        expect(result.errors).toHaveLength(2);
        expect(result.errors[0]!.line).toBe(1002);
        expect(result.errors[1]!.line).toBe(1003);
    });
});