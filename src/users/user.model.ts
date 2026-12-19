import { z } from 'zod';

export const UserInput = z.object({
    name: z.string().trim().min(2, 'Nombre obligatorio'),
    email: z.string().email('Correo electrónico inválido'),
});

export type UserInput = z.infer<typeof UserInput>;

export type User = {
    id: number;
    name: string;
    email: string;
    createdAt: string;
};