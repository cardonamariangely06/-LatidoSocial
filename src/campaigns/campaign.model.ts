import { z } from 'zod';

export const CampaignInput = z.object({
    organizerId: z.coerce.number().int().positive('El organizador es obligatorio'),
    title: z
        .string()
        .trim()
        .min(3, 'El título debe tener al menos 3 caracteres')
        .max(150, 'Máximo 150 caracteres'),
    description: z
        .string()
        .trim()
        .min(10, 'La descripción debe tener al menos 10 caracteres'),
    goalAmount: z.coerce.number().positive('La meta debe ser mayor a 0'),
    deadline: z.string().trim().optional().nullable(),
});

export type CampaignInput = z.infer<typeof CampaignInput>;

export type Campaign = {
    id: number;
    organizerId: number;
    title: string;
    description: string;
    goalAmount: number;
    raisedAmount: number;
    status: string;
    deadline: string | null;
    createdAt: string;
};