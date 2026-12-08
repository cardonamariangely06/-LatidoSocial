import { Router } from 'express';
import { UserInput } from './user.model.ts';
import type { UserRepository } from './user.repository.ts';

export function createUserRouter(users: UserRepository): Router {
    const router = Router();

    router.get('/', async (_req, res) => {
        res.json(await users.list());
    });

    router.post('/', async (req, res) => {
        const input = UserInput.parse(req.body);
        res.status(201).json(await users.create(input));
    });

    return router;
}