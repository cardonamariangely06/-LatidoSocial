import { z } from 'zod';

export const DonationInput = z.object({
    campaignId: z.number().int().positive('ID de campaña inválido'),
    amount: z.number().positive('El monto debe ser mayor a 0'),
    donorName: z.string().trim().min(2, 'Nombre de donante obligatorio'),
});

export type DonationInput = z.infer<typeof DonationInput>;

export type Donation = {
    id: number;
    campaignId: number;
    amount: number;
    donorName: string;
    createdAt: string;
};